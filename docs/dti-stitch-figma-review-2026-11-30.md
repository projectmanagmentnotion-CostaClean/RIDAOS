# RIDAOS DTI PERFORMANCE LAB V1.6 — propuesta Stitch iPhone First

Fecha: 30 de noviembre de 2026  
Rama local: `feat/dti-performance-lab-v1-6`  
Último commit registrado en esta revisión: `48d868d docs: map active DTI configurator and GSAP`
Proyecto Stitch privado: `RIDAOS DTI PERFORMANCE LAB V1.6 · iPhone First` (`9724577795266542627`)

## Estado

Se preparó una propuesta móvil completa en el proyecto existente de Stitch y se abrió en Chrome para revisión visual. La propuesta conserva el sistema Obsidian Atelier (grafito oscuro, acento lima/cian, Space Grotesk e Inter, superficies glass discretas) y trata cada pantalla como estado independiente de una experiencia móvil; no es una implementación operativa.

El canvas incluye trece pantallas móviles curadas:

| Orden | Vista | Contenido clave |
|---|---|---|
| 00 | Menú móvil DTI-only | DTI Innuro, subir diseño, carrito, mis pedidos, ayuda y contacto; sin catálogo general ni panel interno. |
| 01 | Landing y metros | Precio por metro, mínimo, ancho útil, recogida/envío y CTA principal. |
| 02 | Archivo | PNG/PDF para validación inicial; AI/PSD/SVG/CDR a revisión; estados de error, validación y espera. |
| 03 | Entrega y plazos | Selector de envío/recogida, total recalculado y condiciones de preparación. |
| 04 | Carrito | Línea DTI, arte asociado, desglose e instrucciones de entrega. |
| 05 | Checkout Stripe TEST | Campos vacíos y total visible, sin transmisión ni cobro en el diseño. |
| 05a | Teclado Safari/iOS | Campo de email enfocado, teclado representado y error accesible. |
| 06 | Pago pendiente | El intento no marca el pedido como pagado hasta la confirmación firmada de importe y moneda. |
| 07 | Pago confirmado | Pago confirmado separado de revisión técnica y autorización de producción. |
| 08 | Pago no confirmado | Reintento solo en entorno de prueba y vuelta al carrito. |
| 09 | Seguimiento | Estados comerciales permitidos y ejemplo vacío; sin plazos o tracking ficticios. |
| 10 | Solicitud de adaptación | 35 €/hora + IVA, campos vacíos y aprobación del presupuesto antes del pago. |
| 11 | Estado del presupuesto | Placeholders sin horas ni importe inventados; acciones marcadas como diseño sin acción. |

Las 13 instancias móviles curadas se dejaron en el canvas a 390 × 844 px. Las páginas conservan scroll vertical para el contenido que excede el viewport. Se ajustó la landing refinada y la vista del teclado iOS; la landing deja visible su CTA y los selectores se presentan en tarjetas accesibles.

## Datos comerciales preservados

- Producto real: DTI Innuro por metros. DTF aparece solo como término secundario de búsqueda.
- 15 €/m IVA incluido, mínimo 1 m, ancho útil 55 cm.
- Adaptación profesional: 35 €/hora + IVA; el cliente aprueba el presupuesto antes del pago.
- PNG/PDF pasan validación inicial; AI/PSD/SVG/CDR quedan sujetos a revisión.
- Envío peninsular 5 € IVA incluido; recogida gratuita en Ridaos Print BCN, Carrer d’Aragó 423, Barcelona.
- Corte: 18:30, Europe/Madrid. Hasta 5 m: preparación y despacho en 48 horas laborables; más de 5 y hasta 10 m: 3 días laborables; más de 10 m: bajo consulta. El transporte se suma al tiempo de preparación.
- Stripe se representa solo como TEST, sin cobro ni envío de datos desde estas maquetas.

## Revisión de contenido y accesibilidad

Se inspeccionaron HTML y capturas de las pantallas finales. Se retiraron cifras técnicas y afirmaciones no verificadas (p. ej., DPI, procesos de taller, horas de atención, garantías de cifrado/envío y datos de pedidos o archivos de muestra). Los estados de pago, pedido y presupuesto están rotulados como ejemplos cuando no corresponden a una operación real. En el checkout y la pantalla de teclado los datos personales y de tarjeta quedan vacíos.

El código HTML declara `viewport-fit=cover` y safe areas en las pantallas inspeccionadas. Se incorporó Reduce Motion al sistema visual; las animaciones son únicamente una pauta de diseño, no una animación GSAP implementada. En las pruebas renderizadas, todos los botones, enlaces y roles de botón visibles midieron al menos 44 px; los inputs de radio/checkbox más pequeños quedan asociados a tarjetas/etiquetas táctiles completas.

## Pauta de movimiento para Figma/GSAP

- Cambios de vista y panel: opacidad + desplazamiento vertical máximo de 8 px, 180–240 ms, easing suave sin rebote.
- Stepper de metros y total: actualizar el número sin reordenar el layout; transición de opacidad de 120–160 ms.
- Estados de carga: indicador discreto, sin bucles cuando `prefers-reduced-motion` está activo.
- Liquid Glass: evitar blur expansivo, parallax, partículas y vídeo de fondo; reservar blur para superficies pequeñas y estáticas.
- En `prefers-reduced-motion: reduce`, eliminar traslación y bucles, y presentar los cambios de estado de forma inmediata. En pantallas táctiles, no depender de hover.
- El repositorio ya contiene GSAP + ScrollTrigger en `src/features/motion/scrollMotion.ts`, con `initStorefrontRevealAnimations` reutilizado por `DTFPage.tsx` y `Checkout.tsx`. Estas pautas aún no se han aplicado como nuevas animaciones al rediseño; reutilizar el motor y el soporte de movimiento reducido existentes cuando Figma quede aprobado, sin añadir un segundo motor.

## Verificaciones y límites

- Se midieron las 13 vistas en el canvas de Stitch en viewports renderizados de **390 × 844**, **375 × 844**, **393 × 844** y **430 × 844 CSS px**. En cada tamaño, las 13 instancias reportaron el ancho y alto esperado, `scrollWidth` igual al ancho del viewport y cero desbordamiento horizontal.
- En todos los tamaños, el CTA de la landing y los botones/enlaces visibles midieron al menos 44 px en su menor dimensión. Los inputs radio/checkbox nativos que se dibujan pequeños están representados por sus tarjetas/etiquetas amplias y táctiles; no se usan como targets aislados.
- La landing refinada queda en 390 × 844, con scroll vertical y CTA de al menos 44 px. El canvas se restauró a 390 × 844 después de las pruebas de anchura. Se mantienen visibles las 13 pantallas curadas y el sistema visual; las variantes previas permanecen ocultas, no borradas.
- Estas comprobaciones son medidas de DOM dentro de los iframes renderizados en el canvas de Stitch. No equivalen a una prueba en Safari iOS físico. La prueba física de iPhone/Safari queda aplazada al QA final, como pidió el usuario.
- La revisión física de iPhone/Safari queda aplazada al QA final, como pidió el usuario.
- El archivo Figma existente `RIDAOS DTI — Stitch to Figma · V3.4` (`eZcswUsaW19LnQQXKgtRBn`) está disponible para la cuenta editora. El usuario pegó las 13 pantallas en `Page 1`; Chrome muestra 13 capas de pantalla con nombres 00–11 y la 05a. La landing se inspeccionó en el árbol de capas: `Header compacto`, `Main - Contenido principal compacto` y `Footer - CTA inferior sticky`, con secciones anidadas y Auto Layout. Esto confirma una jerarquía editable de frames/grupos para esa vista, no valida todas las capas de texto/ilustración de las 13 pantallas.
- Inspección adicional desde Chrome: aunque MCP continúa limitado, el editor visual permitió preparar una base local de diseño sin sustituir las pantallas por imágenes. Se creó la colección `DTI · Obsidian Atelier` con variables de color `color/bg/base` `#0C0D10`, `color/surface/graphite` `#1B1E26`, `color/text/primary` `#FFFFFF`, `color/text/secondary` `#C5C9AE`, `color/accent/lime` `#D2F835` y `color/accent/cyan` `#00E5FF`; espaciado `spacing/md` `16` (scope Gap); y radios `radius/card` `24` y `radius/control` `12` (scope Corner radius). Se creó el componente local `DTI / Button` a partir de la CTA inferior existente de la landing, conservando su tamaño y Auto Layout; el relleno y radio están vinculados respectivamente a `color/accent/lime` y `radius/control`. No se completó una biblioteca de componentes para todas las pantallas.
- La lectura visual de la landing confirma jerarquía de capas y Auto Layout en esa pantalla. En `02 · Archivo y validación`, `Main`, `Aside - Acción` y `Header` son subcapas separadas; `Main` contiene grupos identificables de progreso, encabezado y subida, textos separados (incluidos `SUBE TU DISEÑO` y `Formatos válidos: PNG, PDF, AI, PSD, SVG o CDR.`) y grupos independientes para los ejemplos de estado. `05 · Checkout Stripe TEST` es un frame de 390 × 1617 px con Auto Layout vertical. Estas vistas verificadas no son capturas planas. La inspección de los otros 11 árboles y la vinculación sistemática de sus capas a variables/componentes quedan pendientes: los nodos de algunas selecciones múltiples del editor no se pudieron aislar con seguridad. Se preservaron las pantallas del usuario y no se aplanaron.
- Estado actualizado en la continuación V3.4: `figma_whoami` confirma cuenta Admin/Full Seat en plan Starter; una sola llamada nueva a `get_metadata` para el frame `02 · Archivo y validación` volvió a responder `You've reached the Figma MCP tool call limit on the Starter plan` (`INVALID_ARGUMENT`). No repetí la llamada. Las operaciones de lectura/escritura MCP están bloqueadas por cuota en esta comprobación. No se hizo ningún cambio visual ni se aprobaron pantallas.
- Comprobación adicional de solo lectura en Figma por Chrome: el árbol de Page 1 presenta las 13 capas raíz 00–11, incluida 05a. Los frames 00 Menú móvil DTI-only (390 × 915.78), 01 Landing + metros (390 × 844.5), 02 Archivo y validación (390 × 852.5) y 11 Presupuesto (390 × 1345) muestran Auto Layout vertical en el panel de propiedades. El checkout TEST ya se había observado con Auto Layout vertical a 390 × 1617. La capa raíz 02 aparece bloqueada (indicador de candado en el panel) y la acción de expandir no reveló subcapas; la selección conserva el panel de propiedades, pero el lienzo muestra parcialmente el concepto desktop y texto superpuesto. La herramienta Find del archivo, con alcance `This page`, no encontró coincidencias para `Formatos válidos`, así que tampoco permitió localizar el texto con seguridad (esto no demuestra que la capa de texto no exista). No pude comprobar el render aislado, modificar copy ni aprobar contenido; no desbloqueé la capa ante esta discrepancia visual.
- Auditoría de copy: la pantalla 02 muestra `Formatos válidos: PNG, PDF, AI, PSD, SVG o CDR` y repite la lista completa en selector/error, sin aclarar el tratamiento distinto por formato. El copy que debe aplicarse y comprobarse visualmente antes de aprobar es: `PNG/PDF: impresión directa tras validación técnica. AI/PSD/SVG/CDR: revisión técnica obligatoria.` Para adaptación: `35 €/h + IVA, sujeta a presupuesto y aprobación antes del pago.` Los estados de ejemplo sí separan validación PNG/PDF y revisión vectorial. La corrección visual sigue pendiente y no se editó texto al no poder confirmar de forma segura las capas correspondientes. El resto de los valores comprobados en las 13 pantallas se contrastó con los requisitos comerciales; DTF aparece solo como búsqueda, no como nombre del producto.
- Auditoría fuente Stitch (solo lectura): `list_screens` devuelve las 13 vistas MOBILE existentes y se descargó el HTML de las 13, sin crear variantes. Las pantallas 00/01 mantienen DTI como producto y DTF como búsqueda; 01 confirma 15 €/m IVA incluido, mínimo 1 m, 55 cm, envío 5 € y recogida BCN. La 03 muestra corte 18:30 Europe/Madrid, 48 horas laborables hasta 5 m, 3 días laborables de más de 5 a 10 m y consulta para más de 10 m; el transporte se añade al plazo. 04 y 05 mantienen el desglose 15 € + 5 € = 20 € para el ejemplo de 1 m; 05 etiqueta Stripe TEST y sin cobro real. 06 espera al webhook firmado; 07 separa pago confirmado, revisión técnica y autorización de producción; 08 deja el pago pendiente si Stripe no confirma; 09 identifica ejemplos y ausencia de pedido activo; 10 explica 35 €/hora + IVA, presupuesto por correo y aprobación previa sin cobro inmediato; 11 conserva horas/importe como placeholders y acciones sin efecto. Hallazgo comercial pendiente: solo la pantalla 02 conserva la lista común de extensiones en encabezado/selector/error; no distingue ahí la impresión directa PNG/PDF tras validación técnica de la revisión técnica obligatoria AI/PSD/SVG/CDR. La revisión del contenido de Stitch no equivale a validar el copy pegado en Figma.
- Consistencia del recorrido: menú → landing/cantidad → archivo → entrega → carrito → checkout TEST → pendiente/confirmado/no confirmado → seguimiento; adaptación → presupuesto con aprobación previa. El pago confirmado sigue explícitamente sujeto a revisión técnica. Las vistas de estado y cotización están marcadas como ejemplos y el menú no sugiere un carrito real precargado. La copia de subida indicada arriba impide aprobar por ahora el recorrido como copy final.
- No se implementó React ni se ejecutaron pruebas de aplicación: el rediseño sigue pendiente de corregir copy y completar la revisión de capas/componentes Figma.

## Mapeo propuesto Figma → React

El mapeo se deriva del código actual y sirve para la siguiente revisión; no implica cambios React. En Figma se creó `DTI / Button` desde la CTA existente; el resto de componentes propuestos aún no se ha creado ni auditado como componente reutilizable. Completar componentes editables según se revisen sus nodos: `DTI / Step`, `DTI / Delivery option`, `DTI / Price row`, `DTI / Field`, `DTI / Status notice`, `DTI / Menu item` y `DTI / Artwork state`. La colección local actual es `DTI · Obsidian Atelier`; reutilizar sus variables de color/radio/espaciado y añadir solo los tokens necesarios tras contrastar estilos y tipografías Space Grotesk / Inter / JetBrains Mono con el archivo existente.

Verificación de lectura del código en esta continuación: `DTFPage.tsx` calcula el precio con `calculateDtiInnuroPrice`, monta `ArtworkUploadFlow` y presenta adaptación con presupuesto pendiente; `Checkout.tsx` solo monta `DtiStripePayment` cuando la validación del archivo pasó, el cliente aceptó la referencia y, si se solicita adaptación, existe presupuesto aprobado. Carrito usa `CartLineItem` y `CartSummaryPanel`; checkout y carrito comparten `initStorefrontRevealAnimations`. Esta evidencia confirma el destino funcional del mapeo, pero no crea Code Connect ni vincula nodos Figma sin una revisión del árbol.

| Pantalla Stitch | Componentes React existentes para reutilizar | Estado de cobertura |
|---|---|---|
| 00 Menú DTI-only | `src/App.tsx`, `src/components/PageShell.tsx`, `src/config/publicationContext` | Enrutado/modo DTI existe; el menú de pantalla aún necesita un componente comercial reutilizable. |
| 01 Landing + metros | `src/pages/DTFPage.tsx`, `src/config/pricing/dtiInnuroPricing.mjs`, `src/features/artwork-upload/components/ArtworkUploadFlow.tsx`, `src/features/motion/revealAnimations.ts` | `DTFPage.tsx` es la implementación activa: mantiene cantidad, entrega, precio, estado de arte y CTA. El hook `useDtfConfiguratorState.ts` no tiene consumidores en `src`; no mapearlo como fuente activa ni crear otro configurador. |
| 02 Archivo y validación | `src/features/artwork-upload/components/ArtworkUploadFlow.tsx`, `ArtworkReferenceApprovalCard.tsx`, `ArtworkIssueModal.tsx` | Reutilizar la máquina de estados de subida/aceptación y sus variantes visuales. |
| 03 Entrega y plazos | `src/pages/DTFPage.tsx`, `src/features/cart/utils/cartShipping.mjs`, `src/config/pricing/dtiInnuroPricing.mjs` | La selección de entrega y el precio se administran en la página/configuración activa y el store del carrito; el diseño separa este paso como pantalla dedicada. |
| 04 Carrito | `src/pages/Carrito.tsx`, `src/features/cart/components/CartLineItem.tsx`, `CartSummaryPanel.tsx`, `QuantityStepper.tsx` | Componentes reutilizables ya presentes. |
| 05 Checkout Stripe TEST | `src/pages/Checkout.tsx`, `src/features/cart/components/CheckoutStepRail.tsx`, `src/features/dtf/DtiStripePayment.tsx` | Flujo real de prueba existente; mantener estados de pedido y confirmación webhook diferenciados. |
| 05a Teclado iOS | Los mismos `Checkout.tsx` y campos de formulario; variante responsive/estado de foco | Es una especificación visual del teclado Safari, no un teclado propio que haya que implementar. |
| 06 Pago pendiente | `src/features/dtf/DtiPaymentFeedback.mjs`, `dtiPaymentResult.mjs`, `src/pages/Checkout.tsx` | Estado pendiente del webhook existente. |
| 07 Pago confirmado | `src/features/dtf/useDtiGuestOrder.ts`, `src/pages/MisPedidos.tsx`, `src/pages/DetallePedido.tsx` | Pago confirmado continúa separado de revisión técnica y autorización de producción. |
| 08 Pago no confirmado | `DtiPaymentFeedback.mjs`, `dtiPaymentResult.mjs`, `DtiStripePayment.tsx` | Reutilizar feedback y reintento de Stripe TEST. |
| 09 Seguimiento | `src/pages/MisPedidos.tsx`, `src/pages/DetallePedido.tsx`, `src/features/dtf/useDtiGuestOrder.ts` | Estados reales de invitado y etiquetas comerciales ya existen. |
| 10 Solicitar adaptación | `src/pages/DTFPage.tsx`, `src/features/dtf/useDtiGuestOrder.ts`, función `dti-adaptation-quotes` | El servicio de presupuesto existe; revisar con producto si se mantiene la petición integrada al configurador o se extrae a vista. |
| 11 Presupuesto | `src/pages/Checkout.tsx`, función `dti-adaptation-quotes` | Aprobación/rechazo se procesa en checkout; falta un componente visual dedicado que represente los estados editables de la propuesta. |

Antes de aprobar el diseño, revisar directamente en Figma estas invariantes de recorrido: menú limitado a DTI; cantidad mínima 1 m; 15 €/m e IVA incluido; envío 5 € o recogida gratuita con total actualizado; formatos diferenciados entre validación PNG/PDF y revisión AI/PSD/SVG/CDR; Stripe TEST; pago pendiente hasta webhook; pago sin aprobación técnica; presupuesto aprobado antes del pago; ausencia de datos operativos simulados. La revisión comercial previa se comprobó contra Stitch y el código fuente; no se aprueban todavía los textos de las capas pegadas en Figma porque sus nodos no se pudieron inspeccionar completamente.
- No se modificó React ni se ejecutaron pruebas de aplicación: el alcance activo es la propuesta visual y su revisión, previa a la implementación.

## Alcance de seguridad

El proyecto Stitch permanece privado. El canvas deja visibles las 13 pantallas curadas y conserva 28 variantes anteriores ocultas; no se borraron sus recursos. No hubo cambios en `main`, Production, DNS, Stripe Live, Supabase, pagos reales, pedidos, correos, publicación o despliegue.

## Siguientes pasos

1. Corregir en Stitch/Figma el texto de formatos de la pantalla 02 y verificar de nuevo el contenido visible.
2. Restablecer la cuota de Figma MCP o habilitar llamadas suficientes; inspeccionar las 13 jerarquías, aplicar y verificar el copy pendiente, completar componentes/variables y validar las instancias en el archivo existente. Las 13 pantallas siguen disponibles en Stitch y están pegadas como capas editables en Figma, pero no se validó el traslado capa por capa ni se sustituyeron por capturas.
3. Aprobar visualmente Figma y completar el mapeo de instancias a React; solo después implementar el rediseño reutilizando la lógica existente.
4. Mantener pruebas físicas de iPhone/Safari para el cierre final de QA.
