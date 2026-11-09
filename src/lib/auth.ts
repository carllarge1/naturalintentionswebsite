import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { publicEnv, serverEnv } from "@/lib/env";

export type AppRole = "customer" | "admin";

/** The signed-in user (or null) from the request's session cookies. */
export async function getCurrentUser() {
  // If Supabase isn't configured yet, treat everyone as signed out.
  if (!publicEnv.supabaseUrl || !publicEnv.supabaseAnonKey) return null;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user ?? null;
  } catch {
    return null;
  }
}

/** The signed-in user's role, read from user_roles (defaults to customer). */
export async function getCurrentRole(): Promise<AppRole | null> {
  if (!publicEnv.supabaseUrl || !publicEnv.supabaseAnonKey) return null;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle();

    return (data?.role as AppRole) ?? "customer";
  } catch {
    return null;
  }
}

/** Require a signed-in user; redirect to sign-in otherwise. */
export async function requireUser(redirectTo = "/account") {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/sign-in?next=${encodeURIComponent(redirectTo)}`);
  }
  return user;
}

/**
 * Require an ADMIN user. This is the authoritative server-side gate for the
 * dashboard — enforced on every admin page and server action, not just in
 * middleware. Access requires BOTH the `admin` role AND the configured owner
 * email, so only the single business-owner account can ever get in.
 */
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in?next=/admin");

  const role = await getCurrentRole();
  const emailOk = (user.email ?? "").toLowerCase() === serverEnv.adminEmail();

  if (role !== "admin" || !emailOk) {
    redirect("/");
  }
  return user;
}

/** Non-redirecting admin check for use inside API route handlers. */
export async function isCurrentUserAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;
  const role = await getCurrentRole();
  const emailOk = (user.email ?? "").toLowerCase() === serverEnv.adminEmail();
  return role === "admin" && emailOk;
}
