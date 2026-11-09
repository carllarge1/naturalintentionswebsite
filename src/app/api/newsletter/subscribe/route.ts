import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email/resend";
import { newsletterConfirmEmail } from "@/lib/email/templates";
import { publicEnv } from "@/lib/env";
import { rateLimit, clientIp, tooMany } from "@/lib/rate-limit";

const schema = z.object({
  email: z.string().trim().email().max(254),
  consent: z.boolean().optional(),
  company: z.string().optional(), // honeypot
});

export async function POST(request: Request) {
  const rl = rateLimit(`newsletter:${clientIp(request)}`, 5, 600_000);
  if (!rl.ok) return tooMany(rl.retryAfter);

  let body;
  try {
    body = schema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  }
  if (body.company) return NextResponse.json({ ok: true }); // bot

  const admin = createAdminClient();
  const email = body.email.toLowerCase();

  const { data: existing } = await admin
    .from("newsletter_subscribers")
    .select("id, status, confirmation_token")
    .eq("email", email)
    .maybeSingle();

  if (existing?.status === "confirmed") {
    return NextResponse.json({ ok: true, message: "You're already subscribed." });
  }

  const token = crypto.randomUUID();

  if (existing) {
    await admin
      .from("newsletter_subscribers")
      .update({ status: "pending", confirmation_token: token, consent: true })
      .eq("id", existing.id);
  } else {
    await admin.from("newsletter_subscribers").insert({
      email,
      status: "pending",
      consent: true,
      confirmation_token: token,
      source: "website",
    });
  }

  const confirmUrl = `${publicEnv.siteUrl}/api/newsletter/confirm?token=${token}`;
  const mail = newsletterConfirmEmail({ confirmUrl });
  await sendEmail({ to: email, ...mail });

  return NextResponse.json({
    ok: true,
    message: "Please check your email to confirm your subscription.",
  });
}
