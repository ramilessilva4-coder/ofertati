"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function saveCompanyProfile(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const row = {
    id: user.id,
    company_name: String(formData.get("company_name") || "").trim(),
    rut: String(formData.get("rut") || "").trim(),
    services: String(formData.get("services") || "").trim(),
    experience: String(formData.get("experience") || "").trim(),
    certifications: String(formData.get("certifications") || "").trim(),
    regions: String(formData.get("regions") || "").trim(),
    updated_at: new Date().toISOString()
  };
  const { error } = await supabase.from("profiles").upsert(row);
  if (error) redirect(`/app/perfil?error=${encodeURIComponent(error.message)}`);
  redirect("/app/perfil?saved=1");
}
