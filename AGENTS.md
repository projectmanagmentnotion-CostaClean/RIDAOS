# RIDAOS PRINT project guidance

## Minimalismo funcional comercial

Prioriza la composición visual y la conversión antes de compactar. Aprovecha el viewport con una escena principal adaptable y evita márgenes, tarjetas y bloques repetidos. Organiza las referencias secundarias mediante paneles accesibles y conserva los formularios, títulos, contenido SEO y acciones comerciales. En móvil prioriza el gesto táctil y evita flechas innecesarias. Permite el desplazamiento natural, sin scroll hijacking ni alturas que recorten contenido. Ajusta la densidad al propósito de cada servicio. Verifica los cambios con la checklist de Visual QA.

## Calidad de diseño operativo

La aplicación administrativa se rige por minimalismo funcional empresarial, separado de la dirección Industrial Cinema comercial. Prioriza tareas, estados, búsqueda, filtros guardables, detalle contextual y trazabilidad; no añadas gráficos decorativos ni una biblioteca completa sin requisitos verificables. Trata las áreas legacy que se identifican como demostración como no operativas. No conectes módulos a datos reales sin autenticación, permisos por rol, límites de entorno, registro de cambios y pruebas de recuperación definidos. Mantén DTI QA separado del panel general.

## Cinematic Commerce design work

For the Ridaos Cinematic Commerce redesign, read docs/ridaos-cinematic-commerce/README.md and the applicable role skill under .agents/skills/ before proposing or implementing a visual change.

- Design direction and tokens: .agents/skills/ridaos-design-director/SKILL.md
- Information architecture and conversion: .agents/skills/ridaos-ux-ui-specialist/SKILL.md
- Visual and responsive acceptance: .agents/skills/ridaos-visual-qa-engineer/SKILL.md

These project guides supplement existing global instructions and architecture. They do not authorize production changes, live payments, remote Supabase mutations, publication, paid tools, or use of unapproved/provisional assets. Preserve DTI Performance Lab and the complete catalog, including when a DTI-only publication policy is active.

## Framework de desarrollo
Este proyecto usa Digital Development Framework 1.1.0 como referencia adicional. Lee `framework/FEEDBACK.md` y compara la versión adoptada en `framework/VERSION` con `framework/CHANGELOG.md` antes de incorporar cambios. Conserva las instrucciones, decisiones y controles específicos de este proyecto; no los sustituyas por plantillas del framework. No cambies la versión adoptada sin revisión explícita.

Al terminar cada desarrollo, registra una retrospectiva local con `python scripts/lesson.py <slug> --phase "<fase>"`, aunque no exista aprendizaje transferible. Si el script no está instalado en este proyecto, usa la estructura de `framework/FEEDBACK.md` y conserva la ficha en `docs/lessons/`. Antes de proponer una lección al repositorio maestro, elimina secretos, datos personales, código cliente e identificadores; confirma que hay evidencia y que no existe ya una entrada equivalente. Propón los cambios mediante una PR revisable. No sincronices datos automáticamente. Sin acceso remoto, conserva la ficha local y deja anotada la propuesta pendiente.
