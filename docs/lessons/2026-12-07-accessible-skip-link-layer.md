# Retrospectiva — capa de foco para el enlace de salto

## Contexto

Una interfaz con cabecera fija se revisó con zoom real del navegador al 200% y navegación por teclado.

## Problema y causa

El enlace de salto recibía foco y tenía un contorno visible, pero una cabecera fija lo cubría parcialmente. El enlace estaba en una capa inferior (`z-index: 10`) respecto a la cabecera (`z-index: 120`). Una revisión a zoom normal no había revelado el solapamiento.

## Solución

Se asignó al enlace una capa semántica inmediatamente superior al encabezado fijo (`--z-skip-link: 121`). La prueba posterior confirmó que Tab muestra el control completo y que Enter conserva la ruta de la SPA, enfoca el contenido principal y no abre la ruta de error.

## Evidencia anonimizada

- Captura visual de Chrome a zoom real del 200% con foco de teclado.
- `Tab` → foco visible sobre el enlace de salto; `Enter` → foco en `main-content`, hash de ruta sin cambios.
- Suite local: 147 pruebas superadas; lint y build de TypeScript/Vite completados.

## Aplicabilidad

Aplicable a sitios con navegación fija o sticky y enlaces de salto, especialmente al verificar zoom y navegación por teclado. La aceptación debe revisar tanto que el foco existe como que no queda debajo de otra capa.

## Riesgos

Elevar indiscriminadamente el `z-index` puede poner un control por encima de diálogos u otras capas críticas. Mantener el orden local documentado y comprobarlo junto con overlays, menús y estados de zoom.

## Propuesta al estándar maestro

Añadir a QA de accesibilidad una comprobación nativa al 200% que confirme geometría, visibilidad completa y orden de capas del foco; documentar un token semántico para el enlace de salto por encima de la cabecera fija y por debajo de diálogos. Propuesta pendiente de revisión independiente. La copia maestra del framework está fuera de la raíz de escritura autorizada; no se modificó ni sincronizó.

## Nota operativa

Tras un build con nombres de chunks versionados, refrescar las pestañas de revisión antes de interpretar errores de rutas con carga diferida. Una pestaña antigua puede referenciar chunks ya reemplazados aunque la ruta funcione al cargar el bundle actual.
