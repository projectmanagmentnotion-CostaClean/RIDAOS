# RIDAOS PRINT — borrador jurídico para revisión del titular

**Estado: BORRADOR INTERNO. No aprobado, no constituye asesoramiento jurídico y no debe publicarse ni conectarse a formularios.**

Preparado el 9 y actualizado el 10 de diciembre de 2026. La búsqueda en el repositorio y Google Drive no localizó versiones legales aprobadas. Este documento conserva los datos ya confirmados y deja pendientes únicamente los hechos que requieren evidencia registral, configuración efectiva de Production o revisión jurídica. Los valores fiscales y el canal de privacidad constan en registros privados confirmados por el titular; no se duplican aquí ni se vuelven a solicitar. La dirección de atención/recogida no se presenta como domicilio legal.

## 1. Aviso legal — borrador

El sitio web `https://ridaosprint.com` ofrece información y canales de contacto de Ridaos Print.

- **Titular/operador legal:** [usar el dato del registro privado confirmado por el titular].
- **NIF/CIF:** [usar el dato del registro privado confirmado por el titular].
- **Domicilio social o dirección legal:** coincide con el domicilio fiscal registrado, según confirmación expresa del titular. Transcribirlo solo desde el registro privado vigente. No sustituir por el punto de atención/recogida.
- **Datos registrales, si procede:** [registro, tomo, folio, hoja e inscripción].
- **Nombre comercial:** Ridaos Print.
- **Contacto publicado:** [tiendaridaosprint@gmail.com](mailto:tiendaridaosprint@gmail.com) · [+34 625 660 343](tel:+34625660343).
- **Atención y recogida:** Carrer d’Aragó 423, 08013 Barcelona, con cita previa. Este dato describe el punto de atención/recogida confirmado; no declara domicilio fiscal o social.

No volver a solicitar identidad jurídica, NIF ni domicilio fiscal, ya registrados con confirmación del titular. Antes de publicar, la asesoría debe contrastar la transcripción con el registro privado, confirmar si el domicilio social coincide con el fiscal y completar los datos registrales aplicables. Deben incorporarse aquí las condiciones definitivas de propiedad intelectual, responsabilidad y uso del sitio tras revisión jurídica.

## 2. Política de privacidad — borrador

### Responsable y contacto

Responsable del tratamiento: **[transcribir entidad, NIF y domicilio fiscal desde el registro privado confirmado por el titular; el titular confirmó que el domicilio legal coincide con el fiscal]**. Contacto de privacidad: **[transcribir el canal que ya consta en el expediente privado confirmado; no volver a pedirlo al titular]**. Delegado de protección de datos, si procede: **[la asesoría debe comprobar si existe designación formal o si corresponde designarlo; completar identidad y contacto solo si procede]**.

### Qué datos puede tratar el sitio

Según la función utilizada, pueden tratarse datos identificativos y de contacto, descripción y medidas del proyecto, configuración de producto, datos de pedido/pago y, en DTI, archivos de producción que el usuario aporta. **El formulario de presupuesto actualmente mantiene un borrador local; no lo guarda en el servidor ni transmite el archivo.** Solo prepara un mensaje; si la persona pulsa el enlace de correo o WhatsApp, los datos incluidos pasan a la aplicación/proveedor externo elegido por ella y el envío queda bajo su confirmación. El formulario solo incluye el nombre del archivo como referencia y no adjunta sus bytes.

### Finalidades y base jurídica

Completar esta tabla con la operación real y validar cada base antes de activar el formulario:

| Finalidad | Base propuesta para revisión | Datos/plazo que debe confirmar el titular |
| --- | --- | --- |
| Responder a una consulta o preparar una propuesta solicitada | Medidas precontractuales solicitadas por la persona | Datos estrictamente necesarios; plazo de consultas no convertidas en pedido: [plazo] |
| Gestionar pedido, producción, entrega, soporte e incidencias | Ejecución del contrato y obligaciones legales aplicables | Expediente y plazos fiscales/mercantiles: [criterio y plazo] |
| Seguridad, fraude y defensa de reclamaciones | Interés legítimo u obligación legal, según el caso | Registro mínimo y periodo: [plazo] |
| Comunicaciones comerciales posteriores | Solo con base y consentimiento separados, cuando sean exigibles | Canal, retirada y conservación: [confirmar]; no está habilitado por este borrador |

Una solicitud de presupuesto no debe convertir automáticamente al remitente en suscriptor comercial.

### Destinatarios, proveedores y transferencias

### Proveedores y flujos comprobados en el código (pendientes de contraste con Production)

| Servicio | Uso observable | Estado y verificación pendiente |
| --- | --- | --- |
| Vercel | Hosting del Preview protegido de esta rama. | No prueba el hosting, región ni configuración de Production; confirmar deployment y DPA/subencargados aplicables. |
| Supabase | Autenticación DTI, creación y consulta de pedidos, carga y validación de archivos en el recorrido DTI. | QA está separado; confirmar proyecto, región, retención y proveedores de Production antes de describirlo como proveedor productivo. |
| Stripe | Stripe.js/Elements en el checkout DTI; en QA se usa el entorno TEST. | No hubo pagos reales. Confirmar configuración de Production, contrato/DPA, flujo de datos y texto de pago antes de publicar. |
| Brevo | No recibe actualmente presupuestos desde la interfaz: el adaptador de UI sigue en modo local y las variables de Preview para presupuestos no están configuradas. | Remitente `pedidos@tx.ridaosprint.com` y dominio `tx.ridaosprint.com` verificados en la cuenta. La clave Ridaos QA que se creó quedó desactivada; no se envió al proyecto. Sin prueba sandbox ni correo enviado. Revisar DPA, subencargados y transferencias antes de activarlo. |
| WhatsApp y correo | La página prepara enlaces `wa.me` y `mailto`; la persona inicia la apertura y confirma el envío en su aplicación. | Describir qué campos se incluyen en el mensaje y que la política del proveedor rige una vez que la persona abandona el sitio. |
| Google Maps | El iframe solo se inserta tras marcar la casilla de mapas y pulsar “Cargar mapa de Google”; las reseñas enlazan a la ficha externa. | El consentimiento del mapa no sustituye un panel general de cookies. Revisar petición, cookies y aviso en runtime antes de publicar. |

La tabla describe el código y los controles vistos en Preview/QA; no demuestra el inventario de proveedores o transferencias de Production. No incorporar un proveedor como destinatario efectivo hasta comprobar el deployment correspondiente.

El backend de presupuestos contiene un endpoint preparado que exige consentimiento y versión de aviso, pero el formulario actual no está conectado a ese endpoint ni presenta ese aviso. Mantener el adaptador local y no conectar el backend hasta aprobar el texto de privacidad y alinear interfaz, versión, destino y pruebas. Existe además una página de QA separada, restringida por código a la Preview protegida y a la rama autorizada, que solo puede enviar una carga sintética fija a Brevo sandbox con el destinatario `.invalid`; no está conectada a formularios ni admite datos del visitante.

El propietario autorizó preparar Brevo Free y una prueba sintética aislada, pero **el transporte de presupuestos no está activado**: faltan una clave Preview nueva, revisión del DPA/transferencias y la comprobación sandbox. No se han enviado datos de clientes ni correos. La operación real seguirá deshabilitada hasta revisión jurídica y autorización explícita de activación.

### Conservación, derechos y reclamación

- Plazos por finalidad: **[completar periodos concretos o criterios objetivos]**.
- Derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad cuando procedan: solicitud a **[canal de privacidad]**, indicando cómo verificar identidad de forma proporcional.
- Reclamación ante la Agencia Española de Protección de Datos: [enlace e información aprobados].
- Datos obligatorios u opcionales y consecuencias de no facilitarlos: **[especificar en cada formulario]**.
- Decisiones automatizadas/perfiles: **[confirmar inventario; no afirmar que no existen sin verificar todas las integraciones]**.

### Servicios externos y carga del mapa

El mapa incrustado no debe cargarse antes de la acción/consentimiento que se defina tras revisión de cookies y privacidad. El enlace a Google Maps abre la ficha oficial a petición del usuario. La ficha encontrada corresponde a “Ridao’s Print - Rotulación de Vehículos, Wrapping, Vinilado y Letreros Publicitarios en Barcelona”, Carrer d’Aragó 423, Eixample, 08013 Barcelona. Las reseñas y su valoración permanecen en Google; el sitio solo enlaza la fuente.

## 3. Cookies y almacenamiento local — borrador

El código revisado persiste el carrito, el estado de usuario y pedidos del storefront en `localStorage`; el checkout DTI guarda en `sessionStorage` datos de acceso temporal al pedido y claves de recuperación/idempotencia. La sesión de personal DTI incluye tokens de sesión en `sessionStorage`. Estos almacenes sobreviven a la navegación de acuerdo con su ciclo de vida del navegador y no son cookies HTTP; el sitio no ofrece todavía un control central de preferencias para borrarlos. Confirmar campos y plazos, sobre todo los datos de pedido/usuario y credenciales de sesión, antes de publicar esta sección.

Antes de publicar, completar el inventario de cookies, almacenamiento y recursos en el build servido, incluidas preferencias de consentimiento, SDKs, analítica, iframes y solicitudes a terceros en todas las rutas y estados. Una búsqueda de código no demuestra qué cookies o solicitudes se producen realmente en Production.

- Elementos técnicos necesarios: **[inventario de cookies HTTP, proveedor, finalidad y caducidad verificadas en runtime]**.
- Analítica, personalización o publicidad: **[confirmar inventario en Preview y Production; no afirmar ausencia solo por búsqueda estática]**.
- Google Maps: iframe bloqueado hasta la casilla y el botón; confirmar la información que se muestra antes de la carga y la validez jurídica del control.
- `localStorage` / `sessionStorage`: identificar nombre, categorías de datos, finalidad, duración, mecanismo de borrado y si cada elemento es estrictamente necesario; ofrecer controles adecuados cuando proceda.
- Cómo configurar o retirar preferencias y borrar almacenamiento: **[añadir mecanismo operativo aprobado]**.

No declarar “solo cookies técnicas” ni ausencia de rastreo hasta verificar el build y los proveedores efectivamente activos. El consentimiento no debe deducirse de inactividad o del mero uso de la web. Revisar la Guía de cookies AEPD (mayo de 2024) y la configuración real.

## 4. Condiciones de contratación y presupuestos — borrador

Ridaos Print prepara propuestas según producto, materiales, medidas, cantidades, archivos, instalación y desplazamiento. Un formulario de consulta o presupuesto **no confirma** pedido, disponibilidad, calendario, fabricación, instalación ni pago. No iniciar trabajo ni cobrar por una propuesta sin aceptación expresa y sin mostrar antes precio final, impuestos, entrega, alcance y condiciones que correspondan.

Los productos configurables de compra directa deben mostrar antes de confirmar la operación: identidad del vendedor, características, precio total e impuestos, gastos de envío/entrega, medios y calendario de pago/entrega, reclamaciones, y cualquier derecho de desistimiento aplicable. La política pública de catálogo sigue siendo **DTI-only**; no habilitar ventas no-DTI por publicar este borrador.

Para productos hechos bajo especificaciones o claramente personalizados, el titular y su asesoría deben analizar caso por caso la excepción legal de desistimiento y comunicarla antes de la compra. No presentar esa excepción como una exclusión universal ni limitar derechos legales de garantía, conformidad o reclamación.

- Proceso de aprobación del arte/diseño, tolerancias y responsabilidades: **[revisar con operaciones]**.
- Producción, disponibilidad, envío, recogida, instalación y desplazamiento: **[condiciones y plazos aprobados por producto/zona]**.
- Pago, impuestos, factura, modificaciones/cancelación y atención de incidencias: **[completar]**.
- Precio ya confirmado para diseño gráfico: **35 €/h + IVA**, siempre con presupuesto y aceptación previa. No iniciar el trabajo sin esa aceptación.
- Reglas específicas DTI Innuro: deben permanecer en el recorrido y textos DTI ya aprobados; no reemplazar por estas condiciones genéricas.

## 5. Devoluciones, incidencias y archivos — borrador

Definir un canal de incidencias, datos que debe enviar el cliente, plazo razonable de respuesta y remedios compatibles con la normativa de consumidores. No limitar derechos imperativos ni fijar plazos de reclamación no aprobados.

Antes de habilitar una subida de archivos en un presupuesto, documentar formatos/tamaño, finalidad, quién puede acceder, dónde se almacenan, periodo de borrado, controles técnicos, permiso de tratamiento y procedimiento de eliminación. La ruta de presupuesto no debe reutilizar la subida DTI ni su política operativa.

## Única lista de revisión del propietario y asesoría

Las decisiones siguientes ya están confirmadas y no se vuelven a preguntar: el domicilio legal coincide con el fiscal registrado; el registro mercantil aplica; los servicios no-DTI se atienden mediante presupuesto manual; se conserva DTI-only; los datos de contacto y el punto de atención ya constan en el expediente del propietario.

1. **Aportar la fuente registral vigente:** señalar la ruta exacta del extracto/certificación oficial que contenga los datos registrales publicables (registro, tomo, folio, hoja e inscripción). No hace falta volver a comunicar la identidad fiscal, NIF ni domicilio fiscal. En la búsqueda accesible solo aparecieron plantillas de factura antiguas; no se usan como prueba registral.
2. **Una revisión jurídica final:** revisar el contenido de aviso legal, privacidad, cookies y condiciones DTI con el extracto acreditado; confirmar bases jurídicas, plazos, proveedores/regiones y transferencias, derechos, conservación, gestión de archivos, garantías y desistimiento para productos personalizados; indicar si hay DPO formalmente designado o si la asesoría concluye que no procede. Devolver una única versión aprobada o una lista consolidada de correcciones.
3. **Bloqueo operativo Brevo Preview:** generar una credencial API dedicada a Ridaos mediante el gestor seguro y añadirla solo como secreto de Vercel Preview QUOTE_EMAIL_API_KEY para la rama autorizada. No enviarla por chat o GitHub. Este paso permite ejecutar el probe sintético X-Sib-Sandbox: drop; no autoriza entrega real. La salida comercial seguirá desactivada hasta revisión legal y autorización de activación.

No requieren nueva decisión las condiciones ya aprobadas de DTI ni la política de presupuestos manuales para no-DTI. La publicación de estos borradores y la ruta pública #/legal permanecen desactivadas hasta la aprobación jurídica y la autorización de publicación.

## Estado de revisión de Brevo

La interfaz autenticada de Brevo confirma el remitente `pedidos@tx.ridaosprint.com` verificado y el dominio/subdominio `tx.ridaosprint.com` autenticado y con branding. El tracking por destinatario está activado y los contactos con consentimiento desconocido no se rastrean; la retención actual es un mes para todos los remitentes y las vistas previas nuevas no se guardan. No se cambiaron estos ajustes globales. Se generó una clave restringida para Ridaos QA y se confirmó que está **desactivada**; nunca se añadió a Vercel ni a archivos. No se ejecutó el probe ni se enviaron correos. Las claves preexistentes con permiso Full access no deben reutilizarse.
El propietario ya autorizó mantener los recursos conceptuales claramente identificados como provisionales hasta que entregue fotografías originales. No se necesitan más mockups ni se bloquea la web por esas fotos; cualquier original solo se integrará tras confirmar sus derechos de publicación y las redacciones necesarias.

El email `tiendaridaosprint@gmail.com`, el teléfono/WhatsApp `+34 625 660 343`, el punto de atención/recogida de Carrer d’Aragó 423, Barcelona, la identidad fiscal, el canal de privacidad y el uso provisional de conceptos visuales ya constan como confirmados; no se vuelven a preguntar ni se copian valores personales del registro privado. Esta lista no aprueba los borradores jurídicos ni constituye asesoramiento legal.

## Fuentes jurídicas para la revisión

- [Ley 34/2002 (LSSI), texto consolidado en BOE](https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758) — identidad e información del prestador (art. 10), entre otras obligaciones.
- [Real Decreto Legislativo 1/2007, texto consolidado en BOE](https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555&p=20261104&tn=+1+) — información y contratos de consumo; desistimiento y excepciones (arts. 97, 102 y 103).
- [Reglamento (UE) 2016/679, RGPD](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/) — transparencia (arts. 12–14), bases y derechos.
- [Guía sobre el uso de las cookies, AEPD (mayo de 2024)](https://www.aepd.es/es/documento/guia-cookies.pdf) — consentimiento, información y configuración.

**Control de publicación:** sustituir los campos `[entre corchetes]`; revisión por asesoría; aprobación/versionado del titular; actualizar `#/legal` y los enlaces/formularios solamente después de esa revisión. Hasta entonces, este documento permanece interno y la página Legal sigue siendo un aviso de contenido pendiente.
