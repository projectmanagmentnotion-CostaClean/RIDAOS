# Phase 11 — Producción y derechos de recursos visuales

## Estado comprobado

El inventario generado por `scripts/audit-phase11-visual-assets.mjs` registra tamaño, dimensiones, SHA-256, procedencia y estado de cada archivo de `src/lib/visualAssetManifest.json`. Ejecutar después de regenerar el manifiesto con `node scripts/build-visual-asset-manifest.mjs`. Las referencias previstas permanecen separadas de los archivos físicos. Un archivo disponible no implica aprobación de publicación.

Los JPEG editoriales actuales son conceptos provisionales, y las ilustraciones SVG son conceptos propios. Se requiere revisión del propietario antes de publicar cualquiera de ellos como imagen definitiva. Las variantes WebP derivadas conservan el estado de su original. Los archivos de marca y fuente requieren comprobar los derechos aplicables para su uso final.

## Biblioteca histórica de furgonetas

La carpeta local «Finales definitivos» contiene 40 PNG distintos, 40,7 MB en total. La inspección visual mostró aproximadamente 20 pares de lateral y trasera, con vehículos, perspectivas, fondos e iluminación diferentes. Aparecen marcas, teléfonos o matrículas de terceros. Estado **RIGHTS_PENDING**. No se han publicado ni incorporado al código. La selección de 20 pares no equivale a las 16 combinaciones de tamaño y cobertura del configurador.

Solicitar al propietario autorización de publicación por diseño y vehículo. Si se autoriza el uso, retirar datos personales y comprobar que la edición preserve la rotulación aprobada. Para cada pareja, revisar correspondencia de vehículo, lado, luz, color y legibilidad. Sin autorización, mantener el concepto identificado.

## Encargos prioritarios

| Servicio | Escena requerida | Entrega web | Estado |
| --- | --- | --- | --- |
| Home | Taller real, máquina a la derecha y espacio oscuro a la izquierda | 1920×1080 y recorte móvil 1080×1350, WebP/AVIF | Concepto provisional disponible |
| DTI | Film real, textura macro, aplicación y ancho útil | 1440×1080 y recorte móvil | Concepto provisional disponible |
| Pegatinas | Lámina, bordes y troquel visibles, luz lateral suave | 1440×1080 y recorte móvil | Concepto provisional disponible |
| Textil | Camiseta y sudadera reales, detalle de estampación | 1440×1080 y recorte móvil | Concepto provisional disponible |
| Vehículos particulares | Turismo lateral, perspectiva de tres cuartos, detalle | 1672×941 | Falta fotografía autorizada |
| Wrapping | Mismo coche, cámara y luz antes y después; detalle de material | Dos imágenes 1672×941 | Concepto estático, par autorizado pendiente |
| PPF | Vehículo y detalle de panel, zonas orientativas separadas | 1752×897 | Concepto provisional disponible |
| Rotulación comercial | Fachada y aplicación interior sin datos de terceros | 1672×941 | Concepto provisional disponible |
| Rótulos luminosos | Pareja día/noche del mismo rótulo, exposición estable | Dos imágenes 1672×941 | Concepto actual; pareja pendiente |
| Lonas | Escala instalada, borde y confección reales | 1672×941 | Ilustración identificada; foto pendiente |
| Escaparates | Mismo cristal neutro y propuesta, ángulo idéntico | Dos imágenes 1672×941 | Ilustración identificada; foto pendiente |
| Diseño gráfico y portfolio | Mesa de trabajo y proyectos autorizados con crédito | 1440×1080 | Ilustración disponible; casos reales pendientes |

Conservar los originales fuera del repositorio público. Exportar web con dimensiones explícitas, recortes móviles y peso medido. Para tarjetas, objetivo 60–150 KB. Revisar visualmente bordes y texto antes de aceptar compresión. No rellenar huecos con supuestos proyectos reales.

## Matriz de furgonetas

Generar un piloto autorizado antes de encargar los 16 recursos. Mantener cámara, distancia focal, suelo, sombras, luz y diseño constantes. Usar una única base por tamaño y capas de cobertura fieles al vehículo. La tabla define nombres de entrega propuestos, no archivos existentes.

| Tamaño | Básica | Parcial | Semi-integral | Integral |
| --- | --- | --- | --- | --- |
| S | van-s-basic.webp | van-s-partial.webp | van-s-semi.webp | van-s-full.webp |
| M | van-m-basic.webp | van-m-partial.webp | van-m-semi.webp | van-m-full.webp |
| L | van-l-basic.webp | van-l-partial.webp | van-l-semi.webp | van-l-full.webp |
| XL | van-xl-basic.webp | van-xl-partial.webp | van-xl-semi.webp | van-xl-full.webp |

Entrega sugerida de cada vista lateral 1600×900, 16:9, con espacio alrededor del vehículo y fondo grafito. Añadir recorte móvil consistente si la composición lo requiere. Mantener la misma rotulación aprobada en las cuatro coberturas. El piloto debe demostrar coherencia y ausencia de marcas o datos no autorizados. No simular una vista 360°.

## Prompt para un concepto autorizado

«Fotografía editorial de estudio automotriz del vehículo de referencia autorizado, tamaño [S/M/L/XL], vista lateral de tres cuartos, cámara fija y perspectiva coherente, iluminación softbox industrial, fondo grafito, sombras naturales, acabado de vinilo [cobertura], conservar exactamente geometría y diseño de la referencia aprobada. Sin matrículas legibles, teléfonos, marcas de terceros ni texto inventado. Encuadre 16:9 con margen uniforme. Esta imagen se identificará como concepto visual».

Para wrapping y escaparates solicitar la segunda vista a partir del mismo original y mantener la cámara fija. Para día/noche cambiar solo la iluminación. No usar generadores de pago sin autorización específica.
