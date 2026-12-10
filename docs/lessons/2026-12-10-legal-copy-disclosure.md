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

## Brevo: geografía, retención y clave de mínimo alcance — 2026-12-10

- La ayuda oficial de Brevo declara alojamiento de bases de datos dentro de la UE (OVH Francia/Alemania, Google Cloud Bélgica) y copias cifradas en varias ubicaciones. Este dato describe el almacenamiento de bases de datos, no prueba residencia de todos los subencargados, soporte, telemetría o transferencias; el borrador conserva esa limitación.
- La guía de retención indica que los logs transaccionales son indefinidos por defecto, el mínimo configurable es un mes, el borrado puede tardar hasta 24 horas y la opción de no guardar previsualizaciones solo aplica a correos nuevos. La lectura anterior de la cuenta Ridaos mostró un mes y previsualizaciones desactivadas; no se alteró la cuenta ni se generó un mensaje.
- La documentación oficial confirma que una API key puede restringirse por recurso y caducar entre 7 días y un año. El envío exige `Transactional email: All`, que también habilita gestionar plantillas, contactos bloqueados y borrar logs; los demás recursos pueden quedar en `None`. Por la exposición previa y desactivación de la primera clave, el titular debe crear una clave nueva e introducirla directamente en Vercel Preview; no debe aparecer en el chat, logs o Git.
- La sonda de sandbox sigue aislada, con payload fijo, modo no entrega y destinatario `.invalid`; no se ejecutó ni hubo petición a Brevo. Se mantiene la aprobación previa requerida para cualquier actividad de proveedor.
- Fuentes: https://help.brevo.com/hc/en-us/articles/360001005510-Data-storage-location ; https://help.brevo.com/hc/en-us/articles/4415743225746-Configure-a-custom-retention-period-for-your-transactional-logs-and-email-previews ; https://help.brevo.com/hc/en-us/articles/40158277171474-About-API-key-permissions ; https://help.brevo.com/hc/en-us/articles/209467485-Create-and-manage-your-API-keys .
