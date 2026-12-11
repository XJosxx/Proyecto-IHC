# Especificaciones del Trabajo Grupal — Semana 13 (Sistema Web Integrado)

> Fuente: `26.11.13.Spec_Trabajo_Grupal_S13_Sistema_Web_Integrado_Ernesto_Investing_AI.docx` (no modificar el .docx).
> Resumen operativo para el equipo. El detalle literal de prompts está en el Anexo A.

## 1. Qué se pide

Construir el sistema bursátil **Ernesto Investing AI** como **un solo sitio web integrado** (no páginas sueltas), ampliando el sistema base con cinco módulos:

- **Clasificación** binaria de tendencia (SUBE/BAJA).
- **Regresión** de precios a 30 sesiones.
- **Optimizador**: Markowitz, NSGA-II y NSGA-III.
- **Portafolios** en 3 niveles de riesgo.
- **Backtesting** de portafolios.

La integración es obligatoria: un solo sitio, una sola navegación, un solo estado compartido.

## 2. Qué NO se pide

- No se entrena ni se ejecuta ningún modelo en el navegador. Las salidas ya vienen simuladas en los JSON.
- No existe una tercera clase: solo `SUBE` o `BAJA`.
- Los datos no son reales ni son asesoría de inversión.

## 3. Punto de partida

- Sistema base: HTML + CSS + JS puro, sin compilación; lee JSON de `data/`.
- Repositorio base (referencia): `https://github.com/mbaernestocr-tech/ernesto-investing-ai-base-s13`.
- No hacer fork: crear repositorio propio del equipo y copiar el contenido.

## 4. Universo de 26 activos

- 7 Magníficas: AAPL, MSFT, GOOGL, AMZN, NVDA, META, TSLA.
- 5 mineras con operaciones en Perú: BVN, FSM, SCCO, BHP, B.
- 11 ETF sectoriales: XLK, XLF, XLE, XLV, XLY, XLP, XLI, XLU, XLB, XLRE, XLC.
- ETF globales: SPY, QQQ y EPU (Perú).

## 5. Los 13 JSON de entrada (`data/`)

| Archivo | Contenido |
|---|---|
| `01_universo_tickers.json` | Universo, grupo, sector, precio ancla, volatilidad y beta. |
| `02_precios_sinteticos_504d.json` | 504 cierres por activo con fechas. |
| `03_ohlcv_sintetico_120d.json` | OHLCV de 120 sesiones. |
| `04_matriz_correlacion_covarianza.json` | Correlaciones, covarianzas anuales y retorno esperado simulado. |
| `05_clasificadores_binarios.json` | 18 clasificadores (métricas, matriz de confusión), `predicciones[ticker]` con probabilidad SUBE, votos y consenso. |
| `06_regresores_precio_30d.json` | 18 regresores; 30 precios por modelo, ensamble, banda p10–p90 y cono. |
| `07_optimizador_markowitz_nsga.json` | Elegibles, frontera de Markowitz y frentes NSGA-II / NSGA-III. |
| `08_portafolios_3_niveles_riesgo.json` | Conservador, Moderado y Agresivo con pesos, métricas y razones. |
| `09_backtesting_portafolios.json` | Curvas, drawdown, métricas, rebalanceos y referencias. |
| `10_dashboard_mercado.json` | Último precio, variaciones, volatilidad y beta. |
| `11_watchlist_alertas_portafolio_demo.json` | Watchlist inicial, alertas y portafolio demo. |
| `12_leaderboard_liga.json` | Liga de traders ficticios. |
| `13_patrones_y_parametros.json` | Patrones aplicados, semilla y qué es real/sintético. |

**Regla:** los JSON se leen, no se inventan. Toda cifra mostrada debe rastrearse a un archivo y un campo.

## 6. Módulos obligatorios

### 6.1 Heredados (ampliados)
- **Dashboard**: 26 activos, velas de 120 sesiones, filtro por grupo.
- **Watchlist y alertas**: agregar/quitar, alertas disparadas visibles sin depender solo del color.
- **Trading simulado**: validación de efectivo y cantidad, mensajes asociados al campo.
- **Leaderboard**: posición del usuario calculada desde su portafolio de Trading.

### 6.2 Clasificación (`05_...json`)
- Mapa de calor activo × modelo con probabilidad de SUBE; color **y** etiqueta SUBE/BAJA con símbolo.
- Consenso por activo: votos, probabilidad media y confianza.
- Métricas por modelo: exactitud, precisión, recall, F1, AUC y matriz de confusión; ordenables.
- Filtros por grupo y por familia (ML/DL).
- Honestidad: exactitudes 52–58 %.

### 6.3 Regresión (`06_...json` + `02_...json`)
- Historia reciente + 30 proyecciones por modelo, mediana del ensamble y banda p10–p90.
- Selector de activo y de familia (todos / ML / DL).
- Retorno proyectado con color, símbolo y texto.
- Incertidumbre visible (cono siempre disponible).
- Métricas: MAPE, MAE, RMSE, R² y mejora vs persistencia.
- Alternativa en tabla de los 30 precios de la mediana.

### 6.4 Optimizador (`07_...json`)
- Curva eficiente de Markowitz (universo completo y elegibles).
- Frentes NSGA-II (retorno, volatilidad) y NSGA-III (retorno, volatilidad, CVaR 95 %) superpuestos.
- Al seleccionar un punto: pesos y métricas.
- Explicación de cada método y aviso de que NSGA está simulado.
- No recalcular: solo leer del JSON.

### 6.5 Portafolios (`08_...json`)
- Tres tarjetas comparables (retorno, volatilidad, Sharpe, CVaR).
- Dona/barras de composición.
- Razón por activo (votos y proyección).
- Botón para llevar el portafolio a Trading.

### 6.6 Backtesting (`09_...json`)
- Curvas base 100 y drawdown; referencias SPY, QQQ, EPU y 1/N.
- Métricas: retorno total, CAGR, volatilidad, Sharpe, máximo drawdown, Calmar y meses positivos.
- Línea de tiempo de rebalanceos.
- Interpretación honesta: en estos datos sintéticos las carteras no superan al mercado; explicarlo, no manipular.

## 7. Integración transversal
- Un solo sitio con navegación única.
- Estado compartido: watchlist, portafolio de Trading, portafolio elegido y activo seleccionado.
- Coherencia de datos en todas las pantallas.
- Enlaces cruzados: Clasificación → Regresión → Optimizador.
- Tema claro/oscuro (gráficos incluidos).
- Vista móvil sin desborde horizontal.
- Aviso de simulación en cada módulo de predicción/optimización/backtesting.

## 8. Criterios IHC
- Pautas G1, G2, G10, G11 y G17 (Amershi et al.).
- Color + texto + símbolo y signo; nunca solo color.
- Contraste ≥ 4,5:1; teclado; foco visible; enlace “Saltar al contenido”.
- `scope` en encabezados de tablas; etiquetas en formularios; alternativa en tabla por gráfico.

## 9. Datos: real vs sintético
- **Real (solo ancla):** último precio al 11-nov-2026, volatilidad, beta y correlación estimadas.
- **Sintético:** toda la historia, velas, probabilidades, precios futuros, frentes, portafolios y backtesting.
- Semilla `2026`; ancla `2026-11-11`; generación `2026-11-13`.

## 10. Entregables
1. Archivo de Figma (enlace de solo lectura) con pantallas y prototipo navegable.
2. Repositorio público con `README.md`, `figma-src/`, `data/` y el sitio.
3. Sistema desplegado en GitHub Pages (pendiente; no se hace aún).
4. Informe PDF de 8–12 páginas.
5. `PROMPTS_USADOS.md` con los prompts literales usados.

## 11. Reglas de integridad
- Todo código asistido por IA se ejecuta, verifica y declara.
- No presentar datos sintéticos como reales ni pronósticos como asesoría.
- No publicar credenciales, tokens ni claves.

## Anexo B — Diccionario de datos clave

| Ruta | Tipo | Significado |
|---|---|---|
| `05→predicciones[t].modelos[].prob_sube` | 0–1 | Probabilidad de que P(t+30) > P(t); SUBE si ≥ 0,5. |
| `05→predicciones[t].consenso` | texto | SUBE si la probabilidad media ≥ 0,5. |
| `05→predicciones[t].confianza` | texto | alta (`|p−0,5| ≥ 0,08`), media (≥ 0,04) o baja. |
| `06→predicciones[t].modelos[].precios` | lista 30 | Precios proyectados para `fechas_pronostico`. |
| `06→retorno_proyectado_30d_pct` | número | Variación % entre último precio y mediana a 30 sesiones. |
| `07→elegibles` | lista | Activos con consenso SUBE y retorno proyectado > 0. |
| `07→nsga3_elegibles[].cvar95_diario_pct` | número | Pérdida media diaria en el 5 % peor de los días. |
| `08→niveles[].pesos` | objeto | Peso ≥ 1 % por activo; suman ≈ 1. |
| `09→carteras[n].curva` | lista 253 | Capital base 100 al inicio y tras cada sesión. |
| `09→carteras[n].metricas` | objeto | retorno, CAGR, volatilidad, Sharpe, max drawdown, Calmar, meses positivos. |
| `13→parametros_por_ticker` | lista | Volatilidad, beta, probabilidad latente y retorno esperado simulado. |

## Anexo A — Prompts ESLBHP (P01–P08)

Los prompts completos (role, context, task, constraints, output, verification) se conservan en `PROMPTS_USADOS.md` y en el documento fuente. Resumen:

- **P01** Figma Make: pantallas de los 5 módulos nuevos.
- **P02** Descargar el `src` de Figma y ordenar el repositorio.
- **P03** Claude: módulo de Clasificación.
- **P04** Claude: módulo de Regresión.
- **P05** Claude: módulo Optimizador.
- **P06** Claude: Portafolios y Backtesting.
- **P07** Claude: integración final del sitio.
- **P08** Claude: auditoría de calidad y veracidad.

## Anexo C — Lista de verificación antes de entregar
- Diseño y código: Figma, `figma-src/`, 9 páginas con navegación única, datos leídos de `data/`.
- Calidad: consola sin errores, sin desborde a 390/375 px, tema claro/oscuro, contraste 4,5:1, teclado, etiquetas, alternativas en tabla.
- Veracidad: aviso sintético en cada módulo, clasificación solo SUBE/BAJA, backtesting honesto, declaración de IA y `PROMPTS_USADOS.md`.
- Entrega: repositorio público sin credenciales, GitHub Pages operativo, informe PDF, enlaces registrados.
