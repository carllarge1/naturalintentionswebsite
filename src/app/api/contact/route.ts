import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email/resend";
import { contactNotificationEmail, contactAckEmail } from "@/lib/email/templates";
import { serverEnv } from "@/lib/env";
import { rateLimit, clientIp, tooMany } from "@/lib/rate-limit";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  category: z.enum(["general", "order", "subscription"]).default("general"),
  message: z.string().trim().min(10).max(5000),
  order_number: z.string().trim().max(40).optional().or(z.literal("")),
  company: z.string().optional(), // honeypot
});

export async function POST(request: Request) {
  const rl = rateLimit(`contact:${clientIp(request)}`, 5, 600_000);
  if (!rl.ok) return tooMany(rl.retryAfter);

  let body;
  try {
    body = schema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Please check the form." }, { status: 400 });
  }

  // Honeypot: silently accept bot submissions without doing anything.
  if (body.company && body.company.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const admin = createAdminClient();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  await admin.from("contact_messages").insert({
    user_id: user?.id ?? null,
    name: body.name,
    email: body.email,
    category: body.category,
    message: body.message,
    order_number: body.order_number || null,
  });

  // Notify the business, and acknowledge the customer (best-effort).
  const notify = contactNotificationEmail({
    name: body.name,
    email: body.email,
    category: body.category,
    message: body.message,
    orderNumber: body.order_number || null,
  });
  await sendEmail({
    to: serverEnv.contactInboxEmail(),
    replyTo: body.email,
    ...notify,
  });
  const ack = contactAckEmail({ name: body.name });
  await sendEmail({ to: body.email, ...ack });

  return NextResponse.json({ ok: true });
}
