import { NextRequest, NextResponse } from "next/server";
import { refreshPublicOpportunities } from "@/lib/opportunities/twun-feed";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  try {
    const result = await refreshPublicOpportunities();
    return NextResponse.json({ ok: true, version: result.version, publishedAt: result.publishedAt, count: result.count, publishedOpen: result.publishedOpen, technologyCount: result.technologyCount, unchanged: result.unchanged });
  } catch (error) {
    const message = error instanceof Error ? error.message : "UNKNOWN";
    console.error("cron-opportunity-refresh", message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
