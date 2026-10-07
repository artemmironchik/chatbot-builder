const ALPHABET =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
// ALPHABET.length === 62; mask 0x3F (63) → ~97% hit rate, no modulo bias
const MASK = 0x3f;

function randomId(length: number): string {
  let id = "";
  while (id.length < length) {
    const bytes = crypto.getRandomValues(new Uint8Array(length + 8));
    for (const byte of bytes) {
      const idx = byte & MASK;
      if (idx < ALPHABET.length) id += ALPHABET[idx];
      if (id.length === length) break;
    }
  }
  return id;
}

interface GenerateIdOptions {
  length?: number;
  separator?: string;
}

export function generateId(
  prefixOrOptions?: string | GenerateIdOptions,
  inputOptions: GenerateIdOptions = {}
) {
  const finalOptions =
    typeof prefixOrOptions === "object" ? prefixOrOptions : inputOptions;

  const prefix =
    typeof prefixOrOptions === "object" ? undefined : prefixOrOptions;

  const { length = 12, separator = "_" } = finalOptions;
  const id = randomId(length);

  return prefix ? `${prefix}${separator}${id}` : id;
}
