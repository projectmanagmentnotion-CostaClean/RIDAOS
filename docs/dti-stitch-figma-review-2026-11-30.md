# RIDAOS DTI PERFORMANCE LAB V1.6 — propuesta Stitch iPhone First

Fecha: 30 de noviembre de 2026  
Rama local: `feat/dti-performance-lab-v1-6`  
HEAD: `6844ea7b7069d229bed0c8b3d9e428591fb54744`  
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
- Estas son especificaciones de diseño; GSAP no se añadió ni se ejecutó.

## Verificaciones y límites

- Se midieron las 13 vistas en el canvas de Stitch en viewports renderizados de **390 × 844**, **375 × 844**, **393 × 844** y **430 × 844 CSS px**. En cada tamaño, las 13 instancias reportaron el ancho y alto esperado, `scrollWidth` igual al ancho del viewport y cero desbordamiento horizontal.
- En todos los tamaños, el CTA de la landing y los botones/enlaces visibles midieron al menos 44 px en su menor dimensión. Los inputs radio/checkbox nativos que se dibujan pequeños están representados por sus tarjetas/etiquetas amplias y táctiles; no se usan como targets aislados.
- La landing refinada queda en 390 × 844, con scroll vertical y CTA de al menos 44 px. El canvas se restauró a 390 × 844 después de las pruebas de anchura. Se mantienen visibles las 13 pantallas curadas y el sistema visual; las variantes previas permanecen ocultas, no borradas.
- Estas comprobaciones son medidas de DOM dentro de los iframes renderizados en el canvas de Stitch. No equivalen a una prueba en Safari iOS físico. La prueba física de iPhone/Safari queda aplazada al QA final, como pidió el usuario.
- La revisión visual con Chrome se hizo sobre el canvas Stitch y las capturas de diseño, no sobre Safari iOS físico. La prueba física de iPhone/Safari queda aplazada al QA final, como pidió el usuario.
- No se trasladó el diseño a Figma: el acceso MCP al archivo indicado había quedado limitado por la cuota Starter. La propuesta Stitch queda preparada para revisión y transferencia, no hay frames Figma modificados.
- No se modificó React ni se ejecutaron pruebas de aplicación: el alcance activo es la propuesta visual y su revisión, previa a la implementación.

## Alcance de seguridad

El proyecto Stitch permanece privado. El canvas deja visibles las 13 pantallas curadas y conserva 28 variantes anteriores ocultas; no se borraron sus recursos. No hubo cambios en `main`, Production, DNS, Stripe Live, Supabase, pagos reales, pedidos, correos, publicación o despliegue.

## Siguientes pasos

1. Trasladar/revisar las 13 vistas en Figma cuando haya acceso disponible al MCP de Figma o mediante transferencia manual autorizada.
2. Aprobar visualmente la propuesta y solo después implementar React reutilizando los componentes DTI existentes.
3. Mantener pruebas físicas de iPhone/Safari para el cierre final de QA.
