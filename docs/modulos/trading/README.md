# Trading simulado

## Propósito

Demuestra el flujo de revisión y confirmación de una orden sin enviar operaciones a un broker.

## Recorrido

1. Selecciona activo, lado y cantidad.
2. Comprueba validaciones y la cotización consultada para la orden.
3. Revisa el resumen en el diálogo y confirma explícitamente.
4. Consulta el historial de órdenes simuladas en la misma página.

## Implementación

- Página y UI: [`trading.html`](../../../trading.html); utilidades de precio externo en [`js/quotes.js`](../../../js/quotes.js).
- Accesibilidad del diálogo, navegación, formateo y estado común dependen de `js/ui.js`, `js/common.js`, `js/format.js` y `js/i18n.js`.
- Las órdenes se guardan localmente en el navegador; no se envían al proveedor de cotizaciones ni a un servicio de inversión.

## Límites

Saldo, posiciones iniciales, costos/umbrales y ejecución son simulados. Si no llega una cotización externa, no se debe inventar un precio actual ni mostrar un total derivado como real.

## Al modificar

Mantén confirmación explícita, bloqueo de envíos duplicados, foco y cierre accesibles, errores comprensibles y controles etiquetados. Conserva el historial como parte de Trading y no confundas la cartera sugerida con una orden.
