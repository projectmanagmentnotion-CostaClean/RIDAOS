# Retrospectiva — continuación de bloqueos reales

## Contexto

Continuación local de RIDAOS Cinematic Commerce sobre `feat/ridaos-cinematic-commerce-phase-01`, desde `f5c733f`. El alcance fue reconciliar decisiones del propietario, confirmar identidad/estado del proyecto QA sin leer datos y localizar documentos jurídicos autorizados.

## Problema y solución

El último informe todavía remitía a datos comerciales antiguos y no registraba la revisión posterior de la conexión de Supabase. Se consolidaron los hechos ya confirmados y se eliminó de la lista cualquier pregunta sobre ellos. La conexión de Supabase devolvió el proyecto QA saludable y sus funciones activas; la integración carece de herramienta para invocar una función aislada y tampoco hay acceso de Stripe TEST/PaymentIntent. Se detuvo el recorrido transaccional antes de crear efectos remotos.

La revisión del panel autenticado confirmó Stripe en modo de prueba y abrió las consolas de Stripe TEST y Supabase QA para el propietario. Supabase marca su branch principal como `PRODUCTION` y no devuelve branches de desarrollo; la cuenta conectada solo listó el proyecto Ridaos QA. No hay credenciales de Stripe/Supabase en `.env.local` ni en el entorno del proceso, ni están instaladas las CLI de esos proveedores. No se creó una branch, pues la acción remota puede añadir costes y no se autorizó. Las consolas quedaron marcadas para handoff.

Las búsquedas específicas de archivos locales y Drive no localizaron los documentos legales aprobados. La página Legal conserva resúmenes informativos y no se trató como aviso aprobado. No se inventó ni publicó contenido legal. También quedan pendientes originales visuales y prueba de origen/permisos de reseñas.

La auditoría local de contraste encontró que el token global de error no llegaba a 4,5:1 sobre el panel oscuro más claro. Se reutilizó el coral de error ya definido por el sistema visual en lugar de introducir otro token. El nuevo valor supera 7,7:1 contra los cinco fondos base oscuros comprobados.

Una búsqueda de declaraciones visibles con alfa baja encontró varias etiquetas secundarias en tarjetas y datos de archivo. Se migraron al token cálido existente, que supera 6,3:1 contra los cinco fondos base y 5,07:1 sobre el tono intermedio comprobado. El texto escénico de Home se dejó intacto al confirmarse que su contenedor completo está marcado como decorativo para tecnología asistiva. Esta verificación no cubre texto sobre todos los gradientes ni sobre imágenes.

## Evidencia

- Supabase devolvió `Ridaos DTI QA`, `ACTIVE_HEALTHY`, región `eu-west-3`; el inventario mostró funciones DTI/webhook activas.
- Stripe Dashboard mostró el distintivo `Entorno de prueba`; no se creó ningún PaymentIntent ni se abrió/compartió una clave API.
- Supabase UI mostró `Ridaos DTI QA`, Healthy y `main PRODUCTION`; la lectura de branches devolvió una lista vacía. La enumeración conectada solo contenía el proyecto Ridaos QA.
- Las variables relevantes están ausentes del proceso y `.env.local`; Stripe CLI y Supabase CLI tampoco están instaladas.
- No se leyeron filas de clientes, secretos ni valores de configuración; no hubo SQL, invocaciones, pagos ni escrituras remotas.
- Búsquedas documentales locales y en Google Drive no devolvieron documentos jurídicos identificables.
- `git diff --check` pasó tras la actualización del checkpoint. No se repitieron las 145 pruebas, capturas ni transiciones, porque no hubo cambios de código.
- Tras corregir el token de error, `npm test` pasó 145/145, `npm run lint`, `npm run build` y `git diff --check` pasaron. El cambio sí requirió esta regresión; la medición se limita al token `.field-error` y fondos base, no a todos los pares de texto/fondo.
- Tras ajustar las etiquetas secundarias, la regresión volvió a pasar: `npm test` 145/145, lint, build y diff check PASS.
- Producción, DNS, configuración de publicación y pagos permanecieron sin cambios.

## Aprendizaje transferible

Una respuesta saludable del proyecto y la presencia de funciones desplegadas no certifican un flujo transaccional. Antes de probar webhooks o pagos hay que disponer de un invocador aislado, identidad QA verificada y controles explícitos de limpieza/idempotencia. La falta de una herramienta de invocación se documenta como gate; no se sustituye por SQL directo ni por llamadas de navegador a endpoints con efectos.

## Aplicabilidad, riesgos y propuesta al estándar

Aplicable a QA de integraciones transaccionales con backend remoto. La evidencia está anonimizada en esta lección; los identificadores específicos permanecen solo en el checkpoint local del proyecto. No se propone cambio al Digital Development Framework: sus límites de autorización y separación de ambientes ya cubren este caso. `framework/VERSION` continúa en 1.1.0; no se sincronizó información ni se creó PR al repositorio maestro.

### Continuación: mantener decisiones confirmadas coherentes

La lectura del Preview confirmó que la implementación comercial ya coincidía con los datos del propietario, pero documentos heredados seguían marcando la dirección/visitas y el precio de neones como preguntas abiertas. Se sincronizaron selectivamente el checkpoint y los documentos fuente usados para producción/recorridos; las preguntas restantes ahora corresponden solo a datos o permisos sin evidencia. La validación fue lectura de la UI y `git diff --check`; como no se tocó código, no se repitió la regresión 145/145 ya ejecutada después del cambio de contraste.

En la comprobación manual con teclado sobre una ruta hash, el enlace de salto llevaba a NotFound: una URL de fragmento convencional entraba en conflicto con el router hash. Se corrigió el comportamiento en la aplicación, se aisló en un helper pequeño y se verificó con prueba unitaria y Chrome real. Lección reusable: en una SPA que reserva el fragmento para rutas, los enlaces locales de salto deben cancelar la navegación por defecto y llevar foco/scroll al destino ya montado. Esta evidencia se limita al enlace en Contacto y no equivale a una auditoría completa de teclado o WCAG.

Para revisar el fix en las 22 familias sin repetir 154 capturas, se añadió al runner CDP un modo dirigido que solo valida teclado/foco en dos viewports y emite JSON. La corrida temporal local pasó 44/44 casos; primero fue denegada por la sandbox al enlazar loopback y luego se ejecutó con permiso acotado, manteniendo el bloqueo de solicitudes externas. Herramientas de auditoría completas siguen fuera de la instalación.
