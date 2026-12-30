# RIDAOS PRINT Commerce V2 — checkpoint de continuidad

Fecha: 2026-12-30  
Rama candidata: `feat/ridaos-commerce-v2`

## Trabajo de esta continuidad

- El simulador local de RIDAOS Club ahora rechaza resultados derivados que excedan el rango numérico finito de JavaScript. No cambia fórmulas, equivalencias, niveles, recompensas ni reglas comerciales.
- Se añadieron casos de regresión para desbordamiento de puntos emitidos y contribución calculada.
- El simulador continúa disponible solo como herramienta de desarrollo, con entradas explícitas, sin persistencia ni conexión a cuentas o pedidos.
- La revisión de correo no encontró un cambio local pendiente seguro: las plantillas siguen separadas entre transaccional y marketing, no enviables, y la baja/consentimiento persistidos permanecen bloqueados por contrato/runtime.
- El perfil de cuenta aún es demostrativo y solo de lectura; no se añadieron datos de dirección ni se inventó un contrato de persistencia.

## Verificación

- Suite completa: **381/381 PASS**.
- `npm run lint`: **PASS**.
- `npm run build`: **PASS**, 569 módulos transformados.
- Sin escrituras remotas, cambios de configuración, pagos, correos o campañas.

## Límites vigentes

- El Club no está activo ni presenta saldos reales; falta política comercial aprobada y ledger persistido/auditable.
- Perfil/direcciones no tienen persistencia QA/Production acreditada. No debe inferirse propiedad por email.
- Correos y bajas permanecen en modo de vista previa; no se activó Brevo.
- La Preview conserva autenticación; no se modificó Production, `main`, DNS, Stripe Live o DTI.

