# RIDAOS DTI V1.6 · Subida de archivos

## Comparación con Stitch · pantalla 02

La implementación conserva la jerarquía visual de Stitch: título breve, selector táctil protagonista, chips de formatos y un bloque de protocolo legible en móvil. El selector usa el control de archivos nativo dentro de una etiqueta accesible; no se añadió una ruta de subida ni un endpoint nuevo.

Se omitió la galería de estados de ejemplo de Stitch. En esta pantalla la selección y la vista previa suceden localmente; la subida privada y la validación técnica reales se hacen en el flujo de pedido existente. Por eso no aparecen estados ficticios de “subiendo”, “validando” o “aprobado”. PNG/PDF se mantienen pendientes de validación del servidor; AI/PSD/SVG/CDR muestran revisión profesional pendiente. La aceptación visible es solo confirmación de referencia del cliente.

La pre-revisión heurística, sus avisos y el modal se identifican como orientación local, sin cambiar el gate existente del carrito. El bucket privado, RLS, autorizaciones, reglas comerciales y checkout no se modificaron. El ejemplo SVG usado en la prueba de viewport fue un archivo efímero del navegador local; no se creó pedido ni se llamó a Supabase o Stripe.

## Tipografía

Se comparó Anybody Variable 900/150 en recta y cursiva junto al logo original. Se conserva la cursiva como candidata principal: su inclinación se aproxima mejor al gesto inclinado del logotipo; la recta mantiene legibilidad, pero pierde esa similitud. La comparación está en `docs/artifacts/dti-font-comparison-390.png`.

## Evidencia y límites

- Captura móvil de la pantalla de selección: `docs/artifacts/dti-artwork-upload-390.png`.
- Viewports automatizados: 375, 390, 393 y 430 px; además 681, 768, 900, 1024 y 1440 px.
- Se comprobó el foco visible, el área de acción de 48 px, la descripción accesible, el estado real de revisión para SVG y `prefers-reduced-motion`.
- La automatización es Chrome headless en viewport emulado, no una prueba física de iPhone. No ejecuta la subida real ni reproduce fallos HTTP de checkout.
