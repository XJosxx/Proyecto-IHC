# Watchlist y alertas

## Propósito

Permite mantener una lista personal de activos, revisar sus cambios y umbrales de alerta y consultar el historial local de alertas.

## Recorrido

Añade o elimina activos, configura el umbral disponible y revisa el estado de cada elemento. La acción de actualización solicita una cotización externa por activo cuando el proveedor está configurado. Las alertas e historial ayudan a revisar cambios observados en esta sesión de uso.

## Implementación

- Página: [`watchlist.html`](../../../watchlist.html).
- Datos iniciales: `10_dashboard_mercado.json`, `11_watchlist_alertas_portafolio_demo.json` y `02_precios_sinteticos_504d.json`.
- Cotizaciones compartidas: [`js/quotes.js`](../../../js/quotes.js); preferencias comunes: [`js/common.js`](../../../js/common.js).
- El estado personal se almacena en el navegador; los JSON de `data/` son fuentes de demostración, no el almacenamiento de la watchlist.
- Los tiempos visibles deben respetar idioma y zona horaria configurada.

## Límites y cuidado de datos

La aplicación no recibe eventos de mercado en vivo de forma continua. Un registro local indica una detección realizada por la interfaz, no la hora de un evento bursátil externo. Si falla el proveedor, se muestra el error y no se debe sustituir por una cotización sintética como si fuera actual.

## Al modificar

Preserva plurales localizados, fecha/hora local, estados vacío/error y actualización sin duplicar alertas. La representación de cambios debe combinar texto, símbolo y signo, no depender solo del color.
