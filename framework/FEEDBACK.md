# Mejora continua
Después de cada desarrollo, incluida una entrega sin cambios, registra una retrospectiva en el proyecto con `python scripts/lesson.py <slug> --phase "<fase>"`. Si no hay aprendizaje transferible, déjalo indicado en la retrospectiva local.

Para cada aprendizaje transferible:
1. Completa contexto, problema y causa, solución, evidencia anonimizada, aplicabilidad, riesgos y propuesta al estándar.
2. Elimina secretos, datos personales, código cliente y otros identificadores. Revisa duplicados y marca qué afirmaciones son hipótesis.
3. Crea una rama en el repositorio maestro, añade la ficha a `knowledge/lessons/` y modifica los estándares, plantillas o validaciones necesarios. Incluye la evidencia y los resultados de `python scripts/validate.py` y `python -m unittest discover -s tests` en la PR.
4. Solicita revisión independiente. Solo después de aprobar la PR se incorpora el aprendizaje; actualiza `CHANGELOG.md` y `VERSION` conforme a SemVer (patch para aclaraciones, minor para mejoras compatibles, major para cambios incompatibles).

Los proyectos nuevos parten de la última versión aprobada. Los existentes comparan `CHANGELOG.md` y adoptan cambios mediante una decisión explícita, respetando su AGENTS.md y reglas propias. No hay sincronización automática entre proyectos y el maestro. Si no hay acceso remoto, conserva la ficha local y deja la propuesta pendiente.
