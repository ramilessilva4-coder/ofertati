import type { PublicTender } from "./types";

type Raw = Record<string, unknown>;

const text = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const first = (obj: Raw, keys: string[]) => {
  for (const key of keys) {
    if (obj[key] !== undefined && obj[key] !== null && obj[key] !== "") return obj[key];
  }
  return null;
};

function extractList(payload: Raw): Raw[] {
  const list = payload.Listado ?? payload.listado ?? payload.TenderList ?? payload.tenders;
  if (Array.isArray(list)) return list as Raw[];
  if (list && typeof list === "object") return [list as Raw];
  return [];
}

function mapTender(row: Raw): PublicTender {
  const code = text(first(row, ["CodigoExterno", "Codigo", "codigo", "ExternalCode"]));
  const title = text(first(row, ["Nombre", "NombreLicitacion", "Titulo", "title"]));
  const buyerObject = (first(row, ["Comprador", "comprador"]) || {}) as Raw;
  const buyer = text(first(buyerObject, ["NombreOrganismo", "Nombre", "organismo"]) ?? first(row, ["NombreOrganismo", "CompradorNombre"]) ?? "Organismo público");
  const amountRaw = first(row, ["MontoEstimado", "Monto", "estimatedAmount"]);
  const closeDate = text(first(row, ["FechaCierre", "FechaCierreOfertas", "closeDate"]));
  const status = text(first(row, ["Estado", "CodigoEstado", "estado"]) ?? "Publicada");
  const baseUrl = code ? `https://www.mercadopublico.cl/Procurement/Modules/RFB/DetailsAcquisition.aspx?id=${encodeURIComponent(code)}` : "https://www.mercadopublico.cl";
  const amount = amountRaw === null ? null : Number(String(amountRaw).replace(/[^0-9,.-]/g, "").replace(/\./g, "").replace(",", "."));

  return {
    code: code || "Código no informado",
    title: title || "Licitación sin título disponible",
    status,
    buyer,
    closeDate: closeDate || null,
    estimatedAmount: Number.isFinite(amount) ? amount : null,
    currency: text(first(row, ["UnidadMonetaria", "Moneda"])) || null,
    description: text(first(row, ["Descripcion", "Descripción", "description"])),
    sourceUrl: baseUrl,
    type: text(first(row, ["CodigoTipo", "Tipo", "TipoLicitacion"])) || null
  };
}

export async function getActiveTenders(): Promise<PublicTender[]> {
  const ticket = process.env.MERCADOPUBLICO_TICKET;
  if (!ticket) throw new Error("MISSING_TICKET");

  const url = new URL("https://api.mercadopublico.cl/servicios/v1/publico/licitaciones.json");
  url.searchParams.set("estado", "activas");
  url.searchParams.set("ticket", ticket);

  const response = await fetch(url.toString(), {
    headers: { Accept: "application/json" },
    next: { revalidate: 900 }
  });

  if (!response.ok) throw new Error(`MERCADOPUBLICO_${response.status}`);
  const data = (await response.json()) as Raw;
  const list = extractList(data);
  return list.map(mapTender);
}

export function isTechnologyTender(tender: PublicTender) {
  const value = `${tender.title} ${tender.description}`.toLowerCase();
  const terms = [
    "software", "informática", "informatica", "sistema", "desarrollo", "programación",
    "programacion", "tecnología", "tecnologia", "soporte ti", "servicio ti", "licencia",
    "ciberseguridad", "cloud", "nube", "hosting", "servidor", "base de datos", "aplicación", "aplicacion"
  ];
  return terms.some((term) => value.includes(term));
}
