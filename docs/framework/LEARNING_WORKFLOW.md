# Retrospectivas y retroalimentación con el maestro

Marco 1.1.0, referencia `framework/FEEDBACK.md` y `AGENTS.md`.

## Procedimiento obligatorio tras cada desarrollo
1. Registrar el resultado, incluso sin lección portable: `python scripts/lesson.py <slug> --phase "<fase>"` (o `py -3` en Windows). El script crea archivo nuevo y rechaza sobrescribir fichas existentes.
2. Completar contexto, problema/causa, solución, evidencia anonimizada, aplicabilidad, riesgos y decisión. Añadir entorno/SHA y si QA fue estático, mock o real; no falsear certificación.
3. Marcar `Sin aprendizaje transferible` cuando corresponda y conservar la ficha local.
4. Antes de compartir: quitar identidades, emails, UUID de pedidos, dominios particulares, secretos, IP internas, capturas de clientes y código propietario; sustituir por placeholders no reversibles. Revisar duplicados en el maestro, hechos frente a hipótesis y riesgo de extrapolación.
5. Si existe mejora generalizable, preparar una rama y PR **separada** en el repositorio maestro con cambio preciso en estándar/plantilla/validación, changelog/versión propuesta cuando aplique, pruebas y revisión independiente. Requiere autorización para la publicación y nunca se fusiona automáticamente.
6. Ejecutar en el maestro `python scripts/validate.py` y `python -m unittest discover -s tests` antes de la PR. Si no se tiene acceso o no hay mejora portable, conservar el aprendizaje sin sincronización.

## Especialistas RIDAOS activables según fase
- Producto/preimpresión: reglas por metros, calidades de arte, aceptación de archivo y adaptación aprobada.
- Diseño/UX/Accesibilidad: Stitch/Figma, tipografía de marca, estados, responsive, contraste, teclado, Safari.
- Frontend: flujos React, feedback de pago, estados, GSAP proporcional.
- Backend/DB/seguridad: Supabase Auth/RLS/Storage/Edge, firmas, auditorías, roles y negativas reales.
- Pagos y operaciones: Stripe TEST, PaymentIntent, idempotencia, reconciliación, envío y seguimiento de pedidos.
- Privacidad/Legal: RGPD, Brevo DPA, avisos legales y retención; decisiones requieren responsable humano.
- QA/revisor independiente/DevOps: pruebas por impacto, release gates, CI, backup, rollback, Vercel.

## Prohibiciones
- No sincronización automática ni acceso directo del agente a secretos o datos reales para crear lecciones.
- No usar el master como sistema de telemetría ni como recopilador de datos de clientes.
- No modificar la versión del framework ni reglas del maestro sin adopción y revisión deliberadas.

