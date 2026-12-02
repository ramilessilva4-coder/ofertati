import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdminEmail } from "@/lib/admin/access";

export const runtime = "nodejs";

async function requireAdmin() {
  const sessionClient = await createClient();
  const { data: { user } } = await sessionClient.auth.getUser();
  if (!user || !isAdminEmail(user.email)) return { user: null, response: NextResponse.json({ error: "No autorizado." }, { status: 403 }) };
  return { user, response: null };
}

export async function GET() {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const admin = createAdminClient();
    const { data: requests, error } = await admin
      .from("subscription_requests")
      .select("id,user_id,plan,price_uf,payment_method,status,created_at,handled_at,admin_note")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw error;

    const userIds = [...new Set((requests || []).map((item) => item.user_id))];
    let profiles: Array<{ id: string; company_name: string | null; rut: string | null }> = [];
    if (userIds.length) {
      const { data, error: profileError } = await admin.from("profiles").select("id,company_name,rut").in("id", userIds);
      if (profileError) console.error("admin-profile-lookup", profileError.message);
      profiles = (data || []) as Array<{ id: string; company_name: string | null; rut: string | null }>;
    }
    const userResults = await Promise.all(userIds.map(async (id) => {
      const result = await admin.auth.admin.getUserById(id);
      return { id, email: result.data.user?.email || "", error: result.error?.message || null };
    }));

    const profileById = new Map<string, { id: string; company_name: string | null; rut: string | null }>(
      (profiles || []).map((profile) => [profile.id, profile] as const)
    );
    const emailById = new Map<string, string>(userResults.map((item) => [item.id, item.email] as const));
    return NextResponse.json({
      requests: (requests || []).map((item) => ({
        ...item,
        email: emailById.get(item.user_id) || "Email no disponible",
        company: profileById.get(item.user_id)?.company_name || "Empresa sin configurar",
        rut: profileById.get(item.user_id)?.rut || ""
      }))
    });
  } catch (error) {
    console.error("admin-requests-load", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "No pudimos cargar las solicitudes. Comprueba que la migración administrativa esté aplicada." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  let body: { requestId?: string; action?: string; note?: string; bankReference?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 }); }

  const requestId = (body.requestId || "").trim();
  const action = body.action;
  const note = (body.note || "").trim().slice(0, 1000);
  const bankReference = (body.bankReference || "").trim().slice(0, 120);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)) {
    return NextResponse.json({ error: "Código de solicitud inválido." }, { status: 400 });
  }
  if (action !== "approve" && action !== "reject") return NextResponse.json({ error: "Acción no válida." }, { status: 400 });
  if (action === "approve" && !bankReference && !note) {
    return NextResponse.json({ error: "Registra una referencia de transferencia o una nota de verificación antes de activar el plan." }, { status: 400 });
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin.rpc("admin_review_subscription_request", {
      p_request_id: requestId,
      p_action: action,
      p_admin_email: auth.user!.email!,
      p_admin_note: note || null,
      p_bank_reference: bankReference || null
    });
    if (error) throw error;
    if (data && data.ok === false) return NextResponse.json({ error: data.error || "No fue posible procesar la solicitud." }, { status: 409 });
    return NextResponse.json({ ok: true, result: data });
  } catch (error) {
    console.error("admin-review-request", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "No pudimos actualizar la solicitud. Revisa que la migración de administración esté aplicada." }, { status: 503 });
  }
}
