# RIDAOS DTI — Brevo: preparación de prueba aislada

**Estado inicial documentado:** preparado localmente el 5 de diciembre de 2026. Revisión solo de lectura en Supabase QA; esa sesión no llamó a Brevo, no invocó el worker, no habilitó transporte, no envió correo y no modificó DNS.

## Actualización posterior — remitente verificado

En una sesión posterior, se comprobó en la cuenta de Brevo que `tx.ridaosprint.com` aparece autenticado y con marca, mientras que el dominio raíz `ridaosprint.com` permanece sin autenticar. Como el remitente no existía, se registró `RIDAOS PRINT <pedidos@tx.ridaosprint.com>` y la lista lo mostró como **Verificado**. Brevo no pidió ni envió código de verificación. El formulario no ofrece Reply-To; el adaptador de correo DTI y la sonda local fijan `tiendaridaosprint@gmail.com` con nombre `RIDAOS PRINT`.

No se enviaron correos ni códigos, no se ejecutó la sonda remota, no se invocó el worker, no se cambió la configuración del transporte, DNS, secretos, Supabase, Stripe o Production, y no se aceptó ningún contrato. Los datos de retención, previews, tracking y revisión del DPA siguen pendientes.

## Alcance y observaciones

- Repositorio: rama `feat/dti-performance-lab-v1-6`, HEAD de referencia `9bcf36ac64342840e4ea42574f1797f33b32271b`.
- Supabase verificado: `Ridaos DTI QA`, proyecto `uzldkpnenmfjfwqfkhre`, región `eu-west-3`, estado `ACTIVE_HEALTHY`.
- Las cuatro notificaciones objetivo siguen en `pending`; cada una conserva `send_suppressed_at` y exactamente un evento de auditoría `suppressed`.
- En Edge Function Secrets, el digest del secreto `DTI_EMAIL_TRANSPORT_ENABLED` coincide con `false`. No se leyó el valor en claro. No aparecen `BREVO_API_KEY`, `DTI_EMAIL_PROVIDER` ni `DTI_EMAIL_FROM` configurados en QA.
- El worker existente falla cerrado antes de leer credenciales si el transporte no es `true`. Su adaptador Brevo utiliza el outbox; no sirve para la prueba Sandbox porque no añade `X-Sib-Sandbox: drop`.

## Prueba Sandbox aislada

Se añadió `scripts/dti-brevo-sandbox-probe.mjs` y el módulo independiente `supabase/functions/_shared/dtiBrevoSandboxProbe.mjs`. El módulo:

- solo hace POST a `https://api.brevo.com/v3/smtp/email`;
- fija en el cuerpo `headers: { "X-Sib-Sandbox": "drop" }`, el remitente propuesto y un destinatario fijo `dti-sandbox@example.invalid`;
- no importa Supabase, el outbox ni el worker, no lleva etiquetas de pedido y no permite desactivar el modo Sandbox;
- descarta el cuerpo de respuesta y no imprime message IDs ni cuerpos de error.

La guía oficial de Brevo dice que `X-Sib-Sandbox: drop` valida el formato sin entregar correos ni crear logs de email; una respuesta 201 solo valida la solicitud, no la entrega real. La prueba local usa `fetch` simulado y no hizo llamadas a la red.

El módulo sandbox usa ahora el remitente y Reply-To documentados arriba. La prueba automatizada valida esos campos y conserva el encabezado fijo de no entrega y el destinatario `.invalid`; no se ejecutó la sonda remota.

Para ejecutarlo en el futuro, configurar `BREVO_API_KEY` solo en el proceso local de forma segura y establecer `DTI_BREVO_SANDBOX_ACK=I_UNDERSTAND_NO_EMAIL`. El destinatario seguirá fijo en `.invalid`; no usar credenciales en argumentos de línea de comandos, historial o logs. Antes, confirmar en la cuenta de Brevo que el remitente está permitido/autenticado. La prueba no cambia el outbox ni el estado de ninguna notificación.

## Verificación del remitente — pendiente

Configuración confirmada por el propietario para documentar, aún no guardada en Brevo: nombre `RIDAOS PRINT`, From `pedidos@tx.ridaosprint.com`, Reply-To `tiendaridaosprint@gmail.com`, dominio transaccional `tx.ridaosprint.com`. La dirección Reply-To es el Gmail habitual; no hay un buzón empresarial confirmado.

La comprobación de solo lectura posterior en Brevo muestra `tx.ridaosprint.com` sin autenticar y siete registros preparados (código TXT, dos CNAME DKIM, TXT DMARC y tres CNAME de marca/seguimiento); Brevo indica que no coinciden todavía. No se han publicado en Vercel DNS ni se ha guardado el remitente. Mantener intactos MX, SPF y DMARC del dominio raíz. La aprobación del DPA y del envío de informes agregados DMARC a `rua@dmarc.brevo.com` permanece pendiente; no publicar el registro DMARC del subdominio que incluye esa dirección hasta aprobarlo.

La observación de acceso a Brevo descrita más abajo corresponde al estado de la sesión durante la revisión inicial del 5 de diciembre. La vista posterior de solo lectura sí mostró el dominio y sus registros, sin autenticarlos ni modificarlos.

Consulta pública de solo lectura el 5 de diciembre de 2026 mediante el resolvedor 8.8.8.8: el apex ya publica un SPF (`v=spf1 +a +mx +ip4:35.214.193.169 include:ridaosprint.com.spf.auto.dnssmarthost.net ~all`), DMARC existe en `_dmarc.ridaosprint.com` con `p=none; aspf=r; adkim=r`, y hay tres MX del proveedor actual `mailspamprotection.com`. No publicar un segundo SPF ni reemplazar el DMARC. Todavía no se conocen los selectores DKIM que Brevo generaría; revisar cada nombre/valor exacto que muestre la cuenta contra la zona actual y el sistema de correo antes de proponer cualquier registro.

El panel oficial `https://app.brevo.com` abre, pero el perfil Chrome actual muestra la pantalla de inicio de sesión. No se pudo confirmar una cuenta autenticada ni su estado; no se intentó registrar ni acceder con credenciales.

## Contrato y privacidad — revisión pendiente

- **DPA:** la ayuda oficial de Brevo indica que está en la sección “Data Processing Agreement (DPA)” de los Términos de Servicio. El texto efectivo del contrato de la cuenta no se pudo inspeccionar porque la página legal carga contenido mediante iframe. Una persona autorizada debe revisar y archivar la versión aplicable, identidad de las partes, instrucciones, seguridad, incidentes, asistencia, auditoría y devolución/borrado.
- **Subencargados y transferencias:** no se verificó la lista vigente del anexo contractual ni las ubicaciones de acceso/soporte para el servicio y plan de esta cuenta. Obtener y revisar la lista vigente, países, servicios, cambios/objeciones y salvaguardas de transferencias (incluidas SCC cuando correspondan). La declaración pública de almacenamiento en la UE no demuestra que todos los accesos de soporte, telemetría y subencargados estén limitados al EEE.
- **Retención:** Brevo indica que los logs transaccionales se conservan indefinidamente por defecto y que la retención configurable es de 1 a 24 meses; los cambios se aplican retroactivamente y el borrado puede tardar hasta 24 h. La opción de no guardar previews solo afecta correos futuros. La propuesta existente de tres meses/no previews requiere confirmación del responsable y configuración en la cuenta antes de envíos.
- **Privacidad y operación:** documentar base jurídica y finalidad transaccional, campos mínimos, aviso de privacidad, contacto y flujo para derechos, rebotes/quejas y borrado. Mantener previews desactivadas, limitar tracking y no incluir arte, enlaces privados, notas prepress ni datos de pago en el mensaje.

## Prueba posterior de entrega real — preparada, no ejecutada

Solo después de la revisión contractual, autenticación del remitente, configuración de retención/privacidad y aprobación específica de un destinatario autorizado:

1. Usar una solicitud manual separada al endpoint individual de Brevo, sin `X-Sib-Sandbox`, con un mensaje neutro y una sola dirección aprobada.
2. No llamar al worker ni insertar/leer el outbox para esta prueba. No adjuntar archivos ni datos reales del pedido; registrar resultado mínimo y eliminarlo según la retención aprobada.
3. Antes de ejecutar, comprobar la identidad de cuenta y el destinatario con la persona que autoriza. Ante timeout o resultado incierto, consultar el reporte de Brevo antes de cualquier repetición.

No está autorizada ni preparada en código la llamada de entrega real. Requiere aprobación expresa antes de ejecutarla.

## Verificación local

`node --test tests/dtiBrevoSandboxProbe.test.mjs tests/dtiEmailProviderAdapters.test.mjs`: 8 pruebas pasaron. `git diff --check`: PASS. La prueba Sandbox se ejecutó únicamente con `fetch` simulado. No se repitieron los suites de outbox/supresión ya validados y no se cambió ningún dato QA.

## Fuentes oficiales consultadas

- [Modo Sandbox de la API de Brevo](https://developers.brevo.com/docs/using-sandbox-mode)
- [Enviar email transaccional](https://developers.brevo.com/reference/send-transac-email)
- [Autenticar el dominio en Brevo](https://help.brevo.com/hc/en-us/articles/12163873383186-Authenticate-your-domain-with-Brevo-Brevo-code-DKIM-DMARC)
- [Ubicación de almacenamiento de datos](https://help.brevo.com/hc/en-us/articles/360001005510-Data-storage-location)
- [Dónde encontrar el DPA](https://help.brevo.com/hc/en-us/articles/15403782599570-Where-can-I-find-the-Data-Processing-Agreement-DPA)
- [Retención de logs y previews](https://help.brevo.com/hc/es/articles/4415743225746-Configurar-un-periodo-de-retenci%C3%B3n-personalizado-para-los-logs-transaccionales-y-las-vistas-previas-de-emails)
