# Ernesto Investing AI — Sistema Web Integrado (IHC 2026-II)

Sitio bursátil **educativo** construido con HTML5, CSS3 y JavaScript puro (sin frameworks ni compilación). Dashboard, Watchlist y Trading pueden solicitar cotizaciones externas; las operaciones, posiciones iniciales, históricos de demostración y modelos son simulados. No es asesoría de inversión.

## Integrantes

> Los nombres y alias de GitHub se indican para identificar a los integrantes del equipo.

- Pepe Lucho — Equipo D
- Jorge Luis Junior Galvez Garro — Equipo D
- Moises Pedro Sinche Vega — Equipo D
- Fernando Jose Jaico Fernandez — Equipo D
- Junior Clisman Zelada Llaxa ([Cliscrack](https://github.com/Cliscrack)) — Equipo D

## Enlaces

- Archivo de Figma (solo lectura): _pendiente_
- Repositorio: <https://github.com/XJosxx/Proyecto-IHC>
- Sitio publicado (Vercel): <https://proyecto-final-de-ihc.vercel.app/>
- Informe final: [`docs/informe_final.pdf`](docs/informe_final.pdf) · [`docs/informe_final.docx`](docs/informe_final.docx)
- Índice de la entrega de la Semana 13: [`docs/entregable_13.md`](docs/entregable_13.md)
- Índice de la entrega de la Semana 14: [`docs/entregable_14.md`](docs/entregable_14.md)
- Guion del video Semana 14: [`docs/guion_video_w14.md`](docs/guion_video_w14.md)

## Módulos

| Página | Descripción |
|---|---|
| `index.html` | Dashboard, detalle de activo y comparador (26 activos, velas, volumen). |
| `watchlist.html` | Watchlist, alertas (plurales y hora local) e historial. |
| `trading.html` | Órdenes simuladas con confirmación, validaciones e historial. |
| `leaderboard.html` | Ranking con la posición del usuario. |
| `clasificacion.html` | Clasificación binaria SUBE/BAJA con 18 modelos. |
| `regresion.html` | Proyección de 30 sesiones con banda p10–p90. |
| `recomendaciones.html` | Recomendaciones con regla declarada, conflictos, aceptar/descartar y deshacer. |
| `optimizador.html` | Markowitz, NSGA-II y NSGA-III. |
| `portafolios.html` | Carteras Conservadora, Moderada y Agresiva. |
| `backtesting.html` | Curvas, drawdown, métricas y rebalanceos. |

Pantallas de soporte: `perfil.html`, `configuracion.html`, `ayuda.html`, `acerca.html` (incluye dónde se guardan lista, alertas y cartera).
Medición i18n: `medicion.html`.

## Cómo ejecutarlo

Los navegadores bloquean `fetch()` al abrir archivos con doble clic. Use un servidor local:

```bash
python -m http.server 8000
```

Abra <http://127.0.0.1:8000>.

Para consultar cotizaciones de acciones y ETF, obtenga una clave del plan gratuito de [Twelve Data](https://twelvedata.com/pricing), introdúzcala en el Dashboard y guárdela. La clave y las últimas respuestas se conservan en `sessionStorage` de la pestaña y se envían directamente al proveedor; no se incluyen en el repositorio. La cobertura, el retraso y los límites dependen del plan y la bolsa; la fecha devuelta no garantiza tiempo real. Watchlist permite actualizar activos uno a uno. Trading consulta una cotización antes de cada orden simulada y no calcula el valor total si faltan cotizaciones. El costo inicial y los umbrales siguen siendo de demostración, y el historial de precios del Dashboard es sintético.

El panel de criptomonedas consulta la API pública de Binance sin clave ni registro. Presenta precios en USDT, no en USD, y la hora de la ventana de 24 horas informada por el proveedor. Su disponibilidad depende de la red y la región; los errores se muestran sin reemplazar el precio con datos sintéticos.

## Datos (`data/`)

13 archivos JSON sintéticos: universo de 26 activos, historia de 504 sesiones, OHLCV de 120, matriz de correlación, clasificadores, regresores, optimizador, portafolios, backtesting, dashboard, watchlist, leaderboard y parámetros. **No modificar** estos archivos: se leen, no se inventan.

## Internacionalización

- Locales: `es-PE`, `en-US`, `ar-EG` (RTL), `ja-JP`, `qu-PE` y `pseudo`. Árabe, japonés y quechua son borradores; algunas cadenas nuevas están provisionalmente en inglés y requieren revisión.
- Formateo con `Intl.NumberFormat`, `Intl.DateTimeFormat`, `Intl.PluralRules` e `Intl.Collator`.
- La cantidad y la divisa (USD) **no se convierten** al cambiar de idioma.
- Selector por endónimo, sin banderas.

## Estructura

```
css/  js/  locales/  data/  docs/  figma-src/  tests/
```

`figma-src/` está reservada para recursos de Figma; el enlace y las capturas siguen pendientes.

Las pruebas de `tests/smoke.spec.js` requieren que `@playwright/test` esté disponible y que el servidor local esté activo. No se incluyen dependencias instaladas en el repositorio. La página de medición permite elegir una de las 13 páginas y un ancho; sus resultados no sustituyen una revisión de estados interactivos ni de accesibilidad.

Las comprobaciones sin dependencias se ejecutan con `node tests/static-check.cjs`, `node tests/http-check.cjs`, `node tests/data-integrity.cjs`, `node tests/i18n.test.cjs`, `node tests/quotes.test.cjs`, `node tests/quotes-ui.test.cjs`, `node tests/trading.test.cjs` y `node tests/ui.test.cjs`; las pruebas de cotizaciones y Trading usan respuestas simuladas y no prueban la conexión con el proveedor. Para las pruebas de navegador, con Playwright disponible, iniciar el servidor y ejecutar `npx playwright test tests/smoke.spec.js`.

También se puede ejecutar `node tests/browser-check.cjs` con Playwright disponible y un navegador Chromium instalado. Este script inicia y detiene su propio servidor; las variables opcionales `PLAYWRIGHT_CORE_PATH` y `BROWSER_PATH` permiten indicar instalaciones existentes. Las capturas y los CSV técnicos generados están en `docs/capturas/`.

## Publicación en Vercel

El sitio es 100 % estático: no hay `package.json`, ni compilación, ni variables de entorno. Al importar el repositorio en Vercel basta con dejar **Framework Preset: Other**, **Build Command** vacío y **Output Directory** vacío (Vercel sirve la raíz del repositorio).

```bash
# Opción CLI (crea una carpeta local .vercel/ que está en .gitignore)
npm i -g vercel
vercel login
vercel --prod
```

`.vercelignore` excluye del sitio los documentos Word, `Tarea_DOcs/`, `docs/`, `tests/` y `AGENTS.md`; siguen disponibles en GitHub, pero no se publican en la URL.

La clave de Twelve Data **no** se configura en Vercel: cada visitante la escribe en el Dashboard y se guarda solo en `sessionStorage`. Las cotizaciones de Binance no requieren clave. Los modelos, portafolios y el backtesting siguen siendo simulados.

## Licencia

© 2026 Ernesto D. Cancho-Rodríguez. Código, datos sintéticos y textos bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); ver `LICENSE`.

## Uso de IA y veracidad

- Parte del código se elaboró con asistencia de IA generativa; el equipo revisó y verificó el contenido.
- Los modelos de clasificación y regresión, los frentes NSGA-II/III, los portafolios y el backtesting están **simulados**; no se entrenó ni ejecutó ningún algoritmo en el navegador.
- Real (solo ancla): último precio al 11-nov-2026, volatilidad, beta y correlación estimadas.
- Los prompts usados se documentan en `PROMPTS_USADOS.md`.
