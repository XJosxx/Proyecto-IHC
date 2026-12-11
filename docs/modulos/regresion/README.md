# Regresión y proyección

## Propósito

Compara regresores precalculados y presenta historia, proyección a 30 sesiones, mediana y banda de incertidumbre p10–p90.

## Recorrido

Selecciona activo y familia de modelo, revisa métricas y trayectoria prevista, y consulta la tabla asociada al gráfico. Interpreta la banda junto con la mediana; no presentes una cifra puntual aislada.

## Implementación

- Página: [`regresion.html`](../../../regresion.html).
- Lógica: [`js/modules/regresion.js`](../../../js/modules/regresion.js).
- Fuentes principales: `06_regresores_precio_30d.json` y `02_precios_sinteticos_504d.json`.
- La composición visual usa ECharts y formato de `js/format.js`.

## Límites

Son proyecciones almacenadas para demostración; el navegador no entrena modelos. Las diferencias de retorno frente a valores redondeados del JSON deben explicarse sin modificar los datos de origen.

## Al modificar

Mantén banda p10–p90 visible, selector de activo/modelo, métricas, tabla accesible y consistencia del retorno con la tolerancia declarada en el código. No conviertas USD por locale.
