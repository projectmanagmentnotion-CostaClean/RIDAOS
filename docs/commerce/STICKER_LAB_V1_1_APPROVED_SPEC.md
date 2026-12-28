# RIDAOS PRINT — Sticker Lab V1.1

Estado: especificación comercial vigente proporcionada y declarada aprobada por el propietario el 2026-12-23. Fuente canónica para la implementación local. No autoriza despliegue, activación comercial, pagos live ni publicación.

## Tarifas permanentes (IVA incluido)

| Pack | Precio total | Precio unitario aproximado |
|---:|---:|---:|
| 100 unidades | 45 € | 0,450 €/ud |
| 200 unidades | 65 € | 0,325 €/ud |
| 300 unidades | 80 € | 0,267 €/ud |
| 500 unidades | 100 € | 0,200 €/ud |
| 1.000 unidades | 180 € | 0,180 €/ud |
| 1.500 unidades | 240 € | 0,160 €/ud |
| 2.000 unidades | 280 € | 0,140 €/ud |

## Configuración del producto

- Material: vinilo adhesivo blanco.
- Dimensiones máximas: 8 × 8 cm.
- Formas: circular, cuadrada o personalizada.
- Acabados: mate o brillo, ambos sin laminar y sin diferencia de precio.
- Entrega: pegatinas individuales.
- Uso interior; no resistentes al agua ni aptas para exteriores.
- Un diseño incluido por pack.
- Diseños adicionales: suplemento bajo presupuesto, sin tarifa automática inventada.

## Archivos y diseño

- Los archivos vectoriales están sujetos a validación técnica.
- Adaptación gráfica: 35 €/hora + IVA, con presupuesto aceptado antes del pago.

## Producción y entrega

- Producción: 48 horas laborables.
- Hora de corte: 18:30, `Europe/Madrid`.
- El plazo comienza según la hora de corte, una vez confirmado el pago y validado el archivo.
- Envío peninsular: 5 € IVA incluido.
- Recogida gratuita: Carrer d'Aragó 423, 08013 Barcelona.

## Comercialización

- Oferta permanente.
- Compra directa mediante ecommerce o gestión mediante WhatsApp.
- Publicación comercial conjunta con DTI Performance Lab.
- Integración prevista con el carrito universal, checkout, área personal y RIDAOS Club.

## Implementación

- Reutilizar la ficha, configurador, preprensa y cart item existentes.
- No reconstruir desde cero ni inventar precios, suplementos o prestaciones.
- Mantener la experiencia mobile-first, premium, sencilla e intuitiva.
- Mantener cerrada la publicación comercial durante esta preparación de QA/Preview.
- El endpoint de precios acepta solo las opciones definidas para Sticker Lab V1.1; no debe ignorar campos de configuración desconocidos.

## Decisiones aún no detalladas

La especificación no define las reglas del carrito mixto DTI + Sticker Lab, zonas de envío fuera de península, tiempo de transporte, calendarios festivos, formatos raster admitidos, o el flujo server-side transaccional de pedido, validación de arte y presupuesto. El código no debe inventar estas reglas. Se implementa validación de precios server-side local como base, sin desplegar la función ni habilitar el checkout comercial.
