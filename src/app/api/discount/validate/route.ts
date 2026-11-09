import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { validateDiscount } from "@/lib/commerce/discounts";
import { rateLimit, clientIp, tooMany } from "@/lib/rate-limit";

const schema = z.object({
  code: z.string().trim().min(1).max(64),
  subtotalCents: z.number().int().nonnegative(),
});

export async function POST(request: Request) {
  const rl = rateLimit(`discount:${clientIp(request)}`, 20, 60_000);
  if (!rl.ok) return tooMany(rl.retryAfter);

  let body;
  try {
    body = schema.parse(await request.json());
  } catch {
    return NextResponse.json({ ok: false, message: "Enter a code." }, { status: 400 });
  }

  try {
    const admin = createAdminClient();
    const result = await validateDiscount(admin, body.code, body.subtotalCents);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { ok: false, discountCents: 0, message: "Could not check that code." },
      { status: 500 },
    );
  }
}
