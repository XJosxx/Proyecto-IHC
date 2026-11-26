# Ernesto Investing AI — Sistema Web Integrado (IHC 2026-II)

Sitio bursátil **educativo** construido con HTML5, CSS3 y JavaScript puro (sin frameworks ni compilación). Lee **datos sintéticos** desde `data/*.json`. Los precios son sintéticos y anclados al cierre del 11-nov-2026; **no es asesoría de inversión**.

## Integrantes

> Completar con los alias del equipo.

- Integrante 1 — `Equipo ___`
- Integrante 2 — `Equipo ___`
- Integrante 3 — `Equipo ___`

## Enlaces

- Archivo de Figma (solo lectura): _pendiente_
- Sitio en GitHub Pages: _pendiente_

## Módulos (9)

| Página | Descripción |
|---|---|
| `index.html` | Dashboard, detalle de activo y comparador (26 activos, velas, volumen). |
| `watchlist.html` | Watchlist, alertas (plurales y hora local) e historial. |
| `trading.html` | Órdenes simuladas con confirmación, validaciones e historial. |
| `leaderboard.html` | Ranking con la posición del usuario. |
| `clasificacion.html` | Clasificación binaria SUBE/BAJA con 18 modelos. |
| `regresion.html` | Proyección de 30 sesiones con banda p10–p90. |
| `optimizador.html` | Markowitz, NSGA-II y NSGA-III. |
| `portafolios.html` | Carteras Conservadora, Moderada y Agresiva. |
| `backtesting.html` | Curvas, drawdown, métricas y rebalanceos. |

Pantallas de soporte: `perfil.html`, `configuracion.html`, `ayuda.html`, `acerca.html`.
Medición i18n: `medicion.html`.

## Cómo ejecutarlo

Los navegadores bloquean `fetch()` al abrir archivos con doble clic. Use un servidor local:

```bash
python -m http.server 8000
```

Abra <http://127.0.0.1:8000>.

## Datos (`data/`)

13 archivos JSON sintéticos: universo de 26 activos, historia de 504 sesiones, OHLCV de 120, matriz de correlación, clasificadores, regresores, optimizador, portafolios, backtesting, dashboard, watchlist, leaderboard y parámetros. **No modificar** estos archivos: se leen, no se inventan.

## Internacionalización

- Locales: `es-PE`, `en-US`, `ar-EG` (RTL), `ja-JP`, `qu-PE` (borrador) y `pseudo`.
- Formateo con `Intl.NumberFormat`, `Intl.DateTimeFormat`, `Intl.PluralRules` e `Intl.Collator`.
- La cantidad y la divisa (USD) **no se convierten** al cambiar de idioma.
- Selector por endónimo, sin banderas.

## Estructura

```
css/  js/  locales/  data/  docs/  figma-src/  tests/
```

`figma-src/` contiene el `src` exportado de Figma **sin editar**.

## Licencia

© 2026 Ernesto D. Cancho-Rodríguez. Código, datos sintéticos y textos bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); ver `LICENSE`.

## Uso de IA y veracidad

- Parte del código se elaboró con asistencia de IA generativa; el equipo revisó y verificó el contenido.
- Los modelos de clasificación y regresión, los frentes NSGA-II/III, los portafolios y el backtesting están **simulados**; no se entrenó ni ejecutó ningún algoritmo en el navegador.
- Real (solo ancla): último precio al 11-nov-2026, volatilidad, beta y correlación estimadas.
- Los prompts usados se documentan en `PROMPTS_USADOS.md`.
