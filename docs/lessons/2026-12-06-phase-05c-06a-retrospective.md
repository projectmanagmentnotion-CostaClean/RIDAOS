# Retrospectiva — RIDAOS Phase 05C + 06A — 2026-12-06

## Contexto y resultado

Se continuó sobre el storefront existente para cerrar el QA de la Fase 05B y avanzar a una candidata local de validación. Se preservaron el checkout DTI, la política DTI-only y el estado remoto. No se publicó ni se contactó a clientes.

## Cambio y evidencia

- Se corrigieron metadatos Open Graph inexistentes, metadata para rutas nuevas, el `noindex` de borradores y el sitemap indexable. El marcado estructurado dejó de exponer teléfono/email de marcador, dirección comercial no confirmada, cobertura inferida, stock no verificado o rangos de precio de servicios.
- Se dejó el presupuesto como borrador local sin datos de contacto y con validación accesible; se hizo explícito que no hay envío, guardado ni condición comercial confirmada.
- Se añadió reinicio del iframe de mapa al retirar consentimiento. La verificación de navegador cambió la casilla y la retiró sin cargar el recurso externo.
- Se neutralizaron afirmaciones de cobertura geográfica en las superficies principales de rotulación de vehículos y se mantuvo el arte conceptual claramente etiquetado.
- Se inspeccionaron 22 rutas a 320 y 1440 px en la aplicación local. El barrido previo de 154 route×viewport checks queda citado por el checkpoint 05B. El browser bridge mostró capturas en vivo pero no ofreció una ruta de guardado local.
- Antes de los últimos cambios de accesibilidad/copy: 128/128 tests, lint y build pasaron. Hay que volverlos a ejecutar sobre el estado final.

## Problema, causa y solución

Se encontraron rutas a imágenes sociales que no existían, claims de servicio derivados de contenido SEO heredado y un formulario que pedía datos personales aunque solo podía mostrar un éxito simulado. La causa fue mantener los valores por defecto de un catálogo previo al extender el nuevo flujo sin un canal oficial de envío ni una verificación de cada claim. La solución inmediata fue sustituir OG por una marca existente, reducir schema al mínimo comprobable, excluir PII y marcar las condiciones como pendientes.

## Aprendizaje transferible

**No hay aprendizaje nuevo que proponer al framework maestro en este cierre parcial.** Evidencia: el resultado es una corrección específica a datos de negocio y una limitación de herramientas de QA; no justifica cambiar un estándar general. No se consultó ni modificó el repositorio maestro. Mantener la regla local de verificar la superficie de datos antes de habilitar un formulario.

## Riesgos y pendientes

- No se ha certificado WCAG 2.2 AA, 200% zoom, E2E, movimiento o rendimiento. No hay datos de campo.
- Falta canal oficial de contacto, service scope, disponibilidad/territorio, derechos de medios y plantillas para las 16 combinaciones de furgoneta.
- La arquitectura continúa como SPA con hash routing y metadata client-side.
- El cambio está registrado en un commit local trazable que agrupa código, pruebas y entregables de esta fase. Los artefactos sin seguimiento de fases previas se conservaron y quedaron fuera del commit.

## Próxima acción

Repetir tests/lint/build tras los últimos cambios, revisar el diff completo, cerrar la auditoría local de teclado/zoom/motion/performance y pedir al propietario las decisiones imprescindibles en una única lista.

