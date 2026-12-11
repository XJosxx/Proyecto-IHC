# Leaderboard

## Propósito

Presenta un ranking comparativo de participantes o perfiles demostrativos y permite ubicar la posición del usuario en ese contexto.

## Recorrido

Abre la página desde la navegación principal, lee el orden y las métricas de cada fila y localiza el perfil propio. La tabla es la representación principal, por lo que funciona también como alternativa accesible a cualquier elemento gráfico.

## Implementación

- Página: [`leaderboard.html`](../../../leaderboard.html).
- Comparte navegación, idioma, tema y formateo con `js/common.js`, `js/i18n.js` y `js/format.js`.
- Los valores de ranking se leen de `12_leaderboard_liga.json`; la posición personal usa además `11_watchlist_alertas_portafolio_demo.json`.

## Límites

El ranking no representa resultados auditados ni desempeño financiero real. Mantén visible la naturaleza simulada de los datos.

## Al modificar

Conserva el orden anunciado para lectores de pantalla, encabezados de tabla con `scope`, comportamiento en móvil y textos desde locales. No introducir una métrica fija escrita en el JavaScript.
