# OfertaTI — MVP de análisis de licitaciones TI (Chile)

OfertaTI es una aplicación Next.js preparada para desplegar en Vercel y usar Supabase como autenticación y base de datos. La primera versión incluye:

- Landing page en español chileno con CTA de diagnóstico gratuito y planes preliminares.
- Diagnóstico público de bases por PDF o texto, con captura de email/empresa.
- Extracción de texto de PDF y análisis estructurado mediante OpenAI API.
- Guardado de prospectos en Supabase (el PDF completo no se conserva).
- Registro/inicio de sesión con Supabase Auth.
- Perfil reutilizable de proveedor TI.
- Panel privado y explorador de licitaciones activas de Mercado Público, filtradas por palabras clave de tecnología.
- SEO inicial: metadata, sitemap, robots y dos guías orgánicas.
- RLS para aislar perfiles e informes por usuario.

> **Estado:** MVP técnico / piloto. Aún no hay pasarela de pago, emails automáticos, alertas programadas, sincronización histórica ni validación comercial. Los precios son hipótesis; el sitio informa que no se cobra al usuario. La instalación no se considera lista para producción hasta completar el QA y los datos legales.

## 1. Requisitos

- Node.js 20.9 o superior.
- Cuenta de Supabase.
- Cuenta de Vercel.
- Clave de API de OpenAI Platform (se factura separadamente del plan ChatGPT).
- Ticket de la API de Mercado Público solicitado por una persona real con ClaveÚnica.

## 2. Preparar Supabase

1. Crea un proyecto nuevo en Supabase.
2. Abre **SQL Editor**.
3. Copia y ejecuta todo el archivo `supabase/schema.sql`.
4. En **Project Settings → API**, copia Project URL, publishable key y la secret key de servidor (formato `sb_secret_...`; si tu proyecto antiguo todavía utiliza `service_role`, también es compatible).
5. En **Authentication → URL Configuration**, agrega como Site URL la URL final de Vercel y como Redirect URL `https://TU-DOMINIO/auth/callback` y `http://localhost:3000/auth/callback` para pruebas locales.
6. Para el piloto, decide si exigir confirmación de email. Si está activa, el usuario debe confirmar su cuenta antes de iniciar sesión.

**Seguridad:** `SUPABASE_SECRET_KEY` solo va en variables de entorno de servidor de Vercel. Nunca debe llevar prefijo `NEXT_PUBLIC_`, quedar en el repositorio ni colocarse en código de navegador. La variable recomendada para proyectos nuevos es `SUPABASE_SECRET_KEY`; el código conserva compatibilidad con `SUPABASE_SERVICE_ROLE_KEY` para proyectos antiguos.

## 3. Solicitar ticket Mercado Público

ChileCompra indica que el acceso a la API requiere un ticket solicitado por una persona usando ClaveÚnica. En la página oficial entra en **Pide tu ticket**, acepta los términos y solicita tu ticket. El ticket es personal, se entrega uno por persona y está sujeto a límites de uso e identificación por IP.

Página oficial: https://www.chilecompra.cl/api/

Configúralo como `MERCADOPUBLICO_TICKET` en Vercel. No lo pegues en archivos públicos ni en el frontend.

## 4. Configurar OpenAI API

1. Crea una API key desde la plataforma de OpenAI.
2. Agrega `OPENAI_API_KEY` como variable de entorno en Vercel.
3. El modelo por defecto es `gpt-4.1-mini`; puedes cambiarlo con `OPENAI_MODEL` si tu cuenta tiene otro modelo aprobado.

La API se factura por uso y no está incluida en una suscripción de ChatGPT.

## 5. Variables de entorno

Copia `.env.example` y rellena los valores localmente en `.env.local` (no subir este archivo a GitHub):

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY=YOUR_SERVER_ONLY_SECRET_KEY
OPENAI_API_KEY=YOUR_OPENAI_API_KEY
OPENAI_MODEL=gpt-4.1-mini
MERCADOPUBLICO_TICKET=YOUR_PERSONAL_TICKET
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

## 6. Ejecutar localmente

```bash
npm install
npm run dev
```

Abre http://localhost:3000.

Antes de probar análisis públicos, confirma que el SQL está aplicado y que `OPENAI_API_KEY`, URL Supabase, clave anon y service role están configuradas.

## 7. Desplegar en Vercel

1. Sube este proyecto a un repositorio privado de GitHub.
2. En Vercel selecciona **Add New → Project** y conecta ese repositorio.
3. Framework: Next.js. Build command: `npm run build`.
4. Añade todas las variables de `.env.example` en **Project → Settings → Environment Variables** para Production (y Preview si quieres pruebas).
5. Pulsa Deploy.
6. Configura el dominio y actualiza `NEXT_PUBLIC_SITE_URL` y las Redirect URLs de Supabase.
7. Haz un nuevo Deploy después de cualquier cambio de variables.

## 8. Pruebas de aceptación antes de cobrar

- Registrar un usuario y confirmar email si corresponde.
- Guardar el perfil de proveedor y comprobar que otro usuario no puede leerlo.
- Subir un PDF con texto seleccionable y verificar que el informe no inventa fechas ni exigencias.
- Probar un PDF escaneado: la primera versión no incluye OCR; se debe explicar al usuario que el documento necesita texto seleccionable.
- Consultar oportunidades tras configurar el ticket de Mercado Público.
- Revisar en Supabase que los prospectos se guardan y que no existe lectura anónima de `leads`.
- Probar el límite de dos diagnósticos gratuitos diarios por IP.
- Confirmar fuente de ChileCompra en las pantallas donde se muestran datos del portal.

## 9. Pendiente antes del lanzamiento comercial

1. Validar con al menos 3 empresas reales que pagarían por el análisis específico de proveedores TI.
2. Completar la razón social, RUT, domicilio, correo de contacto y responsable de datos en los términos y política de privacidad.
3. Revisar legalmente el tratamiento de documentos comerciales y condiciones de la API de ChileCompra.
4. Añadir CAPTCHA/Turnstile y controles antiabuso más fuertes antes de comprar tráfico.
5. Añadir envío de resultados por email y mecanismo de administración de leads.
6. Integrar pasarela de suscripción compatible con Chile, webhooks, cancelaciones y comprobantes. No habilitar cobros hasta probar todos los estados de pago.
7. Implementar OCR para PDFs escaneados, lectura de anexos grandes, chunking y referencias por página.
8. Añadir sincronización programada, alertas, histórico de adjudicaciones y pruebas de calidad sobre licitaciones reales.
9. Confirmar marca y dominio: **OfertaTI es un nombre de trabajo, no una marca registrada ni un dominio verificado**.

## Arquitectura

- Next.js App Router + TypeScript.
- Vercel para hosting y funciones de servidor.
- Supabase Auth + Postgres + Row Level Security.
- OpenAI API para estructurar el diagnóstico.
- API de Mercado Público para oportunidades oficiales, con caché de 15 minutos en la capa fetch de Next.js.

## Límites conocidos

- El explorador consulta licitaciones activas y filtra por texto/keywords de TI; no es todavía un motor semántico ni un sistema de alertas.
- El código de enlace a la ficha usa el identificador externo de la licitación; confirmar la ruta de detalle con una licitación real durante QA.
- No se procesan PDFs escaneados sin capa de texto.
- Los informes son apoyo de lectura y no asesoría legal ni garantía de admisibilidad o adjudicación.
