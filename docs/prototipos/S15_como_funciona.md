# Extensión Semana 15 — Módulo de Recomendaciones (`recomendaciones.html`)

## Propósito

Combinar de forma transparente dos salidas precalculadas del sistema base —el consenso binario de los 18 clasificadores (`data/05_clasificadores_binarios.json`) y el retorno mediano proyectado a 30 sesiones de los 18 regresores (`data/06_regresores_precio_30d.json`)— sin ejecutar modelos en el navegador.

## Regla declarada en la interfaz

- **Alineada:** consenso `SUBE` con retorno mediano positivo, o consenso `BAJA` con retorno mediano negativo o cero.
- **En conflicto:** cuando el consenso direccional y el signo del retorno mediano apuntan en sentidos opuestos.
- **Pendiente / decisión del usuario:** cada fila permite **Aceptar**, **Descartar** y **Deshacer** (`Ctrl+Z` o botón visible) conservando el estado en `localStorage` compartido mediante `js/common.js`.

## Archivos principales

- Vista: `recomendaciones.html`
- Lógica: `js/modules/recomendaciones.js`
- Navegación y registro PWA: `js/common.js`, `sw.js`, `tests/site.test.cjs`
- Textos localizados: `locales/*.json` (claves `rec.*`)

## Estado del prototipo en Figma Make

No se cuenta con un enlace verificable de Figma Make en `figma-src/` (carpeta reservada con `.gitkeep`). La extensión se demuestra directamente mediante el módulo funcional integrado y verificado por pruebas automatizadas.
