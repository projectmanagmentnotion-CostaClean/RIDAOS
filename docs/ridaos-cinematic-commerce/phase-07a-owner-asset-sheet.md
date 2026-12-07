# RIDAOS — Hoja de producción visual para el propietario

**Uso:** encargar, fotografiar o generar conceptos para la web Industrial Cinema. Esta hoja es una guía práctica; no afirma que las escenas existan ni que sean trabajos de Ridaos.

**Base:** inventario de recursos Phase 05C + 06A, actualizado el 7 de diciembre de 2026.

**Rutas de la web:** se indican como aparecen en la navegación local.
**Prioridad:** P0 = hero o recurso central para cerrar las experiencias prioritarias; P1 = apoyo de producto/servicio.

## Antes de producir

1. Para fotografía real, usar muestras, equipos, vehículos, espacios y trabajos que Ridaos autorice. Confirmar por escrito el permiso de publicación, el crédito y cualquier dato de cliente que pueda aparecer.
2. Para Midjourney o Nano Banana Pro, cargar referencias propias autorizadas y generar únicamente conceptos. No convertir una generación en supuesto caso de cliente, instalación, producto fabricado, prueba de material o reseña.
3. Mantener el lenguaje **Industrial Cinema**: fondos grafito y oscuros, luz de taller controlada, textura real, composición limpia y acentos de marca discretos. No recolorear el producto ni añadir logotipos o textos inventados.
4. Entregar el original por separado de las versiones web. Mantener la imagen final dentro del peso indicado; conservar detalle y color fieles, evitando filtros dramáticos que cambien el aspecto del material.

Las descripciones de “miniatura de referencia” son guías visuales escritas, no imágenes ni ejemplos de trabajos reales.

## P0 — Recursos prioritarios

### Home — hero editorial

- **Archivo:** `home-hero-industrial-cinema-r01.webp`
- **Ubicación:** Home `#/`, visual principal del hero. Carpeta destino: `public/assets/editorial/home/`.
- **Miniatura de referencia:** plano horizontal amplio de un taller real; prensa o material en el lado derecho y espacio oscuro despejado a la izquierda para el titular.
- **Tamaño:** escritorio 1920 × 1080 px (16:9), hasta 250 KB. Recorte móvil 1080 × 1350 px (4:5), hasta 180 KB.
- **Luz y estilo:** fotografía documental comercial, luz direccional suave tipo softbox, fondo carbón, reflejos moderados; color del material fiel.
- **Entrega:** WebP o AVIF; conservar el original JPEG/fotográfico.
- **Prompt:** “Fotografía editorial Industrial Cinema del taller o equipo de impresión real que aparece en la referencia autorizada. Mantén maquinaria, materiales y colores fieles a la fuente. Plano horizontal amplio, equipo o material hacia la derecha y espacio negativo oscuro a la izquierda para un titular, luz direccional suave de taller, textura realista, composición sobria. No inventes logotipos, textos legibles, trabajos de clientes, productos ni afirmaciones.”

### DTI Innuro — material y proceso

- **Archivo principal:** `dti-hero-transfer-material-r01.webp`
- **Ubicación:** `#/producto/dti-por-metro`, hero/detalle de producto. Carpeta destino: `public/assets/editorial/dti/`.
- **Miniatura de referencia:** acercamiento del film real con borde y textura visibles; una segunda toma del proceso solo si ese paso se fotografía de verdad y está autorizado.
- **Tamaños:** imagen de producto 1600 × 1200 px (4:3), hasta 220 KB; macro separado 1200 × 1200 px (1:1), hasta 180 KB.
- **Luz y estilo:** luz lateral suave que revele la superficie, fondo neutral oscuro; tono de color y acabado verdaderos.
- **Entrega:** WebP/AVIF; conservar el original. La macro puede compartir el nombre base con sufijo `-macro` si el equipo aprueba el nombre final antes de integrarla.
- **Prompt:** “Fotografía únicamente el material DTI Innuro suministrado y el equipo/proceso real autorizado. Muestra textura y color verdaderos, bordes nítidos y luz de estudio lateral suave. Fondo grafito neutro. No añadas marcas, instrucciones de máquina, rendimiento, prendas terminadas ni pasos de producción que no aparezcan en la referencia.”

### Furgonetas — selector de 16 combinaciones

- **Ubicación:** `#/producto/rotulacion-furgonetas`, visual del selector 4 × 4. Carpeta destino: `public/assets/editorial/vehicles/`.
- **Miniatura de referencia:** la misma furgoneta autorizada en vista lateral de tres cuartos, ambas ruedas visibles y toda la zona de carrocería dentro del encuadre. En cada pareja solo cambia el tamaño de vehículo o la cobertura aprobada.
- **Tamaño común:** cada archivo principal 1920 × 1080 px (16:9), hasta 250 KB. Preparar recorte móvil correspondiente de 1080 × 1350 px (4:5), hasta 180 KB. Un SVG transparente de máscara de zona se entrega por separado únicamente si el propietario/instalador lo aprueba.
- **Luz y estilo:** ángulo y altura de cámara idénticos en los 16; fondo de estudio grafito neutro, luz suave tipo daylight, reflejos controlados y pintura fiel. No añadir matrícula legible, marca, texto o rotulación ficticia.
- **Prompt base — Midjourney / Nano Banana Pro:** “Usa exclusivamente la fotografía o plantilla de vehículo de referencia autorizada. Conserva exactamente modelo/familia, proporciones, ruedas, cámara, ángulo de tres cuartos, altura, fondo e iluminación. Representa el nivel de cobertura indicado en la fila de entrega aplicando solo la máscara aprobada; no rediseñes el vehículo ni añadas logotipos, textos, matrícula, instalación, marca de Ridaos o promesas. Resultado de estudio claramente conceptual si no procede de una foto real autorizada; composición Industrial Cinema sobria, color de carrocería y vinilo fieles.”
- **Entregar 16 archivos exactos:** la matriz especifica el cambio permitido en cada uno. Si se generan conceptos, deben identificarse como tales en la página.

| Tamaño ↓ / Cobertura → | Básica | Parcial | Semi-integral | Integral |
| --- | --- | --- | --- | --- |
| **S** | `van-s-basica-3q-desktop-r01.webp` — áreas básicas aprobadas | `van-s-parcial-3q-desktop-r01.webp` — máscara parcial aprobada | `van-s-semi-integral-3q-desktop-r01.webp` — máscara semi-integral aprobada | `van-s-integral-3q-desktop-r01.webp` — máscara integral aprobada |
| **M** | `van-m-basica-3q-desktop-r01.webp` — áreas básicas aprobadas | `van-m-parcial-3q-desktop-r01.webp` — máscara parcial aprobada | `van-m-semi-integral-3q-desktop-r01.webp` — máscara semi-integral aprobada | `van-m-integral-3q-desktop-r01.webp` — máscara integral aprobada |
| **L** | `van-l-basica-3q-desktop-r01.webp` — áreas básicas aprobadas | `van-l-parcial-3q-desktop-r01.webp` — máscara parcial aprobada | `van-l-semi-integral-3q-desktop-r01.webp` — máscara semi-integral aprobada | `van-l-integral-3q-desktop-r01.webp` — máscara integral aprobada |
| **XL** | `van-xl-basica-3q-desktop-r01.webp` — áreas básicas aprobadas | `van-xl-parcial-3q-desktop-r01.webp` — máscara parcial aprobada | `van-xl-semi-integral-3q-desktop-r01.webp` — máscara semi-integral aprobada | `van-xl-integral-3q-desktop-r01.webp` — máscara integral aprobada |

**Nota sobre el modelo:** S, M, L y XL son opciones del selector, no dimensiones universales. El equipo debe escoger el modelo/familia autorizados para representar cada tamaño y confirmar que las máscaras corresponden al alcance que ofrece el instalador.

### Wrapping — comparación antes / después

- **Archivo hero:** `wrapping-hero-matched-pair-r01.webp`; entregar el par de comparación como dos originales emparejados, identificados como antes y propuesta.
- **Ubicación:** `#/servicios/wrapping`, hero y control de comparación. Carpeta destino: `public/assets/editorial/wrapping/`.
- **Miniatura de referencia:** misma carrocería en la misma posición y encuadre; una toma original y otra con el acabado autorizado. Solo usar comparación real o concepto identificado.
- **Tamaños:** hero 1920 × 1080 px (16:9), hasta 250 KB; cada imagen de comparación 1600 × 1200 px (4:3), hasta 220 KB.
- **Luz y estilo:** fondo neutro de estudio, luz suave uniforme; cámara, exposición, ruedas y geometría iguales.
- **Entrega:** WebP/AVIF; conservar ambas fotografías originales.
- **Prompt:** “Crea una pareja antes/propuesta a partir de las dos referencias autorizadas del mismo vehículo. Mantén idénticos cámara, perspectiva, ruedas, recorte, exposición y geometría. Muestra únicamente el vinilo/acabado confirmado en la imagen de propuesta. No inventes un trabajo de Ridaos ni alteres paneles, color original fuera del material aprobado o detalles del vehículo. Si es generación, etiqueta como visualización conceptual.”

### PPF — hero y esquema de zonas

- **Archivo:** `ppf-hero-protection-r01.webp`; entregar además un esquema de zonas aprobado como SVG independiente (preferido) o WebP.
- **Ubicación:** `#/servicios/ppf`, hero y visual de consulta. Carpeta destino: `public/assets/editorial/ppf/`.
- **Miniatura de referencia:** superficie autorizada de vehículo o silueta técnica aprobada; zonas expresadas con líneas limpias y etiquetas, sin efecto de “película invisible” inventado.
- **Tamaños:** hero 1920 × 1080 px (16:9), hasta 250 KB; esquema 1600 × 1200 px (4:3), hasta 180 KB.
- **Luz y estilo:** detalle de panel, fondo neutro y luz suave controlada, geometría del vehículo intacta.
- **Entrega:** WebP/AVIF para foto; SVG/WebP para esquema.
- **Prompt:** “A partir de la referencia autorizada del vehículo y el esquema de zonas aprobado por el instalador, crea un visual técnico sobrio de consulta. Conserva forma y pintura; muestra únicamente las zonas aprobadas con líneas y etiquetas discretas. Sin promesas de cobertura, protección, impacto, durabilidad o garantía que no consten en la referencia. Identifica como concepto si no es una fotografía real autorizada.”

## P1 — Recursos de producto y servicios

### Pegatinas y acabados

- **Archivos:** `stickers-material-cut-finish-r01.webp` y macro `stickers-material-cut-finish-macro-r01.webp`.
- **Ubicación:** `#/producto/pegatinas-personalizadas`, hero y detalle de corte/acabado. Carpeta: `public/assets/editorial/stickers/`.
- **Miniatura:** una muestra real autorizada, borde de corte visible, papel soporte y textura de acabado. Sin collage de acabados que no existan.
- **Tamaños:** principal 1600 × 1200 px (4:3), hasta 220 KB; macro 1200 × 1200 px (1:1), hasta 180 KB.
- **Estilo/entrega:** fondo carbón neutral y luz lateral suave; WebP/AVIF, conservar original.
- **Prompt:** “Fotografía la muestra de pegatina suministrada y únicamente el corte/laminado confirmado. Conserva exactamente color, material, borde y acabado; encuadre de producto con fondo oscuro neutral y luz rasante suave para mostrar textura. No inventes embalaje, marca, materiales ni acabados adicionales.”

### Textil — lookbook manual

- **Archivos:** `textile-lookbook-01-r01.webp`, `textile-lookbook-02-r01.webp`, `textile-lookbook-03-r01.webp`, `textile-lookbook-04-r01.webp` y detalle `textile-lookbook-detail-r01.webp`.
- **Ubicación:** `#/producto/textil-personalizado`, lookbook con control manual y detalle de impresión. Carpeta: `public/assets/editorial/textile/`.
- **Miniatura:** una prenda autorizada con vista frontal, posterior y de detalle; conservar la misma prenda, modelo, luz y posición de impresión en la serie.
- **Tamaños:** vistas de lookbook 1080 × 1350 px (4:5), hasta 180 KB cada una; macro 1200 × 1200 px (1:1), hasta 180 KB.
- **Estilo/entrega:** fondo sencillo de estudio, daylight suave; WebP/AVIF, originales conservados.
- **Prompt:** “Fotografía editorial consistente usando la prenda autorizada y la muestra real de impresión. Mantén modelo, prenda, color, posición del estampado y luz iguales en las cuatro vistas; crea únicamente frontal, posterior y detalles que correspondan a la referencia. No inventes marcas, clientes, características del tejido, durabilidad ni resultado productivo.”

### Rotulación comercial instalada

- **Archivo:** `commercial-lettering-installed-r01.webp`; detalle de material como derivado autorizado del mismo proyecto.
- **Ubicación:** `#/servicios/rotulacion-comercial`, hero y vista de propuesta. Carpeta: `public/assets/editorial/commercial-signage/`.
- **Miniatura:** rótulo real en un espacio autorizado, perspectiva arquitectónica limpia y material legible; sin localización identificable si no hay permiso.
- **Tamaños:** hero 1920 × 1080 px (16:9), hasta 250 KB; detalle 1600 × 1200 px (4:3), hasta 220 KB.
- **Estilo/entrega:** luz diurna neutra o interior suave, WebP/AVIF, original conservado.
- **Prompt:** “Fotografía el rótulo instalado que aparece en la referencia autorizada y en la ubicación aprobada. Conserva arquitectura, geometría y material reales, perspectiva fija y luz natural neutra. No inventes cliente, local, instalación, logotipo ni afirmación de servicio.”

### Rótulo luminoso — día y noche

- **Archivos:** `neon-day-r01.webp` y `neon-night-r01.webp`.
- **Ubicación:** `#/servicios/neones`, selector manual de ambiente. Carpeta: `public/assets/editorial/lighted-signs/`.
- **Miniatura:** dos fotografías emparejadas del mismo rótulo autorizado, mismo encuadre; una con ambiente de día y otra de noche.
- **Tamaño:** 1920 × 1080 px (16:9), hasta 250 KB por imagen.
- **Estilo/entrega:** día frente a anochecer/noche, exposición plausible y color fiel; WebP/AVIF.
- **Prompt:** “Prepara una pareja día/noche desde la fotografía autorizada del mismo rótulo luminoso. Mantén idénticos punto de vista, texto, forma, materiales y composición; cambia solo la luz ambiente y la exposición. No inventes nombre comercial, brillo medido, instalación eléctrica ni prestación técnica.”

### Escaparates — comparación antes / propuesta

- **Archivos:** `storefront-before-r01.webp` y `storefront-proposal-r01.webp`.
- **Ubicación:** `#/servicios/escaparates`, control manual antes/propuesta. Carpeta: `public/assets/editorial/storefronts/`.
- **Miniatura:** mismo escaparate con perspectiva fija; el segundo archivo incorpora exclusivamente el gráfico de vinilo aprobado.
- **Tamaño:** 1920 × 1080 px (16:9), hasta 250 KB por archivo.
- **Estilo/entrega:** luz diurna neutral, reflejos y arquitectura iguales; WebP/AVIF.
- **Prompt:** “Usa la misma fotografía autorizada del escaparate en ambas vistas. Mantén perspectiva, cristal, reflejos, edificio y luz. En la propuesta añade solo el arte de vinilo suministrado y aprobado; no inventes una instalación realizada. Si es un montaje generado, rotúlalo como concepto.”

### Lonas y cartelería — materiales y acabados

- **Archivos:** `large-format-materials-grid-r01.webp` y macro `large-format-material-detail-r01.webp`.
- **Ubicación:** `#/servicios/lonas-carteleria`, galería de formatos y detalle de acabado. Carpeta: `public/assets/editorial/large-format/`.
- **Miniatura:** retícula de muestras reales autorizadas; mostrar dobladillo, ojal, borde o acabado únicamente si se ofrece.
- **Tamaños:** cada vista principal 1600 × 1200 px (4:3), hasta 220 KB; macro 1200 × 1200 px (1:1), hasta 180 KB.
- **Estilo/entrega:** fondo de taller neutro, luz difusa y colores fieles; WebP/AVIF.
- **Prompt:** “Fotografía la lona/cartel y el acabado suministrados. Conserva color, textura, dimensiones relativas y terminación reales; fondo neutral, luz difusa, detalle nítido de borde o sujeción cuando esté autorizado. No inventes medida, resistencia climática, material ni opción de acabado.”

### Diseño gráfico — caso autorizado

- **Archivo:** `graphic-design-case-{project-code}-r01.webp` (reemplazar `{project-code}` por un identificador de proyecto aprobado, no por datos privados en esta hoja).
- **Ubicación:** `#/servicios/diseno-grafico`, caso editorial de portfolio. Carpeta: `public/assets/editorial/graphic-design/`.
- **Miniatura:** composición de brief autorizado, proceso y aplicación final, sin archivos confidenciales legibles.
- **Tamaño:** 1600 × 1200 px (4:3), hasta 220 KB por imagen. Conservar máster privado.
- **Estilo/entrega:** recorte editorial limpio, luz suave coherente, WebP/AVIF.
- **Prompt:** “Compón únicamente las piezas de diseño suministradas y autorizadas para publicación. Respeta autoría, crédito y contenido; oculta datos privados que no estén aprobados para mostrarse. No inventes cliente, brief, resultado, premio ni métrica.”

## Reglas comunes de exportación

| Uso | Tamaño / proporción | Peso máximo | Formato recomendado |
| --- | --- | ---: | --- |
| Hero escritorio | 1920 × 1080 px · 16:9 | 250 KB | WebP o AVIF; guardar original |
| Recorte móvil | 1080 × 1350 px · 4:5 | 180 KB | WebP o AVIF; derivado de fuente autorizada |
| Producto / escena | 1600 × 1200 px · 4:3 | 220 KB | WebP o AVIF |
| Macro / textura | 1200 × 1200 px · 1:1 | 180 KB | WebP o AVIF |
| Archivo de furgoneta escritorio | 1920 × 1080 px · 16:9 | 250 KB cada uno | WebP o AVIF |
| Archivo de furgoneta móvil | 1080 × 1350 px · 4:5 | 180 KB cada uno | WebP o AVIF |
| Máscara de zona opcional | Transparente, escala vectorial | No fijado en inventario | SVG separado, sujeto a aprobación |

## Registro sencillo de entrega

Al entregar cada archivo, añadir una ficha con: nombre del archivo, producto/servicio, persona que autoriza, fuente y permiso de publicación, crédito requerido, texto alternativo descriptivo, fecha y si es **fotografía real autorizada** o **concepto generado**. Esta ficha no pide datos de clientes y no sustituye la aprobación del propietario.
