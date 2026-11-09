"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { publicEnv } from "@/lib/env";

/**
 * Header account control. Resolves auth state on the client so pages stay
 * statically rendered. Falls back to a plain account link if Supabase isn't
 * configured yet.
 */
export function AccountMenu() {
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    if (!publicEnv.supabaseUrl || !publicEnv.supabaseAnonKey) {
      setAuthed(false);
      return;
    }
    const supabase = createClient();
    let active = true;

    supabase.auth.getUser().then(({ data }) => {
      if (active) setAuthed(!!data.user);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthed(!!session?.user);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const href = authed ? "/account" : "/sign-in";
  const label = authed ? "Your account" : "Sign in";

  return (
    <Link
      href={href}
      aria-label={label}
      className="hidden items-center gap-2 rounded-full p-2.5 text-sm font-medium text-forest/80 transition-colors hover:bg-sage/10 hover:text-sage-dark sm:inline-flex"
    >
      <User className="h-5 w-5" />
      {authed === false && <span className="hidden lg:inline">Sign in</span>}
    </Link>
  );
}
