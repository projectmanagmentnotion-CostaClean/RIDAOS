# Retrospectiva — Recuperación del archivo DTI en checkout

## Contexto

El carrito DTI se conserva en el navegador, mientras que los objetos `File` seleccionados se mantienen solo en memoria para no persistir los contenidos del diseño.

## Problema y causa

Después de recargar la página, la línea del carrito podía seguir presente pero el archivo ya no existía en el mapa de sesión. El checkout inicial no ofrecía una forma de volver a seleccionarlo y detenía el avance antes de registrar el pedido. La única entrada de archivo visible estaba en el reintento de un pedido DTI ya creado.

## Solución y evidencia

Se añadió una recuperación en el paso de revisión inicial. La selección se restringe a PNG, PDF, AI, PSD, SVG y CDR no vacíos, se vuelve a asociar al ID existente de la línea y permanece únicamente en memoria. El avance queda bloqueado mientras falte el archivo. El copy indica que la verificación técnica del backend sigue siendo previa al pago; la aceptación de cliente continúa siendo un control independiente y no se reutiliza para una selección nueva.

Verificación local: suite 271/271, ESLint, TypeScript/Vite build (1.970 módulos) y `git diff --check` PASS.

## Aplicabilidad, riesgos y aprendizaje

Los inputs de archivo no sobreviven a la recarga; los carritos persistidos deben detectar esa diferencia y ofrecer reselección sin guardar bytes del arte en almacenamiento local. La validación del cliente solo limita formatos y contenido vacío; el servidor continúa siendo la fuente de validación técnica. El alcance se limita a este estado DTI y no cambia backend, pedidos ni pagos.

No se transfieren datos personales, secretos ni recursos del cliente. El helper local `scripts/lesson.py` no existe en este repositorio; la retrospectiva se registró manualmente según `framework/FEEDBACK.md`. No se propone PR al framework maestro en este incremento: primero requiere revisión independiente y búsqueda de duplicados en el repositorio maestro.
