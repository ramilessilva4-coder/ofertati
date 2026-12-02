import type { Metadata } from "next";
import FreeDiagnostic from "@/components/FreeDiagnostic";
export const metadata: Metadata = { title: "Analiza una licitación gratis", description: "Sube las bases de una licitación pública y recibe una primera evaluación de requisitos, riesgos y compatibilidad." };
export default function FreeAnalysisPage() { return <main className="form-page"><div className="container"><FreeDiagnostic/></div></main>; }
