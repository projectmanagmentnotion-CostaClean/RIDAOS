# Brevo: dirección de respuesta confirmada

Fase: actualización documental de remitente y dominio transaccional
Estado: retrospectiva local; no compartir sin revisión y anonimización.

## Contexto

Se actualizó la propuesta de configuración pendiente de Brevo tras la confirmación del propietario sobre el Gmail de respuesta.

## Problema y causa

La documentación contenía un remitente y Reply-To anteriores, y la ficha de preparación aún describía el dominio raíz como objetivo de autenticación.

## Solución

Se alinearon ambas fichas con la dirección From y el Reply-To confirmados, y se conservaron como pendientes el DPA, el envío de informes DMARC y la publicación de DNS. No se repite aquí la dirección de correo.

## Evidencia anonimizada

La vista de solo lectura de Brevo mostró el subdominio transaccional sin autenticar y siete registros preparados sin coincidencia DNS. El diff documental confirma que el remitente anterior ya no aparece en las fichas actualizadas. No se guardó configuración en Brevo ni se cambió DNS.

## Aplicabilidad y riesgos

Lección específica de este proyecto: revisar las sondas aisladas cuando cambie la identidad de correo. En esta fase posterior se alinearon el From y el Reply-To de la sonda; continúa prohibido ejecutar la llamada remota sin autorización.

## Propuesta al estándar

No hay aprendizaje reusable que proponer al framework en esta actualización.

## Revisión y decisión

Revisado localmente; sin pruebas de aplicación porque el cambio es documental.
