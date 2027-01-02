# RIDAOS PRINT Commerce V2 — checkpoint de publicación de cuenta

Fecha: 2027-01-02  
Rama local: `feat/ridaos-commerce-v2`  
HEAD local actual: `900382d330076ac3aa10a9e245a0dbfbe44ed615`

## Cambio local

- `PUBLICATION_ROUTE_BY_KEY` ahora resuelve explícitamente perfil, pedidos, detalle de pedido e historial de archivos.
- Las pruebas de política confirman que perfil, seguimiento y detalle siguen accesibles en host DTI-only; historial de archivos, que está detrás de la publicación de catálogo completo, sigue fallando cerrado hacia DTI.
- No se tocaron Production, `main`, DNS, pagos, Supabase, correo ni campañas.

## Verificación

- Prueba enfocada `tests/publicationPolicy.test.mjs`: 7/7 PASS.
- Suite completa: 387/387 PASS.
- `npm run lint`: PASS.
- `npm run build`: PASS; 571 módulos transformados.
- `git diff --check`: PASS.
- Smoke HTTP local: NOT VERIFIED; las peticiones a `127.0.0.1:5173` agotaron el tiempo de espera aunque Vite anunció que estaba listo. El servidor se detuvo. No se repitió el intento.

## Continuidad — RIDAOS Club

- Se prepararon localmente una migración candidate-only para un ledger append-only, un RPC `service_role` para agregar eventos, un rollback que rechaza borrar historial y una fixture PostgreSQL sintética con rollback.
- Las reglas incluyen idempotencia por sujeto, serialización por advisory lock, balance no negativo, reversión única y acceso directo a la tabla denegado. No se definen tasas, recompensas, niveles, caducidad, elegibilidad ni activación comercial.
- La FK a Auth y el tratamiento del ledger ante borrado de cuenta se dejaron pendientes de una decisión de privacidad/retención. Una Edge Function debe derivar el sujeto desde Auth verificado antes de usar el RPC.
- Pruebas focalizadas del Club: 8/8 PASS. Suite actualizada: 390/390 PASS; lint/build PASS (571 módulos). El fixture SQL no se ejecutó: `supabase`, `psql` y Docker no están disponibles. No hay evidencia PostgreSQL runtime ni prueba real de concurrencia/grants.
- Los archivos de Club son candidatos de la rama y no están aplicados a Supabase.

## Publicación y continuidad

- La rama remota observada antes de esta entrega apunta a `2aee50321da59374d39501735f6fbdda10afaf88`. Sus blobs de `publicationPolicy.mjs` y `publicationPolicy.test.mjs` coinciden con la resolución de cuenta verificada local; los artefactos Club son aditivos y usan ese HEAD como base de avance rápido. No se usó force-push ni se alteró `main`.
- El checkpoint conserva evidencia previa al commit de entrega; no afirma que el fixture SQL haya sido ejecutado ni que el Club esté activo.
- La nota de retrospectiva nueva está en `docs/lessons/` como documento privado y permanece fuera de GitHub.
- Siguiente paso: ejecutar el fixture en PostgreSQL/Supabase local aislado cuando esa herramienta esté disponible; implementar solo después el adaptador autenticado y la lectura con ownership. Verificar el recorrido de cuenta en Preview protegida.


