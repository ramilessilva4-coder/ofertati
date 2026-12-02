"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Search, RefreshCw, LockKeyhole, Copy } from "lucide-react";

type Item = {
  code: string; title: string; status: string; buyer: string; closeDate: string | null; publishedDate?: string | null;
  estimatedAmount: number | null; currency: string | null; description: string; sourceUrl: string; type: string | null;
};
type ApiError = { code?: string; error?: string };

export default function OpportunitiesClient() {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [total, setTotal] = useState(0);
  const [totalActive, setTotalActive] = useState(0);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);
  const [snapshotPublishedAt, setSnapshotPublishedAt] = useState<string | null>(null);
  const [snapshotVersion, setSnapshotVersion] = useState<string | null>(null);
  const [sourceUrl, setSourceUrl] = useState("https://twun.cl/archivo/datos/compras-licitaciones");

  async function load(search = q) {
    setBusy(true); setError(null);
    try {
      const res = await fetch(`/api/oportunidades?q=${encodeURIComponent(search)}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) { setError({ code: data.code || "UNKNOWN", error: data.error || "Error al consultar oportunidades." }); setLoaded(false); return; }
      setItems(data.items || []); setTotal(data.total || 0); setTotalActive(data.totalActive || 0);
      setLastUpdatedAt(data.lastUpdatedAt || null); setSnapshotPublishedAt(data.snapshotPublishedAt || null);
      setSnapshotVersion(data.snapshotVersion || null); setSourceUrl(data.sourceUrl || "https://twun.cl/archivo/datos/compras-licitaciones");
      setLoaded(true);
    } catch (err) { setError({ code: "UNKNOWN", error: err instanceof Error ? err.message : "No fue posible consultar las oportunidades." }); setLoaded(false); }
    finally { setBusy(false); }
  }

  useEffect(() => { void load(""); }, []);

  async function copyCode(code: string) {
    try { await navigator.clipboard.writeText(code); }
    catch { setError({ code: "CLIPBOARD", error: `Copia manualmente el código ${code} para buscarlo en Mercado Público.` }); }
  }

  return <div>
    <form onSubmit={(event) => { event.preventDefault(); void load(q); }} style={{display:"flex",gap:9,marginBottom:18,flexWrap:"wrap"}}>
      <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Buscar software, ciberseguridad, soporte TI..." style={{flex:1,minWidth:220,background:"#081625",border:"1px solid #29435f",borderRadius:9,color:"white",padding:"12px 13px"}}/>
      <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? <span className="spinner"/> : <Search size={15}/>} Buscar</button>
      <button className="btn btn-secondary" type="button" onClick={() => { setQ(""); void load(""); }} disabled={busy} title="Actualizar"><RefreshCw size={15}/></button>
    </form>

    <div className="notice" style={{marginBottom:16}}>
      Fuente: <a href={sourceUrl} target="_blank" rel="noreferrer" style={{color:"#9cc8ff"}}>Tuwün — Licitaciones públicas de Mercado Público</a>, conjunto de datos CC BY 4.0 basado en registros de ChileCompra. Se actualiza según se publican nuevos snapshots; no es una consulta en tiempo real. La fuente identifica la unidad compradora, que no siempre equivale al organismo. OfertaTI interpreta el código de estado 5 como “publicada” siguiendo una equivalencia observada por Tuwün en consultas a la API; no es una glosa oficial exhaustiva. Los montos solo se muestran cuando la fuente los marca como visibles y estimables; cada valor conserva su moneda original y no se convierte. Comprueba siempre el estado y los plazos en el portal oficial antes de ofertar.
      {snapshotVersion && <> · Versión v{snapshotVersion}{snapshotPublishedAt ? ` publicada el ${new Date(`${snapshotPublishedAt}T12:00:00`).toLocaleDateString("es-CL")}` : ""}.</>}
      {lastUpdatedAt && <> Última sincronización OfertaTI: {new Date(lastUpdatedAt).toLocaleString("es-CL")}.</>}
    </div>

    {error && <div className="error" role="alert" style={{marginBottom:16}}>
      <div style={{fontWeight:700,marginBottom:7}}>{error.code === "PLAN_REQUIRED" ? "El radar requiere un plan Professional o Business" : error.code === "BILLING_NOT_READY" ? "Falta configurar el módulo de planes" : error.code === "FEED_NOT_READY" ? "El radar está esperando su primera sincronización" : "No se pudo completar la búsqueda"}</div>
      <p style={{margin:"0 0 10px",lineHeight:1.6,fontSize:13}}>{error.error || "Intenta de nuevo más tarde."}</p>
      {error.code === "PLAN_REQUIRED" && <Link href="/app/plan" className="btn btn-primary btn-small" style={{display:"inline-flex",alignItems:"center",gap:7}}><LockKeyhole size={14}/> Ver planes</Link>}
    </div>}

    {loaded && <div className="muted" style={{fontSize:12,marginBottom:12}}>{total} oportunidades TI encontradas entre {totalActive.toLocaleString("es-CL")} procesos publicados del snapshot. {items.length < total && <>Se muestran las primeras {items.length}.</>}</div>}
    {loaded && items.length === 0 && <div className="app-card"><h3>{q ? "No encontramos coincidencias" : "No hay oportunidades TI abiertas en este snapshot"}</h3><p className="muted" style={{fontSize:13}}>{q ? "Prueba términos más amplios, como “software”, “informática”, “soporte” o “servicios digitales”." : "La fuente se actualizó correctamente, pero no identificamos procesos TI publicados con fecha de cierre futura en esta versión. Puedes revisar nuevamente cuando se publique un nuevo snapshot."}</p></div>}

    {items.map((item) => <article className="tender-card" key={item.code}>
      <div style={{display:"flex",justifyContent:"space-between",gap:10,alignItems:"flex-start",flexWrap:"wrap"}}><span className="pill">{item.code}</span><span className="tag">{item.status}</span></div>
      <h3>{item.title}</h3>
      <div className="tender-meta"><span>Unidad compradora: {item.buyer}</span>{item.closeDate && <span>Cierre: {new Date(`${item.closeDate.slice(0,10)}T12:00:00`).toLocaleDateString("es-CL")}</span>}{item.estimatedAmount !== null && <span>Monto visible informado por el comprador: {item.estimatedAmount.toLocaleString("es-CL")} {item.currency || "(moneda sin código)"}</span>}{item.type && <span>Tipo: {item.type}</span>}</div>
      {item.description && <p className="muted" style={{fontSize:12,lineHeight:1.55}}>{item.description}</p>}
      <div style={{display:"flex",gap:14,flexWrap:"wrap",alignItems:"center"}}>
        <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="muted" style={{display:"inline-flex",alignItems:"center",gap:7,fontSize:12,color:"#87b5ff"}}>Buscar código en Mercado Público <ExternalLink size={13}/></a>
        <button type="button" onClick={() => copyCode(item.code)} className="muted" style={{display:"inline-flex",alignItems:"center",gap:6,fontSize:12,color:"#b8c9da",background:"transparent",border:0,cursor:"pointer"}}><Copy size={13}/> Copiar código</button>
      </div>
    </article>)}
    {!loaded && !error && <div className="app-card"><h3>{busy ? "Consultando el conjunto público…" : "Preparando búsqueda"}</h3><p className="muted" style={{fontSize:13,lineHeight:1.6}}>Cargamos el último conjunto publicado de licitaciones y filtramos procesos de tecnología, software, sistemas, nube, soporte y ciberseguridad.</p></div>}
  </div>;
}
