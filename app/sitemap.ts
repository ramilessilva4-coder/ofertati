import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://ofertati.vercel.app";
  const paths = ["", "/analisis-gratis", "/recursos", "/recursos/analizar-licitacion-publica", "/recursos/proveedores-ti", "/privacidad", "/terminos"];
  return paths.map((path) => ({ url: `${base}${path}`, lastModified: new Date(), changeFrequency: path.startsWith("/recursos") ? "monthly" : "weekly", priority: path === "" ? 1 : path === "/analisis-gratis" ? 0.9 : 0.65 }));
}
