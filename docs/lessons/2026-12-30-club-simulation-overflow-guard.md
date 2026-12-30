# Retrospectiva — protección de desbordamiento en simulación Club

## Resultado

El simulador económico validaba que cada entrada fuera finita, pero la multiplicación de entradas finitas podía producir `Infinity`. Se añadieron controles sobre las métricas derivadas y pruebas para los dos caminos afectados.

## Lección

Validar solo los operandos no basta para una calculadora económica: también hay que rechazar resultados intermedios que rebasen el rango numérico representable antes de mostrarlos.

## Alcance y límites

El cambio conserva las fórmulas y no propone precios, equivalencias o reglas del Club. La herramienta sigue siendo local, de desarrollo y sin datos de clientes.

## Evidencia

- Suite completa: 381/381 PASS.
- ESLint: PASS.
- Build TypeScript/Vite: PASS (569 módulos).

Retrospectiva local pendiente de revisión independiente. No contiene datos personales ni secretos; mantenerla fuera de GitHub.

