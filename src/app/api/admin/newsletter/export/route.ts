import { NextResponse } from "next/server";
import { isCurrentUserAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  if (!(await isCurrentUserAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("newsletter_subscribers")
    .select("email, status, consent, created_at")
    .order("created_at", { ascending: false });

  const rows = data ?? [];
  const header = "email,status,consent,subscribed_at";
  const body = rows
    .map((r) =>
      [
        `"${String(r.email).replace(/"/g, '""')}"`,
        r.status,
        r.consent,
        r.created_at,
      ].join(","),
    )
    .join("\n");

  return new NextResponse(`${header}\n${body}\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="newsletter-subscribers.csv"`,
    },
  });
}
