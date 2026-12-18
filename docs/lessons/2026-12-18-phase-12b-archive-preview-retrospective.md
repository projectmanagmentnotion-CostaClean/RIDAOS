# Retrospectiva — Preview local por archivo

## Contexto

Se publicó una Preview protegida desde la rama local consolidada usando el archivo local y el build remoto de Vercel, sin GitHub push ni promoción de producción.

## Problema y causa

La conexión a `api.vercel.com` fallaba en la ejecución de red restringida y el build no recibía el SHA de Git ni las variables DTI que estaban ligadas a ramas antiguas. Un archivo directo evita el push, pero tampoco hereda una rama Git para resolver esas variables.

## Solución y evidencia

La inspección previa `vercel deploy --dry --archive=tgz --environment preview` se completó al usar acceso de red autorizado; excluyó 332 rutas y se creó el deployment `dpl_ETGLv7QuHvYvbDzkby5QCzkHFLSZ` en `READY`. La petición anónima redirige a SSO y la navegación autenticada cargó Home, furgonetas y DTI. El despliegue no incluye `gitSource`, por lo que la procedencia se registra con el SHA local, no como SHA remoto.

La interfaz DTI se mantuvo cerrada porque los valores QA están limitados a Preview pero vinculados a ramas distintas. No se amplió el alcance ni se ejecutó una prueba transaccional.

## Aprendizaje transferible

Para un despliegue archive de una rama, comprobar antes si los secretos/valores públicos de Preview se limitan además a un nombre de rama y si se requiere provenance Git. Un estado READY no prueba que la configuración branch-scoped aplique.

## Aplicabilidad, riesgos y propuesta

Aplicable a futuros deploys directos de Preview. El chequeo se limita a este proyecto y a los ámbitos configurados ahora. No se propone actualizar el Digital Development Framework: la regla existente de validar el entorno y conservar la separación QA/Preview/Production cubre este aprendizaje. Sincronización con el repositorio maestro: no propuesta.
