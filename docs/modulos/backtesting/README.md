# Backtesting

## Propósito

Muestra curvas históricas precalculadas de carteras frente a referencias, además de drawdown, métricas y fechas de rebalanceo.

## Recorrido

Compara las curvas con SPY, QQQ, EPU y 1/N, explora las métricas de riesgo y rendimiento, y consulta la tabla y los rebalanceos. Lee la interpretación junto con los valores del JSON fuente.

## Implementación

- Página: [`backtesting.html`](../../../backtesting.html).
- Lógica: [`js/modules/backtesting.js`](../../../js/modules/backtesting.js).
- Fuente principal: `09_backtesting_portafolios.json`.
- ECharts muestra las series; la alternativa tabular mantiene los valores disponibles sin depender del gráfico.

## Límites

El resultado es histórico simulado/precalculado, no una prueba en vivo. Las carteras pueden rendir peor que sus referencias; no se deben ocultar pérdidas ni cambiar la interpretación para hacerla más favorable.

## Al modificar

Conserva fidelidad entre curvas y métricas, contexto temporal y unidades. La explicación debe derivarse de métricas reales del dataset; mantén tema, RTL y tabla accesible.
