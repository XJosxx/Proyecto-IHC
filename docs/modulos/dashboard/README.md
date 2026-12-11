# Dashboard, detalle de activo y comparador

## Propósito

Es la entrada principal al sistema. Resume el universo de activos y permite inspeccionar el histórico, abrir el detalle del activo seleccionado y comparar dos activos.

## Recorrido

1. Selecciona un activo y, si hace falta, filtra por grupo.
2. Lee sus indicadores y el gráfico OHLCV; abre la tabla alternativa desde el control del gráfico.
3. Revisa el detalle y navega a Regresión para ver la proyección precalculada.
4. Usa la comparación para contrastar métricas con otro activo.
5. Las áreas de cotización externa son opcionales: acciones/ETF requieren una clave personal de Twelve Data y cripto usa el endpoint público Binance.

## Implementación

- Página: [`index.html`](../../../index.html); identificador común `data-page="dashboard"`.
- Estilos y componentes compartidos: [`css/styles.css`](../../../css/styles.css).
- Datos: `10_dashboard_mercado.json` para resumen/universo y `03_ohlcv_sintetico_120d.json` para velas históricas.
- Cotizaciones: [`js/quotes.js`](../../../js/quotes.js); la clave Twelve Data vive solo en `sessionStorage`.
- Selección y comparación se sincronizan con parámetros de URL e historial mediante [`js/router.js`](../../../js/router.js).

## Límites

El histórico y las métricas demostrativas son sintéticos. La cotización externa es puntual y depende del proveedor, clave, límites y disponibilidad; no reemplaza la historia sintética ni garantiza datos en tiempo real. No cambiar cantidades al localizar la vista.

## Al modificar

Conserva el selector de activo, la sincronización Atrás/Adelante, la tabla accesible del gráfico, estados de carga/error y las etiquetas localizadas. El activo elegido se comparte con módulos relacionados.
