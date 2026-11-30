# RIDAOS DTI — mapa Stitch → React iPhone First

Fecha: 30 de noviembre de 2026
Rama inspeccionada: `feat/dti-performance-lab-v1-6`
HEAD verificado al iniciar esta revisión: `7ba7f31`
Estado inicial del worktree: limpio
Paquete: `C:\Users\USUARIO\Downloads\ridaos_dti_stitch_iphone_first_copy_corregido.zip`
SHA-256: `15C13BF9DF47D4132962B7C975B7EDFDF91C4592DCA1BEC32E5B0E7B1F2FCE62`

El ZIP verificado contiene `AUDITORIA_Y_MAPEO.md`, `obsidian_atelier/DESIGN.md` y 13 directorios, cada uno con `code.html` y `screen.png`. SHA-256: `15C13BF9DF47D4132962B7C975B7EDFDF91C4592DCA1BEC32E5B0E7B1F2FCE62`. Se extrajo sin sobrescribir a `C:\Users\USUARIO\AppData\Local\Temp\ridaos-dti-v16-review-772b0a1`. Los HTML se leyeron estáticamente, no se ejecutaron. Este paquete es una referencia local: **no demuestra que el HTML ni el PNG corregidos estén aplicados o aprobados en Figma**. No se modificó React, Stripe, Supabase, DNS, `main` ni Production.

### Contraste con Figma y el proyecto Stitch vigente

En la última observación de Figma (30-11-2026), el canvas mostraba las 13 pantallas y dos conceptos base anteriores; `01 · Landing + metros · 390×844` tenía fondo `#0D0E11` y `02 · Archivo y validación` estaba bloqueada. La cuota Starter de Figma MCP impide verificar cambios posteriores y no se harán más llamadas mientras persista ese límite. El proyecto Stitch accesible se leyó por separado: `RIDAOS DTI PERFORMANCE LAB V1.6 · iPhone First`, actualizado el 30-11-2026 a las 11:37 UTC, con 13 pantallas móviles y `Obsidian Atelier` v2. **La versión del ZIP no se presupone sincronizada con Figma.**

La pantalla Stitch 01 se titula `DTI Innuro — Pantalla 01 (iPhone Viewport & Scroll Refinado)` (export HTML 780×1768); 02 es `DTI Innuro — Pantalla 02 (Subida y Validación - Archivo Obligatorio)` (780×1768); 03 es `DTI Innuro — Pantalla 03 (Entrega DTI y Totales Dinámicos)` (780×2428). La landing activa de Figma está en 390×844. Son referencias de export distintas, no una discrepancia del viewport de implementación. La lectura del HTML vigente confirma búsqueda «DTF por metro» con producto «DTI Innuro», 15 €/m IVA incluido, 55 cm útiles, mínimo 1 m y envío/recogida con dirección BCN. La pantalla 03 confirma corte 18:30 Europe/Madrid, preparación de 48 horas/3 días/consulta y que transporte se suma al tiempo de taller.

## Mapeo exacto por pantalla

| Stitch `code.html` | React existente | Reutilización / trabajo visual |
|---|---|---|
| `stitch_ridaos_dti_performance_lab_v1.6_iphone_first/00_men_m_vil_dti_only/code.html` | `src/App.tsx`; `src/features/navigation/PremiumNavBar.tsx`; `src/features/navigation/MobileCommandDrawer.tsx`; `src/config/usePublicationPolicy.ts`; `src/config/publicationPolicy.mjs`; `src/config/publicationContext.tsx`; `src/components/PageShell.tsx` | Reusar navegación y política reversible DTI Only. Menú, orden y jerarquía son presentación. No borrar rutas, catálogo ni la tienda original. |
| `stitch_ridaos_dti_performance_lab_v1.6_iphone_first/01_landing_metros_390_844/code.html` | `src/pages/DTFPage.tsx`; `src/pages/DTFPage.css`; `src/config/pricing/dtiInnuroPricing.mjs`; `src/store/useCartStore.ts`; `src/features/artwork-upload/components/ArtworkUploadFlow.tsx`; `src/features/motion/revealAnimations.ts` | La página activa calcula precio, metraje, entrega, preparación, aceptación y alta en carrito. Hero, rollo, datos, stepper visual y CTA fija son presentación. La CTA debe llevar a la subida real, sin crear pedido ni saltarse gates. |
| `stitch_ridaos_dti_performance_lab_v1.6_iphone_first/02_archivo_y_validaci_n/code.html` | `src/features/artwork-upload/components/ArtworkUploadFlow.tsx`; `src/features/artwork-upload/hooks/useArtworkUploadFlow.ts`; `src/features/artwork-upload/validation/validateArtworkFile.ts`; `src/features/artwork-upload/product-rules/artworkProductRules.ts`; `src/features/artwork-upload/components/ArtworkReferenceApprovalCard.tsx`; `src/features/artwork-upload/components/ArtworkIssueModal.tsx`; `src/features/prepress/services/runMockPrepressAnalysis.ts`; `supabase/functions/dti-artwork/index.ts`; `supabase/functions/dti-accept-artwork/index.ts` | Reusar selector, progreso, resumen, aceptación y resultado del servidor. El HTML del ZIP distingue formatos; el estado PNG/PDF aún dice «Pendiente de revisión técnica» y contradice su titular de validación completada. La captura no se regeneró y la auditoría local confirma que conserva el copy anterior. |
| `stitch_ridaos_dti_performance_lab_v1.6_iphone_first/03_entrega_y_plazos/code.html` | `src/pages/DTFPage.tsx`; `src/config/pricing/dtiInnuroPricing.mjs`; `src/features/cart/utils/cartShipping.mjs`; `src/features/cart/hooks/useCartSummary.ts`; `src/features/cart/components/CartSummaryPanel.tsx`; `src/store/useCartStore.ts` | Reusar `getDtiCutoffStatus`, `getDtiPreparationPlan` y método de entrega actual. Cards/timeline son presentación; no duplicar reglas de corte/plazo. |
| `stitch_ridaos_dti_performance_lab_v1.6_iphone_first/04_carrito/code.html` | `src/pages/Carrito.tsx`; `src/features/cart/components/CartLineItem.tsx`; `src/features/cart/components/QuantityStepper.tsx`; `src/features/cart/components/CartSummaryPanel.tsx`; `src/features/cart/hooks/useCartSummary.ts`; `src/features/cart/utils/cartShipping.mjs`; `src/store/useCartStore.ts` | Reusar líneas, edición de cantidades, resumen, IVA, entrega, cupones y estado real. No precargar el ejemplo estático de 1 m/20 €. |
| `stitch_ridaos_dti_performance_lab_v1.6_iphone_first/05_checkout_stripe_test/code.html` | `src/pages/Checkout.tsx`; `src/features/cart/components/CheckoutStepRail.tsx`; `src/features/dtf/DtiStripePayment.tsx`; `src/features/dtf/dtiCheckout.ts`; `supabase/functions/dti-orders/index.ts`; `supabase/functions/dti-payment-intent/index.ts`; `supabase/functions/stripe-webhook/index.ts` | Mantener Payment Element TEST y gates actuales. No sustituirlo por inputs de tarjeta mock; no derivar importe del HTML ni marcar pago desde cliente. |
| `stitch_ridaos_dti_performance_lab_v1.6_iphone_first/05a_checkout_teclado_ios/code.html` | `src/pages/Checkout.tsx`; controles de formulario nativos | Es una referencia de viewport, foco y teclado; iOS muestra su teclado nativo. No implementar teclado web ni fijar un error demo como estado. |
| `stitch_ridaos_dti_performance_lab_v1.6_iphone_first/06_pago_pendiente/code.html` | `src/pages/Checkout.tsx`; `src/features/dtf/DtiPaymentFeedback.mjs`; `src/features/dtf/dtiPaymentResult.mjs`; `src/features/dtf/useDtiGuestOrder.ts`; `supabase/functions/dti-orders/index.ts`; `supabase/functions/stripe-webhook/index.ts` | Estado pendiente deriva del servidor/webhook. El texto de intento recibido en el mock no crea pedido ni confirma pago. |
| `stitch_ridaos_dti_performance_lab_v1.6_iphone_first/07_pago_confirmado/code.html` | `src/pages/MisPedidos.tsx`; `src/pages/DetallePedido.tsx`; `src/features/dtf/useDtiGuestOrder.ts`; `supabase/functions/stripe-webhook/index.ts` | Mostrar pago confirmado solo cuando el webhook firmado lo confirme; mantener pago, prepress y producción separados. |
| `stitch_ridaos_dti_performance_lab_v1.6_iphone_first/08_pago_no_confirmado/code.html` | `src/pages/Checkout.tsx`; `src/features/dtf/DtiStripePayment.tsx`; `src/features/dtf/DtiPaymentFeedback.mjs`; `src/features/dtf/dtiPaymentResult.mjs` | Reintento y error se derivan de Stripe TEST/servidor. El estado ilustrado no cambia el pedido. |
| `stitch_ridaos_dti_performance_lab_v1.6_iphone_first/09_seguimiento_dti/code.html` | `src/pages/MisPedidos.tsx`; `src/pages/DetallePedido.tsx`; `src/features/dtf/useDtiGuestOrder.ts`; `supabase/functions/dti-orders/index.ts` | Reusar el estado autorizado del pedido. Empty state/demo nunca se convierte en seguimiento u operación real. |
| `stitch_ridaos_dti_performance_lab_v1.6_iphone_first/10_solicitar_adaptaci_n/code.html` | Toggle/notas en `src/pages/DTFPage.tsx`; presupuesto en `src/pages/Checkout.tsx`; `src/features/dtf/useDtiGuestOrder.ts`; `supabase/functions/dti-adaptation-quotes/index.ts`; `supabase/functions/dti-orders/index.ts` | Reusar cotización y aprobación previa. La maqueta separa un formulario con datos/adjunto; falta decidir si será un paso visual o sección dentro del configurador. No cobrar aquí. |
| `stitch_ridaos_dti_performance_lab_v1.6_iphone_first/11_presupuesto_ejemplo_de_dise_o/code.html` | `src/pages/Checkout.tsx`; `src/features/dtf/useDtiGuestOrder.ts`; `supabase/functions/dti-adaptation-quotes/index.ts`; `supabase/functions/dti-orders/index.ts` | Horas, total y estado salen de la cotización real. Placeholders y CTA demo no crean cotización ni aprobación. |

## Copy propuesto para pantalla 02 (no aplicado)

El HTML del ZIP sí separa el texto de formatos PNG/PDF y AI/PSD/SVG/CDR; el conflicto restante está en el ejemplo visual de PNG/PDF, que dice «Validación inicial completada» y debajo «Pendiente de revisión técnica». Propongo reemplazar únicamente esos textos y el copy introductorio/error por:

- **Introducción:** «PNG y PDF: validación técnica inicial. AI, PSD, SVG y CDR: requieren revisión manual antes de confirmar su aptitud para producir.»
- **Estado PNG/PDF:** título «Validación inicial completada»; detalle «Archivo validado para continuar con el pedido. La preparación de producción queda sujeta a la revisión técnica del equipo.»
- **Estado AI/PSD/SVG/CDR:** título «Revisión técnica manual requerida»; detalle «El equipo revisará el archivo y confirmará su aptitud antes de preparar la producción.»
- **Error:** «Formato no admitido. Sube PNG o PDF para validación técnica inicial, o AI, PSD, SVG o CDR para revisión manual.»
- **Aviso común:** «La aceptación confirma la versión del diseño que envías. No sustituye la revisión de prepress ni autoriza iniciar producción.»

El texto es contenido de diseño para revisión, no una instrucción para cambiar validaciones ni una aprobación comercial. Los estados siguen rotulados como ejemplos y jamás deben alimentar pedidos reales. En la aplicación, el estado lo proporcionan las validaciones y revisiones reales correspondientes.

### Flujos que quedan fuera de la renovación de pantallas

La administración se conserva: `src/admin/pages/ProductionPage.tsx`, `src/admin/pages/OrderDetailPage.tsx`, `src/admin/components/DtiOperationsWorkspace.tsx`, `src/admin/services/orderAdminService.ts` y `src/features/prepress/components/PrepressAdminReviewPanel.tsx`. La revisión de cliente en `ArtworkUploadFlow` no sustituye la aprobación de prepress del operador. DTI Only sigue gobernado por `publicationPolicy`; no se eliminan rutas ni funciones del e-commerce.

`DtfProgressSteps`, `DtfOptionCards`, `DtfPresetSelector`, `DtfStickySummaryCard` y `useDtfConfiguratorState` existen, pero no tienen consumidores activos en `src`; no se consideran la implementación vigente. `DtfProgressSteps` además contiene pasos de producto/acabado que no coinciden con la compra DTI. El `QuantityStepper` activo del carrito incrementa de uno en uno; no debe conectar al control de metros si eso altera el actual input decimal de `DTFPage`.

## Límites entre diseño estático y operación

- No se encontraron `fetch`, `XMLHttpRequest`, integración Stripe ni llamadas Supabase en los HTML. Los botones, estados, formularios y totales de Stitch son prototipos estáticos.
- Pago TEST real existente usa `DtiStripePayment.tsx`; `Checkout.tsx` exige archivo validado, aceptación de referencia y presupuesto aprobado cuando corresponde antes de montar Payment Element. El backend y webhook mantienen autoridad de pago.
- Los frames de pendiente/confirmado/error, el seguimiento, el presupuesto y los botones demo no se deben convertir en estados operativos ni registros.
- Los 13 HTML declaran `user-scalable=no`; no trasladar esa restricción, porque bloquea zoom de accesibilidad. Mantener pinch-zoom, foco visible, áreas táctiles y safe areas.
- Los HTML cargan Tailwind CDN, Google Fonts y Material Symbols. El runtime React no dispone de fuentes locales WOFF2/TTF/OTF. No importar sus HTML/scripts globalmente ni añadir dependencias/CDN por copia literal; reproducir la estructura con React y estilos acotados.
- `src/features/artwork-upload/validation/validateArtworkFile.ts` ejecuta `runMockPrepressAnalysis` en el cliente para una vista previa. No presentarlo como validación autoritativa. El flujo de pedido usa `supabase/functions/dti-artwork/index.ts`; aceptación se registra con `dti-accept-artwork`; la aprobación de prepress del operador es otro paso.
- En el recorrido actual, `DTFPage.tsx` recopila archivo/resumen/aceptación; `Checkout.tsx` crea el pedido y solicita la subida del archivo al endpoint `dti-artwork`, luego registra la aceptación mediante `dti-accept-artwork` cuando corresponde. Mantener ese orden y los gates al mover o rediseñar el paso visual.
- `src/features/dtf/DtiStripePayment.tsx` monta el Payment Element solo si el backend está configurado con Stripe TEST. `stripe-webhook` valida firma, importe y moneda; ninguna pantalla Stitch puede declarar un pago confirmado.

## Intervención visual pendiente en Figma/Stitch

Figma MCP está en límite de cuota confirmado; no se repetirán llamadas para comprobar o editar el archivo. En esta revisión se comprobó el archivo existente por la interfaz de Figma: el marco `02 · Archivo y validación` contiene `Main` y `Container` con capas anidadas, y la capa seleccionada muestra controles de bloqueo; no se modificó el documento ni se intentó navegar más subcapas. El ZIP local y el proyecto Stitch no prueban que los cambios estén aplicados en Figma. **Riesgo visual pendiente, registrado una sola vez:** no se pudo editar ni verificar el copy de 02 de forma fiable; el PNG no se considera actualizado. Ninguna de las 13 pantallas queda aprobada visualmente en esta revisión: el canvas se observó al 6% y no permite validar la representación a tamaño legible.

1. Desbloquear la capa/frame `02 · Archivo y validación` en el archivo Figma observado.
2. Aplicar allí el copy propuesto arriba y revisar jerarquía/etiquetas de los dos grupos de formato sin modificar reglas de validación.
3. Regenerar el `screen.png` de la pantalla 02 desde la misma versión que el HTML corregido y volver a exportar el paquete de referencia; ahora HTML y PNG no coinciden.
4. Fijar en el sistema de variables/estilos cuál paleta y escala de radios son canónicas, y sincronizar `DESIGN.md`, tema Stitch, variables Figma y las 13 pantallas. Mantener el frame de landing `#0D0E11` como token de superficie explícito si se elige la base `#0C0D10`.
5. Resolver el aviso `Missing fonts` observado en la UI de Figma: confirmar Space Grotesk, Inter y la familia de labels (JetBrains Mono o Public Sans) y aplicar la misma decisión a la biblioteca y los frames.
6. Confirmar visualmente el corte de pantalla 02 y el layout de landing a 390×844; revisar también 375/393/430 px después de integrar. El mock de teclado iOS no reemplaza Safari/iPhone real.

Fuera de Figma: quitar `user-scalable=no` de los prototipos HTML (13/13 lo declaran) antes de volver a exportarlos si se usan como fuente; preservar zoom del navegador. La integración React debe quedar aislada en `.dti-innuro-page`, no cambiar estilos globales ni el e-commerce.

## Discrepancias de tokens

| Fuente | Valores que declara | Diferencia relevante |
|---|---|---|
| YAML de `DESIGN.md` y configuración Tailwind de varios HTML | Fondo/surface `#121316`; primary `#FFFFFF`; lima `#CCF22E`; cian `#00E3FD`; texto `#E3E2E6`; radios `2/4/8/12px` en configuración Tailwind | El `borderRadius.full` del Tailwind de pantallas mide `0.75rem` (12 px), mientras `DESIGN.md` describe `9999px`. Otras pantallas ni siquiera traen el bloque `fontFamily`/radius propio. |
| Tema y guía vigentes del proyecto Stitch | Overrides de marca: neutral `#0C0D10`, primary/acento `#D2F835`, secondary `#00E5FF`, tertiary/surface `#1B1E26`; Space Grotesk / Inter / JetBrains Mono; `ROUND_FOUR` | La colección `Obsidian Atelier` v2 aún entrega tokens compilados distintos: background `#121316`, primary `#FFFFFF`, `primary-container` `#CCF22E`, `secondary-container` `#00E3FD`; sus radios son sm 2, DEFAULT 4, md 6, lg 8, xl 12 y full 9999 px. El frame de landing Figma usa `#0D0E11`, que coincide con `surface-container-lowest` del YAML, no con el neutral override. |
| Prosa de `DESIGN.md` y registro anterior de variables Figma (no re-verificado en esta sesión por el límite MCP) | Base `#0C0D10`; superficie `#1B1E26`; lima `#D2F835`; cian `#00E5FF`; radios 4/8/12 px | Contradice YAML/Tailwind; el registro anterior anotaba además `radius/card=24` y `radius/control=12`. |
| React global | `src/App.css`: negros `#050505/#090A0B`, graphite `#101113/#181A1D/#202327`, lima `#D9FF00`, cian `#1AD9E2`, texto `#F4F4F1`; body usa Arial Narrow/Segoe UI | No cambiar `App.css` ni colores de otras páginas para implementar el DTI. |
| React DTI actual | `src/pages/DTFPage.css`: `--dti-accent:#D9FF00`; borde `rgba(244,244,241,.13)`; glass gradiente propio, blur 20 px; card 20 px, controles 13–14 px, pill 999 px; algunos elementos 4/8 px | Ya está encapsulado en `.dti-innuro-page`; no tocar `App.css` ni tokens compartidos. Sustituir/refinar sus variables locales al acordar el tema, mantener safe-area actual y añadir la CTA fija solo en móvil si se aprueba el diseño. |
| Tipografía y layout | Space Grotesk titulares, Inter cuerpo; los labels son JetBrains Mono en theme/HTML y Public Sans en prosa de `DESIGN.md`; gutter móvil 16 px, margen móvil 20 px, escala 4/8, touch target 48 px | No hay fuentes WOFF2/TTF/OTF locales; el HTML llama Google Fonts. Figma mostraba aviso `Missing fonts`. Confirmar una familia para labels y estrategia de carga; no importar CDN literalmente al React. |

### Tokens de Obsidian Atelier reutilizables como candidatos locales (no aprobados)

| Alias DTI posible | Fuente candidata |
|---|---|
| Canvas `#0D0E11`; base alterna `#0C0D10` | Relleno del frame landing Figma / `surface-container-lowest`; neutral de la prosa |
| Surface `#1B1E26`; recessed `#14161B`; glass `rgba(27,30,38,.72)` | Prosa de `DESIGN.md`; capas de elevación y cards |
| Accent `#D2F835`; technical `#00E5FF`; text `#E3E2E6`; muted `#C5C9AE` | Prosa/overrides de marca; el YAML usa `#CCF22E` y `#00E3FD` |
| Edge `rgba(255,255,255,.08)` (línea superior `.12`) | Borde metálico descrito para Liquid Glass |
| Radius control 4 px; card 8 px; dialog 12 px; pill 9999 px | Prosa `Shapes`; elegir tokens concretos al resolver discrepancias |
| Gutter móvil 16 px; margen 20 px; ritmo 4/8; touch target ≥48 px | Tokens `gutter-mobile`, `margin-mobile`, spacing y layout de `DESIGN.md` |

Estos aliases son una propuesta para un futuro bloque de variables **solo dentro de `.dti-innuro-page`**. Deben sincronizarse antes con Figma/Stitch y no fijan una aprobación ni autorizan tocar la implementación.

No hay un token canónico seguro para fijar en CSS hasta resolver esta contradicción. La implementación inicial debe limitarse a selectores `.dti-innuro-page` y variables locales, sin tocar `:root`, `body`, `App.css` ni estilos compartidos del e-commerce.

## Primer bloque implementable (sin cambios todavía)

**Pantalla 01 — Landing + metros**, solo capa visual móvil en `src/pages/DTFPage.tsx` y `src/pages/DTFPage.css`. Conservar el estado controlado de `metersInput`, `calculateDtiInnuroPrice`, mínimo, envío/recogida, preparación, notas, `ArtworkUploadFlow`, `dtiArtworkCanEnterCart`, `addToCart` y la aceptación existente. La barra CTA fija debe desplazarse al paso de archivo existente; nunca debe saltarse validación ni añadir directamente un artículo.

Recomposición sugerida: encabezado móvil de DTI Only, hero e ilustración conceptual, precio/ancho/mínimo, control de metros conectado al estado actual, resumen de entrega y CTA sticky con `env(safe-area-inset-bottom)`. Mantener el hero desktop y la navegación actuales en el primer incremento. El stepper de metros debe conservar la precisión/semántica del input DTI actual; no reutilizar `QuantityStepper` de carrito a costa de cambiar su incremento entero. No usar estados estáticos de Stitch para totales.

GSAP/ScrollTrigger existentes están en `src/features/motion/scrollMotion.ts` y `src/features/motion/revealAnimations.ts`. `DTFPage.tsx` ya limita sus revelaciones a ≥921 px y `prefers-reduced-motion: no-preference`; conservar esa guarda y no añadir otro motor ni animación forzada a iPhone.

**Preparación de integración (sin cambios React):** el bloque 01 queda listo para implementarse de forma incremental con los límites y reutilización descritos arriba. No hay un impedimento técnico adicional para iniciar la capa visual de landing/configurador; sí falta aprobación visual para afirmar fidelidad al diseño canónico. Antes de cerrar aceptación visual, escoger tokens canónicos (paleta, radios y fuentes), corregir el copy 02 en el archivo original y generar una captura coincidente. Continuar luego con 02/03/04 y checkout/estados; reservar Safari/iPhone físico para QA final.

## Verificación de esta revisión

- Inventario del ZIP: 13 HTML, 13 PNG, `DESIGN.md` y `AUDITORIA_Y_MAPEO.md`.
- SHA-256 del ZIP coincide con el paquete documentado; verificados 13 `code.html` y 13 `screen.png`.
- Lectura estática local: `user-scalable=no` aparece en 13/13 HTML; no hay coincidencias para `fetch`, XHR, Stripe.js o REST de Supabase. Los archivos son prototipos, no lógica funcional.
- Revisados los módulos React activos y endpoints citados en el mapeo. `git diff --check` limpio. No se ejecutaron pruebas porque no se modificó código: el diff es solo documental.
- Cierre visual: la pantalla 02 no se editó; no se concede aprobación a ninguna pantalla con la evidencia disponible. Integración React no iniciada; el primer bloque 01 está preparado y no tiene bloqueo técnico adicional, aunque la fidelidad visual queda pendiente de resolver tokens y copy.
