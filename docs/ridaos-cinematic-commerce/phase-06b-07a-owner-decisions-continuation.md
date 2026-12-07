# RIDAOS — Continuación de cierre comercial 06B + 07A

Actualizado: 2026-12-07
Rama: `feat/ridaos-cinematic-commerce-phase-01`
Base revisada: `b682c697642564bb9e19153d860a2c05b87d57c5`
Commit local de implementación: `96e1a48cc518c1b63143362ae4d2debdfab6141b`
Fixes de accesibilidad: `ca7a1c3` (cabecera visible cuando recibe foco), `853b664` (jerarquía de encabezados y movimiento reducido CSS) y `e135e6a` (estado GSAP instantáneo y seguimiento dinámico de la preferencia reducida).

## Cambios locales

- Centralizados teléfono/WhatsApp, correo, dirección, horario y tarifa general de diseño gráfico en `src/config/businessContact.mjs`.
- Aplicados los datos confirmados a pie global, contacto, presupuesto, enlaces de WhatsApp de vans, avisos de recogida DTI, ayuda y detalle de pedido. La recogida y atención indican cita previa; no se infieren días.
- Rotulación, wrapping y PPF permanecen bajo presupuesto. Instalación y desplazamiento se evalúan por proyecto. Diseño gráfico en cualquier servicio: 35 €/h + IVA con presupuesto y aceptación previa.
- Contacto mantiene el mapa bajo acción y consentimiento explícito; el bloque de reseñas no muestra contenido hasta verificar ficha de origen y permiso.
- Preparado `api/quote-submissions.mjs` con origen exacto, lista permitida, validación, consentimiento/versionado de privacidad, escape HTML, límite de payload, honeypot, rate limit por hash, clave de idempotencia Brevo y sandbox sin entrega. No está conectado al formulario ni desplegado.
- La API falla cerrada hasta que existan aprobaciones configuradas, política de publicación compatible y un adaptador de rate-limit compartido. El adaptador real no está disponible en este repositorio; la implementación en memoria existe solo en pruebas. Brevo sandbox se prueba con mocks y nunca envía mensajes.
- Se localizaron datos de recogida DTI obsoletos y se actualizaron sin cambiar precios, portes ni plazos.

## Verificación

- `npm test`: 145/145 PASS.
- `npm run lint`: PASS.
- `npm run build` (TypeScript + Vite): PASS.
- `node --check` de la API y módulos nuevos: PASS.
- `git diff --check`: PASS (avisos informativos de conversión LF/CRLF en varios archivos, sin errores de whitespace).
- Tras los cambios de accesibilidad: `npm run lint`, `npm run build` y `git diff --check` PASS. No se repitió la suite de 145 tests; los cambios fueron de CSS/estructura semántica y se verificaron en navegador.
- Chromium en Preview: 27 rutas enlazadas cargaron con `main`, idioma `es`, H1 presente, cero controles interactivos sin nombre y cero overflow horizontal a 509 px. Rutas Guía, Pedidos, Pegatinas y Neones sin saltos de nivel tras ignorar la galería decorativa `aria-hidden`.
- Emulación CDP de movimiento reducido: `prefers-reduced-motion` verdadero; transiciones de cabecera y navegación `0.01ms`, scroll `auto`. Preferencia restaurada a `no-preference` tras la comprobación.
- En escritorio, se activó movimiento reducido mientras el menú GSAP estaba abierto: el panel quedó visible sin transform; al cerrarlo, panel y fondo pasaron inmediatamente a `display:none`, `aria-expanded=false`. Cambio de preferencia escuchado en runtime; emulación restaurada.
- Chromium en Preview `127.0.0.1:5188/?build=96e1a48`: Presupuesto cargó el build recién compilado; AX confirmó condiciones, estado local y enlaces tel/email/WhatsApp. Contacto y DTI se habían verificado en la pasada anterior. Se confirmó en pantalla dirección/hora/cita, enlaces email/WhatsApp y recogida DTI con código postal y cita previa.
- El parámetro `?preview=4987320` resolvía una instantánea previa y no representa el `dist` recién compilado. Las pestañas principales se abrieron en el Preview actual; la instantánea no se borró ni se alteró.
- La evidencia previa 154/154 capturas, 66 transiciones SPA, 16/16 combinaciones de furgoneta y métricas de laboratorio sigue en los informes Phase 07A. La revisión de copy/rutas aquí no repitió esas matrices completas.

## Gates todavía abiertos

- **Documentos legales:** las búsquedas específicas de archivos locales y metadatos de Drive para privacidad/aviso legal no hallaron las versiones aprobadas que el propietario dijo que existen. Se necesita el archivo/enlace exacto y su versión para verificar la correspondencia; no se redactó ni activó un sustituto.
- **Presupuestos por servidor:** falta elegir/aprobar proveedor y DPA, remitente autenticado, poner configuración/credenciales en un almacén seguro y proporcionar el rate limiter compartido. Debe mantenerse deshabilitada la recepción general mientras DTI-only esté activo. El correo y WhatsApp manuales abren borradores para que la persona confirme el envío; ningún mensaje se envía desde la web.
- **DTI QA:** el proyecto Supabase `Ridaos DTI QA` fue confirmado previamente como saludable, con DTI-only y sus ocho funciones activas; no se consultaron datos personales ni hubo escrituras. No hay herramienta disponible para invocar Edge Functions ni credenciales de Stripe TEST verificadas para ejecutar de extremo a extremo PaymentIntent, subida, webhook y reintentos. Consolas Stripe TEST, Brevo y Supabase QA quedaron abiertas en Chrome; no se introdujeron secretos.
- **Accesibilidad:** la cabecera reaparece al recibir foco de teclado; Chrome confirmó enlace de salto → logo visible dentro del viewport a 1803 px de scroll. Se añadieron encabezados semánticos de sección en Guía y Pedidos. `prefers-reduced-motion` limita transiciones/animaciones CSS, desactiva smooth scroll y detiene el menú GSAP inmediatamente, incluso si cambia la preferencia con el menú abierto. Continúan los límites del informe matriz: sin Axe, contraste completo, lector de pantalla ni zoom nativo al 200 % ruta por ruta. Los controles heurísticos previos no equivalen a certificación WCAG 2.2 AA.
- **Activos y reseñas:** faltan los archivos originales/derechos; la hoja `phase-07a-owner-asset-sheet.md` lista las prioridades e incluye 16 vans S/M/L/XL × básica/parcial/semi-integral/integral. Faltan la URL/fuente verificable de Google y el permiso explícito de publicación de reseñas auténticas.
- **Términos no DTI:** falta definir tarifa/precio de neones y revisar los textos legales/comerciales aplicables antes de liberar el catálogo general. No se repite la pregunta de canales, dirección, horario, cita previa ni tarifa de diseño gráfico.

## Estado de entrega

- DTI-only: conservado; publicación, pagos, Supabase remoto y producción no se modificaron.
- `PRODUCTION_UNCHANGED=YES`; no hubo pagos reales, uploads remotos, webhooks, push, merge ni despliegue.
- Preview local activo en `http://127.0.0.1:5188/` con pestañas principales y consolas de QA abiertas.
- `RC_STATUS=NOT_READY` hasta cerrar los gates legales, accesibilidad, DTI QA aislado y recursos/permisos.
- Digital Development Framework se conserva en 1.1.0; solo se registra retrospectiva local. No se sincronizan lecciones ni datos del cliente al repositorio maestro.
