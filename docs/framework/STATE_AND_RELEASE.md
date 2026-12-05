# RIDAOS DTI — checkpoint y continuidad del desarrollo

Fecha de referencia: 2026-12-05. Estado declarado por los resultados previos de Codex; esta integración documental no revalidó runtime.

## Estado conocido antes de adoptar el framework
- Rama `feat/dti-performance-lab-v1-6`; último SHA funcional confirmado antes del framework: `ca6156875571f7543ce50250a8b936399cbd772f` (`feat(dti): configure Brevo sender and reply-to`).
- Stack React/TS/Vite, Vercel; Supabase QA `uzldkpnenmfjfwqfkhre`; Stripe TEST; Brevo Free con `tx.ridaosprint.com` autenticado y remitente `pedidos@tx.ridaosprint.com` verificado.
- Reply-To definido en código: `tiendaridaosprint@gmail.com`. Pruebas comunicadas para el SHA anterior: 122 PASS, lint/build PASS. No se repiten ni se imputan al commit documental.
- Envío automático Brevo desactivado. Cuatro notificaciones históricas QA suprimidas y auditadas. Nunca invocar worker durante preparación. DPA/subencargados/transferencias revisados pero **sin aprobación definitiva**.
- Logs Brevo: cuenta consultada con retención 1 mes y vistas previas desactivadas. El acceso de soporte se había observado habilitado, sujeto a decisión del propietario.
- Borradores legales preparados **solo localmente** en el worktree de Codex: `docs/legal/PRIVACIDAD_DTI_BORRADOR_NO_PUBLICAR.md`, `docs/legal/PRIVACIDAD_DTI_MATRIZ_Y_CHECKLIST.md` y `docs/lessons/2026-12-05-dti-privacy-draft.md`; no publicados ni asumidos como sincronizados.

## Próximo punto exacto: legal DTI, no reiniciar
1. En Codex, conservar y leer los tres documentos locales y notas readiness; integrar esta rama remota mediante fast-forward sin destruir archivos no rastreados.
2. Cerrar datos legales pendientes: titular, NIF/CIF, domicilio, canal de privacidad, períodos de conservación, proveedores realmente utilizados, bases jurídicas y transferencias. Solicitar aprobación humana del DPA y de la política antes de publicarla.
3. Solo después, solicitar autorización separada para credencial Brevo DTI, Sandbox aislado, prueba de un único envío real y activación; no habilitar el worker mientras exista cualquier riesgo de reclamación histórica.
4. Certificar Stripe checkout/webhooks para el candidato, revisión visual definitiva y dispositivos físicos al final, luego checklist de Production con permisos explícitos.

## Release gates
- QA ≠ Production. Cada PASS debe indicar fecha, SHA, entorno, evidencia, errores y cleanup; un build no demuestra experiencia de usuario.
- No modificar DNS raíz, Stripe Live, migraciones Production, datos reales, DPA ni `main` por inferencia.
- Mantener DTI Only para la landing pública y preservar catálogo completo detrás del flag; no confundir plazos de preparación con entrega.

