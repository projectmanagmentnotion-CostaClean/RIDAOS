# Retrospectiva — Phase 13 scope and Preview secret isolation

## Contexto

Phase 13B–F was resumed from the documented local checkpoint. The scope was checked against the current project brief, source and existing acceptance evidence. The owner separately authorized removal of the two project-level Preview-wide quote email environment-variable rows.

## Problema y causa

The Control Center and CMS shell are more complete than the shared product services behind them. Local draft editing does not provide authenticated shared publication; DTI QA does not establish a safe general customer/admin backend; and an archive deployment has no Git branch binding, so the existing Brevo probe's source guard does not permit the current route.

## Solución y evidencia

Vercel's authenticated Environment Variables UI confirmed deletion of only the general Preview rows for `QUOTE_EMAIL_API_KEY` and `QUOTE_EMAIL_API_KEY_MCP`. After reload, both variable names remained only on explicit branch-scoped entries, including the Ridaos branch and the separate DTI candidate branch. Secret values were not revealed or changed. The QA probe was not retried and no email was sent. A source/checkpoint review confirms Phase 13B has an existing shell and browser-local editing, while CMS publication, non-DTI checkout, customer accounts and general Auth/RLS remain incomplete. This update changes documentation only; previous code verification is unchanged.

## Aprendizaje transferible

No new transferable learning. Existing project guidance already requires branch/environment isolation, truthful demo labels and separate non-DTI QA.

## Aplicabilidad, riesgos y propuesta

This checkpoint applies only to the current Ridaos Preview configuration. Do not infer branch deployment readiness from deletion of project-level variables: branch-bound deployment provenance and the source-guarded QA route must still be verified. No update or PR to the master Digital Development Framework is proposed.

## Seguimiento de Phase 13B

La navegación del CMS comparte una ruta para Productos, Servicios y SEO; considerar solo la ruta hacía que varios enlaces se anunciaran como página actual. El estado ahora compara los parámetros de zona y tiene regresiones para rutas coincidentes y distintas. Suite completa 237/237, lint y build pasan. La inspección renderizada local no se completó porque Chrome y la petición HTTP local agotaron el tiempo de espera; la Preview protegida no se redeployó. Sin lección adicional transferible.

## Seguimiento de endpoint QA

El empaquetado excluía una sonda sintética que ya tenía guardas exactas de entorno, rama, host y origen. Se retiró solo esa exclusión; una nueva regresión exige rechazo 404 si no hay rama autorizada. El endpoint ahora se incluirá en futuros despliegues fuente, mientras que el despliegue archivo existente sigue sin actualizarse. No se repitió la petición al proveedor. Suite 237/237, lint y build pasan; no hay aprendizaje adicional transferible.
