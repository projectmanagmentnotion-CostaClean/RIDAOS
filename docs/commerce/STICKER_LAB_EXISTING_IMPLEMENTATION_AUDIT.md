# Sticker Lab — reutilización y diferencias verificables

Estado: auditoría local de código. No es una especificación comercial ni aprueba precios para ventas.

## Componentes que ya existen

- Dos entradas de catálogo: `pegatina-sin-laminar` y `pegatina-laminada` en `src/catalog/products/accesorios.ts`.
- Configuración de opciones en `src/features/product-options/data/productOptionDefinitions.ts`: cantidad, forma/troquel, material, acabado, tamaño, archivo y notas.
- Reglas de preprensa de pegatinas en `src/features/artwork-upload/product-rules/artworkProductRules.ts` y checks de cutline/margen/sangrado en `src/features/prepress/`.
- Ficha y configurador compartidos mediante `ProductoPegatinasPage`, `useProductDetailState`, `getCatalogPricingResult` y `createCatalogCartItem`.
- El cargador actual describe explícitamente el recorrido de pegatinas como mock y confirma que no hay Storage real (`docs/ARTWORK_UPLOAD_WORKFLOW.md`).

## Diferencias de configuración y precios

1. La ficha “Pegatinas personalizadas” define mínimo 50 y paso 50; “Pegatinas premium” define mínimo 100 y paso 100.
2. `src/catalog/products/accesorios.ts` contenía tablas `tiers` antiguas y contradictorias (ej. primera variante: 50 uds × 2,50 €; segunda: 100 uds por 90 €).
3. La ruta activa en `src/catalog/adapters/catalogPricingAdapter.ts` llama `getEnhancedProductPricing`, que deriva a `calculateStickerPricing`. El cálculo tiene tablas por cantidad, tamaño y extras por material/acabado/troquel.
4. En esta rama derivada se retiraron las `tiers` duplicadas. El mínimo inicial procede del campo explícito de cada variante en `productOptionDefinitions.ts`; el calculador local se extrajo a `src/features/product-options/pricing/stickerPricing.mjs` para permitir prueba directa y futura reutilización, sin afirmar que sea un motor server-side.
5. Se añadieron tests que mantienen los resultados locales actuales y verifican mínimos/tier único. **No se ha cambiado ni validado comercialmente la tarifa, el IVA, disponibilidad o regla de producción.** Falta aún la fuente comercial V1.1.

## Datos comerciales que no quedan acreditados por el código

- Qué variante y combinación de material/acabado se venderán realmente.
- Si los precios incluyen IVA, si extras son importes por pedido/unidad o cómo se cotizan formatos personalizados.
- Tiradas, límites, disponibilidad, tolerancias, garantías y reglas de corte.
- Revisión profesional, presupuesto de adaptación, criterios de validación, plazos de preparación y transporte.
- Compatibilidad de opciones con cada tamaño y el contrato server-side para precio/stock.
- Qué estados deben generar notificaciones y qué arte queda en Storage con autorización por cliente.

## Decisión de continuidad

- Reutilizar la página, configurador, preprensa y cart item solo después de reconciliar el contrato de producto y la tarifa con Sticker Lab V1.1.
- No copiar el cálculo local a un backend ni vender sus resultados como precio comercial hasta acordar la especificación V1.1 y validar impuestos/precios server-side.
- Mantener visible/operativo el catálogo preexistente detrás de la compuerta de publicación ya existente; esta auditoría no cambia la disponibilidad pública.
- Para implementar Sticker Lab V1.1 hace falta localizar o recibir la especificación aprobada. La búsqueda local no encontró un documento con esa versión.

## Addendum — especificación aprobada e implementación local (2026-12-23)

El propietario proporcionó y aprobó Sticker Lab V1.1 durante esta sesión. La fuente canónica vigente es `STICKER_LAB_V1_1_APPROVED_SPEC.md`; prevalecen los siete packs y sus precios IVA incluido, acabado mate/brillo sin laminar, límite 8 × 8 cm y uso interior. Este addendum conserva el hallazgo histórico anterior, que describía el estado previo a recibir la especificación.

La ficha y el configurador reutilizados ahora exponen los packs 100/200/300/500/1.000/1.500/2.000, forma, medidas, acabado, diseño adicional/adaptación y archivo. El calculador puro `supabase/functions/_shared/stickerLabPricing.mjs` es fuente única de precios para el cliente y la Edge Function local `sticker-pricing`; valida de nuevo cantidad, forma, medidas, acabado, suplementos cotizados y total en céntimos. La respuesta no fija total de compra cuando hay diseños extra o adaptación. El total del pack se presenta como tarifa fija con IVA y el precio unitario aproximado con tres decimales.

Límites de esta entrega: la función solo existe en el repositorio y no se desplegó ni se conectó al flujo de pedido; la política de carrito mixto permanece sin inventar y bloqueada para confirmar envío; el archivo se conserva en el flujo local existente, sin afirmar carga a Storage real. No se hicieron escrituras remotas, despliegues, pagos ni publicaciones comerciales.
