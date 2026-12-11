# Extensión de Semana 15: Recomendaciones

## Propósito

Combinar de forma transparente resultados precalculados de clasificación y regresión para ayudar a revisar activos. La regla se declara en la interfaz; el sistema no entrena modelos ni ejecuta órdenes.

## Regla

- **Alineada:** consenso `SUBE` con retorno mediano positivo, o consenso `BAJA` con retorno mediano negativo o cero.
- **En conflicto:** consenso y signo del retorno mediano apuntan en sentidos opuestos.
- **Decisión de la persona:** cada fila permite aceptar, descartar y deshacer. El estado queda local en `localStorage`.

## Archivos

- Vista: [`recomendaciones.html`](../../recomendaciones.html).
- Lógica: [`js/modules/recomendaciones.js`](../../js/modules/recomendaciones.js).
- Datos: `data/05_clasificadores_binarios.json`, `data/06_regresores_precio_30d.json` y `data/01_universo_tickers.json`.
- Textos: `locales/*.json`, claves `rec.*`.
- Diseño funcional: [`recomendaciones.md`](recomendaciones.md).

## Estado del prototipo

La extensión existe como módulo funcional dentro de la aplicación. No hay enlace verificable de Figma Make y `figma-src/` permanece reservada; el módulo funcional no se presenta como diseño publicado de Figma.
