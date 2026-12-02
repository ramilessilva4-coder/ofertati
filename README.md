# OfertaTI — piloto comercial

OfertaTI ayuda a proveedores de software y servicios TI a descubrir oportunidades de compras públicas chilenas y analizar bases de licitación.

## Cambios de esta versión

- Área privada `/admin` para aprobar o rechazar solicitudes de suscripción después de verificar manualmente una transferencia.
- El acceso administrativo se controla en el servidor mediante una allowlist de emails en `ADMIN_EMAILS`; no basta con ocultar un enlace.
- La aprobación crea un registro de pago manual, activa/renueva 30 días de suscripción y genera una entrada de auditoría.
- El radar ya no necesita un ticket personal de la API REST de Mercado Público para la primera fuente de datos.
- La fuente alternativa es el conjunto público «Licitaciones públicas de Mercado Público» de Tuwün, basado en ChileCompra. Su licencia CC BY 4.0 permite uso comercial con atribución. Se muestra su versión/fecha de snapshot; no se presenta como información en tiempo real.
- Un Cron de Vercel revisa el catálogo una vez al día y publica el snapshot más reciente. El administrador también puede forzar la actualización desde `/admin`.

## Variables nuevas de Vercel

Añade en **Project → Settings → Environment Variables**:

```env
ADMIN_EMAILS=el-email-exacto-de-tu-cuenta@ejemplo.cl
CRON_SECRET=un-secreto-aleatorio-largo
```

`ADMIN_EMAILS` acepta varios emails separados por comas. Deben coincidir con el email de la cuenta que usa Supabase Auth. No uses un email de prueba de un cliente.

Genera `CRON_SECRET` con un generador de contraseñas aleatorias (al menos 32 caracteres). Vercel enviará `Authorization: Bearer <CRON_SECRET>` al Cron. No lo subas a GitHub.

Se mantienen las variables previas de Supabase y OpenAI. `MERCADOPUBLICO_TICKET` ya no es necesario para el radar del snapshot público.

## Actualizar el repositorio

Sube el contenido de este ZIP a la raíz del repositorio `ramilessilva4-coder/ofertati`, reemplazando los archivos homónimos y añadiendo los nuevos. No subas `.env.local` ni ninguna clave.

## Migración Supabase obligatoria

Ejecuta una sola vez este archivo completo después del `schema.sql` inicial:

`supabase/SETUP_FINAL.sql`

Crea:
- `subscription_payments` y `admin_audit_log`;
- función transaccional `admin_review_subscription_request`;
- tablas de staging y publicación del radar;
- función `publish_market_opportunities`;
- políticas que impiden acceso público directo a la información y dejan operaciones privilegiadas solo al servidor.

El archivo reúne las migraciones de facturación manual, administración y radar; corrige el orden de creación de la tabla de suscripciones antes de sus índices y puede volver a ejecutarse si una carga anterior falló parcialmente. Ejecútalo en SQL Editor y revisa que termine sin errores.

## Cómo aprobar una transferencia

1. El cliente inicia sesión y va a **Mi plan**.
2. Elige el plan; OfertaTI registra `pending` y abre WhatsApp con el código de solicitud.
3. Comprueba en tu cuenta bancaria que el dinero llegó. No te bases en un comprobante enviado por el cliente.
4. Entra al OfertaTI con el email incluido en `ADMIN_EMAILS`.
5. Abre **Administración** (o `/admin`).
6. En la solicitud correspondiente, añade la referencia bancaria o una nota de verificación y pulsa **Confirmar transferencia y activar**.
7. El servidor, a través de una función SQL restringida a `service_role`, crea el pago, activa la suscripción por 30 días (o extiende desde el vencimiento actual si ya estaba activa), cambia la solicitud a `approved` y registra una auditoría.

Rechazar solicitud marca la solicitud como `rejected`; no activa ni modifica una suscripción.

## Cómo funciona el radar sin ticket personal

Fuente: Tuwün (2026), dataset «Licitaciones públicas de Mercado Público», v17. Atribución requerida: Tuwün y las fuentes originales declaradas (ChileCompra y Open Contracting Partnership), licencia CC BY 4.0.

- Catálogo: https://twun.cl/archivo/datos/compras-licitaciones
- Dataset: https://twun.cl/archivo/datos/compras-licitaciones/v17
- Descarga versionada: `https://twun.cl/api/public/datasets/compras-licitaciones/v{version}/descargar`
- Fuente original: https://www.mercadopublico.cl/
- Licencia: CC BY 4.0 https://creativecommons.org/licenses/by/4.0/

La versión v17 fue publicada el 30-11-2026 y contiene 129.217 filas de licitaciones. La documentación de la versión indica que cada fila representa el estado actual de una ficha en el momento del snapshot; es un corte periódico y no un historial en vivo. Los valores de monto solo se presentan cuando la fuente indica visibilidad y un tipo de estimación utilizable. El snapshot es un corte periódico, no tiempo real. OfertaTI filtra procesos con código de estado `5` (que Tuwün identificó como «publicada» en una muestra de consultas a la API; el campo es un código opaco y esa equivalencia no es una glosa oficial exhaustiva) y fecha de cierre futura, además de un conjunto de palabras clave TI. La ficha y el estado definitivos deben verificarse en Mercado Público. El código de licitación se puede copiar desde cada resultado; por limitación del portal, el buscador oficial no acepta un enlace directo fiable generado solo con ese código.

El botón de cada resultado abre el buscador oficial; el código público queda visible y se puede copiar. No construimos el parámetro `qs` de la ficha individual, porque el ID de ficha es opaco y no se puede derivar del código externo.

### Primera sincronización

Después de aplicar la migración y desplegar:
1. Configura `ADMIN_EMAILS` con el email exacto de la cuenta propietaria y `CRON_SECRET` en Vercel.
2. Redeploy.
3. Entra como administrador a `/admin` y pulsa **Actualizar radar**.
4. Espera la respuesta de éxito. El endpoint importa el ZIP de Tuwün, extrae `licitaciones.csv`, filtra publicaciones TI abiertas, carga staging y publica el snapshot atómicamente.
5. El cron diario revisa el catálogo y publica la versión más nueva cuando Tuwün libere otra.

No se simulan oportunidades. Si la fuente falla, el radar comunica el fallo y conserva los registros ya publicados.

## Límites del radar

- Los snapshots Tuwün son periódicos y pueden ir por detrás del estado en vivo; se muestra el corte usado. No se debe anunciar como «tiempo real».
- El conjunto presenta una fila por licitación capturada. La primera versión filtra por título, unidad compradora y región; el dataset de licitaciones identifica a la unidad compradora y no siempre al organismo comprador; aún no usa embeddings ni el detalle completo de cada proceso.
- El nombre, unidad compradora, región, cierre y monto provienen del snapshot público. No se convierten divisas ni se interpretan nulos como cero.
- El enlace abre el buscador oficial y el usuario debe pegar el código de licitación. La ficha individual utiliza un identificador opaco.
- El dataset puede no incluir Compra Ágil en esta tabla de licitaciones; no se promete cobertura de Compra Ágil.

## Pruebas antes de vender

1. Entra con email incluido en `ADMIN_EMAILS`; confirma que aparece Administración. Entra con otra cuenta; comprueba que `/admin` redirige y que sus endpoints responden 403.
2. Crea solicitud de plan desde una segunda cuenta. Confirma que aparece en `/admin` como pendiente.
3. Aprueba un pedido de prueba solo si se ha recibido una transferencia de prueba real; comprueba `subscriptions`, `subscription_payments`, `subscription_requests` y `admin_audit_log`.
4. Usa `/admin` para sincronizar el radar. Comprueba la tabla `opportunity_feed_state` y filas en `market_opportunities`.
5. Con Professional/Business activo, abre Oportunidades, busca `software`, `licencias`, `soporte` y `ciberseguridad`. Confirma que todos los códigos tienen fecha de corte y vínculo oficial.
6. Verifica manualmente algunos códigos en Mercado Público; cualquier diferencia debe corregirse antes de promocionar el radar.
7. Ejecuta `npm run build` en Vercel. Revisa el runtime de Cron en Vercel → Logs.

## Segurança e observação comercial

- Nunca expor `SUPABASE_SECRET_KEY`, `OPENAI_API_KEY` ou `CRON_SECRET` em componentes client-side.
- A ativação administrativa é baseada em allowlist de emails e executada com credencial server-only. Não crie uma página admin apenas escondendo um link.
- Não registre números completos de contas bancárias nem solicite senhas/códigos bancários. Guarde apenas uma referência curta da transferência.
- Antes de aceitar pagamentos de clientes, preencha os dados legais e fiscais do operador e revise termos/privacidade sob a legislação chilena.
