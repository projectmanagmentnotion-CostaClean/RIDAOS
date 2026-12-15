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
