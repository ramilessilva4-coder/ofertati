import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, FileSearch, Plus, Settings2 } from "lucide-react";
import Sidebar from "@/components/app/Sidebar";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: analyses }] = await Promise.all([
    supabase.from("profiles").select("company_name,services").eq("id", user.id).maybeSingle(),
    supabase.from("analyses").select("id,title,fit_score,recommendation,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(5)
  ]);

  return <div className="app-layout"><Sidebar active="dashboard"/><main className="app-main">
    <div className="app-header"><div><div className="eyebrow">Espacio de proveedor</div><h1>Hola{profile?.company_name ? `, ${profile.company_name}` : ""}</h1><p className="muted" style={{margin:"8px 0 0",fontSize:13}}>Prioriza oportunidades donde tu empresa tenga capacidad real de competir.</p></div><Link href="/analisis-gratis" className="btn btn-primary"><Plus size={16}/> Analizar bases</Link></div>
    <div className="app-grid">
      <div className="app-card app-stat"><span>Perfil de empresa</span><strong style={{fontSize:20}}>{profile?.company_name ? "Configurado" : "Pendiente"}</strong><span>{profile?.company_name ? "Actualiza tus antecedentes cuando cambien" : "Completa tus servicios y experiencia"}</span></div>
      <div className="app-card app-stat"><span>Análisis guardados</span><strong>{analyses?.length ?? 0}</strong><span>Últimos diagnósticos en tu espacio</span></div>
      <div className="app-card app-stat"><span>Oportunidades</span><strong>TI</strong><span>Procesos activos desde Mercado Público</span></div>
    </div>
    {!profile?.company_name && <div className="app-card" style={{marginBottom:18,borderColor:"#416b8d"}}><h2 style={{fontSize:20,margin:"0 0 7px"}}>Configura tu empresa para mejorar el análisis</h2><p className="muted" style={{fontSize:13,lineHeight:1.6}}>Agrega tus servicios, experiencia demostrable, certificaciones y regiones de trabajo. OfertaTI usará esos datos para contrastar las bases con tu capacidad declarada.</p><Link href="/app/perfil" className="btn btn-primary btn-small">Completar perfil <ArrowRight size={14}/></Link></div>}
    <div className="app-card"><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:15,flexWrap:"wrap"}}><div><h2 style={{fontSize:19,margin:"0 0 5px"}}>Tus últimos diagnósticos</h2><p className="muted" style={{fontSize:12,margin:0}}>Los análisis nuevos se guardan automáticamente en tu cuenta.</p></div><Link href="/analisis-gratis" className="muted" style={{fontSize:12}}>Nuevo análisis →</Link></div>
      {analyses?.length ? analyses.map((item:any)=><div key={item.id} className="tender-card" style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:15}}><div><b style={{fontSize:13}}>{item.title || "Análisis sin título"}</b><div className="tender-meta" style={{marginTop:7}}><span>{new Date(item.created_at).toLocaleDateString("es-CL")}</span><span>Compatibilidad: {item.fit_score ?? "—"}/100</span><span>{item.recommendation || "REVIEW"}</span></div></div><span className="pill">Informe</span></div>) : <div className="notice" style={{marginTop:18}}>Todavía no tienes análisis guardados. Puedes realizar un diagnóstico inicial desde la herramienta gratuita. Cuando inicias sesión, los nuevos diagnósticos se guardan automáticamente en tu cuenta.</div>}
    </div>
    <div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:18}}><Link href="/app/oportunidades" className="btn btn-secondary"><FileSearch size={15}/> Explorar oportunidades TI</Link><Link href="/app/perfil" className="btn btn-secondary"><Settings2 size={15}/> Configurar perfil</Link></div>
    <p className="muted" style={{fontSize:10,marginTop:28}}>Las recomendaciones son orientativas. Comprueba siempre el estado, las fechas y los documentos en Mercado Público antes de presentar una oferta.</p>
  </main></div>;
}
