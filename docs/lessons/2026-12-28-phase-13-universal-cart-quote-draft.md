# Retrospectiva — borrador de presupuesto visible en carrito

## Contexto

La tienda mantiene el carrito de productos y el borrador de presupuesto en almacenamientos locales separados. El cliente podía volver a la página de presupuesto, pero no encontraba el borrador desde el carrito universal.

## Resultado y evidencia

- El carrito muestra los datos guardados del borrador, sin asignarle precio ni incluirlo en los totales del checkout.
- El estado indica que los datos siguen en este navegador y que la solicitud no se ha enviado. El enlace de edición vuelve al formulario; borrar requiere confirmación.
- El formulario ofrece una ruta directa al carrito tras guardar el borrador. No se añadió transporte de red, entrega por correo ni carga del archivo.
- Verificación: 271/271 pruebas, ESLint, TypeScript/Vite build (1,970 módulos) y `git diff --check` PASS.
- Preview protegida: commit `c49fe511b472391ca5dedca1a1702fbc6c88a851`, despliegue `dpl_FRcQ2LjVsTrETjdVqFtEKeBr8sJC`, estado READY. El borrador no se sembró en el navegador del propietario, así que el nuevo estado de interfaz aún no cuenta con evidencia de captura renderizada.
- El último ajuste oculta el borrador general cuando se activa `dtiOnlyMode`. Preview final: commit `419bcee68cf422b4fb8ee52aa224bda453a0efd4`, despliegue `dpl_68QZ25hBPPgPuWD6xG9HwzHZYBsN`, estado READY y alias estable verificado. El carrito vacío sí se abrió en el navegador; el borrador poblado no se probó visualmente para preservar el almacenamiento local del propietario.

## Aprendizaje

Los flujos que guardan objetos locales distintos deben mantener una ruta visible entre ellos, mostrando claramente qué datos son cotizables y cuáles forman parte de un total de checkout. No hay un aprendizaje transferible nuevo para el framework maestro.

## Límites

No se modificaron Production, `main`, DNS, Stripe, Supabase ni la configuración de Brevo. No se enviaron correos ni se creó una solicitud comercial.


## Phase 13 continuation — protected Preview and account safeguards · 2026-12-28

- The authorized Preview source remains at READY deployment `dpl_7qEpACnDKyvqQUiJLjX9UX3VuqjU`; the stable protected alias was verified in the browser. Account and empty checkout pages rendered. No order, file upload, account mutation, or payment was performed.
- Focused DTI access, publication-policy, and Web QA scoping tests passed 20/20. No full suite was rerun because no application source changed in this continuation.
- The displayed Brevo key is retained as a deferred owner decision, but treated as exposed and unused. No key was sent to Vercel and no mail probe was made. No transferable DDF lesson emerged.
- Production, `main`, DNS, Supabase, Stripe and real email/payment state remain unchanged. RC is NO-GO.
