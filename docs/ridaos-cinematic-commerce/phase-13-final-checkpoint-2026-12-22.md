# Phase 13 — checkpoint de cierre efectivo

Actualizado: 2026-12-23. Estado: **abierto; Release Candidate NO-GO**.

## Continuación local: carrito y cuenta

- El carrito universal ahora conserva los borradores de presupuesto configurados por separado de las líneas de compra directa. No agrega importes, archivos ni notas libres a esas líneas y no las envía al checkout de pago. DTI conserva su flujo existente; al completar su tramo, los borradores de presupuesto permanecen en el carrito. El resumen persistido solo acepta valores de opción del catálogo y medidas positivas válidas; omite valores de texto libre.
- «Mi cuenta» muestra un bloque de RIDAOS Club como concepto en preparación. No registra compras ni puntos, y no promete beneficios, precios o condiciones de fidelización.
- En «Mis pedidos», repetir una configuración DTI crea una línea nueva con los metros válidos del pedido anterior. El archivo, la aceptación, el pago y el estado no se reutilizan. El historial general de compras y el alta Google/código temporal siguen pendientes de integración y autorización del proveedor.
- Se añadieron plantillas HTML/texto para recepción de presupuesto, registro de pedido y pago confirmado. Son funciones locales sin integración de envío; el texto separa recepción, pago, aprobación técnica y producción.
- Suite completa posterior al cambio: 264/264 PASS. ESLint, TypeScript/Vite build y `git diff --check`: PASS. La Preview local informa puerto 5188 ocupado y el servidor alternativo en 5189 no fue accesible desde el navegador ni mediante petición HTTP de esta sesión; no se declara revisión renderizada de estos cambios.
- Commits locales de continuación: `7045201` (carrito, Club conceptual y plantillas sin envío), `97b39e0` (allowlist de valores de carrito) y `3aec5eb` (repetición segura de configuración DTI).
- No se modificaron Production, `main`, DNS, Stripe, Supabase, Brevo ni datos comerciales. El código está guardado localmente; no se hizo push.

## Fuente verificada

- Rama local: `feat/ridaos-phase-12b-automotive-carousel`.
- HEAD local: `3aec5eb` (`feat: repeat DTI configuration from secure order history`) sobre la rama indicada.
- Suite completa actual: 264/264 PASS. ESLint, TypeScript/Vite build y `git diff --check` PASS después de los cambios de carrito y pedidos. La suite histórica 257/257 del commit Sticker Lab y el QA focalizado de los commits CSS siguen como evidencia anterior.
- Preview protegida actualizada con el código de aplicación hasta `a3483392f02ec9c0e86bf78cdc6273ef576bf5be`; el HEAD posterior `bab2763` solo añade documentación: [alias estable](https://ridaos-git-f-5942cd-projectmanagmentnotion-costacleans-projects.vercel.app/), deployment `dpl_3XJ8WzY72nVf2xK56KVfAPGfdJDF`, READY, entorno Preview, Vercel Authentication. Verificación Vercel del alias: asignado a este deployment. `productionUrl=null`.
- Vercel Preview para `feat/ridaos-cinematic-commerce-phase-01` tiene `QUOTE_ALLOWED_ORIGINS` limitado al alias anterior exacto. No se descifró ni cambió ningún secreto.
- Vercel readback el 2026-12-23 confirma el origen exacto en Preview para esa rama y que tanto `QUOTE_EMAIL_API_KEY` como la clave reservada MCP siguen siendo entradas separadas. La entrada de la clave de Brevo conserva el comentario de vencimiento 2026-12-22 y la fecha de última edición anterior al checkpoint; no hay evidencia de rotación desde entonces y su valor no fue descifrado. El proyecto informa la última Preview READY `dpl_3XJ8WzY72nVf2xK56KVfAPGfdJDF`; la protección SSO está habilitada para deployments no asociados a dominios personalizados.
- El inventario de variables de esa rama no muestra el conjunto de activación de presupuestos (aprobaciones de privacidad/proveedor, remitente, versión legal ni credenciales del limitador). Rotar la clave por sí solo no habilitará el endpoint; permanece fail-closed. La lista se inspeccionó sin descifrar valores.
- Navegación autenticada comprobada: Home, Catálogo con siete familias, Centro de control y Mi Cuenta anónima. La UI informa de forma visible que CMS general no está conectado, los presupuestos quedan locales y no hay datos de cuenta asociados. No equivale a certificación total de rutas, responsive, Axe o Lighthouse.
- Sticker Lab se añadió a las dos fichas de pegatinas: la vista local cambia troquel/material/acabado/medida, previsualiza imágenes con una URL de objeto temporal del navegador y revoca esa URL al retirar o cambiar el archivo. La prueba en Preview confirmó que seleccionar «Circular» actualiza el mockup y el resumen sin alterar el presupuesto. PDF/AI y otros formatos no se procesan en esta vista. En móvil estrecho los siete pasos usan dos columnas (el séptimo ocupa ambas); los resúmenes de paneles cerrados no repiten la descripción, que permanece disponible al abrirlos. Inspección visual autenticada a unos 300 px de ancho; no es certificación completa de responsive o accesibilidad.
- Retrospectiva local añadida en [Phase 13 Sticker Lab](../lessons/2026-12-23-phase-13-sticker-lab-mobile.md). No identifica una regla general nueva que requiera propuesta al framework maestro.

## Bloqueos reales y siguiente acción

1. **Brevo**: la clave anterior devolvió HTTP 401 en la única prueba sandbox previa. La ruta incluida en esta candidata acepta GET para mostrar el control y requiere un POST explícito para ejecutar el probe de no-entrega. Hay que rotar manualmente solo la variable Preview `QUOTE_EMAIL_API_KEY` para la rama `feat/ridaos-cinematic-commerce-phase-01`. Mantener intacta `QUOTE_EMAIL_API_KEY_MCP`. Después de la confirmación del propietario, redesplegar Preview y realizar exactamente un POST sandbox.
2. **Web QA compartido**: la migración local crea políticas de actualización de contenido por rol (`content_editor`/`admin`) con publicación solo por admin y añade cinco índices FK. El propietario autorizó explícitamente su aplicación en `hwkkuhsbizcqsakxahyk`, pero la herramienta conectada no permitió leer las políticas remotas para preservar su estado y preparar una reversión exacta. La migración no está aplicada; se necesita acceso de lectura/escritura al proyecto QA. No se conectará el CMS ni se habilitará persistencia compartida antes.
3. **Privacidad/comercial**: los cuatro textos legales consolidados siguen como borradores sin aprobación. El endpoint de presupuesto sigue fail-closed y el formulario guarda el borrador localmente; faltan aprobación legal/aviso versionado, configuración activa y aprobada de proveedor/remitente, y verificación de las variables Preview para el limitador QA. No habilitar envío ni publicación.
4. **QA final**: las comprobaciones existentes se conservan; no repetir auditorías superadas. Falta certificación completa posterior a estos cambios para rutas responsive, Axe/contraste, movimiento reducido, errores y métricas de laboratorio donde corresponda.

## Verificación focalizada posterior del flujo de presupuestos

- El cliente actual continúa usando `localQuoteSubmissionAdapter`; su contrato solo devuelve `local-only`. La página no recopila nombre, correo ni teléfono, no transmite el archivo y explica que el borrador queda en el navegador.
- El endpoint preparado exige consentimiento y versión del aviso coincidentes, origen en allowlist, controles de privacidad/proveedor/remitente/sandbox y límite 4 solicitudes por ventana de 15 minutos. Si falta cualquier requisito, falla cerrado.
- El consumidor server-side del límite está fijado al proyecto QA `uzldkpnenmfjfwqfkhre`, valida HTTPS/hostname exacto y no funciona en Vercel Production. La existencia de la función en código y el historial documentado no demuestran que las variables Preview de esta rama estén completas ni que el endpoint pueda enviar. No se hizo llamada ni escritura remota en esta comprobación.
- Esto aclara el pendiente: no falta implementar el limitador en código; falta revisar/configurar su uso para el endpoint Preview y aprobar el texto de privacidad y el destino. El CMS general de `Ridaos Web QA` es una migración distinta, pendiente de aprobación.

## Continuación local: carrito editorial y prefill seguro

- Las fichas de servicio añaden sus elecciones al carrito universal como borradores de presupuesto. El formulario recibe únicamente el ID del borrador y recupera su resumen local; ignora cualquier `brief` de texto libre presente en la URL. Los enlaces de producto no arrastran notas, nombres de archivo ni medidas de texto libre.
- Verificación focalizada posterior: 10/10 pruebas relacionadas con carrito, presupuesto, repetición DTI y plantillas transaccionales PASS; ESLint, TypeScript/Vite build y `git diff --check` PASS. No se repitió la suite completa porque el cambio quedó acotado al flujo de presupuestos; la última suite completa anterior fue 264/264 PASS.
- Los cambios están guardados localmente en `feat/ridaos-phase-12b-automotive-carousel`. Aún no están en Preview: el push/deploy de esta rama continúa pendiente por conectividad de GitHub/Vercel. Preview, Production, `main`, DNS, Stripe, Supabase y Brevo no se modificaron.
- Retrospectiva local: [prefill de presupuesto sin texto libre](../lessons/2026-12-23-phase-13-quote-prefill-privacy.md). No se identificó una regla nueva para el framework maestro.

## Protección de alcance

No se modificaron Production, `main`, DNS, Stripe, Supabase, Brevo ni datos comerciales. El único cambio remoto de configuración fue añadir `QUOTE_ALLOWED_ORIGINS` exacto, Preview/branch-scoped. No se usó la clave MCP. No se efectuó POST de Brevo esta ejecución porque requiere la clave rotada.

## Entrega

La Preview está lista para revisión autenticada. Phase 13 no se cierra ni se declara RC hasta resolver los bloqueos anteriores con evidencia. No hay cambio de rama ni reinicio de fase.
