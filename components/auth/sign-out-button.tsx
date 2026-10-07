"use client";

import { LogOutIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "~/ui/button";

import { createClient } from "~/lib/supabase/client";

export function SignOutButton() {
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
      className="justify-start"
      disabled={pending}
      onClick={signOut}
      size="sm"
      variant="ghost"
    >
      <LogOutIcon />
      Sign out
    </Button>
  );
}
