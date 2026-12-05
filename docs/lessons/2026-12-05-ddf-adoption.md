# ddf-adoption

Fase: integración documental / gobierno de desarrollo RIDAOS DTI.
Estado: retrospectiva local de proyecto; no propuesta para sincronizar al maestro.

## Contexto
Proyecto ecommerce existente con QA y bloqueos de lanzamiento; se solicitó adoptar el framework sin reiniciar desarrollo ni afectar funcionalidades.

## Problema y causa
El repositorio no contaba en la rama con un `AGENTS.md` raíz ni una versión local fijada del framework. La versión `1.1.0` aparecía en el maestro, aunque la última etiqueta Git observada era `v1.0.0`.

## Solución
Crear overlay aditivo, snapshot versionado, perfiles y especialistas por fase, documentación de continuidad y script local de retrospectivas. Solo rama feature.

## Evidencia anonimizada
Inspección de árboles Git del proyecto y del maestro, `VERSION`/`CHANGELOG`, comparación de rutas; el script y la estructura se basan en el maestro.

## Aplicabilidad y riesgos
Se puede aplicar a proyectos maduros siempre que los archivos locales sin sincronizar se preserven y la adopción no se convierta en cambio funcional. No generalizar a otros repos sin revisión.

## Propuesta al estándar
Sin propuesta generalizable adicional por ahora; la recomendación de integración aditiva y anonimización ya está cubierta por 1.1.0.

## Revisión y decisión
Adopción local documentada; no abrir PR al maestro ni modificar Production.

