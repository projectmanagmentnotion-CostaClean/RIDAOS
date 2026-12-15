# Phase 10 — cierre visual y experiencia

Base de diagnóstico `eaf503ec`, rama `feat/ridaos-cinematic-commerce-phase-01`. Este checkpoint conserva Digital Development Framework 1.1.0 y las decisiones de fases anteriores. La publicación de Production queda fuera del alcance.

## Evidencia

- [Matriz renderizada](phase-10-rendered-qa.md): 46 rutas, seis anchos (320, 375, 390, 768, 1024, 1440 y 1920), 322 capturas completas. Las rutas administrativas se comprobaron en modo de demostración local, sin acceso privilegiado.
- [Capturas seleccionadas](phase-10-evidence/): Home, diseño gráfico, lonas, escaparates, cuenta, portfolio y servicios de vehículos. Las imágenes `historical-before` proceden de Phase 07A y sirven como referencia histórica, sin representar el estado inmediatamente anterior.
- [Interacciones](phase-10-evidence/interactions.json): foco de salto visible, navegación por teclado, 16/16 combinaciones de furgonetas y persistencia tras recarga. El presupuesto valida un borrador sintético sin enviarlo.
- [Manifiesto visual](../../src/lib/visualAssetManifest.json): 20 archivos gráficos físicos y 67 referencias previstas. El resolvedor impide solicitar referencias sin archivo. La procedencia indica conceptos provisionales, ilustraciones propias y marca.
- Reproducción desde el build local con `npm run build`, `node scripts/ridaos-cinematic-route-matrix.mjs --phase-10 --interaction-only` y `node scripts/phase10-run-shards.mjs`. Configurar `CHROME_PATH` con un navegador Chromium compatible. Los lotes y capturas completos quedan en `qa-artifacts/` localmente.

## Verificación y Preview

- 174/174 pruebas, lint, TypeScript, build y `git diff --check` aprobados.
- Reflujo adicional a 262 píxeles CSS en 46 rutas, con cero desbordamientos y cero títulos fuera de límites después de ajustar el panel interno.
- Vercel registró el commit `e46e93c03ab12d56a9ebe359f6ec0ca728b48d57` como READY en Preview, con protección SSO activa. La vista de inicio y el catálogo completo se comprobaron en el navegador autenticado.
- [Preview protegida](https://ridaos-git-f-5942cd-projectmanagmentnotion-costacleans-projects.vercel.app/). Production y main permanecen fuera del flujo de publicación.

## Hallazgos y resolución

| Nivel | Hallazgo | Estado |
| --- | --- | --- |
| P1 | Servicios sin imagen propia y referencias gráficas ausentes | Home completo, ilustraciones conceptuales propias y resolución segura de referencias previstas. |
| P1 | Productos no DTI ofrecían compra directa o precios sin aprobar | Política central de presupuesto manual para todas las entradas no DTI. Se conservan las opciones y su paso al presupuesto. |
| P1 | Cuenta y portfolio aparentaban datos o funciones disponibles | Estados vacíos y explicaciones honestas. El acceso DTI mantiene sus controles existentes. |
| P2 | Artículos de galería ocultos a tecnologías de asistencia | Semántica accesible corregida. Etiqueta añadida al selector de importación interno. |
| P2 | Reflujo del título interno a 262 px y título de Home demasiado estrecho | Ajustados el contenedor interno y la escala tipográfica del hero. |
| P3 | Cursor grande y efectos decorativos | Cursor reducido, cursor nativo en formularios, táctil y movimiento reducido. |
| P1 | Recursos originales y derechos de publicación pendientes | Conceptos identificados como provisionales. Sustitución y aprobación del propietario pendientes. |

## Movimiento y accesibilidad

| Área | Comportamiento |
| --- | --- |
| Home | Imagen inicial con asentamiento discreto, contenido visible desde el primer render. |
| Furgonetas | 16 selecciones, transición visual por tamaño y cobertura, enlace de presupuesto y hash persistente. |
| Wrapping y escaparates | Comparación de soporte neutro e idea conceptual. |
| PPF | Selección de zonas de consulta, con alcance sujeto a revisión. |
| Diseño y gran formato | Ilustraciones específicas y transición de entrada respetando movimiento reducido. |
| Accesibilidad | Foco visible y formulario inválido comprobados; semántica y desbordamientos revisados mediante CDP. La emulación de movimiento reducido se aplicó a toda la matriz. |

El reflujo adicional a 262 píxeles CSS es una prueba de estrés. El zoom nativo al 200 %, contraste completo y lectores de pantalla necesitan revisión manual actual. Axe y Lighthouse no estaban instalados. Las heurísticas no certifican WCAG.

## Rendimiento

Mediciones locales sobre `dist`, Edge headless, caché desactivada, 1440 px y movimiento reducido. LCP observado entre 156 y 716 ms. Home registró 412 ms y CLS 0,012. El resumen registra las solicitudes y bytes por categoría en el informe local. Home transfirió aproximadamente 468 kB de JavaScript, 155 kB de CSS y 1.485 kB de imágenes en esa ejecución. No hubo tareas largas observadas en la ventana de medida utilizada. El indicador calculado con Long Tasks es una aproximación y puede omitir actividad posterior.

El panel interno registró CLS 0,219 y atención interna 0,532. Requieren medición repetida y análisis de carga de componentes antes de considerar estable ese panel. Los resultados son de laboratorio con recursos provisionales, sin datos de usuarios reales ni una medición de INP de campo.

## Criterios de lanzamiento

**NO-GO para Production.** La Preview protegida permite revisar catálogo completo y conceptos. La política pública sigue siendo DTI-only. Se conserva la certificación histórica DTI PASS_AND_CLEANED sin repetir pagos. No se activaron envíos de Brevo.

Para GO se requieren fotografías autorizadas con recortes móviles y formatos optimizados, validación de derechos y privacidad, aprobación jurídica de los documentos existentes, resolución del proveedor de correo bajo sus controles de privacidad y verificación de accesibilidad y rendimiento tras incorporar recursos definitivos. El propietario debe aprobar también el catálogo y el contenido comercial antes de cualquier publicación.

## Retrospectiva

El manifiesto y la prueba multiplataforma distinguen archivos físicos de referencias previstas. La captura por lotes evita fallos de codificación del navegador en páginas largas. Se conservaron los avances y la política comercial existente. Ver la retrospectiva del framework en [lessons](../lessons/2026-12-15-phase-10-visual.md).
