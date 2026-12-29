# RIDAOS PRINT Premium Commerce V2.0 — análisis de diferencias

Fecha: 2026-12-29
Framework del proyecto: DDF 1.1.0
Rama: `feat/ridaos-commerce-v2`
Aplicación candidata: `9474206750c131a241089c80d2d2be0eab4cbb7e`, árbol `b69de2131c25c2f52c029ac12774272366a2a240`. El último HEAD documental remoto confirmado es `32cbaf6db529fb4e7423f2224500d1b372c6acd1`.

## Alcance y fuentes

Se revisaron las instrucciones locales, el checkpoint Commerce V2, contratos y configuración del candidato, y los módulos de catálogo/carrito, checkout, pedidos/arte, cuenta/Auth, Club y comunicación. Se conservaron las notas privadas locales sin seguimiento. Esta ficha distingue implementación de aplicación, candidatos apagados, configuración remota y evidencia visual.

## Inventario reutilizable y diferencias

| Área | Reutilizable existente | Estado actual | Diferencia para V2 |
| --- | --- | --- | --- |
| Sistema visual | Design tokens, shell compartido, catálogo editorial, módulos DTI y Sticker Lab | Implementado en frontend; DTI Only gobierna la ruta pública | Falta una validación visual actual del checkout móvil; la navegación de la revisión aislada no terminó |
| Catálogo y precios | Configuradores DTI y Sticker; precios Sticker V1.1 canónicos y validaciones compartidas | DTI y Sticker tienen rutas/configuración; política de publicación puede ocultar Sticker | Mantener Sticker oculto si DTI Only está activo; no ampliar el catálogo publicado por esta fase |
| Carrito | Identidad única de líneas, configuración editable, persistencia minimizada, cálculo/envío mixto, accesibilidad y avisos por línea | Experiencia frontend implementada | La persistencia es local; no es una cesta server-side asociada a la cuenta |
| Checkout | Validación de campos, resumen de envío, aceptación versionada candidata, acción móvil fija | UI disponible; checkout universal sigue con adaptadores de pago simulados | `commerce-orders` no está conectado; el contrato server-side candidato bloquea sin versiones legales configuradas y nunca marca pago |
| Pedidos y arte | Migraciones/Edge Function candidatas, precios server-side, idempotencia, ownership, acceso firmado y aceptación de versión | Cobertura local de contratos; flags apagados | No aplicado/desplegado ni validado en runtime QA; requiere revisar y autorizar migración aislada, CORS, Auth, RLS, Storage y rollback |
| Cuenta y Auth | Password, OTP sin alta automática, Google, recuperación oficial, cierre de sesión; historial/detalle/repetición candidatos | Los flujos remotos están cerrados por flags QA; páginas de cuenta conservan contenido demo marcado | Perfil, direcciones y preferencias no persistidos; no existe evidencia de pedidos universales remotos |
| Administración | Componentes y estados de demostración existentes | Se identifican como demo | No hay un panel ecommerce autenticado probado para pedidos universales |
| RIDAOS Club | Simulación económica local y primitivas de ledger con reglas de idempotencia/reversión probadas | Preparación local | Sin reglas comerciales aprobadas, ledger persistente, canjes ni recompensas activas |
| Email transaccional | Plantillas/previews locales y separación de finalidad | Borradores `sendable: false`; Brevo sigue `WAITING_PROVIDER` | Sin proveedor operativo autorizado ni correo real; no activar transporte |
| Marketing | Consentimiento separado, retirada, baja confirmada y exclusiones modeladas | Cobertura local; campañas no enviables | No hay activación ni envío real; falta acreditar gates de proveedor/privacidad |
| Rendimiento y móvil | Pruebas de contrato CSS/layout, reduced motion y focos accesibles | 361/361 pruebas, lint y build están registrados para el árbol de código actual | No equivalen a Core Web Vitals medidos ni a revisión visual completa o a dispositivos físicos |

## Dependencias que ordenan el trabajo

1. **Legal:** publicar versiones y textos únicamente tras completar datos faltantes y aprobación humana. El endpoint candidato requiere `termsVersion` y `privacyNoticeVersion` iguales a la configuración server-side; sin ella falla cerrado.
2. **Runtime de pedidos/arte en QA:** revisar las migraciones existentes y sus rollback; con autorización específica, validar roles/ownership, políticas, CORS exacto, archivos privados, idempotencia y límites de abuso. No usar Production para esta validación.
3. **Integración de checkout:** conectar UI solo después del gate legal y de la validación del runtime QA; mantener pago separado y pendiente hasta confirmar webhook firmado.
4. **Cuenta:** validar configuración QA de Auth y redirect/plantillas antes de mostrar OTP, Google o recuperación. Persistir perfil/direcciones/preferencias requiere contrato y consentimiento definidos.
5. **Club:** conservar calculadora y ledger de preparación hasta que el propietario apruebe equivalencia, niveles, beneficios, caducidad y reversión comercial.
6. **Comunicación:** permanecer en `WAITING_PROVIDER`; no reclamar outbox, cambiar transporte ni enviar pruebas reales mientras sigan los gates de Brevo.
7. **Cierre móvil:** revisar manualmente el checkout de la Preview y después Safari/iPhone y Chrome/Android físicos. No declarar certificación con pruebas estáticas.

## Ruta incremental

- **Fase 0 — análisis de diferencias:** esta matriz registra módulos y límites actuales.
- **Fase 1 — diseño/arquitectura:** design system, catálogo compartido y contratos existentes se reutilizan; no abrir Sticker públicamente bajo DTI Only.
- **Fase 2 — DTI/Sticker:** conservar precios y reglas canónicas; evitar cambios comerciales no aprobados.
- **Fase 3 — carrito/checkout:** mantener UI y candidato de orden separados de operación hasta cerrar los gates 1–3.
- **Fase 4 — cuenta/admin:** validar Auth QA e historial/arte antes de persistir más datos; reemplazar vistas demo solo con fuente remota verificada.
- **Fase 5 — comunicaciones:** mantener previews y consentimientos locales, sin transporte.
- **Fase 6 — Club:** simulación y ledger preparatorio, sin economía publicada.
- **Fase 7 — certificación:** revisión visual y física, runtime QA aislado, rendimiento y checklist de lanzamiento; sin afirmar resultados no medidos.

## Evidencia del candidato

- GitHub confirma el código `9474206750c131a241089c80d2d2be0eab4cbb7e` dentro de `feat/ridaos-commerce-v2`; dos commits posteriores actualizaron solo la ficha de fase 0 y el checkpoint. La Preview del código está `READY` para `dpl_CVh7vZAaVFAAvtb5STYcJsddhjXp`.
- Vercel reporta `READY` para `dpl_CVh7vZAaVFAAvtb5STYcJsddhjXp`, ligado a `9474206`; alias Preview `ridaos-git-f-4b8126-projectmanagmentnotion-costacleans-projects.vercel.app`, sin target Production. La protección SSO del proyecto Preview está registrada en el checkpoint previo.
- Se mejoró el checkout móvil: encabezado paso a paso, etiqueta de progreso compacta pero accesible, contenido y acciones con safe area, y mensaje más claro sobre el modo local. La candidata final dio **362/362 PASS**, lint PASS y build PASS (561 módulos). Se publicó solo en la rama feature y Preview.
- Revisión visual móvil: **VERIFICADA EN NAVEGADOR** para el checkout del commit `9474206` a 390 × 844 CSS px; título y rail compacto visibles, sin desbordamiento horizontal (375 px de contenido y scroll). Se abrió DTI desde el menú; el archivo quedó pendiente y el CTA de carrito deshabilitado. No se enviaron datos. Esto no certifica dispositivos físicos.
- No se modificaron Production, `main`, DNS, Supabase, Stripe, Brevo, transporte, pedidos, usuarios ni campañas en esta continuidad.

## Resultado

V2 sigue **PARCIALMENTE CUMPLIDO**. Hay una base frontend amplia y candidatos server-side probados localmente, pero no existe checkout universal operativo ni certificación remota de pedidos/arte. Los siguientes incrementos independientes deben priorizar QA runtime de los candidatos y cierre legal antes de conectarlos; UI visual móvil y dispositivos físicos permanecen pendientes.

## Actualización de checkpoint — 2026-12-29

- El branch de Preview contiene el visor de borradores responsive y una guardia de hostname exacta. En el alias estable protegido, a 390 × 844 CSS px, el modo móvil renderiza dentro del panel (337 px); el modo escritorio conserva 600 px con scroll interno. El documento no desborda horizontalmente (375 px documentados).
- El deployment documental actual confirmado es `dpl_36j2basb6f6svGEEKpgvohf57w77` (`READY`, `target: null`), commit `6977289b7e3e7a8649d1566d0415f1afb3cdb768`. URL candidata: `https://ridaos-git-f-4b8126-projectmanagmentnotion-costacleans-projects.vercel.app`; la ruta privada de previews no se expone en hostnames de deployment distintos del alias permitido.
- Verificación local posterior: suite **364/364 PASS**, ESLint **PASS**, TypeScript/Vite build **PASS** (565 módulos) y `git diff --check` **PASS**. La vista solo muestra borradores ficticios; no contacta proveedor ni envía/guarda mensajes.
- Continúan abiertos los gates de legal acreditado, runtime QA de pedido/arte, persistencia de cuenta, reglas económicas de RIDAOS Club, proveedor Brevo, pagos comerciales, campañas, medición de rendimiento y pruebas físicas iPhone/Safari y Android/Chrome. No se declaran certificaciones no realizadas.
