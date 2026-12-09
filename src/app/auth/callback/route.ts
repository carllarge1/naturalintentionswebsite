import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email/resend";
import { welcomeEmail } from "@/lib/email/templates";
import { publicEnv } from "@/lib/env";

/** Sends a one-time welcome email the first time an account is confirmed. */
async function maybeSendWelcome(supabase: Awaited<ReturnType<typeof createClient>>) {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, welcomed_at")
      .eq("id", user.id)
      .maybeSingle();
    if (!profile || profile.welcomed_at) return;

    await supabase
      .from("profiles")
      .update({ welcomed_at: new Date().toISOString() })
      .eq("id", user.id);

    const email = welcomeEmail({
      name: profile.full_name ?? "",
      shopUrl: `${publicEnv.siteUrl}/shop`,
    });
    if (user.email) await sendEmail({ to: user.email, ...email });
  } catch {
    /* welcome email is best-effort */
  }
}

/**
 * Handles the redirect from Supabase email links (confirmation, password
 * recovery, magic links). Exchanges the one-time code for a session cookie,
 * then forwards the user to a safe internal path.
 */
const OTP_TYPES = new Set([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

export async function GET(request: Request) {
  const { searchParams, origin: requestOrigin } = new URL(request.url);
  // Behind Railway's proxy the request origin is the internal host
  // (localhost:8080), so prefer the configured public site URL.
  const origin = publicEnv.siteUrl || requestOrigin;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const otpType = searchParams.get("type");
  const rawNext = searchParams.get("next") ?? "/account";
  // Only allow internal, single-slash paths (prevent open redirects).
  const next =
    rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/account";
  const headers = { "x-auth-flow": "v2" };

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      await maybeSendWelcome(supabase);
      return NextResponse.redirect(`${origin}${next}`, { headers });
    }
  }

  // Direct token verification (used by emailed OTP links and admin-generated
  // links). Verifies against the auth API without any hosted redirect hop.
  if (tokenHash && otpType && OTP_TYPES.has(otpType)) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({
      type: otpType as "recovery",
      token_hash: tokenHash,
    });
    if (!error) {
      await maybeSendWelcome(supabase);
      return NextResponse.redirect(`${origin}${next}`, { headers });
    }
  }

  return NextResponse.redirect(
    `${origin}/sign-in?error=${encodeURIComponent("link_invalid")}`,
    { headers },
  );
}
