# RIDAOS DTI V1 — promoción y reversión

Estado al 15-12-2026. Procedimiento de preparación. Ninguna promoción se ejecuta con este documento. Mantener el diseño B y el catálogo completo disponible según la política de publicación.

## Antes de promover

1. Registrar el SHA candidato, deployment READY de Preview, propietario de la decisión y ventana de cambio. Conservar SHA y deployment anterior como punto de reversión.
2. Exigir pruebas locales, lint y build del SHA exacto. Revisar la evidencia QA existente de checkout, archivos, permisos y Stripe TEST. No crear pedidos ni pagos adicionales sin motivo.
3. Completar pruebas físicas en iPhone/Safari y Android/Chrome. Registrar dispositivo, navegador, fecha, SHA, resultado y defectos sin capturas con datos personales.
4. Vincular el aviso legal, privacidad, cookies y condiciones comerciales a la aprobación del titular y asesoría por versión. Identidad, domicilio y canal ya confirmados. Incorporar el NIF mediante canal privado autorizado. Validar conservación, derechos, cookies en runtime y condiciones de desistimiento. Mantener borradores privados fuera de Git.
5. Confirmar responsables y contratos aplicables a cada proveedor. Brevo permanece pendiente del ticket 5732540 y el transporte desactivado. No habilitar campañas ni captura de marketing sin aprobación específica.

## Configuración de Production pendiente de autorización

- Identificar el proyecto Supabase de Production y revisar migraciones individualmente, RLS, permisos, bucket privado, límites de archivos y URLs firmadas. Preparar respaldo y plan de reversión por cambio. No ejecutar db push global.
- Separar credenciales de servidor y claves públicas del cliente. Configurar orígenes HTTPS exactos y validar callbacks Auth. Nunca reutilizar secretos QA.
- Stripe Live requiere autorización independiente, claves del entorno correcto, webhook con firma, moneda e importe verificados, idempotencia y conciliación. Documentar sus eventos y retorno antes de activar pagos.
- Configurar DTI Only y comprobar las rutas de soporte y carrito, conservando el resto del catálogo. La política debe fallar de forma cerrada si falta configuración.
- Mantener transporte y marketing desactivados. La certificación OAuth/Sandbox depende del contrato Brevo y de su autorización. No procesar el outbox histórico.
- Confirmar privacidad de registros, acceso administrativo, backups, observabilidad, retención y procedimiento de derechos. Preparar controles de cookies antes de cargar tecnologías no esenciales.

## Promoción bajo autorización independiente

1. Revisar y aprobar cada gate y la ventana. Registrar qué cambios se autorizan y quién ejecuta.
2. Aplicar solo cambios de infraestructura expresamente aprobados y verificar sus invariantes. No modificar DNS ni Stripe Live por inferencia.
3. Promover el deployment autorizado mediante el procedimiento de Vercel. Comprobar dominio, HTTPS, navegación, precios y rutas públicas con verificaciones no destructivas.
4. Registrar SHA, deployment, configuración no secreta, resultado y responsable. Ante un fallo crítico detener nuevas operaciones y aplicar el rollback aprobado.

## Reversión

1. Volver al deployment anterior identificado y comprobar su estado READY. La reversión de frontend no revierte datos ni migraciones.
2. Mantener desactivados los transportes. Revisar compatibilidad de esquema y código antes de cualquier reversión de base de datos. Utilizar el respaldo o script específico aprobado, preservando pedidos y eventos.
3. Verificar rutas y controles de seguridad. Registrar incidente, impacto y evidencia saneada. Reanudar solo tras aprobación.

## Pruebas físicas guiadas

En cada dispositivo abrir la Preview estable y registrar SHA y navegador. Revisar orientación vertical y horizontal, zoom, lectura con VoiceOver/TalkBack, foco y controles táctiles. Configurar 1 m y 5,1 m, comprobar IVA, envío y plazos, y seleccionar adaptación. Usar un archivo sintético autorizado para revisar la vista previa y la aceptación. Verificar carrito y navegación de checkout sin confirmar un pedido ni un pago. Comprobar que la página legal abre y que no hay desplazamiento horizontal. Registrar PASS, FAIL o NOT_VERIFIED por paso. Las pruebas físicas quedan pendientes hasta contar con evidencia del dispositivo.
