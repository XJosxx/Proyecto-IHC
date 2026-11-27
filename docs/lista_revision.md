# Lista de Revisión de Avances del Proyecto Final — Investing AI (Semana 13)

> Fuente: `26.11.20.v2P.Lista_Revision_Avances_Proyecto_Final_IHC.docx` (no modificar el .docx).
> Marcar **S** (sí), **P** (parcial) o **N** (no) con evidencia. No marcar S sin evidencia.

## R.1 Repositorio y publicación

| N.º | Ítem | S/P/N | Evidencia | Bloqueo |
|---|---|---|---|---|
| 1 | Repositorio propio del equipo (no un fork del base) con commits de varios integrantes | P | Remote y commits presentes | Falta verificar contribuciones de integrantes. |
| 2 | Sitio publicado (GitHub Pages u otro) que abre sin errores | N | README indica enlace pendiente | Publicación fuera del alcance acordado. |
| 3 | README con instalación, módulos, datos y licencia | S | `README.md` y `LICENSE` | — |
| 4 | Los datos `data/*.json` cargan desde un servidor, no con doble clic | S | `tests/http-check.cjs`: 13 JSON por HTTP; páginas verificadas en Chrome. | — |

## R.2 Módulos del sistema

| N.º | Ítem | S/P/N | Evidencia | Bloqueo |
|---|---|---|---|---|
| 5 | Dashboard de mercado con gráfico de velas y universo de 26 activos | S | `index.html` y `docs/capturas/`; ECharts cargado en Chrome. | Velas y tabla son sintéticas y están identificadas. |
| 6 | Vigilancia (watchlist) con alertas y trading simulado | P | `watchlist.html`, `trading.html`, `js/quotes.js` | Verificar recorridos con clave real; umbrales e historial son de demostración. |
| 7 | Clasificación binaria de tendencia (SUBE / BAJA) con 18 modelos | P | `tests/data-integrity.cjs` | Falta verificación visual. |
| 8 | Regresión de precios a 30 sesiones con intervalo de incertidumbre | P | `tests/data-integrity.cjs` | Falta verificación visual. |
| 9 | Optimizador (Markowitz, NSGA-II, NSGA-III) con frontera visible | P | `optimizador.html`, prueba de pesos | Falta verificación visual y teclado. |
| 10 | Portafolios en 3 niveles de riesgo | P | `tests/data-integrity.cjs` | Falta verificar interacción. |
| 11 | Backtesting frente a SPY, QQQ, EPU y 1/N | P | `backtesting.html`, prueba de curva final | Falta verificación visual. |
| 12 | Navegación común y coherente entre todos los módulos | P | `js/common.js` | Falta probar recorridos completos. |

## R.3 Interfaz «ultra-realista» (simulada)

| N.º | Ítem | S/P/N | Evidencia | Bloqueo |
|---|---|---|---|---|
| 13 | Estados de carga, vacío y error en cada pantalla | P | `js/ui.js` | Auditar aplicación por pantalla. |
| 14 | Tema claro y oscuro; móvil de 375 px sin desborde horizontal | S | `tests/browser-check.cjs`: seis locales en claro; español/árabe en oscuro. | Comprobado en estados iniciales; otros estados requieren revisión. |
| 15 | Predicciones con incertidumbre visible (rango o probabilidad), no una cifra única | P | Clasificación y regresión | Falta auditar todas las vistas. |
| 16 | Aviso «datos sintéticos / no es asesoría de inversión» en cada pantalla | S | `js/common.js` y prueba de 14 páginas en Chrome. | — |
| 17 | Perfil, configuración y ayuda (al menos una pantalla) | P | Archivos presentes | Falta verificar interacción. |

## R.4 Internacionalización y accesibilidad (tema de hoy)

| N.º | Ítem | S/P/N | Evidencia | Bloqueo |
|---|---|---|---|---|
| 18 | Cadenas externalizadas en `locales/*.json` (kit `investing_i18n_kit`) | P | Seis locales presentes | Cadenas provisionales y datos descriptivos sin traducir. |
| 19 | es-PE y en-US funcionando; ar-EG con `dir="rtl"` (bonificación: ja-JP, qu-PE) | P | `tests/i18n.test.cjs` | Falta prueba visual de todos los locales. |
| 20 | Fechas, números y moneda con `Intl`; cantidad y divisa sin conversión | P | `js/format.js` | Falta prueba transversal. |
| 21 | Plurales por categoría y orden con `Intl.Collator` | P | `tests/i18n.test.cjs`, `js/format.js` | Falta auditar todos los usos. |
| 22 | Medición de truncados y desbordes antes y después (pseudolocalización) | P | 26 CSV en `docs/capturas/mediciones/`, español/árabe a 375 px. | Falta revisar estados interactivos y truncados no detectables por ancho. |
| 23 | Etiquetas, teclado y contraste revisados (Sesión 12) | P | Chrome: primer foco, etiquetas, encabezados y nombres de gráficos en es/ar a 375 px. | Falta auditoría completa de contraste y navegación. |

## R.5 Documentación y equipo

| N.º | Ítem | S/P/N | Evidencia | Bloqueo |
|---|---|---|---|---|
| 24 | Documento con los 10 capítulos del proyecto (resumen, arquitectura, frontend, backend, datos, pruebas, capturas, lecciones) | P | Plantilla `docs/informe.md` | Falta completar con evidencia. |
| 25 | Capturas de todas las interfaces | P | `docs/capturas/`: 14 vistas iniciales en español y árabe, y cuatro capturas oscuras. | Faltan capturas de estados interactivos y revisión del equipo. |
| 26 | Reparto de tareas por integrante y registro de reuniones | N | README contiene marcadores | Requiere información del equipo. |
| 27 | Declaración de uso de IA y de qué es real y qué es sintético | P | README y avisos | Revisar y completar con el equipo. |

## R.6 Resumen de la revisión (lo completa el docente)

| Total S | Total P | Total N | Riesgo principal | Compromiso para la próxima semana |
|---|---|---|---|---|
| | | | | |

**Observaciones del docente:** ____________________________________________________________
