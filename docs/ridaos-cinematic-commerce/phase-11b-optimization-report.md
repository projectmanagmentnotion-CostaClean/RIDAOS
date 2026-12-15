# Optimización visual · Phase 11B

El piloto se convirtió localmente a WebP de 1600 × 900, calidad 82, método 6, sin metadatos de origen. Los JPEG maestros se conservan en `phase11b-pilot.local`, excluido de Git. Regenerar con `python scripts/phase-11b-optimize-pilot.py` cuando estén disponibles las fuentes locales autorizadas.

| Recurso | JPEG origen, bytes | WebP, bytes |
| --- | ---: | ---: |
| DTI | 2481206 | 142080 |
| Rotulación | 2658229 | 114500 |
| Pegatinas | 2531368 | 129378 |
| Textil | 2777863 | 134330 |
| Compacta | 1986262 | 49332 |
| Grande | 2055387 | 52036 |
| Maestra | 2238154 | 67126 |
| Wrapping | 2304748 | 78682 |

Los seis conceptos integrados en tarjetas se cargan de forma diferida. DTI conserva prioridad alta en su hero. Las variantes de vehículo no se precargan juntas. Los 16 SVG son pequeños y se solicitan solo al seleccionar una combinación con movimiento reducido. La animación GSAP existente sigue disponible para el resto. El rendimiento definitivo depende de fotografías autorizadas y de mediciones de campo.

## Variantes adaptables

Se prepararon 18 WebP de 480 y 768 px a partir de los nueve conceptos genéricos existentes, sin generación externa. Las tarjetas, el hero DTI, las cabeceras de servicio y el comparador de wrapping utilizan `srcset` y `sizes`. Por ejemplo, DTI pesa 12.804 bytes a 480 px y 31.750 a 768 px, frente a 142.080 a 1600 px. La prueba de navegador verifica la selección a 390 y 1024 px. El navegador puede elegir otra variante según densidad y caché. Los originales de 1600 px se mantienen como alternativa.

El estudio de luminosos añade cuatro WebP locales de 768 y 1600 px. Las dos vistas mantienen el encuadre y pesan 18.150 y 16.508 bytes a 768 px. La transición de opacidad respeta el movimiento reducido. Regenerar con `python scripts/phase-11b-neon-study.py`.

El concepto PPF se sirve en WebP de 480, 768 y 1600 px, con 10.438, 21.984 y 86.716 bytes respectivamente. Las dimensiones conservan la proporción de la imagen usada por las capas de zonas. Regenerar con `python scripts/phase-11b-ppf-study.py`.
