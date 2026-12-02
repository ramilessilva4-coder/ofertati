import { redirect } from "next/navigation";
import Sidebar from "@/components/app/Sidebar";
import OpportunitiesClient from "@/components/app/OpportunitiesClient";
import { createClient } from "@/lib/supabase/server";
export default async function OpportunitiesPage() {
  const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user) redirect("/login");
  return <div className="app-layout"><Sidebar active="opportunities"/><main className="app-main"><div className="app-header"><div><div className="eyebrow">Mercado Público</div><h1>Oportunidades TI</h1><p className="muted" style={{fontSize:13}}>Encuentra procesos activos relacionados con tecnología y servicios digitales.</p></div></div><div className="app-card"><OpportunitiesClient/></div><p className="muted" style={{fontSize:10,marginTop:18}}>La API es provista por ChileCompra. Confirma siempre la información y los documentos en el portal oficial.</p></main></div>;
}
