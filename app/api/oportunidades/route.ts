import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getActiveTenders, isTechnologyTender } from "@/lib/mercadopublico/client";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  try {
    const q = (request.nextUrl.searchParams.get("q") || "").toLowerCase().trim();
    const active = await getActiveTenders();
    const technology = active.filter(isTechnologyTender);
    const filtered = q ? technology.filter((item) => `${item.title} ${item.description} ${item.buyer} ${item.code}`.toLowerCase().includes(q)) : technology;
    return NextResponse.json({ items: filtered.slice(0, 80), total: filtered.length, source: "ChileCompra / Mercado Público", cachedForSeconds: 900 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo consultar Mercado Público.";
    if (message === "MISSING_TICKET") return NextResponse.json({ error: "La integración aún no está activada. Solicita tu ticket oficial de Mercado Público y configúralo como MERCADOPUBLICO_TICKET en Vercel." }, { status: 503 });
    console.error("mercado-publico-error", message);
    return NextResponse.json({ error: "Mercado Público no respondió correctamente. Intenta de nuevo más tarde." }, { status: 502 });
  }
}
