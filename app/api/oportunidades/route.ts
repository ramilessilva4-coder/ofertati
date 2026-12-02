import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { normalizeSearch } from "@/lib/mercadopublico/client";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: "AUTH_REQUIRED", error: "Inicia sesión para consultar oportunidades." }, { status: 401 });

  const { data: subscription, error: subscriptionError } = await supabase
    .from("subscriptions").select("plan,status,current_period_end").eq("user_id", user.id).maybeSingle();
  if (subscriptionError) {
    console.error("ofertati-subscription-read-error", subscriptionError.message);
    return NextResponse.json({ code: "BILLING_NOT_READY", error: "El módulo de planes aún no está inicializado. Ejecuta las migraciones de OfertaTI en Supabase." }, { status: 503 });
  }
  const current = subscription?.status === "active" && (!subscription.current_period_end || new Date(subscription.current_period_end).getTime() > Date.now());
  const hasRadarAccess = current && (subscription?.plan === "professional" || subscription?.plan === "business");
  if (!hasRadarAccess) return NextResponse.json({ code: "PLAN_REQUIRED", error: "El radar de oportunidades TI está incluido en Professional y Business. Solicita la activación desde Mi plan después de confirmar tu transferencia." }, { status: 402 });

  try {
    const admin = createAdminClient();
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Santiago", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
    }).formatToParts(new Date());
    const dateParts = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    const nowInChile = `${dateParts.year}-${dateParts.month}-${dateParts.day}T${dateParts.hour}:${dateParts.minute}:${dateParts.second}`;
    const [{ data: rows, count: rowsCount, error: rowsError }, { data: feed, error: feedError }] = await Promise.all([
      admin.from("market_opportunities").select("codigo_externo,nombre,codigo_estado,tipo,nombre_organismo,nombre_unidad,region_unidad,monto_estimado,moneda,fecha_publicacion,fecha_cierre,snapshot_version,source_url", { count: "exact" }).eq("codigo_estado", 5).gt("fecha_cierre", nowInChile).order("fecha_cierre", { ascending: true }).limit(1500),
      admin.from("opportunity_feed_state").select("current_snapshot_version,snapshot_published_at,last_synced_at,record_count,source_published_records,source_name,source_url,license").eq("id", 1).maybeSingle()
    ]);
    if (rowsError) throw new Error(`OPPORTUNITIES_READ:${rowsError.message}`);
    if (feedError) throw new Error(`FEED_STATE_READ:${feedError.message}`);
    if (!feed) return NextResponse.json({ code: "FEED_NOT_READY", error: "El radar todavía no tiene su primera carga de datos. El administrador debe pulsar «Actualizar radar» en /admin; después se actualizará automáticamente una vez al día." }, { status: 503 });

    const query = normalizeSearch(request.nextUrl.searchParams.get("q") || "");
    const terms = query.split(/\s+/).filter(Boolean);
    const matched = (rows || []).filter((item) => {
      if (!terms.length) return true;
      const haystack = normalizeSearch(`${item.codigo_externo} ${item.nombre} ${item.nombre_organismo || ""} ${item.nombre_unidad || ""} ${item.region_unidad || ""} ${item.tipo || ""}`);
      return terms.every((term) => haystack.includes(term));
    });
    const items = matched.slice(0, 100).map((item) => ({
      code: item.codigo_externo,
      title: item.nombre,
      status: "Publicada (según el snapshot)",
      buyer: item.nombre_unidad || "Unidad compradora no identificada",
      closeDate: item.fecha_cierre,
      publishedDate: item.fecha_publicacion,
      estimatedAmount: item.monto_estimado === null ? null : Number(item.monto_estimado),
      currency: item.moneda,
      description: item.region_unidad ? `Región de la unidad compradora: ${item.region_unidad}` : "",
      sourceUrl: item.source_url,
      type: item.tipo
    }));
    return NextResponse.json({
      items,
      total: matched.length,
      totalActive: feed.source_published_records ?? rowsCount ?? rows.length,
      totalTechnologyOpen: rowsCount ?? rows.length,
      source: feed.source_name,
      sourceUrl: feed.source_url,
      license: feed.license,
      snapshotVersion: feed.current_snapshot_version,
      snapshotPublishedAt: feed.snapshot_published_at,
      lastUpdatedAt: feed.last_synced_at,
      sourcePublishedRecords: feed.source_published_records,
      cachedForSeconds: 300
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "UNKNOWN";
    console.error("public-opportunities-read-error", message);
    return NextResponse.json({ code: "SOURCE_UNAVAILABLE", error: "No fue posible consultar el conjunto público de oportunidades. Intenta nuevamente o contacta al administrador." }, { status: 502 });
  }
}
