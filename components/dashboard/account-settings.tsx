"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { Button } from "~/ui/button";
import { Card } from "~/ui/card";
import { Input } from "~/ui/input";
import { InputPassword } from "~/ui/input-password";
import { Label } from "~/ui/label";
import { toast } from "~/ui/toast-helpers";

import { clientRequest } from "~/lib/client-request";

import { tryCatch } from "~/utils/try-catch";

export function AccountSettings({
  email,
  name,
}: {
  email: string;
  name: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<"profile" | "password" | null>(null);

  async function save(
    event: FormEvent<HTMLFormElement>,
    action: "profile" | "password"
  ) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const password = String(fields.get("password") ?? "");

    if (
      action === "password" &&
      password !== String(fields.get("confirmation") ?? "")
    ) {
      toast.error("New passwords do not match.");
      return;
    }

    setBusy(action);
    const result = await tryCatch(
      clientRequest(
        "/api/account",
        "PATCH",
        action === "profile"
          ? { action, name: String(fields.get("name") ?? "") }
          : {
              action,
              currentPassword: String(fields.get("currentPassword") ?? ""),
              password,
            }
      )
    );
    setBusy(null);

    if (result.error) {
      toast.error(result.error.message);
      return;
    }

    if (action === "password") form.reset();
    toast.success(
      action === "profile" ? "Profile saved." : "Password changed.",
      { duration: 3000 }
    );
    router.refresh();
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-2">
      <Card className="gap-5 p-6">
        <div>
          <h2 className="font-semibold text-lg">Profile</h2>
          <p className="mt-1 text-muted-foreground text-sm">
            The name shown in your workspace.
          </p>
        </div>
        <form
          className="flex flex-col gap-4"
          method="post"
          onSubmit={(event) => save(event, "profile")}
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="account-name">Display name</Label>
            <Input
              autoComplete="name"
              defaultValue={name}
              id="account-name"
              maxLength={80}
              name="name"
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="account-email">Email address</Label>
            <Input
              autoComplete="email"
              id="account-email"
              readOnly
              type="email"
              value={email}
            />
          </div>
          <Button className="self-start" disabled={busy !== null} type="submit">
            {busy === "profile" ? "Saving…" : "Save profile"}
          </Button>
        </form>
      </Card>
      <Card className="gap-5 p-6">
        <div>
          <h2 className="font-semibold text-lg">Change password</h2>
          <p className="mt-1 text-muted-foreground text-sm">
            Use at least 8 characters and a password you haven’t used before.
          </p>
        </div>
        <form
          className="flex flex-col gap-4"
          method="post"
          onSubmit={(event) => save(event, "password")}
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="current-password">Current password</Label>
            <InputPassword
              autoComplete="current-password"
              id="current-password"
              maxLength={128}
              name="currentPassword"
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="new-password">New password</Label>
            <InputPassword
              autoComplete="new-password"
              id="new-password"
              maxLength={128}
              minLength={8}
              name="password"
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="confirm-password">Confirm new password</Label>
            <InputPassword
              autoComplete="new-password"
              id="confirm-password"
              maxLength={128}
              minLength={8}
              name="confirmation"
              required
            />
          </div>
          <Button className="self-start" disabled={busy !== null} type="submit">
            {busy === "password" ? "Updating…" : "Change password"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
