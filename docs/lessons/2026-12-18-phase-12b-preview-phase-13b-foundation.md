# Retrospectiva — Phase 12B Preview y arranque Phase 13B

## Contexto

Se necesitaba publicar para revisión una rama local cuyo historial GitHub público contenía recursos autorizados solo para Preview privada. La compilación local prebuilt fallaba en Windows y Vercel no aceptaba variables Preview acotadas a una rama aún no existente en el repositorio conectado.

## Resolución y evidencia

Se revisó el manifiesto completo de `vercel deploy --dry` y se excluyeron secretos, historial, respaldos, pruebas y evidencia interna. El empaquetado gzip se evaluó, pero agotó el tiempo de espera; la carga directa de archivos locales con build remoto creó una Preview READY protegida por SSO, sin `--prod`, `--prebuilt`, push ni promoción. Se incluyeron solo 24 WebP responsive ya aprobados, manteniendo los originales fuera del repositorio distribuido. La comprobación de navegador confirmó el carrusel automotriz y un panel administrativo visualmente más legible que continúa siendo demostrativo.

## Aprendizaje

Cuando un build local aislado no funciona, el deploy directo desde una distribución limpia puede evitar transportar historial y mantener el build en Vercel; debe revisarse su manifiesto antes de cualquier carga. La disponibilidad de variables por rama depende de que Vercel reconozca esa rama en su integración Git, por lo que conservar el alcance Preview no justifica ampliar secretos a todas las ramas.

## Límites y propuesta al framework

Pruebas, lint y build locales pasan; el contraste de gradientes, zoom real al 200% y métricas LCP/CLS/TBT aún requieren evidencia. La Preview no tiene configuración DTI QA específica de esta rama. No se propone cambio al framework maestro: las reglas existentes de distribución, secretos y QA cubren este caso. Production, pagos reales, mensajería, main, DNS y servicios QA no se modificaron.

## Continuación verificada — 2026-12-18

La Preview anterior fue reemplazada por `dpl_2n9gwJTAXNq2PM5BMrM4K3Mzq2ET`, READY con SHA `8d1ddd10cd4124d6781809b688b5a2139fca6b1f`. Se comprobó el manifiesto completo de la distribución limpia antes de subirla: 1.346 archivos, 29.889.003 bytes, cero entradas inseguras y los 24 WebP responsive autorizados; los módulos anidados de infraestructura Supabase que necesita el build se conservaron. La construcción remota de Vercel funcionó y la protección SSO del proyecto sigue activa. El panel se revisó en navegador y continúa rotulado como demostración con datos simulados; la ruta automotriz carga el taller y los recursos de vehículos. Las 189 pruebas, lint y build de 516 módulos quedaron aprobados. No se repitió la matriz completa ya aprobada.

El intento previo del archivo tar.gz no había terminado dentro del límite observado; el envío directo desde la distribución limpia con build remoto es la vía funcional verificada para esta entrega. No se subió GitHub ni se promovió un deployment. Se corrigió `.vercelignore` para excluir el directorio Supabase de distribución en la raíz sin filtrar el código fuente Supabase anidado, necesario para compilar.

Los bloqueos de salida siguen iguales: Vercel no permite acotar variables de Preview a la rama local no conectada; no se amplió el alcance de secretos. La certificación manual de contraste en fondos variables y zoom real al 200%, más mediciones reproducibles LCP/CLS/TBT y una selección del piloto operativo con datos/permisos reales, siguen pendientes. Production SHA continúa `1b21fb68d527fc73b6c15280ac0a7f0c34bcab4e`; no hubo cambios remotos a Production, `main`, DNS ni servicios de pago/QA.

## Diagnóstico adicional del laboratorio — 2026-12-18

Se comprobó el intento pendiente contra `dist` con el runner CDP ya existente: Lighthouse y Playwright no figuran en `package.json` ni son resolubles localmente; Chrome 158 y Edge 159 no completaron el inicio headless del runner. Vite Preview anunció la dirección loopback, pero el Chrome integrado devolvió `ERR_CONNECTION_TIMED_OUT` al abrirla. Se detuvo el servidor; no se añadió una dependencia ni se desactivó el aislamiento de Chromium. No hay nuevas métricas LCP/CLS/TBT que reportar. La causa inmediata ahora es una limitación de ejecución/conectividad local, no un fallo de rendimiento del sitio.

La lectura de metadatos de variables Vercel con `decrypt=false` confirma que los valores de integración DTI necesarios permanecen bajo el entorno Preview, pero están asociados a ramas anteriores y no al candidato local Phase 12B. Tampoco se reasignó el alias estable que Vercel asocia a la rama DTI. Así se conserva la separación entre la demo comercial y el entorno de prueba de pagos; la Preview actual sigue sin poder certificar llamadas DTI desde su URL única.

## Continuación verificada — Preview con archivo tar.gz — 2026-12-18

Tras el intento previo que había expirado, se completó el despliegue pedido con `vercel deploy --archive=tgz` desde una distribución limpia del commit local. El `--dry` verificó antes del envío 1.354 entradas (1.346 archivos normales y 8 directorios vacíos), 29.889.015 bytes y 145 entradas ignoradas; la revisión programática confirmó cero archivos regulares prohibidos. Vercel terminó el build remoto y creó `dpl_7r5UwGZBw4ELEfF3dE8PrTK8qNie` en estado READY con SHA `bee09d2667b3ab0083b71870396ee38f6653d952`. El proyecto continúa protegido por SSO (`all_except_custom_domains`).

La navegación real en Chrome a la URL única verificó que el panel continúa claramente en modo demo y que la página automotriz carga los recursos conceptuales y el taller, con las imágenes visibles cargadas y sin desbordamiento horizontal en el ancho observado. No se repitieron matrices aprobadas previamente. Los valores DTI de Preview siguen vinculados a ramas Git anteriores y no se ampliaron; esta Preview no certifica el recorrido DTI.

El intento tar.gz, esta vez con distribución limpia y CLI actual, completó la alternativa de build remoto que antes había agotado el tiempo. El manifiesto previo sigue siendo una condición esencial antes del envío. No hay un aprendizaje transferible nuevo: la separación de credenciales por entorno, el examen del manifiesto y la revisión QA ya están cubiertos por el framework. DDF maestro 1.2.0 se comparó con la versión adoptada 1.1.0 del proyecto; sus estándares Mobile-First no se adoptan automáticamente. No se modificaron Production, `main`, DNS, Stripe, Supabase, Brevo ni GitHub.
