# Lista de Revisión de Avances del Proyecto Final — Investing AI (Semanas 13–15)

> Fuente: `26.11.20.v2P.Lista_Revision_Avances_Proyecto_Final_IHC.docx` (no modificar el .docx).
> Marcar **S** (sí), **P** (parcial) o **N** (no) con evidencia. No marcar S sin evidencia.
>
> **Actualización:** 11 de diciembre de 2026. Se conserva la revisión de Semana 13, el ajuste de Semana 14 (R.7) y el cierre de Semana 15 (R.8). Los ítems que dependen de datos del equipo (autoría de commits, nombres) o de acciones externas (ejecutar Actions, grabar el video) se mantienen en P o N y se indican en la columna «Bloqueo».

## R.1 Repositorio y publicación

| N.º | Ítem | S/P/N | Evidencia | Bloqueo |
|---|---|---|---|---|
| 1 | Repositorio propio del equipo (no un fork del base) con commits de varios integrantes | P | Remote `https://github.com/XJosxx/Proyecto-IHC` y commits 1–11 en `main` | Falta confirmar la autoría de cada integrante en GitHub. |
| 2 | Sitio publicado (GitHub Pages u otro) que abre sin errores | S | <https://proyecto-final-de-ihc.vercel.app/> · Redeploy verificado (`recomendaciones.html`, `router.js`, PWA) | — |
| 3 | README con instalación, módulos, datos y licencia | S | `README.md` (incluye publicación) y `LICENSE` | — |
| 4 | Los datos `data/*.json` cargan desde un servidor, no con doble clic | S | `tests/http-check.cjs`: 13 JSON por HTTP; 15 páginas verificadas con `browser-check.cjs` | — |

## R.2 Módulos del sistema

| N.º | Ítem | S/P/N | Evidencia | Bloqueo |
|---|---|---|---|---|
| 5 | Dashboard de mercado con gráfico de velas y universo de 26 activos | S | `index.html`, `docs/capturas/index-es-PE-1280.png`, `tests/data-integrity.cjs` | Velas y tabla son sintéticas y están identificadas. |
| 6 | Vigilancia (watchlist) con alertas y trading simulado | S | `watchlist.html`, `trading.html`, `js/quotes.js`, capturas es/ar | Las cotizaciones externas requieren clave personal para acciones; Binance no requiere clave. |
| 7 | Clasificación binaria de tendencia (SUBE / BAJA) con 18 modelos | S | `clasificacion.html`, captura, 468 celdas verificadas, solo dos clases | — |
| 8 | Regresión de precios a 30 sesiones con intervalo de incertidumbre | S | `regresion.html`, captura, banda p10–p90 y tabla alternativa | — |
| 9 | Optimizador (Markowitz, NSGA-II, NSGA-III) con frontera visible | S | `optimizador.html`, 170 puntos, pesos que suman 1 ± 0,02 y tope del 25 % | — |
| 10 | Portafolios en 3 niveles de riesgo | S | `portafolios.html`, captura, coherencia con `08_...json` | — |
| 11 | Backtesting frente a SPY, QQQ, EPU y 1/N | S | `backtesting.html`, captura y tabla de métricas del informe | Resultados negativos publicados sin alteración. |
| 12 | Navegación común y coherente entre todos los módulos | S | `js/common.js`, `tests/browser-check.cjs` y `tests/site.test.cjs`: 15 páginas y 6 locales | — |

## R.3 Interfaz «ultra-realista» (simulada)

| N.º | Ítem | S/P/N | Evidencia | Bloqueo |
|---|---|---|---|---|
| 13 | Estados de carga, vacío y error en cada pantalla | P | `js/ui.js`; `UI.loading`, `UI.empty` y `UI.error` en los módulos; manejo global en `common.js` | Faltan capturas de cada estado por pantalla. |
| 14 | Tema claro y oscuro; móvil de 375 px sin desborde horizontal | S | `tests/browser-check.cjs` y 26 CSV: 817 elementos, 0 desbordes; capturas oscuras | Comprobado en estados iniciales. |
| 15 | Predicciones con incertidumbre visible (rango o probabilidad), no una cifra única | S | Probabilidad en clasificación, banda p10–p90 en regresión y CVaR en NSGA-III | — |
| 16 | Aviso «datos sintéticos / no es asesoría de inversión» en cada pantalla | S | `js/common.js` y prueba de 15 páginas | — |
| 17 | Perfil, configuración y ayuda (al menos una pantalla) | S | `perfil.html`, `configuracion.html`, `ayuda.html`; idioma, tema y zona horaria persistentes | — |

## R.4 Internacionalización y accesibilidad (tema de hoy)

| N.º | Ítem | S/P/N | Evidencia | Bloqueo |
|---|---|---|---|---|
| 18 | Cadenas externalizadas en `locales/*.json` (kit `investing_i18n_kit`) | S | Seis locales completos; `tests/i18n.test.cjs` y `tests/site.test.cjs` verifican claves, plurales y etiquetas `data-i18n` | Traducciones de ar-EG, ja-JP y qu-PE marcadas como borrador. |
| 19 | es-PE y en-US funcionando; ar-EG con `dir="rtl"` (bonificación: ja-JP, qu-PE) | S | `tests/browser-check.cjs` recorrió los seis locales; capturas en árabe y japonés | Traducciones de ar/ja/qu marcadas como borrador. |
| 20 | Fechas, números y moneda con `Intl`; cantidad y divisa sin conversión | S | `js/format.js`, `tests/i18n.test.cjs`; la moneda permanece en USD | — |
| 21 | Plurales por categoría y orden con `Intl.Collator` | S | `Intl.PluralRules` en alertas; `Intl.Collator` en tablas y listas | — |
| 22 | Medición de truncados y desbordes antes y después (pseudolocalización) | S | 26 CSV en `docs/i18n/mediciones/`; auditoría A/B: truncados 5 → 0 y fechas fijas 1 → 0 | Persisten 7 marcas de dinero fijo en en-US y ja-JP, documentadas. |
| 23 | Etiquetas, teclado y contraste revisados (Sesión 12) | P | Enlace «Saltar al contenido», foco visible, `scope` en tablas, tablas alternativas, contraste ≥ 6,7:1 en referencias | Falta auditoría completa de contraste y de todos los estados dinámicos. |

## R.5 Documentación y equipo

| N.º | Ítem | S/P/N | Evidencia | Bloqueo |
|---|---|---|---|---|
| 24 | Documento con los capítulos del proyecto (resumen, arquitectura, frontend, backend, datos, pruebas, capturas, lecciones) | S | `docs/informe/informe_final.docx`, `.pdf` (34 páginas y 16 imágenes) y `.md` | Completar nombres de integrantes en la portada. |
| 25 | Capturas de todas las interfaces | S | 34 capturas en `docs/capturas/` (español a 1280 px, árabe a 375 px y variantes oscuras) y 2 capturas A/B de Trading en `docs/capturas/s15/` | Faltan capturas de estados interactivos. |
| 26 | Reparto de tareas por integrante y registro de reuniones | P | README con seis integrantes; la bitácora de `AGENTS.md` registra avances por fecha | Falta confirmar aportes individuales y reuniones con el equipo. |
| 27 | Declaración de uso de IA y de qué es real y qué es sintético | S | Anexo C del informe, README y avisos en pantalla | Completar con revisión del equipo. |

## R.6 Resumen de la revisión (lo completa el docente)

| Total S | Total P | Total N | Riesgo principal | Compromiso para la próxima semana |
|---|---|---|---|---|
| | | | | |

**Observaciones del docente:** ____________________________________________________________


## R.7 Ajuste final y entregables — Semana 14 (`W14.T14.v2P`)

| N.º | Ítem | S/P/N | Evidencia | Bloqueo |
|---|---|---|---|---|
| 28 | Modelo conceptual (diagrama de clases con cuerpos blancos + tabla + glosario + matriz de Norman) | S | `docs/modelo-conceptual/` (clases, objetos CSV, glosario, matriz de Norman) y Cap. 11 de `docs/informe/informe_final.md` (modelo mental declarado `sin evidencia`) | — |
| 29 | Comportamiento web: URL por estado, `title` único, Atrás/Adelante, rutas inválidas, migas | S | `js/router.js`; `tests/check_w14.py` (84/84 OK) | — |
| 30 | Rendimiento percibido: CLS y LCP antes/después; meta CLS ≤ 0,10 en las 3 peores páginas | S | `docs/rendimiento/w14/comparativo_antes_despues.csv`, `resumen_por_pagina.csv`, `causas_cls.csv` y `analisis_w14.ipynb` (mediana `0,5527 → 0,0144`; 30/30 filas ≤ 0,10; máximo final `0,0995` en `optimizador.html` 390 px; LCP máximo `284 ms`; 0 px de desborde) | — |
| 31 | Al menos dos aceleradores inclusivos sin excluir teclado ni un solo puntero | S | `Ctrl+Z` + botón visible `Deshacer`; atajos `?`/`S`/`Esc`; menú contextual + botón `⋯` (`js/ui.js`, `js/common.js`, `ayuda.html`) | — |
| 32 | Bonificación PWA: manifiesto, íconos, service worker y aviso offline con fecha de corte | S | `manifest.webmanifest`, `icons/`, `sw.js`, `tests/check_w14.py` | — |
| 33 | Entregables documentales: 5 diagramas UML (`.puml` y `.png`), notebook ejecutado, declaración de pruebas | P | `docs/uml/`, `docs/rendimiento/w14/analisis_w14.ipynb` (44 celdas, 20 figuras), `docs/web/rutas.csv` (22/22 PASA), `docs/pruebas-personas.md`, sitio en Vercel | Falta el enlace del video de 3 minutos (guion en `docs/video/guion_video_w14.md`). |

## R.8 Cierre del proyecto — Semana 15 (`W15.T15.v3`)

Revisión del 11 de diciembre de 2026. La matriz detallada y los pendientes externos están en `docs/entrega/entregable_15.md`.

| N.º | Ítem | S/P/N | Evidencia | Bloqueo |
|---|---|---|---|---|
| 34 | Sitio desplegado y accesible por URL pública | S | <https://proyecto-final-de-ihc.vercel.app/> respondió HTTP 200 el 11-12-2026 para `index.html`, `trading.html`, `recomendaciones.html` y un JSON de datos | Conservar captura de la comprobación. |
| 35 | Repositorio público con README, licencia, atribución y declaración de IA | S | `README.md`, `LICENSE`, `PROMPTS_USADOS.md` y anexos del informe | Confirmar autoría individual de commits con el equipo. |
| 36 | GitHub Pages y GitHub Actions con QA | P | `.github/workflows/qa.yml`, `pages.yml` y `actualizar-datos-reales.yml`; QA local con 10 pruebas Node, 15 páginas, 13 JSON y recorrido de navegador | Falta ejecutar los workflows en GitHub y adjuntar la URL de una ejecución en verde. |
| 37 | Evaluación de un módulo y mejora medible | S | Inspección heurística de Nielsen en Trading (S15-01, severidad 2); comparación A/B con API interceptada: **5 defectos antes y 0 después** (`docs/evaluacion/formato_antes.csv` y `formato_despues.csv`) | Repetir con clave real en producción; no hubo participantes. |
| 38 | Medición antes/después de rendimiento y desborde | S | `docs/rendimiento/s15_antes_web_vitals.csv` y `despues_web_vitals.csv`: CLS 0,04482 a 390 px y 0,03799 a 1366 px sin regresión; 0 px de desborde; resumen en `docs/evaluacion/resultados_mediciones_s15.md` | Medición de laboratorio en un solo equipo y sin red real. |
| 39 | Extensión o prototipo nuevo | S | `recomendaciones.html` y `js/modules/recomendaciones.js`: consenso binario + retorno mediano con regla declarada, filtros, aceptar/descartar/deshacer y estado compartido | No hay enlace Figma verificable; se demuestra el prototipo funcional. |
| 40 | Informe, PPT y video de sustentación | P | `docs/informe/informe_final.pdf` (36 páginas, capítulo 12 y figuras 15–16), `docs/video/presentacion_s15.pptx` y `.pdf` (11 diapositivas), `docs/video/guion_video_s15.md` | Falta grabar y publicar el video con los integrantes; el guion está listo. |
