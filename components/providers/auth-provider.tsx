"use client";

import {
  createContext,
  type PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from "react";

import { createClient } from "~/lib/supabase/client";
import { isSupabaseConfigured } from "~/lib/supabase/config";

const AuthContext = createContext<boolean | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setSignedIn(false);
      return;
    }

    const supabase = createClient();
    // INITIAL_SESSION resolves the initial state; later events keep navigation
    // and other tabs in sync. Server-side authorization remains authoritative.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) =>
      setSignedIn(Boolean(session?.user))
    );

    return () => subscription.unsubscribe();
  }, []);

  return <AuthContext value={signedIn}>{children}</AuthContext>;
}

export function useSignedIn() {
  return useContext(AuthContext);
}
