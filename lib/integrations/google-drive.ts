import "server-only";

import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

import { ApiError } from "~/lib/api";
import type { createClient } from "~/lib/supabase/server";

import { env } from "~/env";

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const DRIVE_API = "https://www.googleapis.com/drive/v3";
const TOKEN_KEY_BYTES = 32;

function getEncryptionKey() {
  const encoded = env.GOOGLE_DRIVE_TOKEN_ENCRYPTION_KEY;
  const key = encoded ? Buffer.from(encoded, "base64") : null;
  if (!key || key.length !== TOKEN_KEY_BYTES)
    throw new ApiError("Google Drive import is not configured.", 503);
  return key;
}

export function isGoogleDriveConfigured() {
  const encryptionKey = env.GOOGLE_DRIVE_TOKEN_ENCRYPTION_KEY;
  return Boolean(
    env.GOOGLE_DRIVE_CLIENT_ID &&
      env.GOOGLE_DRIVE_CLIENT_SECRET &&
      encryptionKey &&
      Buffer.from(encryptionKey, "base64").length === TOKEN_KEY_BYTES &&
      env.GOOGLE_DRIVE_PICKER_APP_ID &&
      env.NEXT_PUBLIC_GOOGLE_DRIVE_API_KEY
  );
}

export function googleDriveRedirectUri() {
  return new URL(
    "/api/integrations/google-drive/callback",
    env.NEXT_PUBLIC_BASE_URL
  ).toString();
}

function encryptToken(token: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const ciphertext = Buffer.concat([
    cipher.update(token, "utf8"),
    cipher.final(),
  ]);
  return [iv, cipher.getAuthTag(), ciphertext]
    .map((value) => value.toString("base64url"))
    .join(".");
}

function decryptToken(value: string) {
  const [encodedIv, encodedTag, encodedCiphertext] = value.split(".");
  if (!(encodedIv && encodedTag && encodedCiphertext))
    throw new ApiError("Reconnect Google Drive to continue.", 409);
  const decipher = createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    Buffer.from(encodedIv, "base64url")
  );
  decipher.setAuthTag(Buffer.from(encodedTag, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(encodedCiphertext, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}

type GoogleTokenResponse = {
  access_token?: string;
  refresh_token?: string;
  error?: string;
};

async function googleTokenRequest(
  parameters: URLSearchParams
): Promise<GoogleTokenResponse> {
  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: parameters,
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  const result = (await response.json()) as GoogleTokenResponse;
  if (!response.ok)
    throw new ApiError("Google Drive authorization failed.", 502);
  return result;
}

export async function exchangeGoogleDriveCode(code: string) {
  if (!(env.GOOGLE_DRIVE_CLIENT_ID && env.GOOGLE_DRIVE_CLIENT_SECRET))
    throw new ApiError("Google Drive import is not configured.", 503);
  const token = await googleTokenRequest(
    new URLSearchParams({
      code,
      client_id: env.GOOGLE_DRIVE_CLIENT_ID,
      client_secret: env.GOOGLE_DRIVE_CLIENT_SECRET,
      redirect_uri: googleDriveRedirectUri(),
      grant_type: "authorization_code",
    })
  );
  if (!token.refresh_token)
    throw new ApiError("Google did not provide offline Drive access.", 502);
  return encryptToken(token.refresh_token);
}

export async function getGoogleDriveAccessToken(
  supabase: Awaited<ReturnType<typeof createClient>>,
  ownerId: string
) {
  if (!(env.GOOGLE_DRIVE_CLIENT_ID && env.GOOGLE_DRIVE_CLIENT_SECRET))
    throw new ApiError("Google Drive import is not configured.", 503);
  const { data, error } = await supabase
    .from("google_drive_connections")
    .select("encrypted_refresh_token")
    .eq("owner_id", ownerId)
    .maybeSingle();
  if (error) throw new ApiError("Unable to load the Drive connection.", 503);
  if (!data) throw new ApiError("Connect Google Drive first.", 409);

  const refreshToken = decryptToken(data.encrypted_refresh_token);
  const token = await googleTokenRequest(
    new URLSearchParams({
      client_id: env.GOOGLE_DRIVE_CLIENT_ID,
      client_secret: env.GOOGLE_DRIVE_CLIENT_SECRET,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    })
  );
  if (!token.access_token)
    throw new ApiError("Reconnect Google Drive to continue.", 409);
  return token.access_token;
}

export async function getSelectedDriveFile(
  accessToken: string,
  fileId: string
) {
  const response = await fetch(
    `${DRIVE_API}/files/${encodeURIComponent(fileId)}?fields=id,name,mimeType,size,trashed`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    }
  );
  if (!response.ok)
    throw new ApiError("Unable to access that Google Drive file.", 422);
  return (await response.json()) as {
    id: string;
    name: string;
    mimeType: string;
    size?: string;
    trashed?: boolean;
  };
}

export async function downloadSelectedDriveFile(
  accessToken: string,
  file: { id: string; mimeType: string; name: string }
) {
  const wordDocumentName = file.name.toLowerCase().endsWith(".docx");
  const exportMimeType = wordDocumentName
    ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    : "text/plain";
  const url =
    file.mimeType === "application/vnd.google-apps.document"
      ? `${DRIVE_API}/files/${encodeURIComponent(file.id)}/export?mimeType=${encodeURIComponent(exportMimeType)}`
      : `${DRIVE_API}/files/${encodeURIComponent(file.id)}?alt=media`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(20_000),
    cache: "no-store",
  });
  if (!response.ok)
    throw new ApiError("Unable to download that Google Drive file.", 422);
  const reader = response.body?.getReader();
  if (!reader)
    throw new ApiError("Unable to download that Google Drive file.", 422);
  const chunks: Uint8Array[] = [];
  let byteLength = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    byteLength += value.byteLength;
    if (byteLength > 3 * 1024 * 1024) {
      await reader.cancel();
      throw new ApiError("Choose a Google Drive file up to 3 MB.");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(byteLength);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}
