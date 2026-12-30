# RIDAOS PRINT Commerce V2 — checkpoint de continuidad

Fecha: 2026-12-29
Framework fijado: DDF 1.1.0
Rama: `feat/ridaos-commerce-v2`
HEAD comprobado antes de esta continuidad: `f18ac18` (`docs(commerce): refresh public experience benchmark`)

## Estado del trabajo

Se continuó sobre el worktree ya existente, sin limpiar ni reemplazar cambios previos. Se añadieron localmente los candidatos de creación de pedido universal y subida privada por línea de arte, junto con clientes QA/locales, migraciones candidatas, pruebas y documentación. Sticker Lab V1.1 conserva su tabla aprobada de cantidades y precios; una cesta mixta mantiene un único envío de 5 € IVA incluido y se despacha cuando estén preparadas todas las líneas.

### Subida de arte

- `commerce-artwork` vincula el archivo a una línea de `commerce_orders` mediante la identidad autenticada o un token invitado cuyo hash se compara en servidor.
- Valida el archivo con los validadores DTI existentes, aplica un límite de 20 MiB, crea un hash SHA-256, escribe en el bucket privado existente y registra versión y evento.
- Conserva idempotencia por clave/digest. Usa `upsert: false` para que una petición concurrente no sobrescriba ni borre un objeto ya creado.
- Los archivos profesionales quedan para revisión manual. Ninguna subida cuenta como aceptación del cliente o aprobación profesional; ningún resultado habilita pago.
- Cliente local preparado con URL QA/local exacta, clave pública, bearer de Auth o token invitado, `credentials: omit`, `no-store` y respuestas sanitizadas.

### Pedido universal

- El endpoint de pedido calcula precios en servidor, aplica la única entrega aprobada a la cesta mixta y guarda snapshots de pedido/líneas mediante RPC idempotente.
- Solo puede dejar el pedido `awaiting_artwork` y `unpaid`; nunca crea un PaymentIntent.
- El cliente no está conectado al checkout. Requiere versiones legales publicadas y secreto dedicado de invitado.

## Verificación local

- Suite completa actual: **328/328 PASS**.
- Pruebas focalizadas de pedido/arte y contratos: **39/39 PASS**.
- ESLint: **PASS**.
- TypeScript + Vite build: **PASS**, 554 módulos transformados.
- `git diff --check`: **PASS**, con avisos de conversión LF/CRLF en tres archivos preexistentes.

## Gates todavía abiertos

- Ambas migraciones nuevas son candidatas locales; no se ejecutaron en Postgres ni se aplicaron en Supabase.
- Las Edge Functions `commerce-orders` y `commerce-artwork` no se desplegaron; las banderas de creación y subida permanecen apagadas.
- No se verificaron CORS, Auth, ownership, Storage, Service Role, atomicidad SQL, permisos ni respuestas del runtime real.
- La creación de pedido no está conectada al checkout y la subida no está conectada a la UI. Faltan flujo de aceptación de arte, lectura autenticada de historial y protección contra abuso/rate limiting.
- Términos y privacidad carecen de versiones aprobadas y publicadas configuradas. No se activaron pagos, correo, marketing ni campañas.
- No se desplegó, migró ni escribió en Supabase/Stripe/Brevo/Vercel/DNS. No se modifican Production ni `main`. El estado del commit y push de esta rama se anota al consolidar la entrega.

## Continuidad recomendada

Primero revisar y probar los SQL en Postgres aislado de QA, incluyendo rollback y roles reales. Después definir rate limiting y políticas de invitado, integrar el cliente de pedido/subida a una ruta QA protegida, cubrir aceptación de arte y lectura de estado, y validar CORS/Storage/Auth en QA antes de cualquier activación explícita. Mantener el proyecto sin operaciones comerciales mientras sigan abiertos los gates legales y técnicos.

## Retrospectiva

`docs/lessons/2026-12-28-commerce-artwork-upload-candidate.md`.

## Continuidad — historial universal privado

- Se añadió el endpoint de solo lectura `commerce-order-status` para listar hasta 20 pedidos de la identidad Auth verificada y consultar un único pedido invitado mediante token de posesión en header.
- El cliente se restringe a QA/local, no guarda el token en URL, omite cookies, comprueba los totales y reconstruye una respuesta allowlisted.
- El endpoint deriva ownership en servidor, devuelve como máximo 20 líneas y 10 versiones de arte por línea en vista detallada; omite nombre/email/dirección, tokens, rutas Storage y URLs firmadas. CORS es exacto y el preflight no lleva cuerpo.
- La pantalla `MisPedidos` puede mostrar ese historial si se activa de forma explícita `VITE_RIDAOS_COMMERCE_ORDER_STATUS_MODE=qa`, con Auth en Supabase y URL/clave pública restringidas a QA/local. Cuando está activo, oculta la lista de demostración y no la usa como fallback si la lectura falla. El modo está apagado por defecto.
- Pruebas focalizadas del endpoint/cliente/contrato/runtime/UI: **17/17 PASS**. Suite completa actual: **328/328 PASS**. Lint y build PASS; `git diff --check` PASS con los tres avisos LF/CRLF preexistentes.
- Sigue siendo candidato local: no se aplicó el esquema ni se desplegó la función; no hay QA runtime, paginación o descarga de archivos. El listado Auth devuelve como máximo los 20 pedidos más recientes. La configuración de Vercel/Supabase y el flag no se verificaron ni activaron.
- Retrospectiva: `docs/lessons/2026-12-28-commerce-order-status-ownership.md`.

## Cierre de checkpoint antes de pausa

- Suite completa repetida en este cierre: **328/328 PASS**.
- `npm run lint`: **PASS**.
- `npm run build`: **PASS**, TypeScript limpio y Vite transformó 558 módulos.
- La rama contiene la consolidación local de Commerce V2, Sticker Lab V1.1, DTI-only, carrito/check-out, auth QA/local, pricing de servidor, candidatos de pedido/arte, historial privado, plantillas locales y pruebas.
- Commit de código y pruebas publicado en `origin/feat/ridaos-commerce-v2`: `7cf3e69` (`feat(commerce): consolidate commerce v2 QA candidate`). El push creó la rama remota y configuró su upstream; no se realizó force-push ni se tocaron otras ramas.
- `docs/lessons/` queda local y sin staging, según el acuerdo DDF para retrospectivas privadas. Los informes de `docs/commerce/` sí forman parte de la consolidación solicitada.
- Ninguna migración se aplicó; ninguna Edge Function se desplegó; ningún entorno remoto se modificó. Pagos, correo, marketing y campañas siguen desactivados.

## Continuidad — 2026-12-29 (acceso autenticado a arte privado)

- Se añadió la Edge Function candidata `commerce-artwork-access`. Solo GET/OPTIONS, CORS exacto, modo apagado por defecto y habilitación por `COMMERCE_ARTWORK_DOWNLOAD_ENABLED=true`.
- El handler verifica Auth o token invitado, ownership de pedido, relación entre versión/línea/pedido, bucket privado exacto y ruta de objeto esperada antes de firmar. Devuelve una URL temporal de 45 segundos, sin exponerla en listados ni escribir estado.
- El cliente se restringe a Supabase QA/local, usa clave pública, `credentials: omit`, `no-store`, redirecciones bloqueadas y valida el origen/ruta del enlace antes de recuperarlo. La interfaz QA convierte la respuesta en un Blob efímero para evitar navegación o persistencia del enlace firmado; solicita la descarga solo tras acción explícita y exige además `VITE_RIDAOS_COMMERCE_ARTWORK_DOWNLOAD_MODE=qa`. Ambas compuertas siguen apagadas/no configuradas.
- El resumen de pedido incluye solo el UUID de versión allowlisted, necesario para una solicitud posterior. No incluye ruta Storage, nombre original ni enlace firmado.
- Pruebas focalizadas de acceso, cliente, UI, contrato y modo de ejecución: **29/29 PASS**. Suite completa: **340/340 PASS**. Lint y build PASS; Vite transformó 559 módulos.
- Sin cambios remotos: migración de ownership aún no aplicada, función no desplegada, Auth/CORS/Storage no verificados en runtime. El uso de `createSignedUrl` y la política real de expiración se deben validar en Supabase QA antes de habilitar el flag. La descarga de invitado está disponible en el contrato cliente/servidor, aunque la UI integrada actual cubre cuentas autenticadas.
- Retrospectiva local: `docs/lessons/2026-12-29-commerce-artwork-short-lived-download.md`.

## Continuidad — 2026-12-29 (aceptación explícita de versión)

- La tabla candidata `commerce_order_artwork_acceptances` conserva una fila auditable por versión, idempotency key, actor, fecha y versión fija del texto. No sustituye a la revisión técnica ni crea autorización de producción o pago.
- `commerce-artwork-accept` comprueba Auth o token invitado, ownership de pedido, relación pedido/línea/versión, estado impago y estado mutable. Un replay exacto devuelve el resultado previo; reusar la versión o clave de modo distinto responde conflicto. No modifica `commerce_orders` ni `commerce_order_lines`.
- El detalle de `commerce-order-status` obtiene únicamente fecha de aceptación asociada a UUID de versión allowlisted. El panel de cuenta carga detalle de pedido de forma perezosa y deja por separado descargar y aceptar, ambos con banderas QA distintas y apagadas por defecto.
- Pruebas focalizadas de aceptación, detalle, UI, contrato y runtime: PASS. Suite completa: **350/350 PASS**. `npm run lint`: PASS. `npm run build`: PASS (560 módulos).
- El código `ff274e4` y este checkpoint se publicaron en `origin/feat/ridaos-commerce-v2` mediante push normal. No se publicó `main` ni se desplegó la candidata.
- SQL permanece como candidato local. No se aplicó migración ni se desplegó ninguna función; ownership, RLS, Auth, CORS y Storage reales siguen sin verificar. No se activaron pagos, correo, marketing ni campañas.
- Retrospectiva local: `docs/lessons/2026-12-29-commerce-artwork-customer-acceptance.md`.

## Continuidad — 2026-12-29 (benchmark público actualizado)

- Se releyeron las fuentes públicas oficiales de D.Franklin (ficha y envíos) y adidas España (adiClub y ayuda de puntos). El benchmark registra fecha y limita la aplicación a patrones de claridad, sin adoptar productos, recursos, tarifas, pagos o reglas de fidelidad de terceros.
- Se anotó expresamente que la revisión de contenido no constituye una prueba instrumentada móvil, una medición de rendimiento, un estudio de conversión ni una certificación de Ridaos.
- Documento actualizado: `docs/commerce/COMMERCE_V2_PUBLIC_BENCHMARK_2026-12-23.md`.
- Retrospectiva local: `docs/lessons/2026-12-29-commerce-benchmark-current-review.md`.

## Continuidad — 2026-12-29 (métodos de acceso de cuenta en Web QA)

- Se recuperaron cambios locales previamente marcados `assume-unchanged` y se hicieron visibles para Git sin descartarlos: acceso por contraseña existente, OTP por correo y Google OAuth detrás de `VITE_RIDAOS_AUTH_METHODS_MODE=qa`.
- La bandera de métodos passwordless/OAuth solo resuelve a `qa` cuando Auth está en modo Supabase y la URL coincide exactamente con Ridaos Web QA (`hwkkuhsbizcqsakxahyk.supabase.co`). El resto de entornos resuelve a `disabled`; el acceso por código usa `shouldCreateUser: false` y no crea cuentas.
- Se corrigió la composición de `runtimeConfig`, que tenía una propiedad de objeto insertada como argumento y no compilaba. Se ajustó el borrador de cuenta para distinguir el flujo implementado de la configuración remota aún pendiente.
- Suite completa: **351/351 PASS**. `npm run lint`: PASS. `npm run build`: PASS (560 módulos). `git diff --check`: PASS con avisos de conversión de saltos de línea.
- No se modificaron variables de Vercel, Auth/SMTP/templates de Supabase, proveedores OAuth, usuarios ni datos remotos. El flag sigue sin configurar; no se enviaron correos ni se intentó OAuth remoto. La configuración de plantilla OTP, proveedor Google, límites/rate limiting y el recorrido PKCE requieren validación en Web QA antes de activar la interfaz.
- Sin cambios en Production, main, DTI QA, Stripe, Brevo, DNS o políticas de publicación. La rama candidata de Commerce V2 permanece separada.
- Retrospectiva local: `docs/lessons/2026-12-29-commerce-customer-auth-qa-methods.md`.

## Continuidad — 2026-12-29 (recuperación de acceso de cliente en Web QA)

- El repositorio de Auth agrega solicitud de recuperación y actualización de contraseña. El destino se construye desde el origen actual con HTTPS obligatorio fuera de localhost y se rechaza si el modo no es QA o la URL de Supabase no coincide con Web QA.
- La interfaz solo ofrece recuperar acceso con la compuerta de métodos QA. El formulario de contraseña nueva se abre por el evento oficial `PASSWORD_RECOVERY` de Supabase Auth; una URL/fragmento arbitrario no habilita ese estado. Las respuestas de solicitud no revelan si el correo existe.
- La contraseña tiene validación mínima de ocho caracteres y confirmación de coincidencia. El transporte de Auth no se configuró ni llamó; el enlace, su lista de retorno y el cambio de contraseña siguen sin prueba remota.
- Pruebas focalizadas ampliadas dentro de la suite completa: **352/352 PASS**. `npm run lint`: PASS. `npm run build`: PASS (560 módulos). `git diff --check`: PASS con avisos LF/CRLF.
- La interfaz continúa apagada porque `VITE_RIDAOS_AUTH_METHODS_MODE=qa` no está configurado. No se crearon usuarios ni se solicitó correo. Sin cambios remotos, Production, main o DTI QA.
- Retrospectiva local: `docs/lessons/2026-12-29-commerce-customer-auth-recovery.md`.

## Continuidad — 2026-12-29 (contrato de recuperación y estado del checkout)

- Se añadieron pruebas de contrato que comprueban que la UI requiere el evento Supabase `PASSWORD_RECOVERY` para abrir el cambio de contraseña, que la llamada de recuperación usa el redirect QA validado y que la actualización usa la API oficial de Auth.
- Se corrigió el registro histórico incorrecto de HEAD: el remoto estaba en `7b469b3` tras dos pushes fast-forward; el SHA se había confirmado mediante lectura de GitHub. No hubo divergencia ni force-push.
- Confirmación funcional independiente del checkout: el universal sigue sin crear pedidos remotos; el candidato client/server está desconectado y depende de versiones legales que aún no están aprobadas. El flujo DTI existente conserva su ruta separada de pruebas.
- Suite completa: **354/354 PASS**. `npm run lint`, `npm run build` (560 módulos) y `git diff --check`: PASS. La rama sigue siendo `feat/ridaos-commerce-v2`; ningún servicio remoto fue modificado.
- Retrospectiva local: `docs/lessons/2026-12-29-commerce-customer-auth-recovery-contract.md`.

## Continuidad — 2026-12-29 (repetición segura DTI y Sticker Lab)

- El historial universal de pedidos ofrece volver al configurador para DTI y Sticker Lab. DTI lleva solo metraje; Sticker Lab lleva pack, forma, dimensiones y acabado allowlisted. El precio y disponibilidad se vuelven a revisar desde el producto actual.
- No se transportan archivos, notas, estado de cotización, aceptación, pago, direcciones ni identidad del pedido anterior. El enlace Sticker no se muestra si la política de publicación no permite abrir Sticker Lab.
- La lectura del deep link valida cada opción, el rango de 8 cm y el pack vigente; duplicados, valores fuera de catálogo o rutas incorrectas fallan cerrados. No crea pedido ni pago.
- Suite completa: **358/358 PASS**. `npm run lint`: PASS. `npm run build`: PASS (561 módulos). `git diff --check`: PASS con avisos CRLF existentes.
- Esta repetición solo mejora el inicio del configurador; el pedido universal y la validación real de precio/stock siguen sin conectarse a un backend transaccional. No hubo escrituras remotas.
- Retrospectiva local: `docs/lessons/2026-12-29-commerce-dti-order-repeat.md`.

## Continuidad — 2026-12-29 (verificación final de repetición de Sticker Lab)

- Se añadió prueba de visibilidad del enlace Sticker en función de la ruta publicada actual, manteniendo el configurador DTI repetible en DTI Only.
- Suite completa final: **359/359 PASS**. Lint y build PASS; Vite transformó 561 módulos. `git diff --check` PASS con avisos de conversión de saltos de línea.
- El cambio permanece en la rama Commerce V2; no se desplegó ni se escribieron pedidos, archivos, Auth o configuración remota.
- En esta rama se publicaron por push fast-forward los commits `56d9589` (métodos de acceso QA) y `7b469b3` (recuperación de contraseña). La rama local y la referencia remota verificada por GitHub quedaron en `7b469b3`; no se forzó ni se desplegó.
- Los métodos OTP, Google y recuperación siguen apagados en Preview porque no existe la variable de habilitación ni la configuración de Web QA/plantilla/proveedor. No se envió ningún correo ni se inició OAuth. La cuenta comercial solo podrá exponer esos métodos tras la compuerta exacta QA; Production y DTI permanecen fuera del alcance.

## Verificación posterior en Preview — 2026-12-29

- Preview protegida de `feat/ridaos-commerce-v2`: `dpl_AcqsS2dVu5oAsNSppLS8NAQWqNxQ`, alias `ridaos-git-f-4b8126-projectmanagmentnotion-costacleans-projects.vercel.app`, estado `READY`, commit `79bb8c354b31a788517ca9920d03cae76abcd03e`. Vercel confirma SSO para todos los deployments salvo dominios personalizados.
- Navegador en la Preview confirmó DTI con `2.5 m`, subtotal `37,50 €`, archivo pendiente y botón de añadir desactivado; la repetición no reutiliza arte ni habilita compra sin nueva carga y validación.
- La ficha Sticker Lab confirmó pack `1.000`, forma personalizada `7,5 × 4 cm`, acabado brillo, precio actual `180,00 €` y archivo pendiente. Solo las opciones allowlisted se precargan.
- Suite completa posterior a ambos recorridos: **359/359 PASS**. Lint, TypeScript/Vite build (561 módulos) y `git diff --check`: PASS.
- Production, `main`, DNS, variables, Supabase, Stripe y Brevo no se modificaron. La rotación de `QUOTE_EMAIL_API_KEY` continúa a la espera de que el propietario la guarde directamente en Vercel; no se hizo prueba de correo.

## Continuidad — 2026-12-29 (repetición segura de configuración DTI)

- En «Pedidos de tu cuenta», cada línea DTI permite volver al configurador con el metraje anterior en un parámetro de ruta allowlisted. La ruta rechaza valores fuera de 1–10 m, pasos distintos de 0,1 m, duplicados y rutas ajenas.
- El recorrido no traslada archivos privados, aceptación, pago, identidad, dirección ni estado. La ficha muestra un aviso y exige adjuntar y validar de nuevo el archivo antes de continuar.
- Prueba focalizada de panel/contrato: 3/3 PASS. `npm run lint`: PASS. `npm run build`: PASS (561 módulos). `git diff --check`: PASS con avisos LF/CRLF.
- Es una nueva extensión del historial, así que no se repitió la suite completa certificada. No se hizo push, deploy ni cambio de configuración remoto. La Preview continúa sin habilitar el flag de cuenta que haría visible el historial QA; Production, `main`, DTI y servicios externos siguen intactos.
- Retrospectiva local: `docs/lessons/2026-12-29-commerce-dti-order-repeat.md`.

## Cierre de continuidad — 2026-12-29 (rama candidata guardada)

- SHA local y publicado en `origin/feat/ridaos-commerce-v2`: `79bb8c354b31a788517ca9920d03cae76abcd03e` (`feat(account): repeat current Sticker Lab options`). El `git push` terminó como fast-forward desde `8061368` hasta `79bb8c3`; no se forzó ni se publicó otra rama.
- La rama incluye la repetición segura DTI y Sticker Lab, las rutas de Auth QA apagadas por defecto y sus pruebas. La verificación de código más reciente sigue siendo la evidencia de **359/359 PASS**, lint y build PASS (561 módulos); desde esa verificación no se modificó código de aplicación.
- El único cambio de este cierre es este checkpoint. Las retrospectivas bajo `docs/lessons/` continúan locales y sin seguimiento; se conservaron intactas y no se añadieron al push.
- No se creó deployment ni se cambió Preview, Production, `main`, DNS, Supabase, Stripe, Brevo, transporte, pedidos o campañas.
- El objetivo Premium Commerce V2 sigue **parcialmente cumplido**: la repetición precarga configuración actual, pero no convierte el checkout universal en flujo operativo. Siguen abiertos los gates de legales aprobados, integración remota de pedidos/arte, cuenta y perfil persistentes, reglas aprobadas de Ridaos Club, proveedor de correo y validación física móvil.

Nota de continuidad: los renglones previos de este documento registran lo que se sabía al redactarlos. Este cierre supersede las referencias anteriores a `7b469b3` o a “no se hizo push” para la rama actual.

## Continuidad — 2026-12-29 (versiones legales en pedido universal)

- El cliente de `commerce-orders` ahora exige `termsVersion` y `privacyNoticeVersion` explícitos y los envía junto con las dos aceptaciones booleanas.
- El handler compara ambas versiones con la configuración aprobada del servidor; si los documentos cambiaron desde que se preparó el checkout, responde `409 legal_version_mismatch` antes de calcular/persistir el pedido. La ausencia de configuración sigue respondiendo `503 legal_configuration_required`.
- Suite completa: **360/360 PASS**; pruebas focalizadas del cliente y handler: **22/22 PASS**. Lint y build PASS; Vite transformó 561 módulos. `git diff --check` PASS con avisos CRLF/LF existentes.
- Es una protección del candidato local; no se conectó el checkout, no se desplegó la Edge Function ni se aplicó la migración. No hay versiones legales aprobadas/publicadas, y la página Legal sigue siendo un esquema informativo. No se enviaron datos, no se crearon pedidos y no se habilitaron pagos.
- Commit publicado: `e2885c69ae7b12444761e20ba588d480c7e4a4e0`. Vercel generó la Preview `dpl_CeewaL3xBG4XtNk62wkXuM9MJd71` en `READY`, vinculada a ese SHA y a la rama feature. Alias: `ridaos-git-f-4b8126-projectmanagmentnotion-costacleans-projects.vercel.app`.
- El proyecto Vercel `ridaos` mantiene SSO activo para todos los deployments salvo dominios personalizados; la Preview usa el alias branch, por lo que queda protegida. No se cambiaron settings ni variables del proyecto.
- Retrospectiva local: `docs/lessons/2026-12-29-commerce-order-legal-version-binding.md`.

## Continuidad — 2026-12-29 (acción de checkout móvil)

- El checkout ahora marca sus pasos activos para reservar espacio inferior en viewport móvil y fija el grupo de acciones del paso actual sobre una superficie legible, respetando `safe-area-inset-bottom`. Al llegar a confirmación, se quita la reserva.
- Se añadió prueba de contrato visual/CSS para clase del paso, sticky action y safe area. Pruebas focalizadas combinadas: **23/23 PASS**; suite completa **361/361 PASS**. Lint y build PASS; Vite transformó 561 módulos. `git diff --check` PASS.
- La verificación solo cubre el contrato del código: no es una revisión visual instrumentada ni una prueba física de Safari/iPhone o Chrome/Android. No se conectó ni cambió ningún flujo de pedido o pago.
- Incremento publicado como `4aa2e39` en `feat/ridaos-commerce-v2`. Vercel lo tiene en `READY` (`dpl_63nxWryGuVa4QyampRMDQYq7yWhz`) en el alias Preview protegido `ridaos-git-f-4b8126-projectmanagmentnotion-costacleans-projects.vercel.app`.
- Retrospectiva local: `docs/lessons/2026-12-29-commerce-checkout-sticky-action.md`.

## Continuidad — 2026-12-29 (análisis de diferencias Premium Commerce V2)

- Se leyó el objetivo V2 completo y se revisaron las instrucciones locales, la versión DDF fijada y los componentes existentes de catálogo/carrito, checkout/pedidos/arte, cuenta/Auth/Club y comunicaciones. Matriz de reutilización, estado y dependencias: `docs/commerce/COMMERCE_V2_PHASE0_GAP_ANALYSIS_2026-12-29.md`.
- Confirmación remota de solo lectura: GitHub `feat/ridaos-commerce-v2` apunta a `25a2fd45b84e728c72aee4a156a99378b830e48b`. Su árbol coincide con HEAD local `7ae4f41ae1fc0596a4e28954a4d075284198e9cd` (`26dd26af5999fe6cb3b831885d9210843ab16e2c`). La ref `origin/feat/ridaos-commerce-v2` local está dos commits detrás; no se usó como prueba del HEAD remoto.
- Vercel confirma `dpl_GDK6BNPDFskkdyGYBJe2HioW9spm` en `READY`, vinculado al commit remoto `25a2fd4`, alias `ridaos-git-f-4b8126-projectmanagmentnotion-costacleans-projects.vercel.app`, target `null`. El checkout no se pudo abrir en la ventana aislada de navegador; la inspección visual actual queda NOT VERIFIED. No se modificó la otra ventana abierta.
- Después de revisar el checkpoint aparecieron cambios locales de UI móvil en copy/rail y estilos, con su prueba de contrato. La candidata local dio **362/362 PASS** y build PASS (561 módulos); la Preview remota `25a2fd4` aún no contiene ese incremento. Lint se volvió a ejecutar por separado antes de consolidar. No se confunde el resultado local con deployment.
- Diferencias principales: checkout universal aún usa proveedores de pago simulados; pedidos/arte/Auth/historial tienen candidatos locales con flags apagados, sin runtime QA acreditado; cuenta/perfil persistentes y administración real no están cerrados; RIDAOS Club sigue en simulación/primitivas sin economía aprobada; plantillas no enviables y Brevo `WAITING_PROVIDER`. El diff completo del análisis queda en `docs/commerce/COMMERCE_V2_PHASE0_GAP_ANALYSIS_2026-12-29.md`.
- No se modificaron Production, `main`, DNS, Supabase, Stripe, Brevo, transporte, pedidos, usuarios, datos ni campañas. Las retrospectivas locales sin seguimiento se conservaron. La V2 sigue parcialmente cumplida; siguientes dependencias: aprobación de textos/versiones legales, runtime QA aislado de pedido/arte, revisión visual y después pruebas físicas.

## Continuidad — 2026-12-29 (candidato móvil consolidado)

- Commit local y remoto en `feat/ridaos-commerce-v2`: `9474206750c131a241089c80d2d2be0eab4cbb7e` (`feat(checkout): clarify mobile progress and local preview`). Árbol `b69de2131c25c2f52c029ac12774272366a2a240`; push fast-forward desde `25a2fd4`.
- El checkout compacta el progreso en móvil, conserva el paso actual accesible, aclara qué datos quedan locales cuando no hay DTI QA configurado y mantiene acciones y safe area. Pruebas: **362/362 PASS**. ESLint PASS; TypeScript/Vite build PASS (561 módulos); `git diff --check` PASS, con aviso normal de normalización LF/CRLF.
- Vercel confirma `dpl_CVh7vZAaVFAAvtb5STYcJsddhjXp` `READY`, vinculado al SHA `9474206`, alias Preview `ridaos-git-f-4b8126-projectmanagmentnotion-costacleans-projects.vercel.app`, target `null`. El checkout no se inspeccionó visualmente en navegador porque la navegación de la ventana aislada no se completó; pruebas visuales físicas siguen pendientes.
- La matriz de fase 0 está en `docs/commerce/COMMERCE_V2_PHASE0_GAP_ANALYSIS_2026-12-29.md`. Las retrospectivas de `docs/lessons/` permanecen locales, privadas y sin seguimiento.
- Sin cambios en Production, `main`, DNS, Supabase, Stripe, Brevo, transporte, pedidos, cuentas ni campañas. La V2 continúa parcialmente cumplida; los gates legales, runtime QA pedido/arte, perfil persistente, Club y cierre físico siguen abiertos.

## Continuidad — 2026-12-29 (coherencia y densidad del checkout móvil)

- La inspección renderizada de la Preview a 304 × 853 px encontró tres defectos concretos: el titular decía «en un solo paso» mientras había cuatro pasos, el rail colapsaba en cuatro tarjetas verticales y repetía «Confirmación», y el aviso local ocupaba demasiada altura.
- Se corrigió el titular, se etiquetó el estado final como «Finalizado», el rail móvil ahora usa cuatro indicadores compactos con el paso actual anunciado en texto y mantiene sus nombres para lectores de pantalla. El aviso de modo local se redujo conservando que no se sube archivo, no se envía pedido y no se cobra.
- Pruebas focalizadas: **2/2 PASS**; suite completa: **362/362 PASS**; lint y build PASS (561 módulos); `git diff --check` PASS. El cambio está publicado en Preview; la verificación visual renderizada posterior se registra en la continuidad siguiente.
- No se creó pedido ni se inició pago. Production, `main`, DNS, Supabase, Stripe y Brevo no se modificaron.
- Retrospectiva local: `docs/lessons/2026-12-29-commerce-checkout-progress-rail.md`.


## Continuidad — 2026-12-29 (verificación renderizada móvil)

- La Preview con el código del commit 9474206750c131a241089c80d2d2be0eab4cbb7e (dpl_CVh7vZAaVFAAvtb5STYcJsddhjXp, READY) se abrió en navegador y se probó a 390 × 844 CSS px. El checkout muestra un título coherente, cuatro etapas compactas y el texto de etapa actual; document.body.scrollWidth y document.documentElement.clientWidth fueron ambos 375 px, sin desbordamiento horizontal.
- Se abrió la ficha DTI desde el menú móvil. El archivo seguía pendiente y «Añadir al carrito» estaba deshabilitado. No se seleccionó ni subió un archivo, no se creó pedido y no se inició pago.
- Los deployments de documentación posteriores a 9474206 están READY y conservan el código. La emulación del navegador no certifica Safari/iPhone o Chrome/Android físicos.
- Production, main, DNS, Supabase, Stripe y Brevo no se modificaron.

## Continuidad — 2026-12-29 (contratos de plantillas transaccionales)

- Se reforzó `tests/commerceTransactionalDrafts.test.mjs` para cubrir las once claves de lifecycle, falta de consentimiento comercial, no enviabilidad, evento server-side obligatorio, HTML claro/oscuro y responsive, escape de contenido, limpieza de controles, límites y rechazo de claves desconocidas.
- Pruebas focalizadas: **4/4 PASS**. Suite completa: **363/363 PASS**. `npm run lint` y `npm run build`: PASS (561 módulos). La suite incorpora una prueba focalizada de layout del historial móvil.
- `docs/commerce/EMAIL_TEMPLATE_COVERAGE.md` aclara que la compatibilidad light/dark es una declaración de CSS probada, no una prueba real de clientes de correo.
- Sin transporte, proveedor, evento remoto o campaña. No se conectó Brevo ni se envió correo. La ficha de aprendizaje se conservó local, sin seguimiento en Git.

## Continuidad — 2026-12-29 (compactación del historial de pedidos móvil)

- La Preview mostró el título largo y cada pedido demo apilaba estado, fecha e importe con espacio vertical excesivo. El título y el aviso ahora son más directos; las fichas móviles conservan estado junto al pedido y presentan fecha/total en dos columnas.
- El aviso sigue identificando estos registros como ejemplos, no como pedidos reales. La ficha DTI-only y sus estados verificados no cambian.
- Pruebas focalizadas: **6/6 PASS**; suite completa: **363/363 PASS**; lint y build PASS (561 módulos); `git diff --check` PASS. La nueva vista espera deployment y verificación renderizada posterior.
- No se consultaron ni alteraron cuentas, pedidos, archivos o servicios remotos. Production, `main`, DNS, Supabase, Stripe y Brevo permanecen intactos.
- Retrospectiva local: `docs/lessons/2026-12-29-commerce-order-history-compact.md`.

## Continuidad — 2026-12-29 (vista móvil de pedidos y revisión de email)

- La vista de historial de pedidos recibió un título más compacto, aviso de demostración más claro y tarjetas móviles con metadatos en dos columnas; los controles conservan una altura táctil mínima de 44 px. La prueba de contrato asociada cubre verdad de datos y estructura móvil. No se habilitó historial remoto.
- Las pruebas de email transaccional se ampliaron para cubrir once claves, falta de requisito de consentimiento comercial, no enviabilidad, declaración de HTML claro/oscuro y responsive, escape y límites. No se modificó renderer ni transporte.
- Suite completa integrada: **363/363 PASS**; focalizadas de email/pedidos móviles: **5/5 PASS**; ESLint, TypeScript/Vite build (561 módulos) y `git diff --check`: PASS. La evidencia de email no certifica clientes reales; el diseño de historial móvil no se validó visualmente en dispositivo.
- `docs/commerce/EMAIL_TEMPLATE_COVERAGE.md` registra el alcance de la nueva cobertura. Se creó retrospectiva local para email y se conservarán notas privadas fuera de Git.
- Sin acceso a pedidos reales, proveedor, mensajes, migraciones remotas ni cambios en Production, `main`, DNS, Stripe o Brevo.

## Verificación renderizada posterior — 2026-12-29

- La Preview privada del commit remoto `7056676b25ec49bb4cfe341a0e5f174bec62d4bb` (`dpl_E5YBbu2gDmcFFsKwGoNRrPA96dsx`, READY) se abrió en navegador a 390 × 844 CSS px en `#/mi-cuenta/pedidos`.
- Se vieron las cinco tarjetas demo con estado alineado junto al pedido, fecha e importe en dos columnas y acciones táctiles. El aviso deja claro que son ejemplos y no operaciones reales. Ancho de viewport: 390 px; ancho de contenido/scroll: 375 px; no hubo desbordamiento horizontal.
- No se habilitó persistencia remota ni se creó o alteró ningún pedido. La comprobación corresponde al navegador emulado, no a dispositivos físicos.
- Production, `main`, DNS, Supabase, Stripe y Brevo no se modificaron.

## Continuidad — 2026-12-29 (visor responsive de emails y estado QA actual)

- Código de la vista responsive confirmado en la rama candidata: commit `f340e6d603079ca097c6e838f69d6c383d68b1bd`; checkpoint documental más reciente previo a esta actualización: `6977289b7e3e7a8649d1566d0415f1afb3cdb768`. No se hizo force-push.
- Vercel Preview para `6977289`: deployment `dpl_36j2basb6f6svGEEKpgvohf57w77`, estado `READY`, `target: null`; alias de deployment `ridaos-5k99x6yi3-projectmanagmentnotion-costacleans-projects.vercel.app`. Alias protegido estable: `ridaos-git-f-4b8126-projectmanagmentnotion-costacleans-projects.vercel.app`.
- La ruta `#/dev/email-previews` queda visible solo en el alias estable permitido. Un hostname de deployment individual se probó y el guard la ocultó como ruta no disponible, como está diseñado.
- Revisión renderizada en el alias estable a 390 × 844 CSS px: opción móvil de 390 px se adapta al panel de 339 px; iframe renderizado a 337 px. En la opción escritorio, el iframe conserva 600 px con scroll dentro del panel. En ambos casos `document.body.scrollWidth = 375` y `document.documentElement.clientWidth = 375`; sin desbordamiento horizontal del documento.
- Los once borradores disponibles se mantienen locales y ficticios. El panel declara que el transporte está apagado y que no envía ni guarda mensajes; no se produjo envío ni cambio de proveedor.
- Suite de la candidata: **364/364 PASS**; `npm run lint`: **PASS**; `npm run build`: **PASS**, TypeScript limpio y Vite transformó 565 módulos; `git diff --check`: **PASS**. La emulación no sustituye pruebas en clientes de correo reales ni dispositivos físicos.
- Brevo continúa `WAITING_PROVIDER`; transporte/campañas y operaciones comerciales siguen desactivados. Legal, runtime QA de pedido/arte, checkout universal, persistencia de perfil, economía de Club, rendimiento medido y pruebas físicas siguen abiertos.
- Sin cambios en Production, `main`, DNS, Supabase, Stripe, Brevo, transporte, pedidos, usuarios o campañas. Las retrospectivas DDF de `docs/lessons/` permanecen locales y privadas.

## Cierre de esta continuidad — 2026-12-29

- La aserción de regresión para exigir `max-width: 100%` en el visor móvil se publicó como commit `1dacfb4c8d8e78ca0959dbc89e873303ae758820` en la rama candidata. La suite equivalente ejecutada localmente dio **364/364 PASS**, ESLint **PASS**, TypeScript/Vite build **PASS** (565 módulos) y `git diff --check`: **PASS**.
- Preview de ese commit: deployment `dpl_7R2uDskNvXevyzDj6hoTYPo6ydV7`, estado **READY**, `target: null`; alias estable exacto `ridaos-git-f-4b8126-projectmanagmentnotion-costacleans-projects.vercel.app`. La revisión responsive renderizada del alias estable quedó verificada para móvil y escritorio.
- Los checkpoints de fase 0 y continuidad se actualizaron en la misma rama. Esta actualización documental se hará en un commit posterior; el deployment READY anterior conserva el código ya revisado.
- El árbol local de RIDAOS_COMMERCE_V2 se mantiene en su historial local y conserva las notas `docs/lessons/*.md` sin seguimiento. La cabeza remota de la rama se verificó por separado; no se intentó force-push ni se alteraron ramas ajenas.
- V2 permanece **PARCIALMENTE CUMPLIDO**. No se conectaron pedidos/arte al runtime QA, no se publicaron términos, no se activó cuenta persistente, Club, Brevo, pagos, marketing ni campañas. No se tocó Production, `main`, DNS, Supabase, Stripe ni datos de clientes.


## Verificación de continuidad Phase 13 — Preview y bloqueos externos — 2026-12-30

- El presupuesto de píxeles móvil del hero se integró en la rama Preview mediante cambios puntuales. Vercel deployment `dpl_C4WcAboz3WZmwKaKqzg93nbtxRKy`, SHA `268d5cf987477980c2012b14122e3c2cfc468a1c`, estado **READY**, `target: null`; el alias estable `ridaos-git-f-4b8126-projectmanagmentnotion-costacleans-projects.vercel.app` apunta a esa deployment. El ajuste limita el DPR móvil a 1.35 y se actualiza al cruzar 767 px. No se declaran FPS ni Core Web Vitals medidos.
- La ruta de cuenta se revisó renderizada en el alias: la navegación muestra enlaces directos a pedidos/seguimiento y archivos; perfil y Club conservan sus anclas. Los estados de autenticación, perfil, pedidos y Club siguen identificados como demostración/preparación y no muestran persistencia real.
- Verificación local sobre el árbol con ambas mejoras: pruebas focalizadas **7/7 PASS**, suite **375/375 PASS**, ESLint PASS, TypeScript/Vite build PASS (**568 módulos**), `git diff --check` PASS.
- La migración `20261222_web_qa_cms_permissions_and_fk_indexes.sql` y su rollback fueron revisados: cambia solo dos políticas UPDATE (editores pueden despublicar a draft; admins mantienen publicación) y agrega cinco índices IF NOT EXISTS; rollback restaura las políticas anteriores y conserva los índices. No se aplicó: ambos enlaces Supabase conectados deniegan acceso al proyecto `hwkkuhsbizcqsakxahyk`.
- Brevo y Vercel están abiertos en las pantallas de API keys y variables del proyecto. La única entrada `QUOTE_EMAIL_API_KEY` localizada está acotada al Preview de `feat/ridaos-cinematic-commerce-phase-01`; no se mostró ni registró su valor. No se generó ni sustituyó una clave y no se ejecutó sandbox ni envío. Se requiere que el propietario genere la clave restringida, la guarde en esa única entrada y confirme.
- Producción, `main`, DNS, Stripe y Supabase permanecen sin cambios. RIDAOS Web QA debe hacerse visible en el conector Supabase antes de ejecutar la migración autorizada.


## Ajuste de contraste Phase 13 — 2026-12-30

- El badge editorial rosa se oscureció en el token de marca y el sistema Commerce. La prueba `commerceDesignContrast.test.mjs` verifica contraste AA para texto normal en las superficies comerciales.
- Evidencia local tras este cambio: prueba focalizada **1/1 PASS**, suite **376/376 PASS**, lint PASS, TypeScript/Vite build **568 módulos PASS**, `git diff --check` PASS. No se repitió QA visual completo.
- Sin cambios de Production ni de configuraciones de servicios.


## Recuperación de Preview — 2026-12-30

- Las cuatro compilaciones intermedias de la revisión de contraste fallaron porque las actualizaciones de CSS llegaron truncadas. Se restauró el contenido completo de `App.css`, `brandTokens.ts` y `commerceTokens.css`; Vercel volvió a compilar correctamente.
- Deployment final: `dpl_H19Zvagh7PRfPxUkfVk3kVdLF2XG`, SHA `645281e0941859ca2eb25a5a717690fd88bed87a`, **READY**, `target: null`; el alias estable de Commerce V2 apunta a ella. Los despliegues fallidos anteriores no recibieron el alias.
- Producción permanece intacta. El test completo local tras el ajuste sigue en **376/376 PASS**, lint/build PASS (568 módulos).


## Contraste de tokens semánticos Phase 13 — 2026-12-30

- El token semántico editorial usa la variante rosa legible y el rosa original se conserva como token gráfico. La prueba cubre seis tokens de texto/acento sobre page, panel y panel elevado, y el badge sobre fondos translúcidos.
- Contraste mínimo comprobado: **5.87:1**. Prueba focalizada **1/1 PASS**, suite **376/376 PASS**, lint/build PASS (568 módulos). Esto cubre las combinaciones enumeradas, no certifica todos los componentes y estados.
- Sin cambios en Production, `main`, DNS, Supabase, Stripe ni Brevo.
