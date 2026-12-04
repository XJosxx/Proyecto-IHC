# Lista de Revisión de Avances del Proyecto Final — Investing AI (Semana 13)

> Fuente: `26.11.20.v2P.Lista_Revision_Avances_Proyecto_Final_IHC.docx` (no modificar el .docx).
> Marcar **S** (sí), **P** (parcial) o **N** (no) con evidencia. No marcar S sin evidencia.
>
> **Actualización:** 3 de diciembre de 2026. Se incorporó el informe final de 10 capítulos, la medición antes/después y la preparación del despliegue. Los ítems que dependen de datos del equipo (autoría de commits, nombres) o de acciones externas (publicar el sitio, grabar el video) se mantienen en P o N y se indican en la columna «Bloqueo».

## R.1 Repositorio y publicación

| N.º | Ítem | S/P/N | Evidencia | Bloqueo |
|---|---|---|---|---|
| 1 | Repositorio propio del equipo (no un fork del base) con commits de varios integrantes | P | Remote `https://github.com/XJosxx/Proyecto-IHC` y commits 1–11 en `main` | Falta confirmar la autoría de cada integrante en GitHub. |
| 2 | Sitio publicado (GitHub Pages u otro) que abre sin errores | S | <https://proyecto-final-de-ihc.vercel.app/> · Redeploy verificado (`recomendaciones.html`, `router.js`, PWA) | — |
| 3 | README con instalación, módulos, datos y licencia | S | `README.md` (incluye publicación) y `LICENSE` | — |
| 4 | Los datos `data/*.json` cargan desde un servidor, no con doble clic | S | `tests/http-check.cjs`: 13 JSON por HTTP; 14 páginas verificadas en Chrome | — |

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
| 12 | Navegación común y coherente entre todos los módulos | S | `js/common.js`, `tests/browser-check.cjs`: 14 páginas y 6 locales | — |

## R.3 Interfaz «ultra-realista» (simulada)

| N.º | Ítem | S/P/N | Evidencia | Bloqueo |
|---|---|---|---|---|
| 13 | Estados de carga, vacío y error en cada pantalla | P | `js/ui.js`; `UI.loading`, `UI.empty` y `UI.error` en los módulos; manejo global en `common.js` | Faltan capturas de cada estado por pantalla. |
| 14 | Tema claro y oscuro; móvil de 375 px sin desborde horizontal | S | `tests/browser-check.cjs` y 26 CSV: 817 elementos, 0 desbordes; capturas oscuras | Comprobado en estados iniciales. |
| 15 | Predicciones con incertidumbre visible (rango o probabilidad), no una cifra única | S | Probabilidad en clasificación, banda p10–p90 en regresión y CVaR en NSGA-III | — |
| 16 | Aviso «datos sintéticos / no es asesoría de inversión» en cada pantalla | S | `js/common.js` y prueba de 14 páginas | — |
| 17 | Perfil, configuración y ayuda (al menos una pantalla) | S | `perfil.html`, `configuracion.html`, `ayuda.html`; idioma, tema y zona horaria persistentes | — |

## R.4 Internacionalización y accesibilidad (tema de hoy)

| N.º | Ítem | S/P/N | Evidencia | Bloqueo |
|---|---|---|---|---|
| 18 | Cadenas externalizadas en `locales/*.json` (kit `investing_i18n_kit`) | P | Seis locales completos; `tests/i18n.test.cjs` | Algunas cadenas nuevas siguen provisionales en inglés. |
| 19 | es-PE y en-US funcionando; ar-EG con `dir="rtl"` (bonificación: ja-JP, qu-PE) | S | `tests/browser-check.cjs` recorrió los seis locales; capturas en árabe y japonés | Traducciones de ar/ja/qu marcadas como borrador. |
| 20 | Fechas, números y moneda con `Intl`; cantidad y divisa sin conversión | S | `js/format.js`, `tests/i18n.test.cjs`; la moneda permanece en USD | — |
| 21 | Plurales por categoría y orden con `Intl.Collator` | S | `Intl.PluralRules` en alertas; `Intl.Collator` en tablas y listas | — |
| 22 | Medición de truncados y desbordes antes y después (pseudolocalización) | S | 26 CSV en `docs/capturas/mediciones/`; auditoría A/B: truncados 5 → 0 y fechas fijas 1 → 0 | Persisten 7 marcas de dinero fijo en en-US y ja-JP, documentadas. |
| 23 | Etiquetas, teclado y contraste revisados (Sesión 12) | P | Enlace «Saltar al contenido», foco visible, `scope` en tablas, tablas alternativas, contraste ≥ 6,7:1 en referencias | Falta auditoría completa de contraste y de todos los estados dinámicos. |

## R.5 Documentación y equipo

| N.º | Ítem | S/P/N | Evidencia | Bloqueo |
|---|---|---|---|---|
| 24 | Documento con los 10 capítulos del proyecto (resumen, arquitectura, frontend, backend, datos, pruebas, capturas, lecciones) | S | `docs/informe_final.docx`, `.pdf` (21 páginas), `.md` y `.html` | Completar nombres de integrantes en la portada. |
| 25 | Capturas de todas las interfaces | S | 28 capturas en `docs/capturas/`: 14 en español a 1280 px, 14 en árabe a 375 px y variantes oscuras | Faltan capturas de estados interactivos. |
| 26 | Reparto de tareas por integrante y registro de reuniones | N | README contiene marcadores | Requiere información del equipo. |
| 27 | Declaración de uso de IA y de qué es real y qué es sintético | S | Anexo C del informe, README y avisos en pantalla | Completar con revisión del equipo. |

## R.6 Resumen de la revisión (lo completa el docente)

| Total S | Total P | Total N | Riesgo principal | Compromiso para la próxima semana |
|---|---|---|---|---|
| | | | | |

**Observaciones del docente:** ____________________________________________________________


## R.7 Ajuste final y entregables — Semana 14 (`W14.T14.v2P`)

| N.º | Ítem | S/P/N | Evidencia | Bloqueo |
|---|---|---|---|---|
| 28 | Modelo conceptual (diagrama de clases con cuerpos blancos + tabla + glosario + matriz de Norman) | S | `docs/diagramas_w14/clases_modelo_conceptual.puml` / `.png` y Cap. 11 de `docs/informe_final.md` (modelo mental declarado `sin evidencia`) | — |
| 29 | Comportamiento web: URL por estado, `title` único, Atrás/Adelante, rutas inválidas, migas | S | `js/router.js`; `tests/check_w14.py` (84/84 OK) | — |
| 30 | Rendimiento percibido: CLS y LCP antes/después; meta CLS ≤ 0,10 en las 3 peores páginas | S | `docs/mediciones_w14/comparativo_antes_despues.csv`, `resumen_por_pagina.csv`, `causas_cls.csv` y `analisis_w14.ipynb` (mediana `0,5527 → 0,0144`; 30/30 filas ≤ 0,10; máximo final `0,0995` en `optimizador.html` 390 px; LCP máximo `284 ms`; 0 px de desborde) | — |
| 31 | Al menos dos aceleradores inclusivos sin excluir teclado ni un solo puntero | S | `Ctrl+Z` + botón visible `Deshacer`; atajos `?`/`S`/`Esc`; menú contextual + botón `⋯` (`js/ui.js`, `js/common.js`, `ayuda.html`) | — |
| 32 | Bonificación PWA: manifiesto, íconos, service worker y aviso offline con fecha de corte | S | `manifest.webmanifest`, `icons/`, `sw.js`, `tests/check_w14.py` | — |
| 33 | Entregables documentales: 5 diagramas UML (`.puml` y `.png`), notebook ejecutado, declaración de pruebas | P | `docs/diagramas_w14/`, `docs/mediciones_w14/analisis_w14.ipynb` (44 celdas, 20 figuras), `docs/mediciones_w14/rutas.csv` (22/22 PASA), `docs/mediciones_w14/pruebas_personas_w14.md`, sitio en Vercel | Falta el enlace del video de 3 minutos (guion en `docs/guion_video_w14.md`). |
