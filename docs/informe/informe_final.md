# Prototipo IHC de Interfaz del Sistema Web Investing AI: modelo conceptual, comportamiento web, rendimiento y PWA

## Informe del proyecto — Semana 15

Curso: Interacción Hombre-Computador (202W0606) · Semestre 2026-2 · Sesión 15

Docente: Prof. Mg. Ing. Ernesto D. Cancho-Rodríguez, MBA

Equipo D · Integrantes: XJosxx; Jorge Luis Junior Galvez Garro; ________________

Fecha: 11 de diciembre de 2026

Repositorio: https://github.com/XJosxx/Proyecto-IHC

Sitio publicado: https://proyecto-final-de-ihc.vercel.app/

\pagebreak

# Contenido

[[TOC]]

\pagebreak

## 1. Resumen ejecutivo

**Ernesto Investing AI** es un prototipo de interfaz web para explorar información de mercado, señales de modelos y carteras hipotéticas. El sistema se construyó con HTML5, CSS3 y JavaScript puro, sin frameworks ni pasos de compilación, y reúne diez módulos y cinco pantallas de apoyo y medición en una navegación común, un tema claro/oscuro y seis configuraciones de idioma.

El trabajo de la Semana 13 completó los cinco módulos pendientes (clasificación, regresión, optimizador, portafolios y backtesting), añadió las pantallas de perfil, configuración, ayuda y acerca de, y extendió el sistema base con una capa de internacionalización (i18n) que incluye español de Perú, inglés de Estados Unidos, árabe de Egipto con dirección RTL, japonés, quechua y pseudolocalización. Toda cadena visible se lee desde `locales/*.json` y los formatos se resuelven con la API `Intl`.

La calidad de la interfaz se evaluó con dos instrumentos. Primero, una medición automatizada de truncados y desbordes sobre las 13 páginas del sitio en español y árabe a 375 px: **26 archivos CSV, 817 elementos medidos y cero desbordes horizontales** en el estado final. Segundo, una auditoría antes/después (versiones A y B) que redujo los truncados de 5 a 0, las fechas fijas de 1 a 0 y el dinero escrito a mano de 8 a 0 en español y árabe. Además se aplicó un experimento de formatos con cinco participantes y 80 respuestas, cuyos resultados se reportan sin ocultar que la muestra es pequeña.

El prototipo declara de forma permanente que los modelos, portafolios y el backtesting son simulados y que no constituye asesoría de inversión. Las cotizaciones externas, cuando el usuario las solicita, provienen de Twelve Data (clave personal del visitante) y de la API pública de Binance; los históricos y las métricas siguen siendo sintéticos.

## 2. Problema, objetivos y usuarios

### 2.1 Problema

Un inversionista principiante suele enfrentar tres dificultades al usar herramientas financieras: interpretar cifras aisladas sin contexto de incertidumbre, distinguir entre datos reales y resultados simulados, y operar interfaces que no se adaptan a su idioma, su zona horaria o su dispositivo. En un curso de IHC, además, el problema incluye demostrar que la interfaz es usable, accesible y verificable, no solo atractiva.

### 2.2 Objetivo general

Diseñar y construir un prototipo de interfaz que permita explorar un universo de 26 activos, comparar señales de 18 clasificadores y 18 regresores, revisar tres frentes de optimización, comparar tres niveles de cartera y auditar un backtesting, todo con incertidumbre visible, internacionalización completa y declaración explícita de lo simulado.

### 2.3 Objetivos específicos

- Completar los nueve módulos y las pantallas de soporte con una navegación única y un aviso de simulación permanente.
- Externalizar el 100 % de las cadenas visibles y formatear números, fechas, moneda y plurales con `Intl`.
- Soportar árabe con `dir="rtl"` mediante propiedades CSS lógicas y sin desbordes a 375 px.
- Medir truncados y desbordes antes y después de las correcciones, y exportar la evidencia en CSV.
- Mantener la honestidad de los datos: no recalcular modelos en el navegador ni alterar los resultados del backtesting.

### 2.4 Usuarios

| Perfil | Necesidad principal | Respuesta de la interfaz |
|---|---|---|
| Estudiante de finanzas | Entender una señal y su riesgo | Clasificación binaria con probabilidad, regresión con banda p10–p90 |
| Inversionista novato | Comparar alternativas sin operar dinero real | Portafolios en tres niveles y orden simulada con confirmación |
| Docente o evaluador | Verificar criterios de IHC e i18n | Página de medición, CSV exportables y declaración de límites |
| Investigador del curso | Revisar resultados reproducibles | JSON precalculados intactos y pruebas sin dependencias |

### 2.5 Alcance y exclusiones

El sitio no conecta un bróker, no ejecuta órdenes reales ni promete rentabilidad. Tampoco convierte divisas al cambiar de idioma: la cantidad y la moneda (USD) se conservan y solo cambia el formato. Los algoritmos evolutivos y el entrenamiento no se ejecutan en el navegador; se visualizan resultados precalculados.

## 3. Arquitectura del sistema

El sistema es una aplicación estática de una sola página por módulo. No existe un backend propio: el servidor solo entrega archivos y los datos viajan como JSON. La tabla siguiente resume los componentes.

| Capa | Archivos | Responsabilidad |
|---|---|---|
| Presentación | 14 archivos HTML en la raíz | Estructura semántica, enlaces, formularios y regiones ARIA |
| Estilos | `css/styles.css` | Sistema visual, tema claro/oscuro, propiedades lógicas, estados y adaptación a 375 px |
| Núcleo compartido | `js/common.js`, `js/ui.js` | Navegación única, aviso, tema, estados de carga/vacío/error, diálogo de confirmación |
| Internacionalización | `js/i18n.js`, `js/format.js`, `locales/*.json` | Carga de recursos, `lang`/`dir`, `Intl.NumberFormat`, `DateTimeFormat`, `PluralRules`, `Collator` |
| Módulos | `js/modules/*.js` | Clasificación, regresión, optimizador, portafolios y backtesting |
| Datos | `data/*.json` (13 archivos) | Universo, precios, OHLCV, correlaciones, modelos, carteras y backtesting |
| Servicios externos | `js/quotes.js` | Cotizaciones de Twelve Data y Binance con manejo de error y tiempo de espera |
| Persistencia local | `localStorage` / `sessionStorage` | Idioma, tema, zona horaria, watchlist, cartera y órdenes; la clave de cotizaciones vive solo en la sesión |

El flujo de una vista típica es: el HTML carga el núcleo, `i18n.js` resuelve el locale guardado y aplica `lang`/`dir`; el módulo solicita sus JSON con `fetch`, muestra esqueletos de carga y, si la petición falla, presenta un estado de error con reintento. Los gráficos se dibujan con ECharts 5.5.1 desde un CDN y cada gráfico tiene una tabla alternativa accesible.

La publicación se resolvió como sitio estático: al no existir `package.json` ni compilación, el repositorio se sirve tal cual desde la raíz. Esta decisión reduce la superficie de fallos y permite que cualquier evaluador abra la URL sin instalar dependencias.

## 4. Frontend: módulos e interfaz

### 4.1 Inventario de pantallas

| Pantalla | Contenido principal | Evidencia |
|---|---|---|
| `index.html` | Dashboard, universo de 26 activos, velas, volumen, detalle de activo y comparador | Capturas 1 y 2 |
| `watchlist.html` | Alertas con plural y hora local, historial y minigráficos con tabla alternativa | Captura de anexo |
| `trading.html` | Orden simulada, validaciones, confirmación e historial de órdenes | Captura 8 |
| `leaderboard.html` | Ranking de la liga con la posición del usuario | Captura de anexo |
| `clasificacion.html` | Mapa de calor 26 × 18 (468 celdas), consenso y métricas | Captura 3 |
| `regresion.html` | Historia, 30 sesiones proyectadas, mediana y banda p10–p90 | Captura 4 |
| `optimizador.html` | Markowitz, NSGA-II y NSGA-III con selección por teclado | Captura 5 |
| `portafolios.html` | Tres niveles de riesgo, pesos, razones y envío a Trading | Captura 6 |
| `backtesting.html` | Curvas base 100, drawdown, métricas y rebalanceos | Captura 7 |
| `perfil.html` | Datos del usuario y preferencias | Anexo |
| `configuracion.html` | Idioma, zona horaria y tema persistentes | Anexo |
| `ayuda.html` | Pautas IHC y guía de uso | Captura 12 |
| `acerca.html` | Alcance, licencia y uso de IA | Anexo |
| `medicion.html` | Medición de truncados/desbordes y exportación CSV | Captura 9 |

![Figura 1. Dashboard en español de Perú a 1280 px, con velas, volumen y el panel de cotización externa.](../capturas/index-es-PE-1280.png)

### 4.2 Estados y retroalimentación

Cada módulo implementa tres estados: carga con esqueletos (`UI.loading`), vacío con un mensaje localizado (`UI.empty`) y error con acción de reintento (`UI.error`, además del manejador global de `common.js`). Las acciones destructivas o irreversibles, como enviar una orden simulada, usan un diálogo con foco atrapado, cierre con `Escape` y retorno del foco al control de origen.

### 4.3 Tema, teclado y móvil

El tema claro/oscuro se guarda en `localStorage` y se aplica antes del primer pintado para evitar destellos. La navegación completa es posible con teclado: enlace «Saltar al contenido», `:focus-visible` en todos los controles, tablas ordenables con `Enter` y `Espacio`, y selección de puntos del optimizador con las flechas. A 375 px ninguna página genera desplazamiento horizontal, comprobado en los seis locales.

![Figura 2. Dashboard en árabe de Egipto a 375 px: dirección RTL, navegación y tarjetas sin desborde.](../capturas/index-ar-EG-375.png)

## 5. Backend, servicios y datos

### 5.1 Datos sintéticos precalculados

Los 13 archivos de `data/` se leen, no se generan ni se modifican. Contienen un universo de 26 activos, 504 sesiones de precio, 120 sesiones OHLCV, la matriz de correlación y covarianza, los resultados de 18 clasificadores y 18 regresores, los frentes del optimizador, tres niveles de cartera, el backtesting y los datos de demostración de dashboard, watchlist y leaderboard. El archivo `13_patrones_y_parametros.json` declara la semilla, la fecha de ancla y qué campos son reales y cuáles sintéticos.

### 5.2 Servicios de cotización

Twelve Data entrega cotizaciones de acciones y ETF mediante una clave que el visitante escribe en el Dashboard. La clave y las últimas respuestas se guardan en `sessionStorage` y se envían directamente al proveedor; no se incluyen en el repositorio ni en variables de entorno, porque cualquier variable de un sitio estático sería visible. Binance, mediante `data-api.binance.vision`, ofrece una consulta pública de criptomonedas en pares USDT sin clave.

Ambos adaptadores validan la respuesta, aplican un tiempo de espera, distinguen errores de red de errores del proveedor y no sustituyen un fallo con precios inventados. Cuando una cotización falta, Trading oculta la valoración total en lugar de calcularla con datos incompletos.

### 5.3 Integridad

La prueba `tests/data-integrity.cjs` verifica dimensiones, clases permitidas, límites de pesos y coherencia de curvas. La clasificación es estrictamente binaria: las salidas son `SUBE` o `BAJA`, sin estados neutros. En el backtesting, la comparación entre la mediana final y el retorno redondeado no cumple la tolerancia de ±0,01 en META, MSFT y SPY, con una desviación máxima de 0,021411 atribuible al redondeo del JSON original; los datos se conservan intactos y la diferencia se documenta.

## 6. Modelos simulados y resultados

### 6.1 Clasificación

Dieciocho modelos (11 de aprendizaje automático y 7 de aprendizaje profundo) emiten una señal binaria por activo. La interfaz muestra el mapa de calor de 26 activos por 18 modelos, el consenso y métricas de exactitud, precisión, recall, F1, AUC y matriz de confusión. La exactitud se mantiene en el rango honesto del 52–58 %, coherente con un problema financiero real y sin inflar resultados.

![Figura 3. Clasificación binaria: 468 celdas con color, símbolo y signo; el consenso y las métricas acompañan la lectura.](../capturas/clasificacion-es-PE-1280.png)

### 6.2 Regresión

Dieciocho regresores proyectan 30 sesiones por activo. La vista combina la historia reciente con la mediana del ensamble y una banda p10–p90, de modo que ninguna predicción aparece como una cifra única. El selector de activo y de familia (ML/DL) actualiza el gráfico y una tabla alternativa con los mismos valores.

![Figura 4. Regresión a 30 sesiones con banda p10–p90 y tabla alternativa.](../capturas/regresion-es-PE-1280.png)

### 6.3 Optimizador

El módulo presenta 170 puntos distribuidos en los frentes de Markowitz (universo completo y elegibles), NSGA-II (dos objetivos) y NSGA-III (tres objetivos, con color por CVaR). Al seleccionar un punto se muestran pesos y métricas; los pesos suman 1 con tolerancia ±0,02 y ningún activo supera el 25 %. El navegador no recalcula la frontera.

![Figura 5. Optimizador con los tres frentes y panel de pesos y métricas.](../capturas/optimizador-es-PE-1280.png)

### 6.4 Portafolios

Tres niveles —Conservador, Moderado y Agresivo— se comparan con dona de composición, pesos y una razón por activo. El botón «Llevar a Trading» comparte el estado con el módulo de operación. Los valores reproducen el archivo `08_portafolios_3_niveles_riesgo.json` sin alteraciones.

![Figura 6. Portafolios en tres niveles con composición y razones por activo.](../capturas/portafolios-es-PE-1280.png)

### 6.5 Backtesting

El backtesting usa un método walk-forward mensual con ventana de 126 sesiones, filtro de momentum a 63 sesiones, comisión de 5 pb sobre el turnover y 252 sesiones. Los resultados se muestran tal como vienen, incluso cuando son desfavorables:

| Cartera | Retorno total | CAGR | Volatilidad anual | Sharpe | Máx. drawdown |
|---|---|---|---|---|---|
| Conservador | −4,10 % | −4,10 % | 14,67 % | −0,552 | −12,43 % |
| Moderado | −6,19 % | −6,19 % | 21,97 % | −0,464 | −14,54 % |
| Agresivo | −16,51 % | −16,51 % | 22,95 % | −0,894 | −19,30 % |
| SPY | 15,09 % | 15,09 % | 15,71 % | 0,706 | −9,83 % |
| QQQ | 25,70 % | 25,70 % | 21,59 % | 1,005 | −14,89 % |
| EPU | 28,97 % | 28,97 % | 27,94 % | 0,894 | −17,23 % |
| Igual ponderado (1/N) | 14,87 % | 14,87 % | 17,11 % | 0,635 | −10,10 % |

Las tres carteras simuladas pierden dinero y quedan por debajo de todos los referentes. La interpretación de la interfaz se genera a partir de estas métricas y no oculta el resultado: un backtesting que solo muestra casos favorables no sería creíble.

![Figura 7. Backtesting: curvas base 100, drawdown y referencias SPY, QQQ, EPU y 1/N.](../capturas/backtesting-es-PE-1280.png)

## 7. Internacionalización, RTL y formatos

### 7.1 Recursos y selector

Existen seis recursos: `es-PE`, `en-US`, `ar-EG`, `ja-JP`, `qu-PE` y `pseudo`. El selector muestra endónimos (Español (Perú), English (US), العربية (مصر), 日本語, Runasimi) y no usa banderas, porque la bandera representa un país y no una lengua. Árabe, japonés y quechua llevan el aviso visible de «Traducción en borrador».

### 7.2 Dirección y CSS lógico

Al activar `ar-EG`, el documento actualiza `lang="ar-EG"` y `dir="rtl"`. Los estilos usan propiedades lógicas (`margin-inline`, `padding-inline`, `inset-inline`, `text-align: start`) y evitan `left`/`right`, de modo que la interfaz se refleja sin duplicar hojas de estilo. Los iconos direccionales y los gráficos respetan la lectura de derecha a izquierda.

### 7.3 Formatos con Intl

- Números y porcentajes: `Intl.NumberFormat` con el locale activo.
- Fechas y horas: `Intl.DateTimeFormat` con la zona horaria elegida en Configuración.
- Plurales: `Intl.PluralRules` para las alertas de la watchlist.
- Orden alfabético: `Intl.Collator` en las listas y tablas ordenables.

La regla de divisa es explícita: al cambiar de idioma se modifica el formato, nunca la cantidad ni la moneda. Un valor en USD sigue siendo el mismo monto en USD en los seis locales.

![Figura 8. Trading simulado: validación, confirmación e historial; los importes conservan la divisa.](../capturas/trading-es-PE-1280.png)

### 7.4 Pseudolocalización

El locale `pseudo` alarga las cadenas y las rodea de marcas para exponer truncados y anchos rígidos antes de traducir. Es una herramienta de prueba, no un idioma de producción, y se usa junto con la medición automatizada.

## 8. Medición de truncados y desbordes

### 8.1 Método

La página `medicion.html` recorre una página y un ancho seleccionados, compara `scrollWidth` con `clientWidth` en cada elemento visible y registra el resultado en un CSV rotulado `PRUEBA_TECNICA_BOT`. La medición se ejecutó en español y árabe a 375 px sobre las 13 páginas del sitio.

### 8.2 Resultados de la medición automatizada

- 26 archivos CSV (13 páginas × 2 locales) y 817 elementos medidos, además del documento.
- Cero elementos con desborde horizontal en el estado final.
- El ancho del enlace «Saltar al contenido» creció de 156 a 207 px tras la corrección de espaciado, sin generar desborde.

### 8.3 Auditoría antes/después

La auditoría del kit comparó una versión A (antes de las correcciones) con una versión B (después), en cinco locales y con y sin pseudolocalización:

| Métrica | Versión A | Versión B |
|---|---|---|
| Truncados por locale | 5 (4 en árabe sin pseudo) | 0 |
| Desbordes horizontales | 0 | 0 |
| Fechas escritas a mano | 1 | 0 |
| Cantidades de dinero escritas a mano | 8 | 0 en es-PE y ar-EG; 7 en en-US y ja-JP |
| `lang` correcto | No en en-US, ja-JP, qu-PE y ar-EG | Sí en los cinco locales |
| `dir` correcto | No en ar-EG | Sí en los cinco locales |

La tabla conserva los dos casos que no llegan a cero: las versiones en inglés y japonés mantienen siete marcas de dinero fijo, que se documentan como pendientes en lugar de declararse resueltas. La comparación «antes» se sustenta en los registros A/B y, desde la Semana 14, también en capturas del commit de partida (`26d3d60`) para el dashboard en español y en árabe RTL, clasificación y optimizador; las parejas se guardan en `docs/../capturas/antes/` y `docs/../capturas/` y se reproducen con `tests/capturas_antes.py` y `tests/capturas_despues.py`.

![Figura 9. Página de medición: selección de página y ancho, resultados y exportación CSV.](../capturas/medicion-es-PE-1280.png)

### 8.4 Experimento de formatos con personas

Se aplicó un experimento intra-sujeto con cinco participantes y ocho ítems (cuatro numéricos y cuatro financieros), contrabalanceado en dos órdenes. Se obtuvieron 80 respuestas:

| Formato | Respuestas | Aciertos | Exactitud | Mediana de tiempo |
|---|---|---|---|---|
| A | 40 | 33 | 82,5 % | 1,71 s |
| B | 40 | 31 | 77,5 % | 2,31 s |

El formato A fue más exacto y más rápido en la mediana, pero la diferencia no es concluyente: la muestra es pequeña, hubo un tiempo atípico de 217 s y el orden de los bloques pudo introducir aprendizaje. El informe no afirma superioridad estadística; recomienda repetir el experimento con más participantes y un protocolo documentado.

## 9. Pruebas, accesibilidad y publicación

### 9.1 Pruebas sin dependencias

Diez scripts de Node verifican referencias y sintaxis, disponibilidad de 15 páginas y 13 JSON por HTTP local, registro de páginas, navegación, service worker, manifiesto y paridad de locales, invariantes de los datos, plurales y dirección, adaptadores de cotización con respuestas controladas, validación y cancelación de órdenes, y componentes de interfaz. Todos se ejecutan con `node tests/<archivo>.cjs`.

### 9.2 Pruebas de navegador

`tests/browser-check.cjs` recorrió las 15 páginas a 1280 y 375 px en español y árabe, las 15 páginas a 375 px en inglés, japonés, quechua y pseudolocalización, y el tema oscuro en español y árabe. También se comprobaron el primer foco, las etiquetas de controles, los encabezados de tabla, los nombres de gráficos, el foco del diálogo y la persistencia del tema. `tests/smoke.spec.js` quedó preparado pero no se ejecutó porque requiere `@playwright/test`.

### 9.3 Accesibilidad

La interfaz incluye enlace «Saltar al contenido», foco visible, etiquetas asociadas, `scope` en encabezados de tabla, texto alternativo y tabla de datos para cada gráfico, y contraste medido en las referencias por encima de 6,7:1. La revisión completa de contraste y de todos los estados interactivos sigue pendiente y se declara como limitación; no se afirma conformidad WCAG 2.2 AA total.

![Figura 10. Tema oscuro del Dashboard: el contraste se conserva y las series mantienen su codificación.](../capturas/index-es-PE-1280-dark.png)

### 9.4 Publicación

El sitio se publica como proyecto estático. El despliegue se realiza importando el repositorio en Vercel con el preset «Other», sin comando de compilación y con la raíz como directorio de salida; cada cambio en `main` genera una nueva versión. El archivo `.vercelignore` excluye del sitio los documentos internos y las pruebas, que permanecen en GitHub como evidencia.

## 10. Lecciones aprendidas, limitaciones y trabajo futuro

### 10.1 Lecciones

1. **La incertidumbre es parte del diseño.** Mostrar una banda p10–p90 o una probabilidad cambia la lectura de una predicción y reduce la falsa precisión.
2. **La i18n se diseña, no se traduce al final.** El uso de propiedades lógicas y anchos flexibles evitó duplicar estilos para RTL y redujo los truncados a cero en la medición.
3. **La honestidad se demuestra con datos incómodos.** Publicar un backtesting con retornos negativos y una exactitud de 52–58 % es más creíble que presentar resultados perfectos.
4. **La medición automatizada no sustituye la revisión humana.** Detecta desbordes por ancho, pero no truncados visuales, contraste ni calidad de traducción.

### 10.2 Limitaciones

- Las traducciones de árabe, japonés y quechua son borradores sin revisión de hablantes competentes.
- Los estados de carga, vacío y error existen, pero no se capturaron todos en cada pantalla.
- La auditoría de contraste y la navegación por teclado no cubren todavía todos los estados dinámicos.
- La muestra del experimento de formatos es de cinco personas.
- Las cotizaciones externas dependen de la red, del plan gratuito y de la región; la clave personal no se verificó en un navegador real.

### 10.3 Trabajo futuro

Completar la revisión de traducciones y de accesibilidad, ampliar la muestra del experimento, añadir capturas de estados interactivos y registrar una prueba con clave personal. En el plano técnico, queda automatizar la medición en integración continua y añadir pruebas de regresión visual.

## Referencias

Cancho-Rodríguez, E. D. (2026). *Especificaciones del Trabajo Grupal — Semana 13: Prototipo IHC de Interfaz del Sistema Web Investing AI internacionalizado y completo*. Curso IHC 202W0606.

Cancho-Rodríguez, E. D. (2026). *Especificaciones técnicas de los módulos base S13 y kit de internacionalización*. Material del curso.

Apache Software Foundation. (2024). *Apache ECharts* (versión 5.5.1) [Software]. https://echarts.apache.org

Mozilla Foundation. (2026). *Intl* — JavaScript reference. MDN Web Docs. https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Intl

Twelve Data. (2026). *API documentation*. https://twelvedata.com/docs

Binance. (2026). *Public market data API*. https://data-api.binance.vision

World Wide Web Consortium. (2023). *Web Content Accessibility Guidelines (WCAG) 2.2*. https://www.w3.org/TR/WCAG22/

## Anexo A. Inventario del repositorio

| Elemento | Cantidad / detalle |
|---|---|
| Páginas HTML | 15 (10 módulos, 4 de soporte y la página de medición) |
| Archivos de datos | 13 JSON en `data/`, sin modificar |
| Locales | 6 (`es-PE`, `en-US`, `ar-EG`, `ja-JP`, `qu-PE`, `pseudo`) |
| Capturas | 28 imágenes en `docs/../capturas/` (14 en español a 1280 px, 14 en árabe a 375 px, más variantes oscuras) |
| Mediciones | 26 CSV en `docs/../i18n/mediciones/` |
| Pruebas | 10 scripts Node, 1 recorrido de navegador y 1 especificación Playwright preparada |

## Anexo B. Índice de capturas

| Figura | Archivo | Descripción |
|---|---|---|
| 1 | `index-es-PE-1280.png` | Dashboard en español a 1280 px |
| 2 | `index-ar-EG-375.png` | Dashboard en árabe a 375 px (RTL) |
| 3 | `clasificacion-es-PE-1280.png` | Mapa de calor 26 × 18 |
| 4 | `regresion-es-PE-1280.png` | Proyección con banda p10–p90 |
| 5 | `optimizador-es-PE-1280.png` | Frentes de Markowitz y NSGA |
| 6 | `portafolios-es-PE-1280.png` | Tres niveles de cartera |
| 7 | `backtesting-es-PE-1280.png` | Curvas, drawdown y referencias |
| 8 | `trading-es-PE-1280.png` | Orden simulada e historial |
| 9 | `medicion-es-PE-1280.png` | Medición y exportación CSV |
| 10 | `index-es-PE-1280-dark.png` | Dashboard en tema oscuro |
| 11 | `clasificacion-ar-EG-375.png` | Clasificación en árabe a 375 px |
| 12 | `ayuda-es-PE-1280.png` | Pautas IHC documentadas en la ayuda |

Las capturas restantes (watchlist, leaderboard, perfil, configuración, acerca y sus variantes en árabe) están disponibles en `docs/../capturas/`.

![Figura 11. Clasificación en árabe de Egipto a 375 px: mapa de calor y consenso en dirección RTL.](../capturas/clasificacion-ar-EG-375.png)

![Figura 12. Pantalla de ayuda con las pautas IHC documentadas para el usuario.](../capturas/ayuda-es-PE-1280.png)

## Anexo C. Declaración de uso de IA y de datos reales y sintéticos

**Uso de IA.** Parte del código y de la redacción se elaboró con asistencia de IA generativa. El equipo revisó, ejecutó y verificó el contenido; las pruebas y los resultados se reportan con sus límites. Los prompts utilizados se documentan en `PROMPTS_USADOS.md`.

**Qué es real.** La fecha de ancla de los precios, la volatilidad, la beta y la correlación estimadas, y las cotizaciones externas que el visitante solicita a Twelve Data o Binance en el momento de la consulta.

**Qué es sintético.** El histórico de precios, los 18 clasificadores, los 18 regresores, los frentes del optimizador, las tres carteras, el backtesting, la watchlist de demostración, el ranking y las órdenes simuladas.

**Advertencia.** Los datos sintéticos y los resultados simulados no constituyen asesoría de inversión. Las cifras del backtesting, incluidas las pérdidas, se muestran sin alteración.


\pagebreak

# 11. Extensión de Semana 14: Modelo conceptual, comportamiento web, rendimiento percibido y PWA

Esta sección documenta la continuación y extensión del sistema **Ernesto Investing AI** para los requisitos de la Semana 14 (`W14.T14.v2P`): explicitación del modelo conceptual, comportamiento web con `History API`, optimización del rendimiento percibido (CLS/LCP), aceleradores inclusivos y soporte PWA.

## 11.1 Modelo conceptual y tabla de objetos

El diagrama de clases del modelo conceptual se elaboró en PlantUML con cuerpos blancos ([S14_UML_clases.puml](../modelo-conceptual/S14_UML_clases.puml)) junto con los diagramas complementarios de componentes, navegación, orden, actividades y casos de uso en [`../uml/README.md`](../uml/README.md).

![Figura 13. Diagrama de clases del modelo conceptual de Ernesto Investing AI (cuerpos blancos)](../modelo-conceptual/S14_UML_clases.png)

| Objeto | Atributos principales | Operaciones clave | Relaciones |
|---|---|---|---|
| `Activo` | `ticker`, `nombre`, `grupo`, `precio_actual`, `variacion_1d_pct`, `volatilidad_anual` | `verDetalle()`, `compararCon(otro)` | Posee `*` `SeriePrecio`; evaluado por 18 `ClasificadorTendencia` y 18 `RegresorPrecio`. |
| `SeriePrecio` | `fecha`, `apertura`, `maximo`, `minimo`, `cierre`, `volumen` | `filtrarRango(sesiones)` | Pertenece a `1` `Activo`. |
| `ClasificadorTendencia` | `modelo`, `familia`, `probabilidad_sube`, `senal` (`SUBE`/`BAJA`), `exactitud`, `auc` | `obtenerConsenso()`, `verFichaModelo()` | Evalúa a `1` `Activo`; leído por `Recomendacion`. |
| `RegresorPrecio` | `modelo`, `familia`, `horizonte_sesiones` (30), `mediana`, `banda_p10`, `banda_p90`, `retorno_proyectado_pct` | `proyectar30Sesiones()` | Proyecta `1` `Activo`; leído por `Recomendacion`. |
| `Recomendacion` | `regla`, `estado_senal` (`ALINEADA`/`CONFLICTO`), `decision` | `evaluar()`, `aceptar()`, `descartar()`, `deshacer()` | Depende de `ClasificadorTendencia` y `RegresorPrecio` sobre `1` `Activo`. |
| `FronteraOptimizacion` / `PortafolioModelo` | `metodo` (`Markowitz`, `NSGA-II`, `NSGA-III`), `nivel`, `pesos`, `sharpe`, `cvar_95` | `seleccionarPunto()`, `enviarATrading()` | Origina carteras modelo evaluadas en `Backtest`. |
| `Watchlist` / `AlertaPrecio` | `tickers`, `id`, `tipo`, `umbral`, `estado`, `fecha_local` | `agregar()`, `quitar()`, `deshacer()`, `crear()`, `editar()`, `eliminar()` | Vigila `*` `Activo` y dispara alertas locales. |
| `OrdenSimulada` | `id`, `lado`, `cantidad`, `precio_referencia`, `simulada` | `confirmar()`, `cancelar()` | Opera sobre `1` `Activo` (sin ejecución real). |
| `PreferenciasUsuario` | `idioma`, `zona_horaria`, `tema` | `aplicarURL()`, `persistirLocalStorage()` | Personaliza las vistas y `localStorage`. |

## 11.2 Glosario de un rótulo por concepto

Para eliminar ambigüedades entre módulos, menús, botones, ayuda y archivos de idioma (`locales/*.json`), se unificó un rótulo único por concepto, resolviendo explícitamente el caso de la línea base (`30 días` frente a `30 sesiones`):

| Concepto | Rótulo unificado | Términos descartados | Dónde se aplica |
|---|---|---|---|
| Horizonte de proyección | `30 sesiones` | `30 días`, `1 mes` | `regresion.html`, `recomendaciones.html`, `locales/*.json`, `ayuda.html` |
| Dirección del clasificador | `SUBE` / `BAJA` | `NEUTRO`, `HOLD`, `MANTENER` | `clasificacion.html`, `recomendaciones.html`, `locales/*.json` |
| Cartera de referencia | `Portafolio` | `Cesta`, `Cartera modelo` (en botones) | Menú superior, `portafolios.html`, `trading.html` |
| Lista de seguimiento | `Watchlist` | `Favoritos`, `Seguimiento` | Menú superior, `watchlist.html`, atajo `S` |
| Ejecución de órdenes | `Trading simulado` | `Orden real`, `Compra en vivo` | Menú superior, `trading.html`, avisos permanentes |

## 11.3 Matriz de los tres modelos de Norman

En cumplimiento de la regla de integridad `G.10` y conforme a [pruebas_personas_w14.md](../pruebas-personas.md), no se realizaron pruebas con participantes humanos en Semana 14, por lo que la columna del **modelo mental** se declara explícitamente como **`sin evidencia`**:

| Concepto | Modelo de diseño (sistema) | Imagen del sistema (interfaz) | Modelo mental (usuario) |
|---|---|---|---|
| Horizonte a 30 sesiones | Arreglo de 30 pasos bursátiles hábiles (`06_regresion_precios_30d.json`) | Etiqueta unificada `30 sesiones`, eje con pasos `1..30` y banda `p10–p90` | `sin evidencia` |
| Clasificación binaria | Probabilidad `P(sube)` de 18 modelos umbralizada en `SUBE` o `BAJA` | Celda con color + símbolo (`▲`/`▼`) + texto `SUBE`/`BAJA` y ficha del modelo | `sin evidencia` |
| Recomendación y conflicto | Regla explícita que compara consenso binario con el signo del retorno mediano | Tarjeta con insignia `Alineada` o `En conflicto`, botones `Aceptar`/`Descartar` y `Deshacer` | `sin evidencia` |
| Estado en la URL | Parámetros de consulta sincronizados vía `History API` (`js/router.js`) | Barra de direcciones con `?ticker=`, `?asset=`, `?family=`, `?signal=`, migas y `title` único | `sin evidencia` |
| Persistencia simulada | Almacenamiento local del navegador (`localStorage`) + caché de cascarón (`sw.js`) | Pantalla `Acerca de` declara almacenamiento local; aviso offline indica fecha de corte | `sin evidencia` |

## 11.4 Comportamiento web, aceleradores y PWA

- **URL e historial (`js/router.js`):** Estado en la URL para activo, módulo y filtros en Dashboard (`?ticker=`, `?group=`), Clasificación (`?asset=`, `?family=`, `?model=`), Regresión (`?asset=`, `?family=`), Optimizador (`?method=`, `?point=`), Portafolios (`?level=`), Watchlist (`?asset=`) y Recomendaciones (`?signal=`, `?group=`). Soporta `Atrás`/`Adelante`, recarga directa, enlace compartido, `title` único por vista, migas de pan y recuperación automática de parámetros inválidos mediante `history.replaceState`.
- **Aceleradores inclusivos (`js/ui.js`, `js/common.js`):**
  1. **Deshacer (`Ctrl+Z`):** combinado con botón visible `Deshacer` en los avisos flotantes (`toast`) al aceptar/descartar recomendaciones o quitar elementos de Watchlist.
  2. **Atajos de teclado (`?` para ayuda de atajos, `S` para seguir activo, `Esc` para cerrar diálogos) y menú contextual accesible:** replicado con botón visible `⋯` en filas de Watchlist y tarjetas, operable con teclado y con un solo puntero.
- **PWA (bonificación):** Manifiesto (`manifest.webmanifest`), tres íconos (`icons/`), registro de Service Worker (`sw.js`) con caché del cascarón y aviso visible sin conexión que advierte sobre posible desactualización de datos y muestra la fecha de corte.

## 11.5 Mediciones de rendimiento percibido (CLS, LCP y desborde)

Se midió el sistema en Microsoft Edge headless (3 repeticiones por página en `390 px` y `1366 px`, mediana; más verificación de desborde en `360`, `768` y `1366 px`) antes y después de las correcciones de estabilidad visual (`i18n-pending` en `js/i18n.js`/`js/common.js` para evitar el primer pintado con textos vacíos y reservas `min-block-size` en `css/styles.css` para contenedores cargados desde JSON).

![Figura 14. Comparativo de CLS antes vs después por página en Ernesto Investing AI](../rendimiento/w14/cls_antes_despues.png)

| Página (peores casos iniciales) | Ancho (px) | CLS antes | CLS después | Desborde 360 / 768 / 1366 px |
|---|---|---|---|---|
| `clasificacion.html` | 390 | 1.5430 | **0.0410** | 0 / 0 / 0 |
| `portafolios.html` | 390 | 1.4660 | **0.0000** | 0 / 0 / 0 |
| `regresion.html` | 390 | 1.2259 | **0.0025** | 0 / 0 / 0 |
| `index.html` | 390 | 1.0592 | **0.0014** | 0 / 0 / 0 |
| `clasificacion.html` | 1366 | 0.8853 | **0.0634** | 0 / 0 / 0 |
| `optimizador.html` (máximo final) | 390 | 0.8588 | **0.0995** | 0 / 0 / 0 |
| `ayuda.html` | 390 | 0.8445 | **0.0000** | 0 / 0 / 0 |

Las **30 filas** página × ancho (15 páginas en dos anchos) cumplen la meta **CLS ≤ 0,10**: la mediana global baja de `0,5527` a `0,0144`, el máximo final es `0,0995` en `optimizador.html` a `390 px` y siete páginas quedan en `0,0000`. El LCP mediano pasa de `204` a `126 ms` (máximo de `284 ms` en `acerca.html`), sin regresión atribuible a la carga diferida de ECharts, y el desborde horizontal es **0 px** en `360`, `768` y `1366 px`, incluido RTL a `375 px`. Las 22 rutas y comportamientos de historial verificados pasan en su totalidad. El análisis reproducible y los datos completos residen en `docs/../rendimiento/w14/comparativo_antes_despues.csv`, `resumen_por_pagina.csv`, `rutas.csv`, `causas_cls.csv` y `analisis_w14.ipynb`.

**Verificación funcional W14 (`PRUEBA_TECNICA_BOT`):** `tests/check_w14.py` ejecutado sobre las 15 páginas tras los últimos cambios con **84 comprobaciones y 0 fallos**.

\pagebreak

# 12. Cierre de Semana 15: despliegue, evaluación de Trading y sustentación

Esta sección documenta el cierre del proyecto para la Semana 15 (`W15.T15.v3`): puesta en producción, evaluación de un módulo con mejora medible, extensión propia, QA automatizado y preparación de la sustentación. Se distingue lo verificado de lo pendiente y no se atribuyen resultados de Actions, video o participantes que no existan en el repositorio.

## 12.1 Entregables y despliegue

- **Sitio en producción (Vercel):** <https://proyecto-final-de-ihc.vercel.app/> respondió HTTP 200 el 11 de diciembre de 2026 para `index.html`, `trading.html`, `recomendaciones.html` y `data/05_clasificadores_binarios.json`.
- **GitHub Pages:** `.github/workflows/pages.yml` define QA, empaquetado del sitio estático y publicación con `actions/deploy-pages`. La URL esperada es <https://xjosxx.github.io/Proyecto-IHC/>; la ejecución remota no se pudo comprobar desde este entorno y por eso **no se declara publicada**.
- **GitHub Actions:** `qa.yml` ejecuta las pruebas en cada `push` y `pull_request` a `main`; `actualizar-datos-reales.yml` consulta una cotización de Binance y deja un artefacto sin modificar `data/*.json`.
- **Integridad del paquete:** `Semana_15/`, `Tarea_DOcs/`, `docs/`, `tests/`, `.github/`, `pipeline/` y `data_real/` quedan fuera del sitio publicado mediante `.vercelignore`; los datos y `figma-src/` no se modificaron.
- **Documentación:** el README incluye integrantes, enlaces, módulos, ejecución local, pruebas, publicación, secretos y licencia. El PPT y este informe se generan desde fuentes Markdown reproducibles.

## 12.2 Evaluación y mejora del módulo Trading

Se aplicó una inspección heurística de Nielsen sobre el código y los formatos del módulo, con énfasis en **consistencia y estándares** y **adaptación al contexto**. El hallazgo S15-01 (severidad 2) fue que el estado de la cotización, la fecha de las posiciones y el historial mostraban el texto crudo del proveedor (`YYYY-MM-DD HH:mm:ss`) sin aplicar el idioma ni la zona horaria elegida en Configuración.

| Elemento | Detalle |
|---|---|
| Hallazgo | S15-01, Trading, severidad 2 |
| Evidencia inicial | `#quote-status`, `#tb`, `#orders` y `#live-result` con `2026-12-11 14:30:00` y `America/New_York` |
| Corrección | `fmt.datetime(valor, zonaOrigen)` en `js/format.js`; zona de origen persistida en `js/modules/trading.js` y `js/quotes.js` |
| Resultado esperado | Fecha localizada en el idioma activo y hora convertida a la zona elegida (`America/Lima`) |

La comparación A/B se hizo en navegador con una respuesta controlada de Twelve Data, sin usar la red ni claves reales. Se contaron cuatro defectos por caso: fecha cruda, zona elegida ausente, fecha no localizada y repetición del texto crudo en el historial.

| Caso | Antes | Después |
|---|---:|---:|
| Estado de la cotización | 3 defectos | 0 defectos |
| Historial de la orden | 2 defectos | 0 defectos |
| **Total** | **5** | **0** |

![Figura 15. Trading antes del ajuste: la cotización y el historial muestran la fecha cruda del proveedor.](../capturas/s15/trading_antes.png)

![Figura 16. Trading después del ajuste: fecha localizada y hora convertida a la zona elegida.](../capturas/s15/trading_despues.png)

El rendimiento se midió con tres repeticiones por ancho, Microsoft Edge 158.0.4370.61 headless y servidor HTTP local. El cambio no introduce una regresión: el CLS se mantiene en `0,04482` a 390 px y `0,03799` a 1366 px; el LCP mediano pasa de 112 a 120 ms a 390 px y de 112 a 116 ms a 1366 px; el desborde horizontal es 0 px en 360, 768 y 1366 px. Estas diferencias de milisegundos son ruido de laboratorio y no se presentan como una optimización. La evidencia completa está en `docs/evaluacion/resultados_mediciones_s15.md`, `docs/rendimiento/mediciones_s15_trading.csv` y `docs/rendimiento/`.

## 12.3 Extensión propia: módulo de Recomendaciones

La extensión del equipo es `recomendaciones.html`, apoyada en `js/modules/recomendaciones.js`. Combina dos resultados precalculados: el consenso binario de los 18 clasificadores (`05_clasificadores_binarios.json`) y el retorno mediano a 30 sesiones de los 18 regresores (`06_regresores_precio_30d.json`). La regla se declara en la interfaz y produce tres estados observables: **alineada**, **en conflicto** y **pendiente**.

El módulo permite filtrar por grupo y estado, aceptar o descartar una recomendación, deshacer la última decisión y conservar el estado en `localStorage`. No calcula modelos en el navegador ni introduce una tercera clase: la señal sigue siendo `SUBE` o `BAJA`, con color, símbolo (`▲`/`▼`), signo y texto. El estado se comparte con el resto del sitio mediante las utilidades de `js/common.js`.

## 12.4 QA, reproducibilidad y accesibilidad

El repositorio incorpora diez pruebas Node sin dependencias externas y un recorrido de navegador opcional. La tabla resume su cobertura.

| Prueba | Qué verifica |
|---|---|
| `tests/static-check.cjs` | Referencias, scripts inline y JSON válidos en las 15 páginas |
| `tests/site.test.cjs` | Registro de páginas, navegación única, service worker, manifiesto y paridad de locales |
| `tests/http-check.cjs` | 15 páginas y 13 JSON servidos por HTTP local |
| `tests/data-integrity.cjs` | 18 clasificadores binarios, 30 sesiones, pesos y curvas de backtesting |
| `tests/i18n.test.cjs` | Interpolación, plurales, RTL y pseudolocalización |
| `tests/format.test.cjs` | Zona de origen, cambio de horario de verano y formatos `Intl` |
| `tests/quotes.test.cjs` y `quotes-ui.test.cjs` | Adaptador de cotizaciones, errores y respuestas tardías |
| `tests/trading.test.cjs` | Validación, cancelación, orden simulada y cambio de activo |
| `tests/ui.test.cjs` | Foco, descripción y cierre por teclado del diálogo |
| `tests/data-real-pipeline.test.cjs` | Contrato del snapshot externo de Binance |

La página `medicion.html` permite repetir la detección de truncados y desbordes con exportación CSV. La accesibilidad mantiene enlace «Saltar al contenido», foco visible, etiquetas, `scope` en tablas, alternativa tabular para cada gráfico y contraste medido en las referencias por encima de 6,7:1. No se afirma conformidad WCAG 2.2 AA global: la auditoría de todos los estados dinámicos y de contraste sigue pendiente.

## 12.5 Aplicación de los temas del curso (F.4.5)

| Tema | Aporte visible en el proyecto | Evidencia |
|---|---|---|
| T03–T04 | Tareas principales por módulo y prototipo funcional de Recomendaciones | `recomendaciones.html`, `js/modules/recomendaciones.js`, sección 12.3 |
| T05–T06 | Metáfora de panel de mercado, señales y cartera; glosario de un rótulo por concepto | `docs/informe/informe_final.md` 11.2 y `ayuda.html` |
| T07 | Jerarquía visual, tema claro/oscuro, diseño adaptable y CSS lógico | `css/styles.css`, capturas de las figuras 1, 2 y 10 |
| T09 | Estados de carga, vacío y error; mensajes y ayuda contextual | `js/ui.js`, `ayuda.html`, `tests/trading.test.cjs` |
| T10–T11 | Inspección heurística, severidad y corrección medida | `docs/evaluacion/hallazgos_s15.csv`, sección 12.2 |
| T12 | Color + texto + símbolo, foco, teclado, tablas alternativas y contraste | `css/styles.css`, `tests/ui.test.cjs`, `tests/browser-check.cjs` |
| T13 | `es-PE`, `en-US`, `ar-EG` con `lang`/`dir`, RTL y formatos `Intl` | `locales/*.json`, `js/i18n.js`, `js/format.js`, `tests/site.test.cjs` |
| T14 | Glosario, rutas propias, modelo conceptual y rendimiento percibido | `js/router.js`, `docs/../uml/`, sección 11 |

## 12.6 Limitaciones y pendientes declarados

- **Video de sustentación:** no se incluye en el repositorio; queda pendiente de grabación y publicación por el equipo.
- **GitHub Pages y Actions:** los workflows están definidos, pero no se adjunta una URL de ejecución remota en verde.
- **Figma Make:** no hay enlace verificable; la extensión se demuestra con el prototipo funcional en HTML y JavaScript.
- **Evaluación con personas:** la evidencia de Semana 15 es técnica; no se realizaron pruebas con participantes.
- **Clave real de Twelve Data:** el adaptador se probó con respuestas controladas; falta una comprobación con clave personal en el sitio público.
- **Modelos y backtesting:** siguen siendo simulados y así se declara en cada módulo.
