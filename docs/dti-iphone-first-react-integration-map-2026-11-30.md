# RIDAOS DTI — mapa Stitch → React iPhone First

Fecha: 30 de noviembre de 2026
Rama inspeccionada: `feat/dti-performance-lab-v1-6`
HEAD base: `772b0a1`
Estado inicial del worktree: limpio
Paquete: `C:\Users\USUARIO\Downloads\ridaos_dti_stitch_iphone_first_copy_corregido.zip`
SHA-256: `15C13BF9DF47D4132962B7C975B7EDFDF91C4592DCA1BEC32E5B0E7B1F2FCE62`

El ZIP contiene `AUDITORIA_Y_MAPEO.md`, `obsidian_atelier/DESIGN.md` y 13 directorios con `code.html` y `screen.png`. Se extrajo sin sobrescribir a `C:\Users\USUARIO\AppData\Local\Temp\ridaos-dti-v16-review-772b0a1`. Los HTML se leyeron como archivos de referencia; no se ejecutaron. No se modificó código React, Stripe, Supabase, DNS, `main` o Production.

### Contraste con Figma y el proyecto Stitch vigente

Se localizó `RIDAOS DTI — Stitch to Figma · V3.4` y se inspeccionó en modo solo lectura. El canvas contiene las 13 pantallas y dos conceptos base anteriores. `01 · Landing + metros · 390×844` confirma el viewport móvil; su frame usa `#0D0E11`. `02 · Archivo y validación` aparece bloqueada. La API MCP de Figma alcanzó el límite Starter y no expuso sus variables; el conector de Stitch sí permitió leer el proyecto vigente `RIDAOS DTI PERFORMANCE LAB V1.6 · iPhone First`, actualizado el 30-11-2026 a las 11:37 UTC, con 13 pantallas móviles y `Obsidian Atelier` v2.

La pantalla Stitch 01 se titula `DTI Innuro — Pantalla 01 (iPhone Viewport & Scroll Refinado)` (export HTML 780×1768); 02 es `DTI Innuro — Pantalla 02 (Subida y Validación - Archivo Obligatorio)` (780×1768); 03 es `DTI Innuro — Pantalla 03 (Entrega DTI y Totales Dinámicos)` (780×2428). La landing activa de Figma está en 390×844. Son referencias de export distintas, no una discrepancia del viewport de implementación. La lectura del HTML vigente confirma búsqueda «DTF por metro» con producto «DTI Innuro», 15 €/m IVA incluido, 55 cm útiles, mínimo 1 m y envío/recogida con dirección BCN. La pantalla 03 confirma corte 18:30 Europe/Madrid, preparación de 48 horas/3 días/consulta y que transporte se suma al tiempo de taller.

## Mapeo exacto por pantalla

| Stitch `code.html` | React existente | Reutilización / trabajo visual |
|---|---|---|
| `stitch_ridaos_dti_performance_lab_v1.6_iphone_first/00_men_m_vil_dti_only/code.html` | `src/App.tsx`; `src/features/navigation/PremiumNavBar.tsx`; `src/config/publicationPolicy.mjs`; `src/config/publicationContext.tsx`; `src/components/PageShell.tsx` | Reusar navegación y política reversible DTI Only. Menú, orden y jerarquía son presentación. No borrar rutas, catálogo ni la tienda original. |
| `.../01_landing_metros_390_844/code.html` | `src/pages/DTFPage.tsx`; `src/pages/DTFPage.css`; `src/config/pricing/dtiInnuroPricing.mjs`; `src/store/useCartStore.ts`; `src/features/artwork-upload/components/ArtworkUploadFlow.tsx`; `src/features/motion/revealAnimations.ts` | La página activa ya calcula precio, metraje, entrega, preparación, aceptación del arte y alta en carrito. Hero, ilustración de rollo, tarjetas de especificación, stepper visual y CTA fija son presentación. El CTA de landing debe llevar a la subida existente, no crear pedido. |
| `.../02_archivo_y_validaci_n/code.html` | `src/features/artwork-upload/components/ArtworkUploadFlow.tsx`; `src/features/artwork-upload/hooks/useArtworkUploadFlow.ts`; `src/features/artwork-upload/validation/validateArtworkFile.ts`; `src/features/artwork-upload/product-rules/artworkProductRules.ts`; `ArtworkReferenceApprovalCard.tsx`; `ArtworkIssueModal.tsx`; funciones `dti-artwork` y `dti-accept-artwork` | Reusar selección, validación, resumen y aceptación actuales. El texto corregido está en el HTML del ZIP, pero su `screen.png` sigue antiguo. Además, ejemplo PNG/PDF dice «Validación inicial completada» y «Pendiente de revisión técnica», lo que contradice o deja ambigua la impresión directa tras validar. No presentar esa captura como versión corregida. |
| `.../03_entrega_y_plazos/code.html` | `DTFPage.tsx`; `src/config/pricing/dtiInnuroPricing.mjs`; `src/features/cart/utils/cartShipping.mjs`; `src/features/cart/hooks/useCartSummary.ts`; `src/features/cart/components/CartSummaryPanel.tsx` | Reusar `getDtiCutoffStatus`, `getDtiPreparationPlan` y el método del store. Selector, cards de entrega y timeline son visuales; no duplicar reglas de corte/plazo. |
| `.../04_carrito/code.html` | `src/pages/Carrito.tsx`; `src/features/cart/components/CartLineItem.tsx`; `QuantityStepper.tsx`; `CartSummaryPanel.tsx`; `src/store/useCartStore.ts` | Reusar líneas, edición de cantidades, resumen, IVA, entrega, cupones y estado real. El ejemplo estático de 1 m/20 € rotulado como demo no debe precargar el carrito. |
| `.../05_checkout_stripe_test/code.html` | `src/pages/Checkout.tsx`; `src/features/cart/components/CheckoutStepRail.tsx`; `src/features/dtf/DtiStripePayment.tsx`; `src/features/dtf/dtiCheckout.ts`; funciones `dti-orders`, `dti-payment-intent`, `stripe-webhook` | Mantener Payment Element y guardas TEST. No sustituirlo por inputs de tarjeta de la maqueta; total y datos deben venir del checkout real. Stripe no se marca pagado desde el cliente. |
| `.../05a_checkout_teclado_ios/code.html` | Los mismos `Checkout.tsx` y campos nativos | La imagen de teclado es una guía de viewport/foco; Safari/iOS proporciona el teclado real. No crear teclado web ni fijar un estado de error de ejemplo. |
| `.../06_pago_pendiente/code.html` | `Checkout.tsx`; `DtiPaymentFeedback.mjs`; `dtiPaymentResult.mjs`; `useDtiGuestOrder.ts`; `dti-orders` / `stripe-webhook` | Estado pendiente se deriva de servidor/webhook. La maqueta con texto de «intento recibido» no crea pedido ni prueba de pago. |
| `.../07_pago_confirmado/code.html` | `src/pages/MisPedidos.tsx`; `src/pages/DetallePedido.tsx`; `src/features/dtf/useDtiGuestOrder.ts`; `stripe-webhook` | Pintar confirmación solo desde el pedido real confirmado por webhook firmado; pago, revisión técnica y producción permanecen separados. |
| `.../08_pago_no_confirmado/code.html` | `DtiStripePayment.tsx`; `DtiPaymentFeedback.mjs`; `dtiPaymentResult.mjs`; `Checkout.tsx` | Mensaje/reintento derivados de Stripe TEST. El ejemplo de fallo no es un resultado real y no modifica estado del pedido. |
| `.../09_seguimiento_dti/code.html` | `MisPedidos.tsx`; `DetallePedido.tsx`; `useDtiGuestOrder.ts`; `dti-orders` | Reusar estado autorizado por backend. El empty state de ejemplo no se transforma en seguimiento real ni en datos de pedido ficticios. |
| `.../10_solicitar_adaptaci_n/code.html` | Toggle y notas en `DTFPage.tsx`; `Checkout.tsx`; `src/features/dtf/useDtiGuestOrder.ts`; `supabase/functions/dti-adaptation-quotes/index.ts`; `dti-orders` | La tarifa/presupuesto y aprobación previa ya tienen backend. La maqueta muestra formulario propio de solicitud y adjunto/correo; confirmar si el diseño debe ser un paso visual del configurador actual o una vista separada antes de extraer un componente. No cobrar en esta vista. |
| `.../11_presupuesto_ejemplo_de_dise_o/code.html` | `Checkout.tsx`; `supabase/functions/dti-adaptation-quotes/index.ts`; `dti-orders` | Horas, total y estado solo se muestran con presupuesto real. Los placeholders, CTA «sin acción» y demo no crean cotizaciones ni decisiones. |

Los paths `.../` de la tabla expanden al prefijo común `stitch_ridaos_dti_performance_lab_v1.6_iphone_first/`.

### Flujos que quedan fuera de la renovación de pantallas

La administración se conserva: `src/admin/pages/ProductionPage.tsx`, `src/admin/pages/OrderDetailPage.tsx`, `src/admin/components/DtiOperationsWorkspace.tsx`, `src/admin/services/orderAdminService.ts` y `src/features/prepress/components/PrepressAdminReviewPanel.tsx`. La revisión de cliente en `ArtworkUploadFlow` no sustituye la aprobación de prepress del operador. DTI Only sigue gobernado por `publicationPolicy`; no se eliminan rutas ni funciones del e-commerce.

`DtfProgressSteps`, `DtfOptionCards`, `DtfPresetSelector`, `DtfStickySummaryCard` y `useDtfConfiguratorState` existen, pero no tienen consumidores activos en `src`; no se consideran la implementación vigente. `DtfProgressSteps` además contiene pasos de producto/acabado que no coinciden con la compra DTI. El `QuantityStepper` activo del carrito incrementa de uno en uno; no debe conectar al control de metros si eso altera el actual input decimal de `DTFPage`.

## Límites entre diseño estático y operación

- No se encontraron `fetch`, `XMLHttpRequest`, integración Stripe ni llamadas Supabase en los HTML. Los botones, estados, formularios y totales de Stitch son prototipos estáticos.
- Pago TEST real existente usa `DtiStripePayment.tsx`; `Checkout.tsx` exige archivo validado, aceptación de referencia y presupuesto aprobado cuando corresponde antes de montar Payment Element. El backend y webhook mantienen autoridad de pago.
- Los frames de pendiente/confirmado/error, el seguimiento, el presupuesto y los botones demo no se deben convertir en estados operativos ni registros.
- Los 13 HTML declaran `user-scalable=no`; no trasladar esa restricción, porque bloquea zoom de accesibilidad. Mantener pinch-zoom, foco visible, áreas táctiles y safe areas.
- Los HTML cargan Tailwind CDN, Google Fonts y Material Symbols. El runtime React no dispone de fuentes locales WOFF2/TTF/OTF. No importar sus HTML/scripts globalmente ni añadir dependencias/CDN por copia literal; reproducir la estructura con React y estilos acotados.

## Discrepancias de tokens

| Fuente | Valores que declara | Diferencia relevante |
|---|---|---|
| YAML de `DESIGN.md` y configuración Tailwind de varios HTML | Fondo/surface `#121316`; primary `#FFFFFF`; lima `#CCF22E`; cian `#00E3FD`; texto `#E3E2E6`; radios `2/4/8/12px` en configuración Tailwind | El `borderRadius.full` del Tailwind de pantallas mide `0.75rem` (12 px), mientras `DESIGN.md` describe `9999px`. Otras pantallas ni siquiera traen el bloque `fontFamily`/radius propio. |
| Tema y guía vigentes del proyecto Stitch | Overrides de marca: neutral `#0C0D10`, primary/acento `#D2F835`, secondary `#00E5FF`, tertiary/surface `#1B1E26`; Space Grotesk / Inter / JetBrains Mono; `ROUND_FOUR` | La colección `Obsidian Atelier` v2 aún entrega tokens compilados distintos: background `#121316`, primary `#FFFFFF`, `primary-container` `#CCF22E`, `secondary-container` `#00E3FD`; sus radios son sm 2, DEFAULT 4, md 6, lg 8, xl 12 y full 9999 px. El frame de landing Figma usa `#0D0E11`, que coincide con `surface-container-lowest` del YAML, no con el neutral override. |
| Prosa de `DESIGN.md` y registro anterior de variables Figma (no re-verificado en esta sesión por el límite MCP) | Base `#0C0D10`; superficie `#1B1E26`; lima `#D2F835`; cian `#00E5FF`; radios 4/8/12 px | Contradice YAML/Tailwind; el registro anterior anotaba además `radius/card=24` y `radius/control=12`. |
| React global | `src/App.css`: negros `#050505/#090A0B`, graphite `#101113/#181A1D/#202327`, lima `#D9FF00`, cian `#1AD9E2`, texto `#F4F4F1`; body usa Arial Narrow/Segoe UI | No cambiar `App.css` ni colores de otras páginas para implementar el DTI. |
| React DTI actual | `src/pages/DTFPage.css`: lima `#D9FF00`, botones de 52–56 px con radio pill 999 px, panel glass con blur 20 px y radio 20 px | Diverge de ambos sistemas de diseño y de los botones 44–48 px/radios compactos descritos en el paquete. |
| Tipografía | `DESIGN.md`: Space Grotesk/Inter/Public Sans; configuración de HTML varía entre Public Sans y JetBrains Mono para labels técnicos | No hay esas fuentes en assets locales. El sistema global de React usa otra familia. Acordar la familia y estrategia de carga antes de integrar. |

No hay un token canónico seguro para fijar en CSS hasta resolver esta contradicción. La implementación inicial debe limitarse a selectores `.dti-innuro-page` y variables locales, sin tocar `:root`, `body`, `App.css` ni estilos compartidos del e-commerce.

## Primer bloque implementable (sin cambios todavía)

**Pantalla 01 — Landing + metros**, solo capa visual móvil en `src/pages/DTFPage.tsx` y `src/pages/DTFPage.css`. Conservar el estado controlado de `metersInput`, `calculateDtiInnuroPrice`, mínimo, envío/recogida, preparación, notas, `ArtworkUploadFlow`, `dtiArtworkCanEnterCart`, `addToCart` y la aceptación existente. La barra CTA fija debe desplazarse al paso de archivo existente; nunca debe saltarse validación ni añadir directamente un artículo.

Recomposición sugerida: encabezado móvil de DTI Only, hero e ilustración conceptual, precio/ancho/mínimo, control de metros conectado al estado actual, resumen de entrega y CTA sticky con `env(safe-area-inset-bottom)`. Mantener el hero desktop y la navegación actuales en el primer incremento. El stepper de metros debe conservar la precisión/semántica del input DTI actual; no reutilizar `QuantityStepper` de carrito a costa de cambiar su incremento entero. No usar estados estáticos de Stitch para totales.

GSAP/ScrollTrigger existentes están en `src/features/motion/scrollMotion.ts` y `src/features/motion/revealAnimations.ts`. `DTFPage.tsx` ya limita sus revelaciones a ≥921 px y `prefers-reduced-motion: no-preference`; conservar esa guarda y no añadir otro motor ni animación forzada a iPhone.

**Aprobación antes de codificar:** revisar el mapeo anterior y resolver el sistema visual canónico (paleta, radios y fuentes). La mejor correspondencia de marca es usar los overrides actuales de Stitch/prosa (`#D2F835`, `#00E5FF`, `#1B1E26`, Space Grotesk/Inter/JetBrains Mono) y conservar `#0D0E11` como fondo de la landing según su frame; aun así, confirmar la estrategia de radios, porque hay varias definiciones incompatibles. La pantalla 02 vigente en Stitch mantiene para PNG/PDF los textos «Validación inicial completada» y «Pendiente de revisión técnica», contradictorios/ambiguos con la regla de impresión directa tras validación técnica. Su `screen.png` en el ZIP también está desactualizado. Aclarar copy y regenerar la captura antes de dar 02 por aprobada. Después de la aprobación, implementar el bloque 01 de forma aislada; seguir con 02/03/04 y finalmente checkout/estados, con las pruebas existentes y Safari/iPhone físico reservado para QA final.

## Verificación de esta revisión

- Inventario del ZIP: 13 HTML, 13 PNG, `DESIGN.md` y `AUDITORIA_Y_MAPEO.md`.
- Confirmado mediante lectura estática: `user-scalable=no` aparece en las 13 páginas; no se encontraron llamadas `fetch`/XHR, Stripe o Supabase en el HTML.
- Revisados React activo y rutas de backend citadas en el mapeo. No se ejecutaron pruebas: esta entrega solo agrega el documento de preparación y no modifica código.
