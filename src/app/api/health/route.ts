import { NextResponse } from "next/server";

/** Liveness probe for Railway / uptime monitoring. */
export async function GET() {
  return NextResponse.json(
    { status: "ok", service: "natural-intentions-soap", time: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
