# Clasificación binaria

## Propósito

Permite comparar resultados precalculados de clasificadores para señales de dirección. La salida permitida es estrictamente `SUBE` o `BAJA`.

## Recorrido

Explora la matriz activo × modelo, filtra por familia/grupo, revisa el consenso y consulta las métricas agregadas y la matriz de confusión. Desde aquí se puede continuar hacia Regresión y Optimizador.

## Implementación

- Página: [`clasificacion.html`](../../../clasificacion.html).
- Lógica: [`js/modules/clasificacion.js`](../../../js/modules/clasificacion.js).
- Fuente: `05_clasificadores_binarios.json` y `01_universo_tickers.json`, leídos por `js/modules/clasificacion.js`.
- ECharts se carga por CDN; la página ofrece tabla para consultar resultados sin depender del gráfico.

## Límites

No entrena ni ejecuta modelos en vivo. El consenso resume los resultados ya almacenados y no constituye consejo financiero. No añadir clase neutral, mantener o hold.

## Al modificar

Preserva binariedad, métricas por modelo, filtros, incertidumbre disponible y codificación redundante (color + texto + símbolo + signo). Mantén estados de carga, vacío y error, y las claves de traducción de los seis locales.
