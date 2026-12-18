# Phase 13A — Auditoría y arquitectura del dashboard operativo

Fecha de revisión: 2026-12-17. Este documento define una arquitectura futura; no implementa ni certifica un dashboard operativo.

## Hallazgo del sistema actual

El panel general actual se declara explícitamente de demostración en `src/admin/layouts/AdminShell.tsx`. `src/config/runtime.ts` arranca con modos mock, auth none, payment disabled y administración simulada; el cliente/repositories generales de Supabase son placeholders y métodos sin implementar. `src/admin/services/dtiOperationsApi.ts` implementa un canal DTI separado con sesión de personal/Edge Functions de QA y no conecta el CRM u operaciones generales. Las páginas legacy de pedidos, clientes, informes, diseños, producción y contenido no son módulos operativos conectados.

No construir sobre la presunción de que esos módulos ya guardan datos o aplican permisos. El panel general debe continuar claramente como demo hasta que existan autenticación, RLS/roles, modelo de datos, trazabilidad, integración probada, recuperación y un despliegue aislado. No reutilizar la identidad cinematográfica de la tienda: dashboard = Minimalismo Funcional Empresarial.

## Inventario real y destino

| Área | Estado observado | Destino de producto | Integración requerida |
| --- | --- | --- | --- |
| App shell y navegación administrativa | Shell presente, modo demo explícito | Shell persistente, sidebar adaptativa y navegación móvil | Auth, permiso de módulo, sesión y rutas auditadas |
| Dashboard general/informes | Pantallas de muestra | Bandeja de trabajo, vencimientos, carga y decisiones | KPIs definidos con dueño/fuente; consultas seguras y agregadas |
| Clientes/CRM | Demostración | Cliente único, contactos, consentimientos y actividad | Dedupe, procedencia, control de acceso y retención |
| Solicitudes/presupuestos | Flujo comercial local independiente; repositorio general no operativo | Triage, asignación, aclaraciones, versión, envío confirmado y aceptación | Endpoint idempotente, almacenamiento, correo real separado/gated y auditoría |
| Pedidos y DTI | Legacy demo; DTI Performance Lab posee su propio flujo QA | Cola unificada de lectura de pedidos con vistas por canal, sin quebrar DTI | Repositorios/roles separados, permisos y webhook reconciliado |
| Archivos/diseños | UI heredada y flujo DTI específicos | Revisiones/versiones, artefactos, aprobación y retención | Supabase Storage privado, escaneo/tipo/tamaño, signed URLs cortas |
| Producción/instalación/entrega | Demo | órdenes de trabajo, cola por material/máquina, instalación y entrega | estados con dueño/fecha, recursos, bloqueos y registro de eventos |
| Agenda/calendario | No verificado como conectado | capacidad/visitas/instalaciones | disponibilidad real, zona horaria, conflicto y permisos |
| Inventario/materiales | Demo/no integrado | stock, reservas, consumo, alertas | movimientos idempotentes, ajuste auditado y proveedor |
| Facturación/cobros | No operativo como módulo general; DTI sigue aislado | documentos, saldo y conciliación con integración futura | datos fiscales autorizados, estados de pago, doble control; nunca LIVE en QA |
| Equipo/roles/ajustes | UI no prueba administración de permisos | identidad, membresía, roles, scopes y configuración segura | Auth, MFA según riesgo, audit log, RLS y revisión de acceso |

## Sitemap propuesto

```text
/ops
  /overview                 Bandeja, SLA/edad, bloqueos, próximas acciones
  /work
    /requests               Solicitudes nuevas y triage
    /quotes                 Versiones, aprobación interna, aceptación/envío
    /orders                 Búsqueda, estado y detalle
  /crm
    /customers              Índice y ficha contextual del cliente
    /activities             Llamadas, tareas y notas con autor/fecha
  /studio
    /artwork                Archivos y revisiones con aprobación
  /production
    /queue                  Orden por preparación/fecha/capacidad
    /installations          Visitas y recursos
    /delivery               Recogida, envío y prueba de entrega
  /resources
    /materials              Inventario y movimientos
    /calendar               Agenda operativa
  /finance
    /invoices               Estado y documentos enlazados
    /payments               Conciliación de lectura y excepciones
  /analytics                Informes de proceso, no vanity metrics
  /settings
    /team                   Equipo/roles con mínimo privilegio
    /business               datos confirmados y configuración
    /audit                  eventos de lectura/escritura
```

En escritorio, sidebar persistente + encabezado de página, breadcrumb, lista de trabajo y panel lateral para detalle/edición no destructiva. En móvil, navegación inferior o drawer compacto, filas convertidas a resumen de una columna, filtros en panel y acciones primarias fijas solo si no tapan contenido. El detalle conserva URL propia para compartir y back/forward. El scroll localizado se usa solo para listas o paneles con altura controlada y foco/teclado; no como scroll hijacking.

## Proceso comercial y estados

```text
Solicitud → Cliente → Presupuesto → Aceptación → Pedido → Diseño → Aprobación
          → Producción → Instalación o entrega → Facturación → Cobro
```

| Entidad/estado | Evento de entrada y trabajo | Salida/condición | Responsable sugerido | Rastro mínimo |
| --- | --- | --- | --- | --- |
| Solicitud: nueva → clasificada → falta información → cualificada → cerrada | Validar servicio, canal, consentimientos y adjuntos; deduplicar | Vincular cliente/proyecto o explicar cierre | Comercial | origen, payload validado, actor, timestamps y resultado |
| Cliente: provisional → verificado → activo → archivado | Resolver duplicados y permisos de contacto | Identidad confirmada; retención definida | Comercial | IDs, cambios, consentimiento/procedencia |
| Presupuesto: borrador → revisión interna → listo para enviar → enviado → aceptado/rechazado/caducado | Revisar alcance, coste, IVA, adjuntos, vigencia y destinatario | Envío solo tras acción humana real; aceptación ligada a versión | Comercial + aprobador según umbral | hash/versiones, quién aprobó/envió, proveedor e idempotency key |
| Pedido: pendiente → confirmado → bloqueado/en curso → finalizado → cancelado | Crear desde presupuesto aceptado o DTI; comprobar pagos según canal | Definir entrega/instalación y documentos | Operaciones | origen, estado, versiones y eventos |
| Diseño: pendiente → en preparación → revisión interna → cliente revisa → aprobado/cambios solicitados | Crear versión de archivo y destinatario privado | Aprobación inequívoca sobre versión exacta | Diseño + cliente en la fase autorizada | hashes, accesos, decisión y comentario |
| Producción: no preparado → listo → en curso → control de calidad → listo para salida | Material reservado, disponibilidad/equipo y prueba | Control documentado antes de instalación/entrega | Producción | consumos, responsable, máquina/material y checkpoint |
| Instalación/entrega: pendiente → agendada → en curso → completada/incidencia | Confirmar recursos/dirección/ventana con cliente | prueba de entrega/aceptación/incidencia | Instalación/operaciones | hora, responsable, evidencia mínima y acceso restringido |
| Facturación/cobro: no emitida → emitida → parcialmente pagada/pagada/vencida/abonada | Fuente financiera autorizada y conciliación | Balance consistente; excepción escalada | Administración | documento fiscal, referencias y conciliación |

La automatización futura crea tareas/notificaciones por transición, nunca envía mensajes externos ni registra aceptaciones por suposición. Cada acción debe ser idempotente, reversible cuando aplica y visible en una cronología auditable. Separar flujos operativos: DTI tiene estandarización/configuración/upload/pago; rotulación, wrapping, PPF, señalética y textil tienen evaluación de alcance, materiales/medición, presupuesto y aprobación; impresión puede ser compra directa o presupuesto según el producto; diseño gráfico conserva la aceptación previa del precio confirmado de 35 €/h + IVA.

## Roles iniciales y permisos (propuesta)

| Rol | Lectura | Escritura y límites |
| --- | --- | --- |
| Comercial | solicitudes, clientes asignados, presupuestos y estados del pedido | triage, notas, borradores y preparar envío; no confirmar pago ni borrar historial |
| Diseño | brief, archivos y revisiones asignadas | versiones, comentarios y estado de revisión; no editar importes ni permisos |
| Producción | órdenes aprobadas, fecha, especificaciones y materiales necesarios | estados de producción/consumo asignado; no acceder a datos de pago completos |
| Instalación/entrega | órdenes y contacto/dirección mínimos del trabajo asignado | calendario y evidencia operativa; acceso temporal, mínimo y revocable |
| Administración/finanzas | presupuestos aceptados, factura y estado de cobro | emisión/conciliación según rol; separación de funciones en ajustes sensibles |
| Responsable | operaciones necesarias y reportes agregados | aprobar excepciones, asignaciones y cambios de prioridad; registrar decisión |
| Administrador técnico | configuración, auditoría y gestión de usuarios | cambios con doble revisión para secretos, RLS y enlaces de proveedor; sin autoaprobación del negocio |
| Sistema/automatización | solo recursos service-role específicos | Edge Functions con schema, scopes, idempotencia, límites y logs sin PII innecesaria |

Aplicar denegación por defecto y row-level security. Definir accesos a PII y archivos por necesidad laboral y asignación del proyecto. El rol técnico no implica autorización para aceptar un presupuesto, publicar un trabajo o realizar un pago. Cambios de rol y exportaciones deben dejar auditoría. MFA, retención y legal basis se deciden antes de conectar datos reales.

## Referencias de interacción reutilizables

- **Linear:** bandeja priorizada, filtros guardables, vistas agrupadas configurables y acciones de teclado; para el sistema de trabajo, no copiar su estética. [Inbox](https://linear.app/docs/inbox), [filters](https://linear.app/docs/filters), [custom views](https://linear.app/docs/custom-views), [display options](https://linear.app/docs/display-options).
- **Stripe Dashboard:** usar búsqueda global por recursos, filtros y listas de resultados para localizar registros y mantener el detalle ligado al objeto. [Búsqueda en el Dashboard](https://docs.stripe.com/dashboard/search). Los estados/eventos deben verificarse en el propio sistema Ridaos; la UI de Stripe no prueba nuestro flujo.
- **Shopify Admin:** vistas guardadas que combinan búsqueda y múltiples filtros para volver a una cola operativa. [Vistas de búsqueda y filtro](https://help.shopify.com/en/manual/shopify-admin/productivity-tools/searching-filtering-views).
- **Odoo y HubSpot:** etapas de proceso explícitas y actividad siguiente; los cambios de etapa disparan trabajo interno controlado, no acciones externas implícitas. [Odoo CRM](https://www.odoo.com/documentation/18.0/applications/sales/crm.html), [Odoo panel de equipos](https://www.odoo.com/documentation/18.0/applications/sales/crm/pipeline/manage_sales_teams.html), [automatización de etapas HubSpot](https://knowledge.hubspot.com/object-settings/set-up-pipeline-automations-for-objects?rel=nofollow).
- **Notion:** varias vistas sobre los mismos registros y side peek para consultar/editar manteniendo contexto. [Vistas, filtros y orden](https://www.notion.com/help/views-filters-and-sorts).

Aplicación Ridaos: la bandeja prioritaria consolida pendientes sin duplicar registros; el usuario guarda filtros de “míos”, “sin asignar”, “vencen pronto” y “bloqueados”; la ficha lateral conserva contexto, URL y navegación; la cronología separa dato actual de evento previo. Acciones masivas requieren selección explícita, resumen antes de aplicar y recuperación.

## Matriz comparativa de sistemas de componentes

Comparación cualitativa para arquitectura React/TypeScript actual; peso/tamaño y compatibilidad exactos dependen de componentes elegidos y deben medirse en un prototipo antes de adopción. “Integración Supabase” significa adaptación de datos propia: ninguna biblioteca de UI reemplaza Auth/RLS/Edge Functions.

| Opción | Accesibilidad | React/TS y estilo | Rendimiento/mantenimiento | Licencia/coste | Personalización, responsive y velocidad | Encaje Ridaos |
| --- | --- | --- | --- | --- | --- | --- |
| shadcn/ui | La accesibilidad depende de primitivas subyacentes y QA local | componentes copiados al repo; comúnmente Radix/Tailwind; no es un kit runtime tradicional | cero runtime central adicional, pero el código copiado queda a cargo del equipo | componentes MIT; coste de mantenimiento interno | control alto; requiere adaptar Tailwind a CSS/token system existente | No adoptarlo completo; copiar solo una pieza después de auditar dependencias |
| Radix UI | patrones ARIA, foco y teclado resueltos por primitiva | headless, React, estilo libre | modular; desarrollo/mantenimiento compartido; no trae datos/tablas | OSS/MIT; sin licencia por uso | control visual muy alto, buena adopción incremental; responsive es responsabilidad propia | Alternativa sólida para dialog/menu/popover si no se elige React Aria para esa pieza |
| Mantine | amplio kit de widgets accesibles; validar cada patrón/versión | suite React/TS con sistema visual integrado | amplia superficie y estilos; velocidad alta en prototipos, integración de tema moderada | núcleo OSS/MIT; extras comerciales pueden tener condiciones aparte | personalización amplia pero introduce lenguaje visual propio | No reemplazar CSS actual por un kit global; reconsiderar solo si se elige un build nuevo completo |
| React Aria Components | enfoque explícito WAI-ARIA, interacción teclado/touch y estados | React, hooks/Components, estilo propio; admite integración gradual | modular, render prop/estados; CSS a cargo de Ridaos | OSS de Adobe; sin cuota de licencia | máxima personalización; velocidad media de inicio y alta de control | Recomendado para controles complejos donde aria/teclado tenga riesgo alto |
| MUI | buena base en Core; auditar Data Grid y controles elegidos | React/TS con Material Design | maduro, amplia API y theming; tamaño medio/alto si se importa mucho | MUI Core MIT; MUI X Pro/Premium de pago, precios por developer publicados en sitio oficial | alta tematización, pero overrides y look Material pueden alejarse de marca | No por ahora; evita dependencia/coste de funciones avanzadas que no se han pedido |
| Ant Design | kit amplio; requiere pruebas con teclado/lector en componentes complejos | React/TS con diseño de administración opinado | cobertura alta; global CSS/locale y bundle deben medirse | MIT; sin coste de licencia core | máxima velocidad para tablas/admin CRUD, adaptación visual significativa | Puede acelerar un ERP nuevo, no encaja con la base CSS pequeña/personalizada actual |
| Untitled UI React | basado en React Aria según su web; validar cada componente | React + Tailwind CSS 4 en distribución actual | gran kit acelera; aumenta código y acoplamiento a Tailwind | componentes gratuitos/OSS según ficha vigente; extras/licencias Pro/Enterprise con condiciones explícitas | alta base de dashboard lista, pero estilo Tailwind y licencia de contenido exige revisión | No introducir ahora; revisar licencia exacta antes de usar código premium o distribuir la app |

**Criterios transversales**: teclado y nombre accesible son una aceptación por componente, no una afirmación de catálogo; el responsive debe diseñarse para tabla/formulario y operación móvil, no se hereda de la biblioteca; seguridad de datos vive en capa/repositorios y servidor. Mantenibilidad favorece no tener dos sistemas visuales simultáneos. Antes de adopción registrar versión, licencia exacta, importación de CSS, bundle antes/después, axe + teclado y decisión de adaptación.

## Matriz de tablas, visualización y formularios

| Herramienta | Aporta | Coste/licencia y riesgo | Decisión |
| --- | --- | --- | --- |
| TanStack Table | tabla headless para filtros, sorting, paginación, agrupación; estilo/markup propio | OSS MIT; hay que implementar experiencia, semántica y persistencia de filtros | Preferida cuando exista una tabla operativa real |
| TanStack Virtual | virtualiza filas/listas largas y mantiene el control del DOM/estilo | OSS; headless y complejo si se activa sin necesidad; virtualización puede afectar lector/scroll | Solo al medir listas largas con degradación real |
| AG Grid Community | grid amplio de listas y edición | Community MIT; funcionalidades Enterprise tienen licencia comercial; confirmar caso de uso y licencia para aplicación externa | Considerar si se requieren grids avanzados que TanStack no cubre; no incluir ahora |
| Recharts | componentes React declarativos para gráficos típicos | MIT; layout/SSR, tamaño y accesibilidad dependen del uso | Candidato para gráficos sencillos solo con KPI definido |
| Apache ECharts | muchas visualizaciones e interacciones, SVG/canvas | Apache 2.0; mayor complejidad y bundle, importa modularmente | Para analítica compleja tras caso de uso y presupuesto de bundle |
| Tremor | bloques/dashboards de analytics listos | Tremor Raw actual requiere Tailwind CSS 4; mismatch con estilos actuales | Descartar en esta iteración |
| React Hook Form | estado/validación de formularios con baja re-renderización | OSS/MIT; añade modelo de formulario | Útil en forms multistep/complejos; HTML actual basta en formularios simples |
| Zod + `@hookform/resolvers` | schema de validación runtime + TypeScript; resolver con RHF | OSS; registrar versión y límites de schema compartido | Recomendado para quote/admin forms complejos y validar en servidor también |

**Precios/coste:** evitar compras y tiers comerciales. A fecha de consulta 2026-12-17 MUI anuncia $299 por desarrollador/año Pro y $599 Premium para MUI X; los precios y términos cambian y se deben verificar al adquirir. AG Grid marca Community MIT y Enterprise comercial. No usar features de pago bajo el supuesto de que la librería base es gratis.

## Stack recomendado y ADR-13A

**Decisión provisional ADR-13A:** mantener React 19, TypeScript, CSS/token system y estado ya instalados; no añadir dependencia ahora. Al diseñar el primer módulo real, usar una o más primitivas de React Aria Components si resuelven un patrón accesible complejo; TanStack Table para listas filtrables; TanStack Virtual únicamente con volumen probado; React Hook Form + Zod para formularios administrativos extensos. Elegir Recharts (simple) o Apache ECharts (analítica compleja) solo tras definir pregunta, fuente, frecuencia, permisos y métrica; no desplegar dashboard por tarjetas KPI genéricas.

**Aplicación Phase 13B (2026-12-18, prototipo visual sin integración):** la instrucción explícita de iniciar el Design System autorizó adoptar React Aria Components para las vistas por pestañas y TanStack Table para el listado filtrable de cinco pedidos simulados. Esto valida el lenguaje de interacción en la demo existente; no elige ni implementa un piloto operativo, no conecta datos reales ni cambia la puerta de seguridad del ADR. No se añadió TanStack Virtual: el fixture actual tiene cinco filas y no muestra una necesidad de virtualización. La selección de un workflow real, roles, permisos, RLS y datos autorizados sigue pendiente antes de cualquier panel operativo conectado.

Alternativas descartadas por ahora: adopción integral de Mantine/MUI/AntD/shadcn/Untitled UI duplica el lenguaje visual o añade estilo/utilidades no presentes. AG Grid Enterprise, MUI X Pro/Premium, y Untitled UI de pago implican coste/licencia que no ha sido autorizado. Nunca guardar credenciales Supabase en cliente; el panel usa repositorios por interfaz, funciones de servidor y RLS. El DTO debe validar en el servidor igual que en cliente. El control de publicación no forma parte del ADR.

| Dimensión ADR | Decisión / verificación previa a implementación |
| --- | --- |
| Seguridad | ambiente explicitado, Auth, RLS por entidad/rol, Edge Functions específicas, scopes estrechos, upload privado, audit log e idempotencia |
| Accesibilidad | HTML semántico primero; patrón complejo en React Aria; Axe más teclado y lector, no solo score |
| Rendimiento | code split por módulo; paginación de servidor; medir bundle; virtualizar solo lista extensa |
| Supabase | capa API/repository typed; no acceder directo con service-role; cliente solo con public key y RLS; políticas para storage y filas |
| Responsive | filtros/detalle adaptados, estados visibles; tabla en móvil con resumen/card o scroll horizontal etiquetado y sin pérdida de campos |
| Mantenimiento | un sistema CSS existente; dependencia puntual con dueño; revisar licencia/versiones y quitar si no aporta valor |
| Coste | solo gratuito/OSS durante piloto; compra/servicio externo exige decisión específica del propietario |

Fuentes oficiales consultadas 2026-12-17: [shadcn MIT](https://github.com/shadcn-ui/ui/blob/main/LICENSE.md), [Radix primitives](https://www.radix-ui.com/primitives/docs/overview/introduction), [React Aria](https://react-aria.adobe.com/), [Mantine](https://mantine.dev/getting-started/?g=vite), [MUI pricing/licences](https://mui.com/pricing/), [Ant Design docs](https://ant.design/docs/react/introduce/?locale=en) / [license](https://github.com/ant-design/ant-design/blob/master/LICENSE), [Untitled UI React/licencia](https://www.untitledui.com/react), [TanStack Table](https://tanstack.com/table/latest/docs/framework/react/quick-start), [TanStack Virtual](https://tanstack.com/virtual/latest/docs/introduction), [AG Grid licensing](https://www.ag-grid.com/license-pricing/), [Recharts](https://github.com/recharts/recharts), [Apache ECharts license](https://github.com/apache/echarts/blob/master/LICENSE), [Tremor installation](https://www.tremor.so/docs/getting-started/installation), [React Hook Form](https://react-hook-form.com/get-started), [Zod](https://zod.dev/).

## Fases 13–15

| Fase | Entrega | Gate |
| --- | --- | --- |
| 13A · descubrimiento y arquitectura | Este inventario, matriz, ADR, roles, sitemap y proceso | Revisión del propietario; datos y responsables confirmados |
| 13B · modelo operativo | entidades, permisos, RLS, estados y auditoría; migraciones diseñadas y testeadas en local | threat model y validación de datos; autorización QA concreta antes de aplicar remoto |
| 14 · piloto operativo | un flujo real de solicitud → presupuesto en QA aislado, datos sintéticos, captura de auditoría y tests | UX, accesibilidad, seguridad, coste/operación y dueño aprueban; no envíos/pagos reales |
| 15 · expansión controlada | ventas → pedido → archivo/diseño → producción → entrega/factura según módulos priorizados | disponibilidad, backups, recuperación, roles y operación aceptados; producción requiere autorización aparte |

No iniciar implementación del dashboard en Phase 13A. Antes del primer piloto elegir primero un flujo y un owner operativo; no reconstruir el panel entero.
