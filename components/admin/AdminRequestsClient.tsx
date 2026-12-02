"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Clock3, RefreshCw, ShieldCheck, XCircle } from "lucide-react";

type RequestItem = {
  id: string; user_id: string; email: string; company: string; rut: string;
  plan: string; price_uf: number; payment_method: string; status: string;
  created_at: string; handled_at: string | null; admin_note: string | null;
};

const planNames: Record<string, string> = { solo: "Solo", professional: "Professional", business: "Business" };

export default function AdminRequestsClient() {
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [references, setReferences] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/subscription-requests", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudieron cargar las solicitudes.");
      setRequests(data.requests || []);
    } catch (err) { setError(err instanceof Error ? err.message : "Error inesperado."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function review(item: RequestItem, action: "approve" | "reject") {
    const prompt = action === "approve"
      ? `¿Confirmaste la transferencia de ${item.price_uf} UF para ${item.email}? Solo continúa después de verificar el abono en tu cuenta.`
      : `¿Quieres rechazar la solicitud de ${item.email}?`;
    if (!window.confirm(prompt)) return;
    setBusyId(item.id); setError("");
    try {
      const response = await fetch("/api/admin/subscription-requests", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId: item.id, action, note: notes[item.id] || "", bankReference: references[item.id] || "" })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo actualizar la solicitud.");
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Error inesperado."); }
    finally { setBusyId(null); }
  }

  async function refreshFeed() {
    setRefreshing(true); setSyncMessage(""); setError("");
    try {
      const response = await fetch("/api/admin/refresh-opportunities", { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo actualizar el radar.");
      setSyncMessage(`${data.unchanged ? "El radar ya estaba actualizado" : "Radar actualizado"}: ${data.count} oportunidades TI del snapshot (de ${data.publishedOpen} licitaciones publicadas revisadas). Dataset v${data.version}${data.publishedAt ? ` · publicado ${data.publishedAt}` : ""}.`);
    } catch (err) { setError(err instanceof Error ? err.message : "Error al actualizar el radar."); }
    finally { setRefreshing(false); }
  }

  const pending = requests.filter((item) => item.status === "pending");
  const processed = requests.filter((item) => item.status !== "pending");

  return <div>
    <div className="app-card" style={{ marginBottom: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div><div className="eyebrow">Control de datos públicos</div><h2 style={{ margin: "7px 0 4px", fontSize: 19 }}>Radar de oportunidades</h2><p className="muted" style={{ margin: 0, fontSize: 12 }}>Actualiza el snapshot público de licitaciones sin usar ticket personal de Mercado Público.</p></div>
        <button className="btn btn-secondary" type="button" onClick={refreshFeed} disabled={refreshing}>{refreshing ? <span className="spinner"/> : <RefreshCw size={15}/>} Actualizar radar</button>
      </div>
      {syncMessage && <div className="notice" style={{ marginTop: 14 }}>{syncMessage}</div>}
    </div>

    <div className="app-grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", marginBottom: 18 }}>
      <div className="app-card"><div className="eyebrow">Pendientes</div><strong style={{ fontSize: 30 }}>{pending.length}</strong><p className="muted" style={{ fontSize: 12, margin: 0 }}>Esperando verificación de transferencia</p></div>
      <div className="app-card"><div className="eyebrow">Procesadas</div><strong style={{ fontSize: 30 }}>{processed.length}</strong><p className="muted" style={{ fontSize: 12, margin: 0 }}>Aprobadas o rechazadas en las últimas 100 solicitudes</p></div>
      <div className="app-card"><div className="eyebrow">Seguridad</div><strong style={{ fontSize: 17, display: "flex", alignItems: "center", gap: 8 }}><ShieldCheck size={18}/> Acceso restringido</strong><p className="muted" style={{ fontSize: 12, margin: 0 }}>La autorización se valida en servidor por email permitido.</p></div>
    </div>

    {error && <div className="error" role="alert" style={{ marginBottom: 16 }}>{error}</div>}
    {loading ? <div className="app-card">Cargando solicitudes…</div> : pending.length === 0 ? <div className="app-card"><h3 style={{ marginTop: 0 }}>No hay solicitudes pendientes</h3><p className="muted" style={{ fontSize: 13 }}>Cuando un cliente solicite un plan por WhatsApp, aparecerá aquí para que puedas revisar su transferencia.</p></div> : pending.map((item) => <article className="app-card" key={item.id} style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
        <div><span className="pill">{planNames[item.plan] || item.plan}</span><h3 style={{ margin: "10px 0 4px" }}>{item.company}</h3><p style={{ margin: 0, fontSize: 13 }}>{item.email}</p>{item.rut && <p className="muted" style={{ margin: "4px 0", fontSize: 12 }}>RUT: {item.rut}</p>}</div>
        <div style={{ textAlign: "right" }}><strong style={{ fontSize: 22 }}>{Number(item.price_uf).toLocaleString("es-CL")} UF</strong><div className="muted" style={{ fontSize: 11 }}>Transferencia bancaria</div><div className="muted" style={{ fontSize: 11 }}>{new Date(item.created_at).toLocaleString("es-CL")}</div></div>
      </div>
      <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #21364d", display: "grid", gap: 9 }}>
        <label style={{ fontSize: 12, color: "#a9bdd1" }}>Referencia o identificador de transferencia (recomendado)
          <input value={references[item.id] || ""} onChange={(event) => setReferences((old) => ({ ...old, [item.id]: event.target.value }))} placeholder="Ej. número de operación" style={{ display: "block", width: "100%", marginTop: 5, padding: 10, borderRadius: 8, border: "1px solid #29435f", background: "#081625", color: "white" }}/>
        </label>
        <label style={{ fontSize: 12, color: "#a9bdd1" }}>Nota interna
          <input value={notes[item.id] || ""} onChange={(event) => setNotes((old) => ({ ...old, [item.id]: event.target.value }))} placeholder="Ej. transferido correctamente, período de 30 días" style={{ display: "block", width: "100%", marginTop: 5, padding: 10, borderRadius: 8, border: "1px solid #29435f", background: "#081625", color: "white" }}/>
        </label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" className="btn btn-primary" disabled={busyId === item.id} onClick={() => review(item, "approve")}><CheckCircle2 size={15}/>{busyId === item.id ? "Procesando…" : "Confirmar transferencia y activar"}</button>
          <button type="button" className="btn btn-secondary" disabled={busyId === item.id} onClick={() => review(item, "reject")}><XCircle size={15}/> Rechazar solicitud</button>
        </div>
        <p className="muted" style={{ fontSize: 11, margin: 0 }}>Activa solo después de verificar el dinero recibido. La aprobación crea el registro de pago y concede 30 días de acceso.</p>
      </div>
    </article>)}

    <div className="app-card" style={{ marginTop: 20 }}>
      <h2 style={{ fontSize: 17, marginTop: 0 }}>Últimas solicitudes procesadas</h2>
      {!loading && processed.length === 0 ? <p className="muted" style={{ fontSize: 13 }}>Todavía no hay solicitudes procesadas.</p> : processed.slice(0, 15).map((item) => <div key={item.id} style={{ display: "flex", justifyContent: "space-between", gap: 12, borderTop: "1px solid #21364d", padding: "10px 0", fontSize: 12, flexWrap: "wrap" }}><span><strong>{item.email}</strong> · {planNames[item.plan] || item.plan}</span><span style={{ display: "flex", alignItems: "center", gap: 6 }}>{item.status === "approved" ? <CheckCircle2 size={14} color="#4ade80"/> : <Clock3 size={14}/>} {item.status === "approved" ? "Aprobada" : item.status === "rejected" ? "Rechazada" : item.status}</span></div>)}
    </div>
  </div>;
}
