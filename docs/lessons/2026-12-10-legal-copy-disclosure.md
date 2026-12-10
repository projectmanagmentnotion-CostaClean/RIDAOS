# Retrospectiva — aviso de estado legal

- **Fase:** Ridaos Phase 09 closeout
- **Contexto:** La ruta Legal mostraba resúmenes de aviso, privacidad, cookies y contratación, pero su jerarquía podía leerse como contenido legal listo para el visitante.
- **Problema y causa:** El estado de revisión estaba implícito en la documentación interna y no era claro dentro de la propia página.
- **Solución:** Añadir un aviso visible que describe los textos como pendientes de revisión, pide verificar los datos registrales acreditados y aclara que una consulta de presupuesto no confirma una operación.
- **Evidencia:** `npm test` 166/166; lint, build y `git diff --check` pasan después del cambio. La página no declara aprobación ni contiene valores fiscales no verificados.
- **Aplicabilidad:** Esta corrección es específica de Ridaos y de la diferencia entre documentación borrador y política publicada.
- **Riesgos y límites:** No valida el contenido jurídico ni inventa los datos registrales, el inventario de Production, plazos de conservación, transferencias o condiciones definitivas. Hace falta revisión jurídica antes de publicación.
- **Aprendizaje transferible:** No propuesto; no hay evidencia suficiente para cambiar el estándar maestro.
- **Propuesta al framework maestro:** Ninguna.
