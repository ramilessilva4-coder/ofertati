import { redirect } from "next/navigation";
import Sidebar from "@/components/app/Sidebar";
import OpportunitiesClient from "@/components/app/OpportunitiesClient";
import { createClient } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export default async function OpportunitiesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return <div className="app-layout"><Sidebar active="opportunities"/><main className="app-main"><div className="app-header"><div><div className="eyebrow">Mercado Público · datos públicos</div><h1>Oportunidades TI</h1><p className="muted" style={{fontSize:13}}>Descubre licitaciones publicadas de tecnología y servicios digitales. Cada resultado muestra la fecha del snapshot usado y un acceso al buscador oficial.</p></div></div><div className="app-card"><OpportunitiesClient/></div><p className="muted" style={{fontSize:10,marginTop:18}}>Datos atribuidos a Tuwün (CC BY 4.0), basados en fuentes de ChileCompra. OfertaTI es independiente y no está afiliado a ChileCompra. Verifica siempre el estado vigente en el portal oficial.</p></main></div>;
}
