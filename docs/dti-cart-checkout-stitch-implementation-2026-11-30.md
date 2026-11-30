# DTI Innuro · carrito y checkout iPhone First

## Referencias revisadas

Se revisaron las pantallas `04_carrito/screen.png`, `05_checkout_stripe_test/screen.png` y `05a_checkout_teclado_ios/screen.png` del paquete Stitch, junto con `docs/dti-iphone-first-react-integration-map-2026-11-30.md`.

La implementación conserva la arquitectura mapeada: `Carrito.tsx`, `CartLineItem`, `CartSummaryPanel`, el resumen calculado del store y el checkout DTI existente. El resumen permanece derivado de los cálculos de carrito actuales.

## Adaptaciones funcionales

- El carrito expresa el metraje como configuración DTI, enseña el precio por metro con IVA, el importe de línea, la entrega, el IVA incluido y el total calculado.
- En móvil, el carrito mantiene total y continuación a checkout en una barra inferior con área segura y un control táctil de 48 px.
- El checkout presenta metraje/ancho útil y total calculado, explica la validación técnica y la revisión profesional, y comunica preparación, hora de corte y transporte adicional.
- Los campos conservan sus errores vinculados por ARIA y usan `autocomplete` e `inputMode` para activar los teclados móviles pertinentes. El paso actual del checkout se expone con `aria-current="step"`.
- Los estilos Obsidian Atelier están aislados a las superficies DTI. Se respeta `prefers-reduced-motion`.
- Payment Element, condiciones de montaje, confirmación Stripe TEST y estados existentes se mantienen. Solo cambia la apariencia del elemento para integrarlo en la paleta DTI.

## Diferencias respecto al prototipo

Los importes y estados de ejemplo de Stitch no se trasladaron. La pantalla usa el resumen real calculado por el frontend y distingue el envío de la recogida elegida. La vista de error solo aparece cuando el navegador de QA comprueba el caso de validación local; no representa una operación remota. No se creó ningún pedido ni PaymentIntent.

## Evidencia local

`scripts/dti-cart-checkout-viewport-check.mjs` levanta Vite y Chrome en un perfil efímero, bloquea peticiones a Supabase y Stripe, y usa un SVG local de revisión manual. Sobrescribe la referencia de host únicamente durante la transformación de `App.tsx` en esa instancia para aplicar las reglas fail-closed DTI Only de QA; no escribe flags ni configuración de publicación.

- `docs/artifacts/dti-cart-390.png`
- `docs/artifacts/dti-checkout-error-390.png`

Las capturas son evidencia de UI local; los datos del carrito y el SVG son sintéticos, no pedidos ni estados operativos.
