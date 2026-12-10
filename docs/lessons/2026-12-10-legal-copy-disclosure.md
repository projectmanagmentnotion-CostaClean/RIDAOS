# Retrospectiva — aviso de estado legal

- **Fase:** Ridaos Phase 09 closeout
- **Contexto:** La ruta Legal mostraba resúmenes de aviso, privacidad, cookies y contratación, pero su jerarquía podía leerse como contenido legal listo para el visitante.
- **Problema y causa:** El estado de revisión estaba implícito en la documentación interna y no era claro dentro de la propia página.
- **Solución:** Añadir un aviso visible que describe los textos como pendientes de revisión, pide verificar los datos registrales acreditados y aclara que una consulta de presupuesto no confirma una operación.
- **Continuación:** Completar dentro del borrador existente los cuatro textos de trabajo (aviso legal, privacidad, cookies/almacenamiento y términos DTI), usando el correo comercial confirmado como canal de privacidad. Mantener como campos/gates solo los datos que exigen prueba registral o verificación de Production; evitar reutilizar facturas antiguas como prueba.
- **Evidencia:** `npm test` 166/166; lint, build y `git diff --check` pasan después del cambio de página. Para la continuación documental, `git diff --check` pasa. La página no declara aprobación ni contiene valores fiscales no verificados.
- **Aplicabilidad:** Esta corrección es específica de Ridaos y de la diferencia entre documentación borrador y política publicada.
- **Riesgos y límites:** No valida el contenido jurídico ni inventa los datos registrales, el inventario de Production, plazos de conservación, transferencias o condiciones definitivas. Hace falta revisión jurídica antes de publicación.
- **Aprendizaje transferible:** No propuesto; no hay evidencia suficiente para cambiar el estándar maestro.
- **Propuesta al framework maestro:** Ninguna.
