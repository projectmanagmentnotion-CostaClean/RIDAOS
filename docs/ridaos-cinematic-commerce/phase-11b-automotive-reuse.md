# Reutilización automotriz · revisión privada

La decisión posterior del propietario permite usar los originales sin parches en Preview privada. La [evidencia actual](phase-11b-originals-evidence.json) identifica los nueve diseños con contactos visibles pendientes y los tres integrados. Los derivados enmascarados anteriores se conservan solo como historial local y ya no se muestran en la Preview de integración.

La galería local utiliza doce resultados existentes de GPT 2.6. Todos figuran como completados en Magnific y los PNG descargados miden 3840 × 2160 con canal alfa. Se registraron las 12 descargas de resultados y 22 referencias mediante Magnific. Se conservaron los originales en `phase11b-automotive.local` y las referencias en `phase11b-references.local`, ambos excluidos de Git y Vercel.

| Revisión | Resultado visual | Corrección antes de publicar |
| --- | --- | --- |
| Fourclima | Color y marca reconocibles; orientación distinta a la vista lateral de referencia | Ocultar contactos y web, contrastar logos secundarios y derechos |
| Klimakvi | Marca y trazado principales próximos | Verificar texto pequeño y autorización |
| Siangas | Diseño general reconocible | Ocultar contacto y redes, revisar detalles de iconos |
| Tecnifrio | Marca principal reconocible, perspectiva diferente | Contrastar texto fino y proporciones |
| Reparacions i Serveis | Amarillo y negro reconocibles | Ocultar teléfono y QR, comprobar texto |
| Fills Rocha López | Composición general próxima | Verificar tipografía y arte con el original |
| Granados | Composición similar | Ocultar teléfono y correo, revisar detalle |
| Tres Llunes | Animales y marca reconocibles | Ocultar web y QR, revisar rotulación inferior |
| Instal·lacions Manel | Marca reconocible, orientación diferente | Ocultar teléfono, validar texto y paneles |
| Fast Gas | Identidad general reconocible | Ocultar teléfono, contrastar referencia compuesta |
| TecniLlaves | Composición similar | Ocultar contactos, redes y web, revisar paneles |
| Satinox | Marca principal reconocible | Ocultar teléfonos, revisar logos pequeños |

La comparación es visual y preliminar. Ninguna pieza tiene aprobación de publicación. Las máscaras opacas permiten revisión local y pueden ocultar elementos del diseño. Revisar a resolución completa y sustituir por arte autorizado antes de publicar. Las diferencias de cámara, geometría y textos impiden usar estos vehículos como variantes del mismo maestro.

## Revisión local

Con las fuentes privadas presentes, ejecutar `python scripts/phase-11b-review-automotive.py`. Produce WebP de escritorio, móvil y miniatura en `review-assets/automotive`. Para abrir el showroom ejecutar Vite en loopback con `RIDAOS_PRIVATE_ASSET_REVIEW=1` y `VITE_PRIVATE_ASSET_REVIEW=1`, y visitar `#/portafolio`. El servidor limita el acceso a rutas concretas. El build normal y Vercel excluyen los archivos. `node scripts/phase-11b-showroom-qa.mjs` comprueba las doce selecciones, móvil y movimiento reducido.

El configurador de tamaños y coberturas conserva sus 16 combinaciones independientes. Faltan cuatro maestros coherentes y doce variantes de cobertura con cámara fija y arte autorizado. No se asignaron las doce marcas a combinaciones comerciales sin correspondencia.

El [registro de evidencia](phase-11b-automotive-evidence.json) incluye dimensiones, bytes, alfa y SHA-256 de los doce originales y sus 36 derivados, además de los 40 registros históricos. Regenerar con `python scripts/phase-11b-evidence.py` en la estación con las fuentes locales. Las máscaras opacas se ampliaron después de detectar texto web residual en dos vehículos. Ocultan parte del diseño y requieren aprobación humana. Las imágenes conservan bordes de alfa irregulares en algunos contornos; quedan excluidas de la Preview remota y de Production.

El showroom permite desplegar las referencias de cada diseño para compararlas con el resultado. Son 22 vistas locales adicionales con datos potencialmente privados. La prueba comprueba su disponibilidad y el rechazo de combinaciones de ruta inexistentes. La transición espera a que cargue la imagen y ofrece reintento si falla.

La búsqueda por nombre en Drive no encontró imágenes de Fourclima ni Muntan Plac. Tampoco aparecieron resultados de Muntan en la biblioteca de Magnific. Se necesitan originales autorizados para validar esas piezas.

## Referencias históricas

El [registro de parejas](phase-11b-historical-pairs.json) clasifica las 20 parejas nominales de la hoja de contacto. Las parejas 04, 06 y 17 tienen vistas lateral y trasera útiles para comparación. La pareja 14 contiene dos vistas laterales y se descarta como pareja. Las demás requieren revisión del contexto o de la fuente. Ninguna acredita derechos ni constituye un conjunto de cámara fija para el configurador.

`python scripts/phase-11b-historical-masks.py` busca las fuentes por SHA-256 y prepara seis derivados locales con recorte y máscaras opacas. La hoja de contacto y los hashes de derivados quedan en `review-assets/historical`, excluido de Git y Vercel. El showroom local muestra estas vistas por separado. Las máscaras eliminan también partes del diseño y requieren inspección humana a resolución completa antes de cualquier uso externo. Los originales permanecen intactos.
