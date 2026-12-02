import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin/access";
import { refreshPublicOpportunities } from "@/lib/opportunities/twun-feed";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST() {
  const session = await createClient();
  const { data: { user } } = await session.auth.getUser();
  if (!user || !isAdminEmail(user.email)) return NextResponse.json({ error: "No autorizado." }, { status: 403 });
  try {
    const result = await refreshPublicOpportunities(true);
    return NextResponse.json({ ok: true, version: result.version, publishedAt: result.publishedAt, count: result.count, publishedOpen: result.publishedOpen, technologyCount: result.technologyCount, unchanged: result.unchanged });
  } catch (error) {
    const message = error instanceof Error ? error.message : "UNKNOWN";
    console.error("admin-opportunity-refresh", message);
    return NextResponse.json({ error: `No se pudo actualizar el radar (${message}).` }, { status: 502 });
  }
}
