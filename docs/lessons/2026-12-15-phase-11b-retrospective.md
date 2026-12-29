# Retrospectiva · Phase 11B

## Cierre con autorización ampliada

El propietario confirmó el uso de los doce diseños y sus contactos comerciales visibles exclusivamente en Preview privada. Se reutilizaron los WebP sin máscaras. Los 24 archivos servidos por Vercel coincidieron con los hashes locales. El QA renderizado verificó los doce diseños en tres rutas y dos anchos. No se modificaron los originales ni se consumieron créditos. La integración con Phase 12 requiere resolver conflictos de ambas ramas en un árbol separado. No se propone modificar el framework maestro.

## Originales sin parches

La decisión artística posterior conserva los PNG y permite derivados WebP sin máscaras. La autorización del diseño y la cobertura de datos de contacto se registran por separado. Tres piezas sin contactos visibles entraron en la Preview; nueve permanecen locales. El QA renderizado verificó tres rutas y dos anchos. La lección sobre separar derechos y privacidad ya figura en esta retrospectiva. No se propone un cambio al framework maestro.

## Contexto y resultado

Se recuperaron doce resultados automotrices existentes y se mantuvieron separados del configurador de 16 combinaciones. El showroom privado permite comparar referencias y resultados. Los conceptos genéricos se integraron en la Preview protegida. Los originales autorizados y la aprobación visual final siguen pendientes.

## Problema y causa

Las imágenes recuperadas tienen cámaras y geometrías distintas, y algunas contienen datos de contacto o tipografía alterada. Un lienzo de igual tamaño no garantiza una escala visual comparable. La autorización de generación tampoco acredita derechos de publicación.

## Resolución y evidencia

- Se preservaron los PNG y se prepararon derivados locales con máscaras y escalado uniforme. Los doce derivados de escritorio tienen base visible entre 809 y 811 px sobre un lienzo de 1600 × 900. La medición incluye posibles sombras.
- Se añadieron comparación privada, decisiones visuales exportables y medición alfa por archivo. El [registro](../ridaos-cinematic-commerce/phase-11b-automotive-evidence.json) conserva procedencia y estado pendiente de derechos.
- El QA del showroom pasó 12/12 y el build de conceptos tuvo 56 capturas en siete anchos. Las pruebas automáticas no acreditan fidelidad tipográfica ni aprobación de privacidad.

## Aprendizaje y límites

En proyectos con imágenes de vehículos, conviene separar procedencia, aprobación visual y autorización de publicación, y medir contornos antes de comparar variantes. Las máscaras opacas pueden ocultar parte del arte. La alineación por contorno no garantiza la posición de las ruedas ni equivalencia de cámara.

No se propone una modificación del framework maestro. La evidencia es específica del proyecto y la regla de revisión independiente ya cubre la autorización. No se modificó la versión adoptada ni se sincronizaron datos privados.

## Continuación con autorización

El propietario confirmó el uso de los doce diseños en la Preview privada. Se prepararon derivados corregidos y una galería protegida con decisiones individuales exportables. Las máscaras opacas requieren aprobación de privacidad y fidelidad. La protección SSO respondió 302 sin sesión. No se autorizaron Production ni nuevos gastos. No se propone cambiar el framework maestro.

## Reanudación — integración verificable en Preview

Se integraron los 36 WebP derivados de los doce originales autorizados y se contrastaron bytes y SHA-256 con el manifiesto. El alias estable protegido sirvió los cambios en el portfolio y en el hero de rotulación; Chromium comprobó carga de Fourclima y cambio a Klimakvi, las doce opciones del showroom y la separación de las 16 variantes del configurador. Suite 275/275, lint y build pasaron. La evidencia remota cubre escritorio y dos selecciones renderizadas; no equivale a certificar todos los anchos ni a aprobar la Release Candidate. No hubo aprendizaje transferible adicional y no se propone una modificación al Framework 1.1.0.

