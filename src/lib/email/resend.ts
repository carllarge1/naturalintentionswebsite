import "server-only";
import { Resend } from "resend";
import { serverEnv } from "@/lib/env";

type SendArgs = {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
};

/**
 * Sends an email via Resend. Defensive: if Resend isn't configured yet, it
 * logs and no-ops rather than throwing, so the surrounding flow (an order, a
 * signup) still succeeds. Email is best-effort and never blocks a purchase.
 */
export async function sendEmail(args: SendArgs): Promise<{ ok: boolean }> {
  if (!process.env.RESEND_API_KEY) {
    console.log(`[email skipped — Resend not configured] ${args.subject}`);
    return { ok: false };
  }
  try {
    const resend = new Resend(serverEnv.resendApiKey());
    await resend.emails.send({
      from: serverEnv.resendFromEmail(),
      to: args.to,
      subject: args.subject,
      html: args.html,
      replyTo: args.replyTo,
    });
    return { ok: true };
  } catch (err) {
    console.error("Resend send error:", err);
    return { ok: false };
  }
}
