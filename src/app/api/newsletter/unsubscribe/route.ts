import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const token = searchParams.get("token");
  if (!token) return NextResponse.redirect(`${origin}/newsletter?state=invalid`);

  const admin = createAdminClient();
  const { data: sub } = await admin
    .from("newsletter_subscribers")
    .select("id")
    .eq("confirmation_token", token)
    .maybeSingle();

  if (sub) {
    await admin
      .from("newsletter_subscribers")
      .update({ status: "unsubscribed", unsubscribed_at: new Date().toISOString() })
      .eq("id", sub.id);
  }

  return NextResponse.redirect(`${origin}/newsletter?state=unsubscribed`);
}
