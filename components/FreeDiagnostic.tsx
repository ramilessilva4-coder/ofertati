"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, FileText, LoaderCircle, UploadCloud } from "lucide-react";
import Link from "next/link";

type Report = {
  fit_score: number;
  recommendation: "GO" | "NO_GO" | "REVIEW";
  headline: string;
  executive_summary: string;
  mandatory_requirements: string[];
  missing_company_evidence: string[];
  risks: { risk: string; severity: "Alta" | "Media" | "Baja"; evidence: string; action: string }[];
  key_dates: { milestone: string; date: string; evidence: string }[];
  required_documents: string[];
  questions_to_clarify: string[];
  confidence_note: string;
};

const list = (items?: string[]) => items?.length ? items : ["No se identificaron elementos suficientes en el texto aportado."];

export default function FreeDiagnostic() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState<Report | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setReport(null);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/public-diagnostico", { method: "POST", body: form });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "No fue posible completar el análisis.");
      setReport(payload.report as Report);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ocurrió un error inesperado.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="form-shell">
      <Link href="/" className="muted" style={{display:"inline-flex",alignItems:"center",gap:7,marginBottom:22,fontSize:13}}><ArrowLeft size={15}/> Volver a OfertaTI</Link>
      <div className="form-card">
        <div className="eyebrow"><span className="dot"/> Diagnóstico inicial gratuito</div>
        <h1>¿Vale la pena disputar esta licitación?</h1>
        <p>Adjunta las bases en PDF o pega el texto. Comparamos los requisitos con la información básica de tu empresa y generamos un primer mapa de riesgos.</p>
        <div className="notice" style={{marginTop:16}}>El documento se procesa para generar el informe y no se conserva completo. El resultado es orientativo: verifica cada hallazgo en las bases oficiales antes de presentar una oferta.</div>
        {!report && <form onSubmit={onSubmit} style={{marginTop:22}}>
          <div className="form-row">
            <div className="field"><label htmlFor="email">Correo de trabajo *</label><input id="email" name="email" type="email" required placeholder="nombre@empresa.cl" autoComplete="email"/></div>
            <div className="field"><label htmlFor="company">Nombre de la empresa *</label><input id="company" name="company" required minLength={2} placeholder="Nombre de tu empresa"/></div>
          </div>
          <div className="field"><label htmlFor="title">Nombre o código de la licitación</label><input id="title" name="title" placeholder="Ej. Servicio de desarrollo de software / ID de Mercado Público"/></div>
          <div className="field"><label htmlFor="services">¿Qué vende tu empresa?</label><input id="services" name="services" placeholder="Ej. desarrollo web, soporte TI, ciberseguridad, licencias..."/></div>
          <div className="field"><label htmlFor="experience">Experiencia que puede acreditar</label><textarea id="experience" name="experience" style={{minHeight:90}} placeholder="Proyectos similares, años de experiencia, certificaciones y referencias verificables..."/></div>
          <div className="field"><label htmlFor="file">Adjuntar bases en PDF (máximo 5 MB)</label><input id="file" name="file" type="file" accept="application/pdf,.pdf"/><small>Recomendado: documento oficial completo, incluyendo anexos y aclaraciones.</small></div>
          <div className="field"><label htmlFor="text">O pegar texto de las bases</label><textarea id="text" name="text" placeholder="Pega aquí el texto de las bases si no tienes el PDF..." style={{minHeight:180}}/></div>
          <div className="field" style={{display:"flex",gridTemplateColumns:"auto 1fr",alignItems:"start",gap:10}}><input id="consent" name="consent" type="checkbox" required style={{width:16,marginTop:3}}/><label htmlFor="consent" style={{fontWeight:400,lineHeight:1.5,color:"#9db0c5"}}>Acepto que OfertaTI procese estos datos para generar el diagnóstico y me contacte por correo respecto al resultado. *</label></div>
          {error && <div className="error" role="alert">{error}</div>}
          <button className="btn btn-primary" type="submit" disabled={busy} style={{width:"100%",marginTop:10,opacity:busy ? 0.7 : 1}}>{busy ? <><LoaderCircle size={16} className="spinner"/> Analizando documento...</> : <>Generar diagnóstico gratuito <ArrowRight size={16}/></>}</button>
          <p style={{fontSize:11,textAlign:"center",marginTop:13}}>El diagnóstico gratuito está limitado para evitar uso automatizado abusivo.</p>
        </form>}

        {report && <div className="report" aria-live="polite">
          <div className="report-top"><div><div className="eyebrow">Diagnóstico generado</div><h2 style={{fontSize:23,margin:"12px 0 5px"}}>{report.headline}</h2><div className="muted" style={{fontSize:12}}>Primera evaluación documental · no es garantía de adjudicación</div></div><div style={{textAlign:"center"}}><div className="score">{report.fit_score}<span style={{fontSize:13,color:"#94a9be"}}>/100</span></div><span className="pill">Compatibilidad</span></div></div>
          <div className={report.recommendation === "GO" ? "success" : report.recommendation === "NO_GO" ? "error" : "notice"} style={{marginTop:18}}>Recomendación preliminar: <strong>{report.recommendation === "GO" ? "GO — avanzar a revisión completa" : report.recommendation === "NO_GO" ? "NO-GO — hay barreras importantes" : "REVISAR — faltan antecedentes"}</strong></div>
          <div className="report-block"><h3>Resumen ejecutivo</h3><p>{report.executive_summary}</p></div>
          <div className="report-block"><h3>Requisitos obligatorios identificados</h3><ul>{list(report.mandatory_requirements).map((item,i)=><li key={i}>{item}</li>)}</ul></div>
          <div className="report-block"><h3>Riesgos y acciones</h3>{report.risks?.length ? report.risks.map((risk,i)=><div className="report-risk" key={i}><strong>{risk.severity} · {risk.risk}</strong><small><b>Evidencia:</b> {risk.evidence}</small><small><b>Acción sugerida:</b> {risk.action}</small></div>) : <p>No se identificaron riesgos específicos en el texto procesado.</p>}</div>
          <div className="report-block"><h3>Antecedentes que tu empresa debe acreditar</h3><ul>{list(report.missing_company_evidence).map((item,i)=><li key={i}>{item}</li>)}</ul></div>
          <div className="report-block"><h3>Fechas relevantes</h3><ul>{report.key_dates?.length ? report.key_dates.map((item,i)=><li key={i}><b>{item.milestone}:</b> {item.date} — {item.evidence}</li>) : <li>No se identificaron fechas suficientes.</li>}</ul></div>
          <div className="report-block"><h3>Documentos solicitados</h3><ul>{list(report.required_documents).map((item,i)=><li key={i}>{item}</li>)}</ul></div>
          <div className="report-block"><h3>Preguntas que conviene aclarar</h3><ul>{list(report.questions_to_clarify).map((item,i)=><li key={i}>{item}</li>)}</ul></div>
          <div className="notice" style={{marginTop:18}}>{report.confidence_note}</div>
          <button className="btn btn-secondary" type="button" style={{width:"100%",marginTop:18}} onClick={()=>setReport(null)}>Analizar otra licitación</button>
          <div style={{textAlign:"center",marginTop:17,fontSize:12,color:"#a4b8cb"}}>¿Quieres conservar tus análisis, configurar el perfil de empresa y monitorear oportunidades? <Link href="/login" style={{color:"#70e8bc",fontWeight:700}}>Crea tu cuenta</Link></div>
        </div>}
      </div>
    </div>
  );
}
