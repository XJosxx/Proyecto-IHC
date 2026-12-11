# Ernesto Investing AI — Sistema Web Integrado (IHC 2026-II)

Sitio bursátil **educativo** construido con HTML5, CSS3 y JavaScript puro (sin frameworks ni compilación). Dashboard, Watchlist y Trading pueden solicitar cotizaciones externas; las operaciones, posiciones iniciales, históricos de demostración y modelos son simulados. No es asesoría de inversión.

## Integrantes

> Los nombres y alias de GitHub se indican para identificar a los integrantes del equipo.

- Jose Luis Reynoso Castillo — Equipo D
- Jorge Luis Junior Galvez Garro — Equipo D
- Moises Pedro Sinche Vega — Equipo D
- Fernando Jose Jaico Fernandez — Equipo D
- Enrique Espinoza Dioses - Equipo D
- Junior Clisman Zelada Llaxa — Equipo D

## Enlaces

- Archivo de Figma (solo lectura): _pendiente_
- Repositorio: <https://github.com/XJosxx/Proyecto-IHC>
- Sitio publicado (Vercel): <https://proyecto-final-de-ihc.vercel.app/>
- Informe final: [`docs/informe/informe_final.pdf`](docs/informe/informe_final.pdf) · [`docs/informe/informe_final.docx`](docs/informe/informe_final.docx)
- Índice de la entrega de la Semana 13: [`docs/entrega/entregable_13.md`](docs/entrega/entregable_13.md)
- Índice de la entrega de la Semana 14: [`docs/entrega/entregable_14.md`](docs/entrega/entregable_14.md)
- Guion del video Semana 14: [`docs/video/guion_video_w14.md`](docs/video/guion_video_w14.md)
- Revisión y pendientes de Semana 15: [`docs/entrega/entregable_15.md`](docs/entrega/entregable_15.md)
- Lista de revisión final: [`docs/entrega/lista_revision.md`](docs/entrega/lista_revision.md)
- Guion base para la exposición final: [`docs/video/guion_video_s15.md`](docs/video/guion_video_s15.md)
- Estructura de la presentación final: [`docs/video/presentacion_s15.md`](docs/video/presentacion_s15.md)
- Presentación S15 (PPTX/PDF): [`docs/video/presentacion_s15.pptx`](docs/video/presentacion_s15.pptx) · [`docs/video/presentacion_s15.pdf`](docs/video/presentacion_s15.pdf)
- Hallazgo y evidencia de laboratorio: [`docs/evaluacion/hallazgos_s15.csv`](docs/evaluacion/hallazgos_s15.csv) · [`docs/evaluacion/resultados_mediciones_s15.md`](docs/evaluacion/resultados_mediciones_s15.md)
- Contrato de datos externos: [`docs/CONTRATO_DATOS.md`](docs/CONTRATO_DATOS.md)
- Mapa de temas del curso (T03–T14): [`docs/curso/mapa_temas_T03_T14.md`](docs/curso/mapa_temas_T03_T14.md)
- Informes separados por semana y unificado: [`docs/informe/`](docs/informe/README.md)
- Guías de trabajo y contexto (incluye `AGENTS.md`): [`docs/contexto/`](docs/contexto/README.md)
- CSV por semana 13, 14 y 15: [`docs/evidencias/`](docs/evidencias/README.md)
- Índice de documentación: [`docs/README.md`](docs/README.md).
- Guía de arquitectura y módulos para nuevas personas: [`docs/modulos/`](docs/modulos/README.md)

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
.github/workflows/  css/  js/  locales/  data/  data_real/  pipeline/  docs/  figma-src/  tests/
```

`figma-src/` está reservada para recursos de Figma; el enlace y las capturas siguen pendientes.

Las pruebas de `tests/smoke.spec.js` requieren que `@playwright/test` esté disponible y que el servidor local esté activo. No se incluyen dependencias instaladas en el repositorio. La página de medición permite elegir una de las 15 páginas y un ancho; sus resultados no sustituyen una revisión de estados interactivos ni de accesibilidad.

Las comprobaciones sin dependencias se ejecutan con `node tests/static-check.cjs`, `node tests/site.test.cjs`, `node tests/http-check.cjs`, `node tests/data-integrity.cjs`, `node tests/i18n.test.cjs`, `node tests/format.test.cjs`, `node tests/data-real-pipeline.test.cjs`, `node tests/quotes.test.cjs`, `node tests/quotes-ui.test.cjs`, `node tests/trading.test.cjs` y `node tests/ui.test.cjs`; `site.test.cjs` verifica las 15 páginas, la navegación única, el service worker, el manifiesto y la paridad de los cinco locales. Las pruebas de cotizaciones y Trading usan respuestas simuladas y no prueban la conexión con el proveedor. Para las pruebas de navegador, con Playwright disponible, iniciar el servidor y ejecutar `npx playwright test tests/smoke.spec.js`.

También se puede ejecutar `node tests/browser-check.cjs` con Playwright disponible y un navegador Chromium instalado. Este script inicia y detiene su propio servidor; las variables opcionales `PLAYWRIGHT_CORE_PATH` y `BROWSER_PATH` permiten indicar instalaciones existentes. La ejecución del 11-12-2026 con Microsoft Edge revisó las 15 páginas en `es-PE`, `en-US`, `ar-EG`, `ja-JP`, `qu-PE` y `pseudo` y superó los recorridos de cotización, orden, watchlist, CSV y tema. Las capturas de la Semana 15 están en `docs/capturas/s15/`; las capturas anteriores quedaron en `docs/capturas/`.

Las mediciones de la Semana 15 se reproducen con Playwright de Python: `python tests/measure_vitals.py antes|despues` (variable opcional `EIA_PAGINAS` para filtrar) y `python tests/medir_formato_s15.py antes|despues RUTA_RAIZ SALIDA_CSV`. La evidencia resultante está en `docs/evaluacion/` y `docs/rendimiento/`, y se resume en `docs/evaluacion/resultados_mediciones_s15.md`.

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

También se añadió `.github/workflows/pages.yml` para publicar los archivos estáticos mediante GitHub Pages y `.github/workflows/qa.yml` para ejecutar QA en `main`. Para habilitar Pages en GitHub, seleccionar **Settings → Pages → Build and deployment → GitHub Actions** y dar permiso de Pages a Actions. La publicación solo queda comprobada cuando el workflow finaliza en verde y GitHub muestra la URL asignada; la URL esperada es <https://xjosxx.github.io/Proyecto-IHC/>, pero no se declara publicada hasta verificarla.

`Semana_15/` contiene el material de referencia del laboratorio y está excluida de Git y de Vercel mediante `.gitignore` y `.vercelignore`; no forma parte del sitio publicado.

El workflow manual/programado `.github/workflows/actualizar-datos-reales.yml` consulta una cotización spot de Binance, valida la respuesta con `pipeline/actualizar_datos_reales.mjs` y deja un artefacto JSON descargable; no modifica `data/*.json`, no hace commits y no necesita claves. El contrato está en [`docs/CONTRATO_DATOS.md`](docs/CONTRATO_DATOS.md). Para acreditar su ejecución, hay que correr el workflow en GitHub y guardar el enlace de una ejecución exitosa.

## Licencia

© 2026 Ernesto D. Cancho-Rodríguez. Código, datos sintéticos y textos bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); ver `LICENSE`.

## Uso de IA y veracidad

- Parte del código se elaboró con asistencia de IA generativa; el equipo revisó y verificó el contenido.
- Los modelos de clasificación y regresión, los frentes NSGA-II/III, los portafolios y el backtesting están **simulados**; no se entrenó ni ejecutó ningún algoritmo en el navegador.
- Real (solo ancla): último precio al 11-nov-2026, volatilidad, beta y correlación estimadas.
- Los prompts usados se documentan en `PROMPTS_USADOS.md`.
