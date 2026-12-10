# Digital Development Framework
Estándar independiente de desarrollo digital — v1.1.0.

## Inicio rápido
Requiere Python 3.10+ y Git. No requiere servicios externos.
1. Clona este repositorio y selecciona una versión estable.
2. Ejecuta `python scripts/bootstrap.py ../mi-proyecto --name "Mi proyecto" --profile inmobiliaria`.
3. Abre el nuevo directorio en Codex y solicita que lea AGENTS.md y docs/PROJECT_BRIEF.md. Para integrar un proyecto existente, añade el bloque de [integración reutilizable](agents/project-overlay.md) a su AGENTS.md después de revisar las instrucciones actuales; no las reemplaces.
4. Completa Discovery antes de construir. Cada proyecto conserva su versión del estándar.
5. Después de cada desarrollo, registra una retrospectiva local en docs/lessons/ mediante el script generado, incluso cuando no haya aprendizaje transferible.
6. Tras revisar y anonimizar la lección, propón incorporarla a este repositorio mediante una PR. Nunca sincronices automáticamente secretos, datos de clientes ni cambios incompatibles.

Perfiles: landing, inmobiliaria, ecommerce, app, ecosistema.
Consulta [metodología](standards/delivery.md), [diseño](standards/design.md), [ingeniería](standards/engineering.md), [seguridad](standards/security.md), [calidad](standards/qa.md), [crecimiento](standards/growth.md) y [aprendizaje](knowledge/README.md).
Los documentos son estándares de trabajo, no certificaciones legales ni técnicas.
