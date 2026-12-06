# Retrospectiva — RIDAOS Phase 06A continuation — 2026-12-06

## Contexto y resultado

Se continuó la candidatura local de Ridaos sobre el commit existente, sin desplegar ni cambiar datos remotos. El objetivo fue verificar el selector quote-first de vehículos y corregir copy comercial que no describía con precisión el flujo de presupuesto.

## Cambio y evidencia

- Los bloques de confianza distinguen ahora los productos con compra directa de las entradas `quote`: para estas últimas, precio, alcance, disponibilidad, revisión y plazos quedan sujetos a una propuesta.
- La ficha de rotulación ahora identifica el precio como “Propuesta guiada”, ya no afirma que exista un rango visible ni que haya casos de flota autorizados. No se tocaron los importes ni las reglas de compra del catálogo.
- En navegador local, las 16 combinaciones vehículo/cobertura actualizaron su estado, query y enlace a presupuesto. XL/Integral apareció en los detalles del borrador y se recuperó al volver con Back.
- El menú móvil se abrió con Enter, aceptó navegación de foco, cerró con Escape y devolvió el foco al disparador.
- El borrador local mostró el error requerido sin introducir datos personales ni archivos y no se envió.
- `npm test -- --test-reporter=dot`: 128/128; `npm run lint`: pasó; `npm run build -- --logLevel error`: pasó. El primer build durante la edición detectó una llamada TypeScript desactualizada; se corrigió antes de la verificación final. El navegador confirmó la etiqueta “Propuesta guiada” en la ficha cotizada.

## Problema, causa y solución

Los datos de conversión compartían por defecto claims de precios sin IVA, rangos visibles, fabricación y prueba social, aunque las entradas de presupuesto dependen de una propuesta. Se pasó el `CatalogEntry` al generador de bloques y se dieron valores por defecto específicos de `purchaseMode === 'quote'`; los textos DTI siguen sus overrides específicos.

## Aprendizaje transferible

No se identifica un aprendizaje general nuevo que justifique una propuesta al Digital Development Framework. Es una corrección de copy específica a los datos del catálogo Ridaos. No se modificó ni sincronizó el repositorio maestro.

## Riesgos y pendientes

- La verificación de este pase no certifica el resto de rutas, WCAG 2.2 AA, zoom real al 200 %, E2E, métricas de campo ni las experiencias cinematográficas.
- Siguen pendientes el canal oficial de presupuesto, alcance y territorio de servicios, material fotográfico con derechos, condiciones no DTI, mapa/horarios, fuente de reseñas y aplicabilidad general del precio de diseño gráfico.
- No se generó captura local porque el puente disponible no ofreció una ruta de exportación autorizada.

## Próxima acción

Revisar el diff final, guardar un commit local acotado y continuar el QA visual, de accesibilidad y rendimiento, conservando el servidor de desarrollo abierto.
