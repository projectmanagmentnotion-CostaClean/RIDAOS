# Retrospectiva — Phase 12B Preview y arranque Phase 13B

## Contexto

Se necesitaba publicar para revisión una rama local cuyo historial GitHub público contenía recursos autorizados solo para Preview privada. La compilación local prebuilt fallaba en Windows y Vercel no aceptaba variables Preview acotadas a una rama aún no existente en el repositorio conectado.

## Resolución y evidencia

Se revisó el manifiesto completo de `vercel deploy --dry` y se excluyeron secretos, historial, respaldos, pruebas y evidencia interna. El empaquetado gzip se evaluó, pero agotó el tiempo de espera; la carga directa de archivos locales con build remoto creó una Preview READY protegida por SSO, sin `--prod`, `--prebuilt`, push ni promoción. Se incluyeron solo 24 WebP responsive ya aprobados, manteniendo los originales fuera del repositorio distribuido. La comprobación de navegador confirmó el carrusel automotriz y un panel administrativo visualmente más legible que continúa siendo demostrativo.

## Aprendizaje

Cuando un build local aislado no funciona, el deploy directo desde una distribución limpia puede evitar transportar historial y mantener el build en Vercel; debe revisarse su manifiesto antes de cualquier carga. La disponibilidad de variables por rama depende de que Vercel reconozca esa rama en su integración Git, por lo que conservar el alcance Preview no justifica ampliar secretos a todas las ramas.

## Límites y propuesta al framework

Pruebas, lint y build locales pasan; el contraste de gradientes, zoom real al 200% y métricas LCP/CLS/TBT aún requieren evidencia. La Preview no tiene configuración DTI QA específica de esta rama. No se propone cambio al framework maestro: las reglas existentes de distribución, secretos y QA cubren este caso. Production, pagos reales, mensajería, main, DNS y servicios QA no se modificaron.
