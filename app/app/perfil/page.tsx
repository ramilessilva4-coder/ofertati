import { redirect } from "next/navigation";
import Sidebar from "@/components/app/Sidebar";
import { createClient } from "@/lib/supabase/server";
import { saveCompanyProfile } from "@/app/app/actions";

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{saved?:string;error?:string}> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return <div className="app-layout"><Sidebar active="profile"/><main className="app-main"><div className="app-header"><div><div className="eyebrow">Configuración</div><h1>Perfil de empresa</h1><p className="muted" style={{fontSize:13}}>Cuanto más preciso sea tu perfil, más útil será el contraste con los requisitos.</p></div></div>
    {params.saved && <div className="success" style={{marginBottom:16}}>Perfil actualizado correctamente.</div>}{params.error && <div className="error" style={{marginBottom:16}}>{params.error}</div>}
    <div className="form-card" style={{maxWidth:850}}><form action={saveCompanyProfile}>
      <div className="form-row"><div className="field"><label htmlFor="company_name">Razón social / nombre de empresa *</label><input id="company_name" name="company_name" defaultValue={profile?.company_name || ""} required/></div><div className="field"><label htmlFor="rut">RUT de empresa</label><input id="rut" name="rut" defaultValue={profile?.rut || ""} placeholder="76.123.456-7"/></div></div>
      <div className="field"><label htmlFor="services">Servicios y soluciones que ofrece *</label><textarea id="services" name="services" required defaultValue={profile?.services || ""} placeholder="Desarrollo de software, soporte TI, infraestructura, ciberseguridad, licencias..."/></div>
      <div className="field"><label htmlFor="experience">Experiencia demostrable</label><textarea id="experience" name="experience" defaultValue={profile?.experience || ""} placeholder="Proyectos ejecutados, clientes, años de experiencia, montos o referencias que puedan acreditarse..."/></div>
      <div className="form-row"><div className="field"><label htmlFor="certifications">Certificaciones y acreditaciones</label><textarea id="certifications" name="certifications" defaultValue={profile?.certifications || ""} placeholder="ISO, certificaciones de fabricantes, registros..."/></div><div className="field"><label htmlFor="regions">Regiones donde puede prestar servicios</label><textarea id="regions" name="regions" defaultValue={profile?.regions || ""} placeholder="Todo Chile, Metropolitana, Valparaíso..."/></div></div>
      <div className="notice">Incluye solo antecedentes que tu empresa pueda demostrar documentalmente. No agregues certificaciones ni proyectos que no existan.</div><button type="submit" className="btn btn-primary" style={{marginTop:18}}>Guardar perfil</button>
    </form></div>
  </main></div>;
}
