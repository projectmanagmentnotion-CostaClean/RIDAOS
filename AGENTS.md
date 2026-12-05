# RIDAOS PRINT — instrucciones para agentes

Este repositorio es una aplicación ecommerce existente. Su stack y controles DTI se conservan; no aplicar plantillas de bootstrap sobre el proyecto. El framework es **aditivo**: cualquier instrucción previa en otras ubicaciones, decisión aprobada o restricción específica del proyecto sigue vigente y tiene prioridad sobre recomendaciones genéricas.

## Framework de desarrollo
Este proyecto usa Digital Development Framework **1.1.0** como referencia adicional, fijada al commit maestro `59d70ca3eadcbe87c5e727a6feb881f203e5ad60`. Lee `framework/FEEDBACK.md`, `framework/VERSION`, `framework/CHANGELOG.md` y `docs/framework/ADOPTION.md` antes de adoptar nuevas reglas. Conserva las instrucciones, decisiones y controles específicos de este proyecto; no los sustituyas por plantillas del framework. No cambies la versión adoptada sin revisión explícita. El registro de origen y su situación de etiquetas consta en `docs/framework/ADOPTION.md`.

Al terminar cada desarrollo, registra una retrospectiva local con `python scripts/lesson.py <slug> --phase "<fase>"`, aunque no exista aprendizaje transferible. Si el script no está disponible, utiliza la estructura de `framework/FEEDBACK.md` y conserva la ficha en `docs/lessons/`. Antes de proponer una lección al repositorio maestro, elimina secretos, datos personales, código cliente e identificadores; confirma que hay evidencia y que no existe ya una entrada equivalente. Propón los cambios mediante una PR revisable. No sincronices datos automáticamente. Sin acceso remoto, conserva la ficha local y deja anotada la propuesta pendiente.

## Identidad y arquitectura existente
- React 19 + TypeScript + Vite 8, frontend Vercel; backend Auth, base de datos, RLS, Storage y Edge Functions en Supabase; pagos Stripe con TEST/Live separados; Brevo para notificaciones transaccionales (actualmente desactivadas).
- DTI Innuro: ancho útil 55 cm, bobina 60 cm, 15 €/m IVA incluido, mínimo 1 m; envío peninsular 5 € IVA incluido; recogida local aprobada. Corte 18:30 Europe/Madrid. De 1 a 5 m: 48 horas laborables para preparación y despacho; más de 5 y hasta 10 m: 3 días laborables; más de 10 m: contactar. No prometer entrega en estos plazos.
- Mantener el modo público exclusivamente DTI mientras `dti_only_mode` esté activo; preservar el ecommerce preexistente detrás de esta compuerta. No alterar reglas comerciales, Stripe, Auth o UI fuera de un encargo explícito.
- Entornos siempre diferenciados: Vercel Preview/Production, Supabase DTI QA `uzldkpnenmfjfwqfkhre`/Production, Stripe TEST/Live y Brevo desactivado/habilitado. Confirmar destino y SHA exacto antes de cualquier intervención.

## Preflight, límites y autoridad
- Antes de cada tarea: leer Git branch/HEAD, `git status`, diferencias locales, worktree y documentos de estado. No pisar archivos modificados o no rastreados, en especial borradores legales y notas de readiness. Planificar alcance y verificar precondiciones.
- Autorización explícita independiente para Production, DNS, proveedores/contratos, coste, secretos, envíos reales, Stripe Live, migraciones remotas, cambios destructivos, merge a main o publicación. No asumir que una autorización anterior cubre un nuevo acto.
- Nunca mostrar secretos, tokens de pedido, URLs firmadas, datos personales o archivos de arte en logs, retrospectivas, PR ni chats. No usar datos de clientes en QA. No tocar el repositorio maestro automáticamente.
- Supabase: no usar `db push` global en QA por historial de migraciones divergente. Aplicar solo cambios individuales aprobados, conservar versión real y evidencia, rollback y limpieza. RLS/ACL de mínimo privilegio y pruebas negativas por rol.
- Notificaciones DTI: mantener `DTI_EMAIL_TRANSPORT_ENABLED=false` hasta aprobación expresa. Cuatro notificaciones históricas QA están suprimidas y auditadas; no reclamarlas, reactivarlas ni invocar el worker durante preparación Brevo. Separar llamadas Sandbox aisladas de un envío real y conciliación.
- Stripe: no repetir pagos TEST ya verificados ni crear PaymentIntents innecesarios. Firma de webhook, cálculo en servidor, idempotencia y conciliación obligatorios. No activar Live sin certificación y aprobación.
- Legal: el borrador de privacidad DTI no está aprobado ni publicado. No rellenar datos fiscales o plazos legales por inferencia, no aceptar DPA y no activar Brevo hasta validar la política y contratos.

## Especialistas y QA dirigidos
- Producto/operaciones DTI: tarifas, IVA, despachos, adaptación, aceptación de arte y estados de pedido.
- Diseño/UX: dirección Obsidian Atelier, Stitch/Figma como referencias, componentes responsive, accesibilidad y estados de pago; GSAP solo si aporta valor y respeta `prefers-reduced-motion`.
- Backend/seguridad: Supabase RLS, buckets privados, URLs firmadas, permisos staff, migraciones, Stripe, Brevo, auditoría y recuperación.
- Privacidad/legal: RGPD, responsables, destinatarios/subencargados, bases jurídicas y retención; la aprobación corresponde a persona responsable, no al agente.
- QA/DevOps: tests focalizados por impacto, `npm test`, `npm run lint`, `npm run build`, `git diff --check`; clasificar PASS/FAIL/BLOCKED/NOT_VERIFIED y anexar SHA, entorno y evidencia. Evitar repetir controles vigentes sin cambio. Pruebas físicas iPhone/Android/Safari al final, tras cierre legal y candidato.

## Continuidad y cierre
- Leer `docs/framework/STATE_AND_RELEASE.md` y documentos DTI recientes; dar prioridad a evidencia nueva y no tratar documentos históricos desactualizados como estado actual.
- Mantener trabajo incremental en `feat/dti-performance-lab-v1-6` o rama derivada autorizada, sin empujar a main ni Production por defecto.
- Tras cada entrega: actualizar estado y decisión/evidencia, crear retrospectiva local (incluso sin aprendizaje), revisar privacidad de esa ficha y dejar explícito si existe candidata a PR del maestro. Nunca abrir ni fusionar una PR al maestro de forma automática.

