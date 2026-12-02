import { inflateRawSync } from "node:zlib";
import { createAdminClient } from "@/lib/supabase/admin";

const CATALOG_URL = "https://twun.cl/archivo/datos/compras-licitaciones";
const DATASET_DOWNLOAD = (version: number) => `https://twun.cl/api/public/datasets/compras-licitaciones/v${version}/descargar`;
const TECH_TERMS = [
  "software", "informatica", "computacion", "computador", "computadores", "computacional", "sistema informatico",
  "sistemas informaticos", "desarrollo de software", "desarrollo de sistemas", "programacion", "tecnologia",
  "tecnologias de la informacion", "servicios ti", "soporte ti", "soporte informatico", "mesa de ayuda",
  "ciberseguridad", "seguridad informatica", "licencia", "licencias", "cloud", "nube", "hosting", "servidor",
  "servidores", "base de datos", "aplicacion", "plataforma digital", "infraestructura tecnologica", "redes de datos",
  "telecomunicaciones", "digitalizacion", "automatizacion", "inteligencia artificial", "mantencion informatica",
  "mantencion de sistemas", "equipos computacionales", "servicio informatico", "servicios informaticos", "web",
  "plataforma web", "datos", "conectividad", "impresora", "impresoras", "equipamiento tecnologico"
];

type CsvRecord = Record<string, string>;
type OpportunityRow = {
  codigo_externo: string; nombre: string; codigo_estado: number; tipo: string | null;
  nombre_organismo: string | null; nombre_unidad: string | null; region_unidad: string | null;
  monto_estimado: number | null; moneda: string | null; estimacion: number | null; visibilidad_monto: number | null; fecha_publicacion: string | null; fecha_cierre: string;
  periodo: string | null; actualizado_en: string | null; snapshot_version: string; source_url: string;
};

function parseCsv(csv: string, onRecord: (record: CsvRecord) => void) {
  let row: string[] = [], field = "", quoted = false;
  const headers: string[] = [];
  let headerDone = false;
  const pushField = () => { row.push(field); field = ""; };
  const pushRow = () => {
    pushField();
    if (!headerDone) { headers.push(...row.map((v) => v.trim().replace(/^\uFEFF/, ""))); headerDone = true; }
    else if (row.some((value) => value.length)) {
      const record: CsvRecord = {};
      headers.forEach((header, index) => { record[header] = row[index] ?? ""; });
      onRecord(record);
    }
    row = [];
  };

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];
    if (quoted) {
      if (char === '"' && csv[i + 1] === '"') { field += '"'; i++; }
      else if (char === '"') quoted = false;
      else field += char;
      continue;
    }
    if (char === '"' && field.length === 0) quoted = true;
    else if (char === ",") pushField();
    else if (char === "\n") pushRow();
    else if (char !== "\r") field += char;
  }
  if (field.length || row.length) pushRow();
  if (!headerDone || !["codigo_externo", "codigo_estado", "nombre", "fecha_cierre", "estimacion", "visibilidad_monto"].every((name) => headers.includes(name))) {
    throw new Error("TWUN_CSV_SCHEMA_UNRECOGNIZED");
  }
}

function unzipCsv(zip: Buffer): string {
  // ZIP central directory: find the end-of-central-directory record.
  let eocd = -1;
  for (let i = zip.length - 22; i >= Math.max(0, zip.length - 65558); i--) {
    if (zip.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("TWUN_ZIP_INVALID");
  const entries = zip.readUInt16LE(eocd + 10);
  let cursor = zip.readUInt32LE(eocd + 16);
  for (let i = 0; i < entries; i++) {
    if (zip.readUInt32LE(cursor) !== 0x02014b50) throw new Error("TWUN_ZIP_CENTRAL_DIRECTORY_INVALID");
    const method = zip.readUInt16LE(cursor + 10);
    const compressedSize = zip.readUInt32LE(cursor + 20);
    const uncompressedSize = zip.readUInt32LE(cursor + 24);
    const nameLength = zip.readUInt16LE(cursor + 28);
    const extraLength = zip.readUInt16LE(cursor + 30);
    const commentLength = zip.readUInt16LE(cursor + 32);
    const localOffset = zip.readUInt32LE(cursor + 42);
    const name = zip.toString("utf8", cursor + 46, cursor + 46 + nameLength);
    cursor += 46 + nameLength + extraLength + commentLength;
    if (!name.toLowerCase().endsWith("licitaciones.csv")) continue;
    if (zip.readUInt32LE(localOffset) !== 0x04034b50) throw new Error("TWUN_ZIP_LOCAL_HEADER_INVALID");
    const localNameLength = zip.readUInt16LE(localOffset + 26);
    const localExtraLength = zip.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + localNameLength + localExtraLength;
    const compressed = zip.subarray(dataStart, dataStart + compressedSize);
    const output = method === 0 ? Buffer.from(compressed) : method === 8 ? inflateRawSync(compressed) : null;
    if (!output || output.length !== uncompressedSize) throw new Error("TWUN_CSV_DECOMPRESSION_FAILED");
    return output.toString("utf8");
  }
  throw new Error("TWUN_CSV_NOT_FOUND_IN_ZIP");
}

function chileLocalNow(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Santiago", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}:${values.second}`;
}

function normalizeText(value: string) {
  return (value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function toAmount(value: string): number | null {
  const v = (value || "").trim();
  if (!v) return null;
  const parsed = Number(v.replace(/\s/g, "").replace(/\.(?=\d{3}(?:\D|$))/g, "").replace(",", "."));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function parseDateFromCatalog(html: string, version: number): string | null {
  const text = html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&middot;|&#183;/g, "·").replace(/&ndash;/g, "–").replace(/\s+/g, " ");
  const escaped = String(version).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = text.match(new RegExp(String.raw`v${escaped}\s*[·|–-]\s*(\d{1,2})\s+(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)\w*\s+(\d{4})`, "i"));
  if (!match) return null;
  const months: Record<string, string> = { ene: "01", feb: "02", mar: "03", abr: "04", may: "05", jun: "06", jul: "07", ago: "08", sep: "09", oct: "10", nov: "11", dic: "12" };
  return `${match[3]}-${months[match[2].slice(0, 3).toLowerCase()]}-${match[1].padStart(2, "0")}`;
}

async function discoverDataset() {
  const pinned = Number(process.env.TWUN_DATASET_VERSION || 0);
  try {
    const response = await fetch(CATALOG_URL, { cache: "no-store", signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error(`TWUN_CATALOG_${response.status}`);
    const html = await response.text();
    const matches = [...html.matchAll(/compras-licitaciones\/v(\d+)/g)].map((match) => Number(match[1])).filter(Number.isFinite);
    const version = pinned || Math.max(17, ...(matches.length ? matches : [17]));
    const publishedAt = process.env.TWUN_DATASET_PUBLISHED_AT || parseDateFromCatalog(html, version) || (version === 17 ? "2026-11-30" : null);
    return { version, publishedAt };
  } catch (error) {
    if (pinned) return { version: pinned, publishedAt: process.env.TWUN_DATASET_PUBLISHED_AT || null };
    // Last verified public release as of 2026-12-02. The UI shows this publication date and
    // always reminds users to verify the status on the official procurement portal.
    console.warn("twun-catalog-discovery-fallback", error instanceof Error ? error.message : error);
    return { version: 17, publishedAt: "2026-11-30" };
  }
}

function buildOfficialSearchUrl(_code: string) {
  // The portal's individual ficha uses an opaque `qs` token; an external code cannot
  // safely be transformed into it. Open its public search page and keep the code visible.
  return "https://www.mercadopublico.cl/BuscarLicitacion?IsFirstTableDesign=True";
}

export async function refreshPublicOpportunities(force = false) {
  const dataset = await discoverDataset();
  const admin = createAdminClient();
  const { data: currentFeed, error: currentFeedError } = await admin
    .from("opportunity_feed_state")
    .select("current_snapshot_version,record_count,source_published_records")
    .eq("id", 1)
    .maybeSingle();
  if (currentFeedError) throw new Error(`SUPABASE_FEED_STATE_READ:${currentFeedError.message}`);
  if (!force && currentFeed?.current_snapshot_version === String(dataset.version)) {
    return {
      version: dataset.version,
      publishedAt: dataset.publishedAt,
      count: currentFeed.record_count || 0,
      publishedOpen: currentFeed.source_published_records || 0,
      technologyCount: currentFeed.record_count || 0,
      unchanged: true,
      published: { ok: true, unchanged: true }
    };
  }
  const response = await fetch(DATASET_DOWNLOAD(dataset.version), {
    headers: { Accept: "application/zip, application/octet-stream" },
    cache: "no-store", signal: AbortSignal.timeout(55000)
  });
  if (!response.ok) throw new Error(`TWUN_DOWNLOAD_${response.status}`);
  const declaredSize = Number(response.headers.get("content-length") || 0);
  if (declaredSize > 15 * 1024 * 1024) throw new Error("TWUN_ZIP_TOO_LARGE");
  const zip = Buffer.from(await response.arrayBuffer());
  if (zip.length > 15 * 1024 * 1024) throw new Error("TWUN_ZIP_TOO_LARGE");
  const csv = unzipCsv(zip);
  const now = chileLocalNow();
  const records: OpportunityRow[] = [];
  let publishedOpen = 0;
  let technologyCount = 0;

  parseCsv(csv, (row) => {
    if (row.codigo_estado !== "5") return; // Tuwün mide el código 5 como publicada en una muestra de la API; el código es opaco, no una glosa oficial exhaustiva.
    publishedOpen++;
    const closeAt = (row.fecha_cierre || "").trim().replace(" ", "T");
    if (!closeAt || closeAt.slice(0, 19) <= now) return;
    const text = normalizeText(`${row.nombre || ""} ${row.nombre_unidad || ""} ${row.nombre_organismo || ""}`);
    if (!TECH_TERMS.some((term) => text.includes(term))) return;
    technologyCount++;
    if (!row.codigo_externo || !row.nombre) return;
    const parsedEstimation = row.estimacion ? Number(row.estimacion) : NaN;
    const parsedVisibility = row.visibilidad_monto ? Number(row.visibilidad_monto) : NaN;
    const estimationCode = Number.isInteger(parsedEstimation) ? parsedEstimation : null;
    const visibilityCode = Number.isInteger(parsedVisibility) ? parsedVisibility : null;
    const amountIsUsable = visibilityCode === 1 && (estimationCode === 1 || estimationCode === 2);
    records.push({
      codigo_externo: row.codigo_externo,
      nombre: row.nombre,
      codigo_estado: 5,
      tipo: row.tipo || null,
      nombre_organismo: row.nombre_organismo || null,
      nombre_unidad: row.nombre_unidad || null,
      region_unidad: row.region_unidad || null,
      monto_estimado: amountIsUsable ? toAmount(row.monto_estimado || "") : null,
      moneda: row.moneda || null,
      estimacion: estimationCode,
      visibilidad_monto: visibilityCode,
      fecha_publicacion: row.fecha_publicacion || null,
      fecha_cierre: closeAt,
      periodo: row.periodo || null,
      actualizado_en: row.actualizado_en || null,
      snapshot_version: String(dataset.version),
      source_url: buildOfficialSearchUrl(row.codigo_externo)
    });
  });

  if (publishedOpen === 0) throw new Error("TWUN_NO_PUBLISHED_RECORDS_IN_SNAPSHOT");
  // A version is an immutable source snapshot, but the set of not-yet-closed tenders shrinks each day.
  // Clear that version from staging before importing so expired rows are not retained on a same-version re-sync.
  const { error: clearStageError } = await admin.from("market_opportunities_stage").delete().eq("snapshot_version", String(dataset.version));
  if (clearStageError) throw new Error(`SUPABASE_STAGE_CLEAR:${clearStageError.message}`);
  for (let offset = 0; offset < records.length; offset += 400) {
    const batch = records.slice(offset, offset + 400);
    const { error } = await admin.from("market_opportunities_stage").upsert(batch, { onConflict: "codigo_externo,snapshot_version" });
    if (error) throw new Error(`SUPABASE_STAGE_UPSERT:${error.message}`);
  }

  const { data: published, error: publishError } = await admin.rpc("publish_market_opportunities", {
    p_snapshot_version: String(dataset.version),
    p_snapshot_published_at: dataset.publishedAt,
    p_record_count: records.length,
    p_source_published_records: publishedOpen,
    p_synced_at: new Date().toISOString()
  });
  if (publishError) throw new Error(`SUPABASE_PUBLISH:${publishError.message}`);
  return { version: dataset.version, publishedAt: dataset.publishedAt, count: records.length, publishedOpen, technologyCount, published, unchanged: false };
}
