import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "OfertaTI | Inteligencia para vender tecnología al Estado",
    template: "%s | OfertaTI"
  },
  description: "Analiza licitaciones públicas de tecnología en Chile. Detecta requisitos, riesgos y documentos antes de invertir tiempo en una propuesta.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://ofertati.vercel.app"),
  openGraph: {
    title: "OfertaTI — Decide mejor qué licitaciones de TI disputar",
    description: "Análisis de bases, requisitos y riesgos para proveedores de software y servicios TI en Chile.",
    type: "website",
    locale: "es_CL"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-CL">
      <body>{children}</body>
    </html>
  );
}
