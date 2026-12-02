import Link from "next/link";
import { signOut } from "@/app/auth/actions";
import { CreditCard, FileSearch, LayoutDashboard, LogOut, Settings2, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin/access";

export default async function Sidebar({ active = "dashboard" }: { active?: string }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const links = [
    { href: "/app", key: "dashboard", label: "Resumen", icon: LayoutDashboard },
    { href: "/app/oportunidades", key: "opportunities", label: "Oportunidades TI", icon: FileSearch },
    { href: "/app/perfil", key: "profile", label: "Perfil de empresa", icon: Settings2 },
    { href: "/app/plan", key: "plan", label: "Mi plan", icon: CreditCard },
    ...(isAdminEmail(user?.email) ? [{ href: "/admin", key: "admin", label: "Administración", icon: ShieldCheck }] : [])
  ];
  return <aside className="sidebar">
    <Link href="/" className="brand"><span className="brandmark">O</span> OfertaTI</Link>
    <div className="side-links">{links.map(({href,key,label,icon:Icon})=><Link key={key} href={href} className={active===key?"active":""}><span style={{display:"inline-flex",verticalAlign:"middle",marginRight:10}}><Icon size={16}/></span>{label}</Link>)}</div>
    <div style={{borderTop:"1px solid #1b344e",marginTop:30,paddingTop:18}}>
      <div style={{fontSize:10,color:"#70869d",fontWeight:700,letterSpacing:1,margin:"0 12px 10px"}}>CUENTA</div>
      <form action={signOut}><button type="submit" className="btn btn-secondary btn-small" style={{width:"100%",justifyContent:"flex-start"}}><LogOut size={15}/> Cerrar sesión</button></form>
    </div>
    <div style={{position:"absolute",bottom:20,left:28,right:20,fontSize:10,color:"#60778f",lineHeight:1.5}}>OfertaTI · Chile<br/>Datos de licitaciones: Tuwün / ChileCompra</div>
  </aside>;
}
