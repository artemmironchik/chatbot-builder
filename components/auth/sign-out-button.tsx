"use client";

import { LogOutIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "~/ui/button";

import { createClient } from "~/lib/supabase/client";

export function SignOutButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/");
    router.refresh();
  }

  return (
    <Button
      aria-label={compact ? "Sign out" : undefined}
      className={compact ? "size-9 shrink-0 px-0" : "justify-start"}
      disabled={pending}
      onClick={signOut}
      size="sm"
      title={compact ? "Sign out" : undefined}
      variant="ghost"
    >
      <LogOutIcon aria-hidden="true" />
      {!compact && "Sign out"}
    </Button>
  );
}
