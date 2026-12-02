export type Diagnostic = {
  fit_score: number;
  recommendation: "GO" | "NO_GO" | "REVIEW";
  headline: string;
  executive_summary: string;
  mandatory_requirements: string[];
  missing_company_evidence: string[];
  risks: { risk: string; severity: "Alta" | "Media" | "Baja"; evidence: string; action: string }[];
  key_dates: { milestone: string; date: string; evidence: string }[];
  required_documents: string[];
  questions_to_clarify: string[];
  confidence_note: string;
};

const SYSTEM_PROMPT = `Eres un analista senior de licitaciones públicas chilenas especializado en proveedores de tecnología, software, desarrollo y servicios TI. Analiza exclusivamente el contenido aportado. No inventes requisitos, fechas, montos, criterios ni citas. Si un dato no está en el texto, escribe "No identificado en el documento". Cada requisito y riesgo debe incluir evidencia textual breve o sección/página si existe. Distingue requisitos obligatorios de deseables. No des asesoría jurídica ni garantices adjudicación. La puntuación es una heurística de compatibilidad documental, no probabilidad estadística de ganar. Debes responder SOLO JSON válido con la estructura solicitada.`;

export async function analyzeTender(input: {
  tenderText: string;
  companyName?: string;
  companyServices?: string;
  companyExperience?: string;
}) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("MISSING_OPENAI_KEY");

  const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";
  const companyContext = [
    `Empresa: ${input.companyName || "No informada"}`,
    `Servicios: ${input.companyServices || "No informados"}`,
    `Experiencia: ${input.companyExperience || "No informada"}`
  ].join("\n");

  const schema = {
    type: "object",
    additionalProperties: false,
    properties: {
      fit_score: { type: "integer", minimum: 0, maximum: 100 },
      recommendation: { type: "string", enum: ["GO", "NO_GO", "REVIEW"] },
      headline: { type: "string" },
      executive_summary: { type: "string" },
      mandatory_requirements: { type: "array", items: { type: "string" } },
      missing_company_evidence: { type: "array", items: { type: "string" } },
      risks: {
        type: "array",
        items: {
          type: "object", additionalProperties: false,
          properties: {
            risk: { type: "string" }, severity: { type: "string", enum: ["Alta", "Media", "Baja"] },
            evidence: { type: "string" }, action: { type: "string" }
          }, required: ["risk", "severity", "evidence", "action"]
        }
      },
      key_dates: {
        type: "array",
        items: {
          type: "object", additionalProperties: false,
          properties: { milestone: { type: "string" }, date: { type: "string" }, evidence: { type: "string" } },
          required: ["milestone", "date", "evidence"]
        }
      },
      required_documents: { type: "array", items: { type: "string" } },
      questions_to_clarify: { type: "array", items: { type: "string" } },
      confidence_note: { type: "string" }
    },
    required: ["fit_score", "recommendation", "headline", "executive_summary", "mandatory_requirements", "missing_company_evidence", "risks", "key_dates", "required_documents", "questions_to_clarify", "confidence_note"]
  };

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      temperature: 0.1,
      response_format: { type: "json_schema", json_schema: { name: "licitacion_diagnostico", strict: true, schema } },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `PERFIL DEL PROVEEDOR\n${companyContext}\n\nDOCUMENTO DE LICITACIÓN\n${input.tenderText.slice(0, 55000)}\n\nDevuelve el diagnóstico estructurado. Cita la evidencia disponible y marca explícitamente lo no identificado.` }
      ]
    })
  });

  const payload = await response.json();
  if (!response.ok) {
    const detail = payload?.error?.message || "No fue posible analizar el documento.";
    throw new Error(detail);
  }

  const content = payload?.choices?.[0]?.message?.content;
  if (!content) throw new Error("La IA no devolvió un diagnóstico válido.");
  const parsed = JSON.parse(content) as Diagnostic;
  parsed.fit_score = Math.max(0, Math.min(100, Number(parsed.fit_score) || 0));
  return parsed;
}
