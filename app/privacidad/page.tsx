import Link from "next/link";
export const metadata = { title: "Política de privacidad" };
export default function PrivacyPage() {
  return <main className="form-page"><div className="container" style={{maxWidth:850}}><Link href="/" className="muted">← Volver a OfertaTI</Link><div className="form-card" style={{marginTop:20}}>
    <h1 style={{fontSize:34}}>Política de privacidad</h1><p>Versión inicial para revisión antes del lanzamiento comercial · 2 de diciembre de 2026.</p>
    <div className="notice">Pendiente de completar antes de publicar: razón social del responsable, RUT, domicilio, correo de privacidad y plazos finales de conservación. No habilitar campañas pagadas hasta completar estos datos y revisar el texto con asesoría local.</div>
    <h2>1. Responsable</h2><p>OfertaTI es el nombre de trabajo de una plataforma independiente en desarrollo. La identidad legal del responsable del tratamiento deberá informarse aquí antes de operar comercialmente.</p>
    <h2>2. Datos que se procesan</h2><p>En el diagnóstico gratuito se solicitan correo de trabajo, nombre de empresa, título del proceso, descripción de servicios y experiencia declarada, además del texto extraído del documento que el usuario envía. El sistema conserva el resultado del diagnóstico y un extracto limitado para seguimiento del servicio. No conserva el PDF completo en la versión inicial.</p>
    <h2>3. Finalidades</h2><p>Generar el diagnóstico solicitado, limitar el abuso del formulario, responder consultas relacionadas con el informe, mantener cuentas y perfiles empresariales y mejorar la seguridad y operación técnica.</p>
    <h2>4. Proveedores tecnológicos</h2><p>La aplicación utiliza Supabase para autenticación y almacenamiento, Vercel para alojamiento y la API de OpenAI para procesar el texto remitido. Los datos necesarios para generar el resultado se transmiten a estos proveedores. Antes del lanzamiento deben configurarse sus condiciones de tratamiento, retención y seguridad para el proyecto.</p>
    <h2>5. Seguridad y acceso</h2><p>Las credenciales de servidor se mantienen fuera del navegador. Las tablas de cuentas aplican políticas de seguridad por usuario. Los datos de contacto de clientes potenciales no son públicos.</p>
    <h2>6. Conservación y derechos</h2><p>Los plazos de conservación, mecanismos de acceso, rectificación, eliminación y contacto del titular deberán detallarse al constituir el responsable y antes de recibir clientes.</p>
    <h2>7. Contacto</h2><p>El correo de privacidad se publicará antes de la apertura comercial.</p>
  </div></div></main>;
}
