import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import pdfParse from "pdf-parse";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { analyzeTender } from "@/lib/ai/analyze";

export const runtime = "nodejs";
export const maxDuration = 60;
const MAX_FILE_BYTES = 5 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const email = String(form.get("email") || "").trim().toLowerCase();
    const company = String(form.get("company") || "").trim();
    const title = String(form.get("title") || "").trim();
    const services = String(form.get("services") || "").trim();
    const experience = String(form.get("experience") || "").trim();
    const pastedText = String(form.get("text") || "").trim();
    const consent = form.get("consent") === "on";
    const file = form.get("file");

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Ingresa un correo válido." }, { status: 400 });
    if (company.length < 2) return NextResponse.json({ error: "Ingresa el nombre de tu empresa." }, { status: 400 });
    if (!consent) return NextResponse.json({ error: "Debes aceptar el tratamiento de datos para generar el diagnóstico." }, { status: 400 });

    const admin = createAdminClient();
    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
    const ipHash = createHash("sha256").update(`${forwarded}:${process.env.PUBLIC_QUOTA_SALT || "ofertati-public-v1"}`).digest("hex");
    const { data: allowed, error: quotaError } = await admin.rpc("consume_public_diagnostic", { p_ip_hash: ipHash, p_max_daily: 2 });
    if (quotaError) throw new Error("El límite de uso gratuito aún no está configurado. Ejecuta el SQL inicial de Supabase.");
    if (!allowed) return NextResponse.json({ error: "Llegaste al límite de 2 diagnósticos gratuitos por día desde esta conexión. Vuelve mañana o crea una cuenta para conocer los planes." }, { status: 429 });

    let tenderText = pastedText;
    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_FILE_BYTES) return NextResponse.json({ error: "El PDF supera el límite de 5 MB." }, { status: 413 });
      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) return NextResponse.json({ error: "Por ahora solo aceptamos archivos PDF." }, { status: 400 });
      const buffer = Buffer.from(await file.arrayBuffer());
      const parsed = await pdfParse(buffer);
      tenderText = [tenderText, parsed.text].filter(Boolean).join("\n\n").trim();
    }

    if (tenderText.length < 500) return NextResponse.json({ error: "No pudimos extraer suficiente texto. Usa un PDF con texto seleccionable o pega al menos 500 caracteres de las bases. Los PDF escaneados aún no tienen OCR." }, { status: 400 });
    if (tenderText.length > 55000) tenderText = tenderText.slice(0, 55000);

    const userClient = await createClient();
    const { data: { user } } = await userClient.auth.getUser();
    let profile: Record<string, string | null> = {};
    if (user) {
      const { data } = await userClient.from("profiles").select("company_name,services,experience").eq("id", user.id).maybeSingle();
      profile = (data || {}) as Record<string, string | null>;
    }

    const report = await analyzeTender({
      tenderText,
      companyName: company || profile.company_name || undefined,
      companyServices: services || profile.services || undefined,
      companyExperience: experience || profile.experience || undefined
    });
    const { error: insertError } = await admin.from("leads").insert({
      contact_email: email,
      company_name: company,
      tender_title: title || "Licitación sin título indicado",
      fit_score: report.fit_score,
      recommendation: report.recommendation,
      result: report,
      source_excerpt: tenderText.slice(0, 1400),
      consented_at: new Date().toISOString()
    });
    if (insertError) throw new Error("El análisis se generó, pero no pudimos guardar el registro del contacto. Revisa la tabla leads en Supabase.");

    // Si el visitante ya inició sesión, guardamos también el informe en su espacio privado.
    if (user) {
      await userClient.from("analyses").insert({
        user_id: user.id,
        title: title || "Licitación sin título indicado",
        fit_score: report.fit_score,
        recommendation: report.recommendation,
        result: report
      });
    }

    return NextResponse.json({ report });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error inesperado.";
    if (message === "MISSING_OPENAI_KEY") return NextResponse.json({ error: "El servicio de análisis todavía no está conectado. Falta configurar OPENAI_API_KEY en Vercel." }, { status: 503 });
    if (message.includes("Supabase") || message.includes("SUPABASE")) return NextResponse.json({ error: "La base de datos todavía no está conectada. Configura Supabase antes de activar el diagnóstico." }, { status: 503 });
    console.error("public-diagnostic-error", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
