import Link from "next/link";
export const metadata = { title: "Términos de servicio" };
export default function TermsPage() {
  return <main className="form-page"><div className="container" style={{maxWidth:850}}><Link href="/" className="muted">← Volver a OfertaTI</Link><div className="form-card" style={{marginTop:20}}>
    <h1 style={{fontSize:34}}>Términos de servicio</h1><p>Versión preliminar para etapa piloto · 2 de diciembre de 2026.</p>
    <div className="notice">Estos términos no sustituyen la revisión jurídica ni identifican todavía al responsable legal. Completar razón social, RUT, domicilio, correo y jurisdicción antes de habilitar pagos.</div>
    <h2>1. Descripción del servicio</h2><p>OfertaTI es una herramienta de apoyo para proveedores de software y servicios TI que participan en procesos de contratación pública en Chile. Puede analizar documentos, estructurar requisitos y riesgos y mostrar datos de licitaciones disponibles mediante fuentes públicas.</p>
    <h2>2. Carácter orientativo</h2><p>Los resultados generados por IA pueden ser inexactos, incompletos o no reflejar modificaciones posteriores de las bases. La puntuación de compatibilidad es una heurística y no representa una probabilidad estadística de adjudicación. El usuario debe verificar toda conclusión, fecha, requisito y documento en la fuente oficial y mantener responsabilidad sobre su oferta.</p>
    <h2>3. Sin garantía de adjudicación</h2><p>OfertaTI no garantiza que una empresa sea admisible, competitiva o adjudicada. No sustituye asesoría legal, tributaria, técnica ni de compras públicas.</p>
    <h2>4. Documentos y datos</h2><p>El usuario declara que tiene derecho a enviar los documentos y antecedentes que utiliza. No debe cargar información clasificada, secretos comerciales de terceros ni datos personales innecesarios. La plataforma debe utilizarse conforme a las condiciones de sus proveedores de infraestructura y las políticas de ChileCompra.</p>
    <h2>5. Fuente oficial</h2><p>Los datos de oportunidades que procedan de Mercado Público se atribuirán a ChileCompra. La disponibilidad de la API puede cambiar y depende de los límites y políticas que ChileCompra establezca.</p>
    <h2>6. Planes y pagos</h2><p>Los precios que aparecen en esta versión son valores propuestos para validación. No hay cobros ni suscripciones activas. Las condiciones de pago y cancelación se publicarán antes de integrar un medio de pago.</p>
    <h2>7. Uso aceptable</h2><p>No se permite abusar de la API, automatizar solicitudes fuera de los límites aplicables, interferir con la plataforma ni utilizar los informes para engañar a organismos compradores.</p>
    <h2>8. Contacto</h2><p>La identidad del proveedor y su canal formal de contacto se publicarán antes de la apertura comercial.</p>
  </div></div></main>;
}
