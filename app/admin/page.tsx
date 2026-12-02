import { redirect } from "next/navigation";
import Sidebar from "@/components/app/Sidebar";
import AdminRequestsClient from "@/components/admin/AdminRequestsClient";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin/access";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  if (!isAdminEmail(user.email)) redirect("/app");

  return <div className="app-layout"><Sidebar active="admin"/><main className="app-main">
    <div className="app-header"><div><div className="eyebrow">Administración privada</div><h1>Administración</h1><p className="muted" style={{ fontSize: 13 }}>Solicitudes de pago, activación de planes y mantenimiento del radar de oportunidades.</p></div></div>
    <AdminRequestsClient/>
  </main></div>;
}
