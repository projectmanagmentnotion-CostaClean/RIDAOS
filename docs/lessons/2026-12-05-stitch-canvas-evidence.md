# stitch-canvas-evidence

Fase: Google Stitch — Stage A de dirección visual<br>
Estado: borrador local; no compartir sin anonimizar.

## Contexto

Se prepararon tres propuestas de portada para un comercio de impresión y servicios gráficos, con un proyecto privado nuevo en Google Stitch. Se revisaron las capturas y el HTML exportado; el frontend operativo no se modificó.

## Problema y causa

La respuesta de listado de pantallas no devolvió resultados, aunque varias pantallas existían y podían consultarse directamente por ID. Además, el proyecto mostraba solo las primeras pantallas en su canvas: las demás pantallas generadas no estaban adjuntas como instancias visibles. Las dimensiones del PNG y las del artboard tampoco coincidían: el PNG desktop tenía 2560 píxeles de ancho y el artboard inicial 1280; el móvil tenía 780 px y un frame de 390 px.

## Solución

Se consultó cada pantalla por su identificador, se verificaron los recursos PNG/HTML y se revisó el inventario de instancias del proyecto. Después se añadieron los seis conceptos seleccionados al canvas, se marcaron sus artboards a 1440/390 px y se ocultó, sin borrar, una variante móvil redundante.

## Evidencia anonimizada

- El proyecto nuevo es privado y separado del proyecto previo que debía preservarse.
- `get_screen` confirmó tres diseños desktop y cuatro variantes móviles; una variante móvil se excluyó del conjunto final.
- El canvas final incluye seis pantallas principales, todas con `sourceScreen`, etiqueta, ancho y alto; la variante redundante está oculta.
- Las revisiones independientes señalaron copy técnico no verificado, imágenes conceptuales y estados de interacción que las capturas no permiten certificar.
- La modificación de ancho del frame posterior a la generación no cambia el raster PNG ya creado. No se validó un render en navegador real a 1440 px.

## Aplicabilidad y riesgos

Esto puede ocurrir en otros handoffs de herramientas de diseño que distinguen entre el documento, las pantallas generadas, sus instancias en un canvas y las capturas exportadas. Un ID válido o un PNG grande no prueban que el diseño esté presente en el canvas ni que la composición se haya renderizado en el viewport CSS solicitado. La revisión de capturas tampoco prueba teclado, foco, accesibilidad ni conversiones.

## Propuesta al estándar

Propuesta concreta para una PR independiente al framework: añadir al checklist de handoff Stitch que, por cada pantalla aceptada, se registren el ID, la instancia visible del canvas, el ancho del artboard en CSS y las dimensiones/raster del PNG; que se comparen cuando se solicite un viewport exacto; y que se compruebe el acceso directo por ID si el listado falla. Mantener aparte la auditoría de afirmaciones y la procedencia de imágenes. La búsqueda de duplicados en `knowledge/lessons/historical.md` encontró la pauta general “Stitch y luego Figma”, pero no esta discrepancia entre pantalla, instancia de canvas y raster.

No se abrió PR ni se incorporó el cambio al framework. La ficha y la propuesta requieren revisión independiente antes de trasladarse; las pruebas del framework deben ejecutarse sobre una rama de PR, no sobre la copia maestra.

## Revisión y decisión

No hay aprendizaje codificado en el framework todavía. Mantener esta ficha local como candidata y solicitar una revisión independiente antes de proponerla al repositorio maestro.
