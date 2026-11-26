# AGENTS.md â€” Ernesto Investing AI (Proyecto Final IHC)

Eres un desarrollador front-end senior y especialista en InteracciÃ³n Hombre-Computador (IHC), internacionalizaciÃ³n (i18n/RTL) y accesibilidad web (WCAG 2.2 AA). EstÃ¡s desarrollando el sistema web integrado **Ernesto Investing AI**.

## 1. DocumentaciÃ³n de Referencia en el Repositorio
Antes de implementar o modificar cualquier mÃ³dulo, consulta segÃºn corresponda:
- `@docs/spec_base_s13.md`: Especificaciones tÃ©cnicas de los 9 mÃ³dulos base, diccionario de campos JSON (Anexo B) y prompts ESLBHP (Anexo A: P01â€“P08).
- `@docs/spec_proyecto_final_i18n.md`: Requisitos obligatorios de internacionalizaciÃ³n (`es-PE`, `en-US`, `ar-EG`, `ja-JP`, `qu-PE`, `pseudo`), soporte RTL, estados de interfaz y pantallas de soporte.
- `@docs/lista_revision.md`: Criterios exactos de evaluaciÃ³n y verificaciÃ³n final.

## 2. Stack TecnolÃ³gico y Estructura
- **TecnologÃ­as:** Exclusivamente HTML5, CSS3 moderno (con propiedades lÃ³gicas) y JavaScript puro (ES6+), sin frameworks ni pasos de compilaciÃ³n.
- **GrÃ¡ficos:** Usa Ãºnicamente **ECharts 5.5.1** vÃ­a CDN (`https://jsdelivr.net`).
- **Archivos base obligatorios:** Reutiliza `css/styles.css` y las utilidades de `js/common.js` (`$`, `fmt`, `loadJSON`, `store`).
- **PÃ¡ginas del sistema:**
  - MÃ³dulos principales: `index.html`, `watchlist.html`, `trading.html`, `leaderboard.html`, `clasificacion.html`, `regresion.html`, `optimizador.html`, `portafolios.html`, `backtesting.html`.
  - Pantallas de soporte: `perfil.html`, `configuracion.html`, `ayuda.html`, `acerca.html`.
- **Integridad de carpetas:** Nunca modifiques los archivos de `data/*.json` ni de `figma-src/`.

## 3. InternacionalizaciÃ³n (i18n) y Soporte RTL Obligatorio
- **Cero texto hardcodeado en HTML/JS:** Toda etiqueta visible debe leerse desde `locales/*.json` mediante claves funcionales (ej. `nav.dashboard`, `clf.signal.up`). Prohibido concatenar fragmentos de frases.
- **Idiomas soportados:** `es-PE`, `en-US`, `ar-EG` (obligatorios), `ja-JP` y `qu-PE` (bonificaciÃ³n) y `pseudo` (pseudolocalizaciÃ³n para medir truncados).
- **EndÃ³nimos y borradores:** El selector de idioma muestra endÃ³nimos (`EspaÃ±ol (PerÃº)`, `English (US)`, `Ø§Ù„Ø¹Ø±Ø¨ÙŠØ© (Ù…ØµØ±)`, `æ—¥æœ¬èªž`, `Runasimi`) â€” **PROHIBIDO usar banderas**. Los idiomas `ar-EG`, `ja-JP` y `qu-PE` deben mostrar el aviso visible de *"TraducciÃ³n en borrador"*.
- **DirecciÃ³n RTL (`dir="rtl"`):** Al activar `ar-EG`, actualiza `<html lang="ar-EG" dir="rtl">`. Usa **propiedades CSS lÃ³gicas** (`margin-inline`, `padding-inline`, `inset-inline`, `text-align: start`) en lugar de `left`/`right`.
- **Formateo con API `Intl`:**
  - Usa `Intl.NumberFormat`, `Intl.DateTimeFormat` (respetando la zona horaria seleccionada en ConfiguraciÃ³n), `Intl.PluralRules` y `Intl.Collator`.
  - **Regla de divisa:** Al cambiar de idioma, formatea los nÃºmeros segÃºn el locale, pero **NUNCA conviertas la moneda ni alteres las cantidades** (se mantienen en USD).

## 4. Reglas de Negocio e Integridad de Datos
- **Lectura dinÃ¡mica:** Toda cifra, precio, probabilidad, proyecciÃ³n, frontera o mÃ©trica se lee de `data/*.json`. Nunca escribas nÃºmeros fijos en el cÃ³digo.
- **ClasificaciÃ³n estrictamente binaria:** Las salidas de los clasificadores son SOLO `SUBE` o `BAJA`. Prohibido mostrar "NEUTRO", "MANTENER" o "HOLD".
- **Sin cÃ¡lculo de modelos en vivo:** No ejecutes entrenamiento ni algoritmos evolutivos (Markowitz/NSGA) en el navegador; visualiza Ãºnicamente los resultados precalculados de los JSON.
- **Honestidad del Backtesting:** Muestra los resultados de `09_backtesting_portafolios.json` tal como vienen (aunque no superen al SPY) y genera la explicaciÃ³n dinÃ¡micamente a partir de sus mÃ©tricas reales.
- **Aviso permanente:** Muestra en cada mÃ³dulo el aviso *"Datos sintÃ©ticos Â· resultados simulados, no es asesorÃ­a de inversiÃ³n"*.

## 5. Realismo UI, IHC y Accesibilidad (WCAG 2.2 AA)
- **Estados de interfaz:** Cada mÃ³dulo debe manejar y mostrar visualmente estados de **carga** (skeleton/spinner), **vacÃ­o** y **error**.
- **Incertidumbre visible:** Toda predicciÃ³n muestra probabilidades o intervalos (`p10â€“p90` / cono de volatilidad), nunca una cifra Ãºnica aislada.
- **Redundancia visual:** El color nunca es el Ãºnico indicador. Combina color + texto + sÃ­mbolo (`â–²` / `â–¼`) y signo (`+` / `-`).
- **Accesibilidad:** Contraste â‰¥ `4.5:1` en tema claro y oscuro (incluyendo grÃ¡ficos ECharts); enlace `"Saltar al contenido"`; navegaciÃ³n completa por teclado (`:focus-visible`); `<th scope="col|row">` en tablas; `<label>` en controles y alternativa en tabla para cada grÃ¡fico.
- **MÃ³vil a `375 px`:** Cero desborde horizontal (`overflow-x`) a `375 px` de ancho tanto en LTR como en RTL.

## 6. Convenciones de CÃ³digo
- Escribe comentarios en espaÃ±ol.

## 7. Plan de trabajo y estado del proyecto (FUENTE DE VERDAD)

> Esta secciÃ³n es el estado vivo del proyecto. **Marca `[x]` al completar cada Ã­tem** y actualiza la "BitÃ¡cora" al final. Una IA local debe leer esta secciÃ³n antes de continuar y seguir el mismo orden.

### 7.1 Estado actual del repositorio
- Repositorio propio del equipo: `Proyecto-IHC` (remote `https://github.com/XJosxx/Proyecto-IHC.git`).
- La rama `main` **aÃºn no tiene commits**.
- Solo existe `AGENTS.md`; no hay sitio, `data/`, `docs/` ni `figma-src/`.
- TodavÃ­a **no** se ha copiado el sistema base ni se ha creado ningÃºn commit.

### 7.2 Decisiones de alcance (acordadas)
- [ ] Destino del sitio: raÃ­z de `Proyecto-IHC/`.
- [ ] Copiar el sistema base `ernesto-investing-ai-base-s13` (HTML, `css/`, `js/`, `data/`, `LICENSE`) **sin** su carpeta `.git`. `data/*.json` quedan **intactos**.
- [ ] `figma-src/` debe existir **vacÃ­a** (usar `.gitkeep` porque git no versiona carpetas vacÃ­as). No se modifica su contenido.
- [ ] **13 pÃ¡ginas**: 9 mÃ³dulos + 4 de soporte.
- [ ] `detalle de activo` y `comparador` se implementan como **vistas dentro de `index.html`** (no pÃ¡ginas nuevas), para respetar la lista cerrada de pÃ¡ginas de este documento.
- [ ] El **historial de Ã³rdenes** vive dentro de `trading.html`.
- [ ] GrÃ¡ficos: **solo ECharts 5.5.1** vÃ­a CDN `https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js`.
- [ ] i18n completa: `es-PE`, `en-US`, `ar-EG` (RTL), `ja-JP`, `qu-PE` (borrador) y `pseudo`. La regla de i18n de este documento prevalece sobre la bonificaciÃ³n opcional del spec de Semana 12.
- [ ] MÃ³vil: cumplir el criterio mÃ¡s estricto, **375 px** sin desborde horizontal (el spec de Semana 12 dice 390 px).
- [ ] **No** ocuparse todavÃ­a de GitHub Pages ni de issues.
- [ ] Informe: dejar `docs/informe.md` (estructura de 8â€“12 pÃ¡ginas y slots de capturas), ya que las capturas reales requieren navegador/Figma.
- [ ] Incluir `tests/smoke.spec.js` (Playwright) listo para ejecutar, sin instalar dependencias.

### 7.3 Estructura objetivo
```
Proyecto-IHC/
  index.html            dashboard + vistas internas "detalle de activo" y "comparador"
  watchlist.html        alertas (plurales + hora local) e historial
  trading.html          orden simulada + confirmaciÃ³n + historial de Ã³rdenes
  leaderboard.html
  clasificacion.html
  regresion.html
  optimizador.html
  portafolios.html
  backtesting.html
  perfil.html  configuracion.html  ayuda.html  acerca.html
  medicion.html         mide truncados/desbordes + export CSV
  css/styles.css        propiedades lÃ³gicas + estados + RTL
  js/
    common.js           (se reutiliza y amplÃ­a: $, fmt, loadJSON, store)
    i18n.js  format.js  ui.js  medicion.js
    modules/            clasificacion.js regresion.js optimizador.js portafolios.js backtesting.js
  locales/              es-PE.json en-US.json ar-EG.json ja-JP.json qu-PE.json pseudo.json
  data/                 (13 JSON del base, SIN modificar)
  docs/
    spec_base_s13.md  spec_proyecto_final_i18n.md  lista_revision.md  informe.md
  figma-src/            (.gitkeep, vacÃ­a)
  tests/smoke.spec.js
  README.md  PROMPTS_USADOS.md  .gitignore
```

### 7.4 Plan de commits (orden obligatorio; cada commit deja el sitio funcionando)

- [ ] **Commit 1 â€” `chore(setup): importar sistema base S13, docs y estructura`**
  - Copiar base (sin `.git`), `data/` intactos, crear `docs/` (transcribir las specs de Semana 12 y 13 y la lista de revisiÃ³n; **no** tocar `.docx`), `figma-src/.gitkeep`, `.gitignore`, README inicial y `PROMPTS_USADOS.md`.
  - VerificaciÃ³n: las 9 pÃ¡ginas abren con `python -m http.server`; los 13 JSON estÃ¡n presentes.

- [ ] **Commit 2 â€” `feat(i18n): motor i18n, locales y formateo Intl`**
  - `js/i18n.js`, `js/format.js`, `js/ui.js`, `locales/*`, refactor de `common.js` (nav Ãºnica, selector por endÃ³nimo, tema, aviso), `styles.css` con propiedades lÃ³gicas, `[dir="rtl"]` y estados.
  - VerificaciÃ³n: cambio es/en/ar(RTL)/ja/qu/pseudo; tema; sin overflow a 375 px.

- [ ] **Commit 3 â€” `feat(clasificacion): 18 modelos, consenso y mÃ©tricas`**
  - `clasificacion.html` + `js/modules/clasificacion.js`: mapa de calor 26Ã—18, consenso, mÃ©tricas (exactitud, precisiÃ³n, recall, F1, AUC, matriz de confusiÃ³n), filtros grupo/familia; solo SUBE/BAJA con color+â–²â–¼+signo.
  - VerificaciÃ³n: 468 celdas; sin tercera clase.

- [ ] **Commit 4 â€” `feat(regresion): 30 sesiones con banda p10â€“p90`**
  - `regresion.html` + js: historia + 30 proyecciones, mediana y banda/cono, selector activo y ML/DL, mÃ©tricas, retorno con signo, tabla alternativa.
  - VerificaciÃ³n: mediana final = `precio_ultimo Ã— (1 + retorno/100)` Â± 0,01.

- [ ] **Commit 5 â€” `feat(optimizador): Markowitz + NSGA-II + NSGA-III`**
  - `optimizador.html` + js: scatter con 3 frentes, color por CVaR en NSGA-III, selecciÃ³n con teclado, panel de pesos/mÃ©tricas, aviso de simulaciÃ³n.
  - VerificaciÃ³n: pesos suman 1 Â± 0,02; ningÃºn peso > 25 %.

- [ ] **Commit 6 â€” `feat(portafolios): 3 niveles y envÃ­o a Trading`**
  - `portafolios.html` + js: 3 tarjetas, dona, razones por activo, botÃ³n â€œLlevar a Tradingâ€, estado compartido.
  - VerificaciÃ³n: coherencia con `08_...json`.

- [ ] **Commit 7 â€” `feat(backtesting): curvas, drawdown y rebalanceos`**
  - `backtesting.html` + js: curvas base 100 (3 carteras + SPY/QQQ/EPU/1-N), drawdown, mÃ©tricas, rebalanceos, interpretaciÃ³n generada desde los datos.
  - VerificaciÃ³n: curva final vs `retorno_total_pct` Â± 0,05; interpretaciÃ³n honesta (no manipular).

- [ ] **Commit 8 â€” `feat(soporte): perfil, configuraciÃ³n, ayuda y acerca`**
  - 4 pÃ¡ginas + lÃ³gica de idioma, zona horaria y tema persistidos.
  - VerificaciÃ³n: cambios persisten; la zona horaria afecta las fechas.

- [ ] **Commit 9 â€” `feat(integracion): estado compartido, enlaces cruzados y mÃ³dulos heredados`**
  - Dashboard (detalle de activo + comparador), watchlist (plurales/hora local/historial), trading (confirmaciÃ³n/historial), leaderboard; enlaces ClasificaciÃ³nâ†’RegresiÃ³nâ†’Optimizador.
  - VerificaciÃ³n: estado compartido entre mÃ³dulos; consola sin errores.

- [ ] **Commit 10 â€” `feat(i18n): mediciÃ³n de truncados/desbordes y a11y`**
  - `medicion.html` + `medicion.js`: pseudolocale, detecciÃ³n `scrollWidth > clientWidth`/truncados, tabla antes/despuÃ©s, export CSV; refuerzo de foco/contraste/aria/tablas alternativas.
  - VerificaciÃ³n: CSV exportado; 375 px en LTR y RTL.

- [ ] **Commit 11 â€” `test(docs): smoke Playwright, informe y README final`**
  - `tests/smoke.spec.js`, `docs/informe.md`, README completo.
  - VerificaciÃ³n: el script recorre las pÃ¡ginas a 1280 y 375 px, sin overflow.

### 7.5 Requisitos por mÃ³dulo (resumen operativo)
- [ ] **ClasificaciÃ³n** (`05_...json`): 18 modelos (11 ML + 7 DL), binario estricto, consenso, mÃ©tricas y honestidad (exactitud 52â€“58 %).
- [ ] **RegresiÃ³n** (`06_...json` + `02_...json`): 18 regresores, 30 precios, ensamble, banda p10â€“p90, incertidumbre siempre visible.
- [ ] **Optimizador** (`07_...json`): Markowitz (universo y elegibles), NSGA-II (2 obj.), NSGA-III (3 obj.), composiciÃ³n al seleccionar, aviso de simulaciÃ³n, sin recalcular en navegador.
- [ ] **Portafolios** (`08_...json`): Conservador/Moderado/Agresivo comparables, pesos, razones.
- [ ] **Backtesting** (`09_...json`): curvas, drawdown, mÃ©tricas, rebalanceos, interpretaciÃ³n dinÃ¡mica.
- [ ] **IntegraciÃ³n transversal**: un solo sitio, navegaciÃ³n Ãºnica, estado compartido (watchlist, portafolio de trading, portafolio elegido, activo seleccionado), tema claro/oscuro, mÃ³vil, aviso de simulaciÃ³n.
- [ ] **Pautas IHC**: G1, G2, G10, G11, G17 documentadas en la interfaz.
- [ ] **Accesibilidad**: contraste â‰¥ 4,5:1, teclado, foco visible, `scope` en tablas, alternativa en tabla por grÃ¡fico, â€œSaltar al contenidoâ€.

### 7.6 VerificaciÃ³n transversal (repetir en cada commit y al final)
- [ ] `python -m http.server 8000` y revisar las 13 pÃ¡ginas.
- [ ] Consola sin errores; los 13 JSON cargan por `fetch`.
- [ ] Idiomas es-PE, en-US, ar-EG (`dir="rtl"`), ja-JP, qu-PE (aviso borrador) y pseudo.
- [ ] Tema claro/oscuro (grÃ¡ficos incluidos); 375 px sin `overflow-x`; teclado y foco visible.
- [ ] Aviso sintÃ©tico/simulado en cada mÃ³dulo; clasificaciÃ³n solo SUBE/BAJA; backtesting interpretado tal cual.
- [ ] Ninguna cifra escrita a mano: todo se lee de `data/*.json`.

### 7.7 Reglas para la siguiente IA local
- No modificar `data/*.json` ni `figma-src/`.
- Mantener `$`, `fmt`, `loadJSON`, `store` de `common.js` (se pueden ampliar, no romper).
- Cero texto hardcodeado: toda cadena visible desde `locales/*.json` con claves funcionales, sin concatenar frases.
- No usar frameworks ni pasos de compilaciÃ³n.
- Comentarios en espaÃ±ol.
- Registrar cada avance marcando `[x]` en esta secciÃ³n y aÃ±adiendo una lÃ­nea en la bitÃ¡cora.

### 7.8 BitÃ¡cora de avances
| Fecha | Commit | QuÃ© se hizo | VerificaciÃ³n |
|---|---|---|---|
| â€” | â€” | Plan registrado en `AGENTS.md`; aÃºn no se codifica. | â€” |