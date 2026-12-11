# Recomendaciones

## Propósito

Combina señales ya existentes de clasificación y regresión usando una regla declarada, para ayudar a priorizar qué activos revisar.

## Recorrido

Revisa la regla, filtra las tarjetas o filas, abre los módulos fuente para investigar y marca una recomendación como aceptada o descartada. La acción puede deshacerse.

## Implementación

- Página: [`recomendaciones.html`](../../../recomendaciones.html).
- Lógica: [`js/modules/recomendaciones.js`](../../../js/modules/recomendaciones.js).
- Fuentes: resultados de `05_clasificadores_binarios.json`, `06_regresores_precio_30d.json` y `01_universo_tickers.json`.
- Las decisiones del usuario se almacenan localmente y se comparten con las vistas que reconocen ese estado.

## Límites

No calcula modelos ni constituye asesoría. La regla es una composición declarada de resultados disponibles; sus conflictos y limitaciones deben seguir visibles.

## Al modificar

Explica la regla, conserva trazabilidad a las señales fuente, conflicto entre resultados, filtros, acciones aceptar/descartar/deshacer y la posibilidad de reiniciar estado local.
