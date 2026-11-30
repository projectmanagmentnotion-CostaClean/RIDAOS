# RIDAOS DTI V1.6 — auditoría final de integración iPhone First

Fecha: 30 de noviembre de 2026
Rama base revisada: `feat/dti-performance-lab-v1-6`
SHA base: `720dbfdc5e645e1dfdde4267a5e3c5ceeb77e41e`
Alcance: ZIP local Stitch corregido, flujos React, funciones/migraciones fuente y pruebas locales. No se crearon pedidos ni PaymentIntents y no se consultó ni modificó Supabase durante esta auditoría.

## Cobertura real de las 13 pantallas

El ZIP contiene 13 `code.html` y 13 capturas estáticas: `00`–`11` y `05a`. Es una referencia de diseño, no una implementación aprobada ni una prueba operativa. La integración combina vistas React y estados del servidor; no existen trece páginas independientes.

| # | Referencia Stitch | Implementación React / cobertura | Estado y diferencia |
|---|---|---|---|
| 00 | Menú DTI Only | `App`, navegación premium, drawer móvil y política de publicación | PASS funcional. Se conserva el catálogo y el e-commerce original; DTI Only es una política de exposición, no borrado de rutas. |
| 01 | Landing y metros | `DTFPage`, precio por metro, selector decimal, entrega, plazos, upload y CTA segura | PASS funcional candidata. Precio 15 €/m IVA incluido, mínimo 1 m, 55 cm, envío 5 € y recogida BCN. Figma aún no aprobó fidelidad visual. |
| 02 | Archivo y validación | `ArtworkUploadFlow`, validación local orientativa, subida servidor y aceptación separada | PASS de flujo implementado; visual/copy BLOCKED por discrepancia en la referencia: el estado PNG/PDF titula validación completada pero el cuerpo aún dice revisión pendiente. React mantiene explícito que la validación técnica del servidor está pendiente. |
| 03 | Entrega y plazos | Reglas de precio/envío/plazo reutilizadas desde helpers compartidos | PASS funcional, integrado en configurador/carrito; no es vista separada. Corte 18:30 Europe/Madrid, 48 h hasta 5 m, 3 días hasta 10 m, más de 10 m bajo consulta; transporte adicional. |
| 04 | Carrito | Carrito existente, store y resumen calculado | PASS funcional y candidato visual. La captura local es sintética; no representa una compra remota. |
| 05 | Checkout Stripe TEST | Checkout existente, datos/contacto y Payment Element condicionado a Stripe TEST | PASS de arquitectura fuente; ningún pago iniciado en esta sesión. La captura de error solo muestra validaciones locales, no rechazo Stripe. |
| 05a | Teclado iOS | Campos nativos, `inputMode`, autocomplete y foco | BLOCKED: el prototipo no sustituye Safari ni teclado de iPhone físico. |
| 06 | Pago pendiente | Feedback de intento y estado consultado; resultado sujeto a webhook | PASS de integración; no se inventa confirmación. Sin evento nuevo en esta auditoría. |
| 07 | Pago confirmado | Estados del pedido y confirmación derivados del servidor/webhook firmado | PASS de protección fuente; no se generó ni revalidó pago. No confundir el informe QA histórico con una prueba de esta sesión. |
| 08 | Pago no confirmado | Errores/reintentos de Payment Element y backend | PASS de integración fuente; no se provocó un rechazo remoto para evitar nuevos intentos. |
| 09 | Seguimiento | Lista/detalle de pedidos, token de invitado y estados confirmados | PASS de flujo fuente. El acceso invitado corresponde a un pedido; el detalle no revela rutas privadas ni estados futuros. Sin E2E real de ownership en esta sesión. |
| 10 | Solicitud de adaptación | Toggle/notas en configurador y creación ligada al pedido; cotización consultable en checkout | PARCIAL visual: lógica y precio 35 €/h + IVA integrados, pero Stitch plantea formulario/adjunto autónomo que no existe como pantalla propia. No duplicar hasta aprobación de diseño. |
| 11 | Ejemplo de presupuesto | Cotización real y decisiones aprobar/rechazar integradas en checkout | PARCIAL visual: los controles funcionales existen en línea; no hay vista dedicada del ejemplo. Los importes de Stitch son ilustrativos. |

## Correcciones de integración reproducibles

- El total canónico de `dti_orders.total_cents` ya incluye la cotización aprobada (la función SQL de decisión y `dti-payment-intent` lo calculan así). Checkout y Detalle validan `producto + envío + adaptación aprobada` contra ese total y lo muestran sin sumar otra vez; los estados pendiente y dato inconsistente tienen regresión.
- El estado de cotización se mostraba como código inglés; ahora usa el etiquetado español existente.
- Aprobar/rechazar no bloqueaba la acción durante la petición. Ahora ambas opciones se deshabilitan mientras se guarda y una referencia síncrona evita doble envío por doble clic.
- Se mantiene el gate existente: AI/PSD/SVG/CDR (y cualquier resultado `manual_review`) no pueden pagar hasta aprobación profesional; la aceptación del cliente no es revisión técnica. La cotización solicitada se aprueba antes de pagar. No se modificó backend, política ni esquema.
- Copys auditados: producto real DTI, búsqueda DTF; archivos PNG/PDF pasan validación inicial del servidor antes de ser aptos para impresión; formatos profesionales requieren revisión antes de producción; no se afirma que la previsualización local apruebe el arte. Sin nuevas afirmaciones de prestaciones no verificadas.

## Protección y evidencia

| Área | Resultado | Tipo de evidencia / límite |
|---|---|---|
| Sesión/ownership | PASS en implementación | Código exige dueño autenticado o token de invitado con hash válido; las pruebas del repositorio inspeccionan los gates. No equivale a E2E entre dos usuarios contra Supabase/Postgres. |
| Tablas y Storage privados | PASS en configuración fuente; QA real parcial/histórico | RLS deny directo y bucket privado en migraciones; el acceso a URLs firmadas está limitado a operación staff autorizada. La evidencia QA histórica documenta anon rechazado/listado vacío, pero el 403 de staff autenticado sigue sin verificarse en esta sesión. |
| Pagos y webhooks | PASS de protección fuente; BLOCKED como prueba nueva de QA | Firma sobre raw body, modo test, EUR/importe y deduplicación existen. Tests/fact histórico son sintéticos o anteriores. No se creó PaymentIntent ni se reenvió webhook. |
| Emails | BLOCKED para entrega real | Transporte de notificaciones desactivado; tests locales cubren plantillas/stub, no entrega externa. |
| Capturas modificadas | Conservar como evidencia local limitada | `docs/artifacts/dti-cart-390.png` y `docs/artifacts/dti-checkout-error-390.png` se mantienen y se incluyen como capturas de UI local. Carrito/error de campos usan datos sintéticos; no demuestran pedido, Stripe, QA remoto ni dispositivo físico. |
| Figma | BLOCKED / aprobación pendiente | El ZIP no prueba sincronización. Faltan revisión visual de las 13 vistas, resolver copy de pantalla 02 y decidir presentación autónoma de adaptación/presupuesto. |
| Safari/iPhone físico | BLOCKED | Requiere comprobar 375–430 px, teclado, safe area, zoom accesible, foco, scroll y estados con dispositivo real. |

## Matriz final

| Dimensión | Estado | Criterio para cerrar |
|---|---|---|
| Implementación visual | PARCIAL | Aprobar en Figma los 13 frames, unificar tokens/tipografías y resolver diferencias 02/10/11; luego contrastar implementación en tamaños iPhone. |
| Funcionalidad | PASS local / parcial remota | Regresión de checkout aprobada; para QA final recorrer carga, corrección/reintento, quote y estados sin cambiar los gates ni registrar datos reales. |
| Seguridad | PASS fuente / BLOCKED E2E | Mantener gates actuales; verificar en un entorno QA aislado ownership cruzado, 403 staff autenticado y acceso anon a Storage sin alterar datos existentes. |
| Correos | BLOCKED | Definir proveedor y autorización operativa; primero probar entrega controlada a destinatario interno con transporte todavía apagado hasta aprobación. |
| Pruebas físicas | BLOCKED | Completar Safari/iPhone real tras aprobación visual Figma y registrar resultados separados del test local. |

## Preview protegida y alcance de publicación

La rama se publica en Vercel como Preview (`target: null`); el proyecto `ridaos` está marcado `live: false` y mantiene `ssoProtection.enabled: true`. La URL de entrega se vincula al último SHA de esta rama y queda protegida por Vercel Authentication. No se han reasignado aliases ni cambiado dominios o políticas de publicación. No se publica Production, no se toca `main`, DNS, Stripe Live, Supabase ni sus datos.

## QA final — condiciones de entrada

1. Aprobación de los 13 frames en Figma, incluida la decisión visual de 10/11 y copy/captura consistente de 02.
2. Checkout muestra siempre base + envío + adaptación aprobada, y los estados pendiente/aprobado/rechazado se muestran en español.
3. Carga, validación inicial, revisión manual, reintento, rechazo y resultado pendiente/confirmado siguen condicionados por el servidor; no usar prototipos como estado operativo.
4. Revisión de seguridad real en QA con datos de prueba ya preparados, sin modificar datos persistentes ni generar nuevos pedidos/PaymentIntents para esta revisión.
5. Prueba física en Safari/iPhone, incluidas safe areas, teclado, zoom, foco y errores de formularios.
6. Activación de correo solo después de una prueba interna autorizada; aprobación separada para cualquier cambio en Supabase Auth, Stripe o Production.
