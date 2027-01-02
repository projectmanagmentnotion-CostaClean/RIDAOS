# RIDAOS PRINT Commerce V2 — checkpoint de publicación de cuenta

Fecha: 2027-01-02  
Rama local: `feat/ridaos-commerce-v2`  
HEAD local antes de sincronizar: `900382d330076ac3aa10a9e245a0dbfbe44ed615`  
Último commit remoto de candidata: `0916358db52e7e5f67644f257843948547fd3bd1`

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

## Revisión visual y precisión comercial — 2027-01-02

- Preview protegida revisada en lectura sobre la rama remota anterior `d59d6b8de9ee934503c108b3977f5882a78072db`; no se inició checkout, pedido ni pago.
- DTI mostró los términos comerciales ya aprobados. Sticker Lab mostró tarifas inclusivas de IVA y opciones mate/brillo, pero heredaba textos genéricos incorrectos sobre precios sin IVA, anticipo y saldo contra entrega.
- El carrito vacío ofrecía un enlace de checkout que volvía a la propia ruta del carrito. Checkout abierto directamente mostró el estado vacío y no inició operaciones.
- Corrección: avisos comerciales específicos de Sticker Lab (IVA incluido, material/uso, acabados sin laminar, diseño, adaptación y entrega), texto de confianza neutral y CTA de checkout deshabilitado con cesta vacía. La cesta con líneas mantiene enlace explícito a checkout. Estos cambios se publicaron en `0916358db52e7e5f67644f257843948547fd3bd1`.
- Pruebas posteriores a esas correcciones: suite completa 393/393 PASS; lint PASS; build PASS (572 módulos); `git diff --check` PASS. No se repitieron checks tras cambios documentales.
- Preview protegida para el SHA nuevo: `https://ridaos-mmwk1z12d-projectmanagmentnotion-costacleans-projects.vercel.app/`, estado Vercel `READY`. Revisión autenticada de solo lectura confirmó los cuatro avisos del producto, precios y acabados, texto neutral de confianza y CTA de carrito vacío deshabilitado. No se añadieron líneas ni se entró a checkout.
- Cambios paralelos de Auth/configuración en el worktree quedaron preservados y excluidos de la publicación. La retrospectiva abajo permanece privada y excluida de GitHub.
- Lección local: `docs/lessons/2027-01-02-commerce-preview-claims-empty-checkout.md`; privada y excluida de GitHub.

