import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Sidebar from "@/components/app/Sidebar";
import WhatsAppPlanButton from "@/components/app/WhatsAppPlanButton";
import { PLAN_CATALOG } from "@/lib/billing/plans";

export default async function PlanPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: subscription, error: subscriptionError }, { data: requests }] = await Promise.all([
    supabase.from("subscriptions").select("plan,status,starts_at,current_period_end,payment_method").eq("user_id", user.id).maybeSingle(),
    supabase.from("subscription_requests").select("plan,status,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(3)
  ]);

  const currentPlan = subscription?.plan && subscription.plan in PLAN_CATALOG ? PLAN_CATALOG[subscription.plan as keyof typeof PLAN_CATALOG] : null;
  const active = subscription?.status === "active" && (!subscription.current_period_end || new Date(subscription.current_period_end) > new Date());
  const planName = active ? currentPlan?.name || "Plan activo" : "Gratuito";

  return <div className="app-layout"><Sidebar active="plan"/><main className="app-main">
    <div className="app-header"><div><div className="eyebrow">Cuenta y facturación</div><h1>Mi plan</h1><p className="muted" style={{fontSize:13}}>Contrata por WhatsApp y paga mediante transferencia bancaria. El equipo OfertaTI activa el servicio al confirmar el pago.</p></div></div>
    {subscriptionError && <div className="notice" style={{marginBottom:16}}>El módulo de suscripciones todavía no está inicializado. Ejecuta el archivo `supabase/SETUP_FINAL.sql` en Supabase SQL Editor.</div>}
    <div className="app-card" style={{marginBottom:18}}><div className="eyebrow">Plan actual</div><h2 style={{fontSize:25,margin:"8px 0"}}>{planName}</h2><p className="muted" style={{fontSize:13}}>Estado: {active ? "Activo" : subscription?.status === "pending" ? "Pendiente de confirmación" : "Sin suscripción activa"}</p>
      {active && subscription?.current_period_end && <p className="muted" style={{fontSize:12}}>Vigente hasta {new Date(subscription.current_period_end).toLocaleDateString("es-CL")}.</p>}
      {!active && <p className="muted" style={{fontSize:12}}>Puedes solicitar un plan abajo. Tu acceso se actualizará cuando confirmemos la transferencia.</p>}
    </div>
    <div className="app-grid" style={{gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))"}}>
      {Object.entries(PLAN_CATALOG).map(([code, plan]) => <div className="app-card" key={code}>
        <div className="eyebrow">{plan.name}</div><h2 style={{fontSize:25,margin:"8px 0"}}>{plan.priceLabel}</h2><p className="muted" style={{fontSize:13,minHeight:48}}>{plan.description}</p>
        <WhatsAppPlanButton plan={code as keyof typeof PLAN_CATALOG}/>
      </div>)}
    </div>
    <div className="app-card" style={{marginTop:18}}><h2 style={{fontSize:18,marginTop:0}}>Solicitudes recientes</h2>
      {requests?.length ? requests.map((item, index) => <div key={`${item.created_at}-${index}`} className="tender-card"><strong>{PLAN_CATALOG[item.plan as keyof typeof PLAN_CATALOG]?.name || item.plan}</strong><div className="tender-meta"><span>{item.status === "pending" ? "Esperando transferencia/confirmación" : item.status}</span><span>{new Date(item.created_at).toLocaleDateString("es-CL")}</span></div></div>) : <p className="muted" style={{fontSize:13}}>Todavía no tienes solicitudes de suscripción registradas.</p>}
    </div>
    <div className="notice" style={{marginTop:18}}>Por seguridad, OfertaTI nunca solicita tu contraseña bancaria ni códigos de autenticación. Realiza transferencias únicamente a los datos de beneficiario que confirmes directamente con el canal oficial de OfertaTI.</div>
  </main></div>;
}
