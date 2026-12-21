# Retrospectiva — configuración comercial y recepción segura de presupuestos

## Contexto

Continuación del cierre RIDAOS 06B + 07A sobre `feat/ridaos-cinematic-commerce-phase-01`, desde `b682c697642564bb9e19153d860a2c05b87d57c5`; implementación guardada en `96e1a48cc518c1b63143362ae4d2debdfab6141b`, fixes de accesibilidad `ca7a1c3`, `853b664` y `e135e6a`. El propietario confirmó canales, horario, dirección, cita previa, tarifa general de diseño y modalidad quote-only de rotulación, wrapping y PPF.

## Problema y solución

Los datos de contacto estaban incompletos o dispersos, algunos textos de recogida DTI no incluían código postal/cita previa y los documentos legales confirmados no aparecían en las ubicaciones localizables. Se centralizaron los datos confirmados y se aplicaron en los recorridos comerciales/DTI. Se añadió una API de presupuesto con validaciones y sandbox, pero sin conectarla al cliente: se conserva `local-only`, DTI-only y fallo cerrado.

La revisión del modelo serverless identificó que un contador en memoria no ofrece limitación compartida entre instancias. Por ello la API requiere un adaptador de rate limit compartido explícito; sin él responde 503 antes de leer el cuerpo. No se creó otro almacén o servicio de rate limiting.

## Evidencia

- `npm test`: 145/145; `npm run lint`: PASS; `npm run build`: PASS; verificaciones de sintaxis y `git diff --check`: PASS. A follow-up keyboard regression found the fixed header could stay translated offscreen while keyboard focus entered it after deep scrolling; CSS `:focus-within` now reveals it. `npm run build` passed and Chrome verified a focused logo at scrollY=1803 with the header transform reset.
- Chrome Preview actual renderizó Contacto, presupuesto y DTI con los cambios confirmados; la URL con parámetro `preview=4987320` seguía enlazada a una instantánea anterior, se validó la ruta sin ese parámetro.
- El backend fue probado mediante provider y rate store sintéticos; se confirmó respuesta sandbox `sandbox_no_delivery`. No hubo entrega real de correo ni recepción conectada al formulario.
- No hubo cambios en producción, pagos o Supabase remoto; no se transfirieron secretos.
- Seguimiento de accesibilidad sobre el build: 27 rutas enlazadas sin overflow horizontal, controles interactivos sin nombre ni saltos de encabezado a 509 CSS px; dos jerarquías semánticas corregidas. La emulación de movimiento reducido confirmó transiciones CSS a 0.01 ms y scroll auto, y luego se restauró la preferencia del navegador.
- Revisión complementaria encontró que GSAP mantenía fades de escritorio y no observaba cambios del sistema mientras el menú estaba abierto. El hook ahora escucha el cambio, cancela el timeline y aplica estado final estático cuando la preferencia pasa a reducir movimiento. Playwright local confirmó el menú visible, transform estable y cierre instantáneo; preferencia restaurada. `npm test` pasó 145/145; `npm run lint`, `npm run build` y `git diff --check` pasaron.

## Aprendizaje reusable y límites

Una configuración de presupuesto serverless debe fallar cerrada si el limitador es solo por proceso; una prueba unitaria de esa caché no demuestra una defensa distribuida. La evidencia aquí valida el contrato inyectable y la rama cerrada, no un almacén distribuido listo para producción.

## Aplicabilidad, riesgos y propuesta al estándar

Aplicable a endpoints de formularios en funciones serverless. Antes de habilitar intake real, inyectar un limitador compartido autorizado y verificarlo en la plataforma de destino. No se propone cambiar el Digital Development Framework: su estándar de seguridad ya exige documentar proveedores, privacidad y tratamiento antes de transmitir datos. No hay aprendizaje anonimizado adicional que justifique PR al framework maestro.

`framework/VERSION` permanece en 1.1.0. `scripts/lesson.py` no existe en el repositorio; se siguió la alternativa local indicada por `framework/FEEDBACK.md`. No se sincronizaron cambios al framework maestro.

## Phase 09 — dirección de cliente de confianza detrás de Vercel — 2026-12-10

- **Problema/evidencia:** el endpoint de presupuestos usaba `request.socket.remoteAddress` antes de `x-vercel-forwarded-for`. Detrás del proxy, eso podía agrupar a visitantes distintos en el mismo límite compartido.
- **Cambio:** se prioriza el encabezado de cliente que Vercel sobrescribe en la solicitud entrante; el socket queda como fallback. Una prueba sintética usa dos IP reservadas de documentación y el mismo socket de proxy, y verifica que se generan claves HMAC diferentes.
- **Verificación:** prueba enfocada 10/10; suite 167/167; lint, build y `git diff --check` pasan. No se llamó a Brevo, no se consultó/modificó Supabase y no se envió correo. Referencia primaria: https://vercel.com/docs/headers/request-headers.
- **Límites y aprendizaje:** prueba de contrato y build locales; no es una prueba de entrega, tráfico real ni configuración runtime de Production. El envío del formulario sigue desconectado y cerrado hasta aprobar privacidad/proveedor y configurar secretos solo en Preview.
- **Framework:** DDF 1.1.0 conserva su estándar; lección específica de Vercel, sin propuesta al framework maestro. `scripts/lesson.py` no existe en el repo y se usa esta ficha según `framework/FEEDBACK.md`.

## Phase 13D — Brevo sandbox authentication follow-up — 2026-12-21

- **Evidence:** the authorized QA probe on the exact stable Vercel alias reached Brevo but returned provider HTTP 401 (the route returned HTTP 502). The source fixes the sandbox header to `X-Sib-Sandbox: drop`, uses a non-deliverable recipient, and reads only `QUOTE_EMAIL_API_KEY`. The user-created MCP key was not used. No email was delivered and no key value was read or logged.
- **Decision:** stop retries until the owner replaces `QUOTE_EMAIL_API_KEY` only in the authorized Preview branch. The client adapter remains local-only, and the general quote endpoint remains fail-closed while privacy, consent, sender, rate-limit-store, and origin settings are unresolved. Keep DTI QA separate from general quote intake.
- **Learning:** a key's presence in a deployment environment does not prove provider authentication; verify with a bounded no-delivery probe and preserve the provider's status without logging response bodies or credentials. No reusable DDF change is proposed; existing provider and secret-handling standards cover this case.
