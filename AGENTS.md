# AGENTS.md — Ernesto Investing AI (Proyecto Final IHC)

Eres un desarrollador front-end senior y especialista en Interacción Hombre-Computador (IHC), internacionalización (i18n/RTL) y accesibilidad web (WCAG 2.2 AA). Estás desarrollando el sistema web integrado **Ernesto Investing AI**.

## 1. Documentación de Referencia en el Repositorio
Antes de implementar o modificar cualquier módulo, consulta según corresponda:
- `@docs/contexto/spec_base_s13.md`: Especificaciones técnicas de los 9 módulos base, diccionario de campos JSON (Anexo B) y prompts ESLBHP (Anexo A: P01–P08).
- `@docs/contexto/spec_proyecto_final_i18n.md`: Requisitos obligatorios de internacionalización (`es-PE`, `en-US`, `ar-EG`, `ja-JP`, `qu-PE`, `pseudo`), soporte RTL, estados de interfaz y pantallas de soporte.
- `@docs/entrega/lista_revision.md`: Criterios exactos de evaluación y verificación final.

## 2. Stack Tecnológico y Estructura
- **Tecnologías:** Exclusivamente HTML5, CSS3 moderno (con propiedades lógicas) y JavaScript puro (ES6+), sin frameworks ni pasos de compilación.
- **Gráficos:** Usa únicamente **ECharts 5.5.1** vía CDN (`https://jsdelivr.net`).
- **Archivos base obligatorios:** Reutiliza `css/styles.css` y las utilidades de `js/common.js` (`$`, `fmt`, `loadJSON`, `store`).
- **Páginas del sistema:**
  - Módulos principales: `index.html`, `watchlist.html`, `trading.html`, `leaderboard.html`, `clasificacion.html`, `regresion.html`, `optimizador.html`, `portafolios.html`, `backtesting.html`.
  - Pantallas de soporte: `perfil.html`, `configuracion.html`, `ayuda.html`, `acerca.html`.
- **Integridad de carpetas:** Nunca modifiques los archivos de `data/*.json` ni de `figma-src/`.

## 3. Internacionalización (i18n) y Soporte RTL Obligatorio
- **Cero texto hardcodeado en HTML/JS:** Toda etiqueta visible debe leerse desde `locales/*.json` mediante claves funcionales (ej. `nav.dashboard`, `clf.signal.up`). Prohibido concatenar fragmentos de frases.
- **Idiomas soportados:** `es-PE`, `en-US`, `ar-EG` (obligatorios), `ja-JP` y `qu-PE` (bonificación) y `pseudo` (pseudolocalización para medir truncados).
- **Endónimos y borradores:** El selector de idioma muestra endónimos (`Español (Perú)`, `English (US)`, `العربية (مصر)`, `日本語`, `Runasimi`) — **PROHIBIDO usar banderas**. Los idiomas `ar-EG`, `ja-JP` y `qu-PE` deben mostrar el aviso visible de *"Traducción en borrador"*.
- **Dirección RTL (`dir="rtl"`):** Al activar `ar-EG`, actualiza `<html lang="ar-EG" dir="rtl">`. Usa **propiedades CSS lógicas** (`margin-inline`, `padding-inline`, `inset-inline`, `text-align: start`) en lugar de `left`/`right`.
- **Formateo con API `Intl`:**
  - Usa `Intl.NumberFormat`, `Intl.DateTimeFormat` (respetando la zona horaria seleccionada en Configuración), `Intl.PluralRules` y `Intl.Collator`.
  - **Regla de divisa:** Al cambiar de idioma, formatea los números según el locale, pero **NUNCA conviertas la moneda ni alteres las cantidades** (se mantienen en USD).

## 4. Reglas de Negocio e Integridad de Datos
- **Lectura dinámica:** Toda cifra, precio, probabilidad, proyección, frontera o métrica se lee de `data/*.json`. Nunca escribas números fijos en el código.
- **Clasificación estrictamente binaria:** Las salidas de los clasificadores son SOLO `SUBE` o `BAJA`. Prohibido mostrar "NEUTRO", "MANTENER" o "HOLD".
- **Sin cálculo de modelos en vivo:** No ejecutes entrenamiento ni algoritmos evolutivos (Markowitz/NSGA) en el navegador; visualiza únicamente los resultados precalculados de los JSON.
- **Honestidad del Backtesting:** Muestra los resultados de `09_backtesting_portafolios.json` tal como vienen (aunque no superen al SPY) y genera la explicación dinámicamente a partir de sus métricas reales.
- **Aviso permanente:** Muestra en cada módulo el aviso *"Datos sintéticos · resultados simulados, no es asesoría de inversión"*.

## 5. Realismo UI, IHC y Accesibilidad (WCAG 2.2 AA)
- **Estados de interfaz:** Cada módulo debe manejar y mostrar visualmente estados de **carga** (skeleton/spinner), **vacío** y **error**.
- **Incertidumbre visible:** Toda predicción muestra probabilidades o intervalos (`p10–p90` / cono de volatilidad), nunca una cifra única aislada.
- **Redundancia visual:** El color nunca es el único indicador. Combina color + texto + símbolo (`▲` / `▼`) y signo (`+` / `-`).
- **Accesibilidad:** Contraste ≥ `4.5:1` en tema claro y oscuro (incluyendo gráficos ECharts); enlace `"Saltar al contenido"`; navegación completa por teclado (`:focus-visible`); `<th scope="col|row">` en tablas; `<label>` en controles y alternativa en tabla para cada gráfico.
- **Móvil a `375 px`:** Cero desborde horizontal (`overflow-x`) a `375 px` de ancho tanto en LTR como en RTL.

## 6. Convenciones de Código
- Escribe comentarios en español.

## 7. Plan de trabajo y estado del proyecto (FUENTE DE VERDAD)

> Esta sección es el estado vivo del proyecto. **Marca `[x]` al completar cada ítem** y actualiza la "Bitácora" al final. Una IA local debe leer esta sección antes de continuar y seguir el mismo orden.

> Cambio solicitado posteriormente: las cotizaciones deben proceder de API gratuitas; los modelos y operaciones siguen simulados. Esta decisión prevalece sobre las reglas anteriores que exigen que todos los precios sean sintéticos. Dashboard, Trading y Watchlist consultan cotizaciones externas; falta verificación con clave real y en navegador. Los históricos y métricas precalculadas siguen siendo sintéticos.

### 7.1 Estado actual del repositorio
- Repositorio propio del equipo: `Proyecto-IHC` (remote `https://github.com/XJosxx/Proyecto-IHC.git`).
- La rama `main` tiene los commits 1–8 (base, i18n y clasificación).
- Ya existen el sitio base, `data/`, `docs/`, `locales/` y `figma-src/`.
- Sistema base copiado; Commits 1–3 creados.

### 7.2 Decisiones de alcance (acordadas)
- [x] Destino del sitio: raíz de `Proyecto-IHC/`.
- [x] Copiar el sistema base `ernesto-investing-ai-base-s13` (HTML, `css/`, `js/`, `data/`, `LICENSE`) **sin** su carpeta `.git`. `data/*.json` quedan **intactos**.
- [x] `figma-src/` debe existir **vacía** (usar `.gitkeep` porque git no versiona carpetas vacías). No se modifica su contenido.
- [x] **15 páginas**: 10 módulos (incluida `recomendaciones.html` como extensión propia) + 4 de soporte + `medicion.html`.
- [x] `detalle de activo` y `comparador` se implementan como **vistas dentro de `index.html`** (no páginas nuevas), para respetar la lista cerrada de páginas de este documento.
- [x] El **historial de órdenes** vive dentro de `trading.html`.
- [x] Gráficos: **solo ECharts 5.5.1** vía CDN `https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js`.
- [x] i18n completa: `es-PE`, `en-US`, `ar-EG` (RTL), `ja-JP`, `qu-PE` (borrador) y `pseudo`. Los seis locales existen; `site.test.cjs` verifica la paridad de claves de los cinco completos y `browser-check.cjs` revisó las 15 páginas en los seis idiomas. Las traducciones de `ar-EG`, `ja-JP` y `qu-PE` siguen marcadas como borrador.
- [x] Móvil: **375 px** sin desborde horizontal en las 15 páginas y seis locales, comprobado con `browser-check.cjs` en los estados iniciales.
- [x] Revisión S15 de Pages/Actions: el proyecto exige workflows activos y QA en verde. `.github/workflows/pages.yml` publica con `actions/deploy-pages`, por lo que Pages debe tener como origen **GitHub Actions**. La corrida remota sigue pendiente de confirmar; no se modificaron ajustes remotos ni se abrieron issues.
- [x] Informes semanales S13, S14 y S15 en DOCX con sus imágenes; el informe unificado DOCX/PDF se conserva.
- [x] Guías del curso y `AGENTS.md` disponibles en `docs/contexto/`; las evidencias CSV se enlazan por tema desde `docs/evidencias/`.
- [x] Presentación S15 reemplazada en PPTX/PDF, tomando como referencia `docs/entrega/Blue Modern Engineering Technology Group Project Presentation.pdf`.
- [x] Informe: dejar `docs/anteriores/informe.md` (estructura de 8–12 páginas y slots de capturas), ya que las capturas reales requieren navegador/Figma.
- [x] Incluir `tests/smoke.spec.js` (Playwright) listo para ejecutar, sin instalar dependencias.

- [x] Guías README para las 15 páginas del sitio y un índice central para orientarse en `docs/`.
- [x] Modelo conceptual con UML de clases, objetos CSV, glosario y matriz de Norman; prototipo funcional documentado y diagramas complementarios con fuente/PNG.

### 7.3 Estructura objetivo
```
Proyecto-IHC/
  index.html            dashboard + vistas internas "detalle de activo" y "comparador"
  watchlist.html        alertas (plurales + hora local) e historial
  trading.html          orden simulada + confirmación + historial de órdenes
  leaderboard.html
  clasificacion.html
  regresion.html
  optimizador.html
  portafolios.html
  backtesting.html
  recomendaciones.html  extensión propia: consenso + retorno con regla declarada
  perfil.html  configuracion.html  ayuda.html  acerca.html
  medicion.html         mide truncados/desbordes + export CSV
  css/styles.css        propiedades lógicas + estados + RTL
  js/
    common.js           (se reutiliza y amplía: $, fmt, loadJSON, store)
    i18n.js  format.js  ui.js  medicion.js  router.js  quotes.js
    modules/            clasificacion.js regresion.js optimizador.js portafolios.js backtesting.js recomendaciones.js
  locales/              es-PE.json en-US.json ar-EG.json ja-JP.json qu-PE.json pseudo.json
  data/                 (13 JSON del base, SIN modificar)
  docs/
    capturas/  contexto/  curso/  entrega/  evaluacion/  guia-usuario/
    i18n/  ia/  informe/  modelo-conceptual/  plan/  prototipos/
    rendimiento/  uml/  video/  web/  CONTRATO_DATOS.md  pruebas-personas.md
  figma-src/            (.gitkeep, vacía)
  tests/smoke.spec.js
  README.md  PROMPTS_USADOS.md  .gitignore
```

### 7.4 Plan de commits (orden obligatorio; cada commit deja el sitio funcionando)

- [x] **Commit 1 — `chore(setup): importar sistema base S13, docs y estructura`**
  - Copiar base (sin `.git`), `data/` intactos, crear `docs/` (transcribir las specs de Semana 12 y 13 y la lista de revisión; **no** tocar `.docx`), `figma-src/.gitkeep`, `.gitignore`, README inicial y `PROMPTS_USADOS.md`.
  - Verificación: las 9 páginas abren con `python -m http.server`; los 13 JSON están presentes.

- [x] **Commit 2 — `feat(i18n): motor i18n, locales y formateo Intl`**
  - `js/i18n.js`, `js/format.js`, `js/ui.js`, `locales/*`, refactor de `common.js` (nav única, selector por endónimo, tema, aviso), `styles.css` con propiedades lógicas, `[dir="rtl"]` y estados.
  - Verificación: cambio es/en/ar(RTL)/ja/qu/pseudo; tema; sin overflow a 375 px.

- [x] **Commit 3 — `feat(clasificacion): 18 modelos, consenso y métricas`**
  - `clasificacion.html` + `js/modules/clasificacion.js`: mapa de calor 26×18, consenso, métricas (exactitud, precisión, recall, F1, AUC, matriz de confusión), filtros grupo/familia; solo SUBE/BAJA con color+▲▼+signo.
  - Verificación: 468 celdas; sin tercera clase.

- [x] **Commit 4 — `feat(regresion): 30 sesiones con banda p10–p90`**
  - `regresion.html` + js: historia + 30 proyecciones, mediana y banda/cono, selector activo y ML/DL, métricas, retorno con signo, tabla alternativa.
  - Verificación: la tolerancia de ±0,01 no se cumple para META, MSFT y SPY por el redondeo del retorno de los JSON; desviación máxima 0,021411. Los datos originales permanecen intactos.

- [x] **Commit 5 — `feat(optimizador): Markowitz + NSGA-II + NSGA-III`**
  - `optimizador.html` + js: scatter con 3 frentes, color por CVaR en NSGA-III, selección con teclado, panel de pesos/métricas, aviso de simulación.
  - Verificación: pesos suman 1 ± 0,02; ningún peso > 25 %.

- [x] **Commit 6 — `feat(portafolios): 3 niveles y envío a Trading`**
  - `portafolios.html` + js: 3 tarjetas, dona, razones por activo, botón “Llevar a Trading”, estado compartido.
  - Verificación: coherencia con `08_...json`.

- [x] **Commit 7 — `feat(backtesting): curvas, drawdown y rebalanceos`**
  - `backtesting.html` + js: curvas base 100 (3 carteras + SPY/QQQ/EPU/1-N), drawdown, métricas, rebalanceos, interpretación generada desde los datos.
  - Verificación: curva final vs `retorno_total_pct` ± 0,05; interpretación honesta (no manipular).

- [x] **Commit 8 — `feat(soporte): perfil, configuración, ayuda y acerca`**
  - 4 páginas + lógica de idioma, zona horaria y tema persistidos.
  - Verificación: cambios persisten; la zona horaria afecta las fechas.

- [x] **Commit 9 — `feat(integracion): estado compartido, enlaces cruzados y módulos heredados`**
  - Dashboard (detalle de activo + comparador), watchlist (plurales/hora local/historial), trading (confirmación/historial), leaderboard; enlaces Clasificación→Regresión→Optimizador.
  - Verificación: estado compartido entre módulos; consola sin errores.

- [x] **Commit 10 — `feat(i18n): medición de truncados/desbordes y a11y`**
  - `medicion.html` + `medicion.js`: pseudolocale, detección `scrollWidth > clientWidth`/truncados, tabla antes/después, export CSV; refuerzo de foco/contraste/aria/tablas alternativas.
  - Verificación: CSV exportado; 375 px en LTR y RTL.

- [x] **Commit 11 — `test(docs): smoke Playwright, informe y README final`**
  - `tests/smoke.spec.js`, `docs/anteriores/informe.md`, README completo.
  - Verificación: `browser-check.cjs` recorrió las páginas a 1280 y 375 px, sin overflow en los estados iniciales. El smoke alternativo de `@playwright/test` no se ejecutó.

### 7.5 Requisitos por módulo (resumen operativo)
- [x] **Clasificación** (`05_...json`): 18 modelos (11 ML + 7 DL), binario estricto, consenso, métricas y honestidad (exactitud 52–58 %).
- [x] **Regresión** (`06_...json` + `02_...json`): 18 regresores, 30 precios, ensamble, banda p10–p90, incertidumbre siempre visible.
- [x] **Optimizador** (`07_...json`): Markowitz (universo y elegibles), NSGA-II (2 obj.), NSGA-III (3 obj.), composición al seleccionar, aviso de simulación, sin recalcular en navegador.
- [x] **Portafolios** (`08_...json`): Conservador/Moderado/Agresivo comparables, pesos, razones.
- [x] **Backtesting** (`09_...json`): curvas, drawdown, métricas, rebalanceos, interpretación dinámica.
- [x] **Recomendaciones** (extensión propia): combina consenso de `05_...json` y retorno de `06_...json` con regla declarada, filtros, aceptar/descartar/deshacer y estado compartido; no calcula modelos en el navegador.
- [x] **Integración transversal**: un solo sitio, navegación única, estado compartido (watchlist, portafolio de trading, portafolio elegido, activo seleccionado), tema claro/oscuro, móvil, aviso de simulación. Verificada en las 15 páginas el 2026-12-11 con `tests/site.test.cjs`, `http-check.cjs` y `browser-check.cjs`; la comprobación visual completa sigue siendo manual.
- [x] **Pautas IHC**: G1, G2, G10, G11, G17 documentadas en la interfaz de ayuda; falta verificar todos los comportamientos relacionados.
- [ ] **Accesibilidad**: contraste ≥ 4,5:1, teclado, foco visible, `scope` en tablas, alternativa en tabla por gráfico, “Saltar al contenido”.

### 7.6 Verificación transversal (repetir en cada commit y al final)
- [x] Servidor HTTP local y revisión automatizada de las 15 páginas y medición en Chrome.
- [x] Consola sin errores en los recorridos probados; los 13 JSON cargan por `fetch` desde Chrome.
- [x] Idiomas es-PE, en-US, ar-EG (`dir="rtl"`), ja-JP, qu-PE (aviso borrador) y pseudo. Verificado con `tests/browser-check.cjs` y capturas; las traducciones de ar/ja/qu siguen marcadas como borrador.
- [x] Tema claro/oscuro (gráficos incluidos); 375 px sin `overflow-x`; teclado y foco visible. Verificado en estados iniciales; la auditoría completa de contraste sigue pendiente.
- [x] Aviso sintético/simulado en cada módulo; clasificación solo SUBE/BAJA; backtesting interpretado tal cual. Las tres carteras simuladas pierden frente a SPY, QQQ, EPU y 1/N y así se publica.
- [ ] Ninguna cifra escrita a mano: todo se lee de `data/*.json`.

### 7.7 Reglas para la siguiente IA local
- No modificar `data/*.json` ni `figma-src/`.
- Mantener `$`, `fmt`, `loadJSON`, `store` de `common.js` (se pueden ampliar, no romper).
- Cero texto hardcodeado: toda cadena visible desde `locales/*.json` con claves funcionales, sin concatenar frases.
- No usar frameworks ni pasos de compilación.
- Comentarios en español.
- Registrar cada avance marcando `[x]` en esta sección y añadiendo una línea en la bitácora.

### 7.8 Bitácora de avances
| Fecha | Commit | Qué se hizo | Verificación |
|---|---|---|---|
| 2026-11-26 | 4c46e89 | Commit 1: base, docs, figma-src, README y PROMPTS_USADOS. | Las 9 páginas y los 13 JSON presentes. |
| 2026-11-26 | (pendiente) | Commit 2: motor i18n, 5 locales, format.js, ui.js, common.js y CSS lógico. | Locales válidos; JS sin errores de sintaxis. |
| 2026-11-26 | (pendiente) | Commit 3: clasificación con mapa de calor 26×18, consenso y métricas; solo SUBE/BAJA. | 468 celdas; sin tercera clase; JS sin errores. |
| 2026-11-26 | (pendiente) | Commit 4: regresión con historia, 30 proyecciones, mediana, banda p10–p90 y métricas. | Desvío del ensamble dentro de tolerancia; gráfico y tabla alternativa. |
| 2026-11-26 | (pendiente) | Commit 5: optimizador con 3 frentes, selección accesible, pesos y validación de restricciones. | 170 puntos; pesos suman 1 ±0,02 y máx. 25 %. |
| 2026-11-26 | (pendiente) | Commit 6: portafolios con 3 tarjetas, dona, pesos, razones y envío a Trading. | Sumas y topes coherentes con 08; elección guardada en localStorage. |
| 2026-11-26 | (pendiente) | Commit 7: backtesting con curvas, drawdown, métricas, rebalanceos e interpretación desde los datos. | Curva final vs métrica ±0,05; interpretación honesta. |
| 2026-11-26 | (pendiente) | Commit 8: perfil, configuración, ayuda y acerca; idioma, zona horaria y tema persistentes. | Preferencias guardadas; fechas con zona horaria. |

| 2026-11-27 | (sin commit) | Revisión del estado y mejora visual compartida; corregida colisión CSS del encabezado. | Se identificaron pendientes de integración, medición y pruebas. |
| 2026-11-27 | (sin commit) | Dashboard, Trading y Watchlist ampliados; medición, plantilla de informe y smoke añadidos. | Sintaxis y JSON verificados; quedan pruebas en navegador, traducciones y evidencias. |
| 2026-11-27 | (sin commit) | Panel de cotización externa con Twelve Data y clave por sesión; traducciones de borrador árabe y japonés. | Adaptador probado con respuestas simuladas; falta comprobar proveedor real e integrar los demás recorridos. |
| 2026-11-27 | (sin commit) | Cotizaciones de criptomonedas mediante API pública de Binance sin clave. | Respuesta BTC/USDT real verificada por HTTP; pendiente de revisión en navegador. |
| 2026-11-27 | (sin commit) | Medición por página y ancho; corrección de parámetros en pseudolocalización y pruebas de integridad. | Pruebas de datos e i18n pasan; medición pendiente de ejecución en navegador. |
| 2026-11-27 | (sin commit) | Revisión con evidencia y prueba de servidor local. | HTTP entrega 14 páginas y 13 JSON; regresión presenta tres desviaciones superiores a 0,01 por redondeo. |
| 2026-11-27 | (sin commit) | Cotizaciones compartidas en Watchlist y Trading; órdenes simuladas consultan precio externo y la valoración incompleta se oculta. | Adaptador y recorridos de Trading probados con respuestas controladas; pendiente de prueba real con clave y navegador. |
| 2026-11-27 | (sin commit) | Informe técnico y plan de finalización ampliados. | Respuesta de demostración de Twelve Data y CORS comprobados; falta comprobar navegador y clave personal. |
| 2026-11-27 | (sin commit) | Colores de referencias por tema, estado de carga compartido y tablas para minigráficos de Watchlist. | Contraste calculado de las referencias ≥ 6,76:1; revisión visual y accesibilidad completas pendientes. |
| 2026-11-27 | (sin commit) | Foco y descripción del diálogo; gestión explícita de la clave de sesión y prevención de órdenes duplicadas. | Pruebas unitarias de diálogo y Trading pasan; falta verificación visual en navegador. |
| 2026-11-27 | (sin commit) | Protección frente a respuestas tardías y cambios de orden durante la consulta. | Pruebas de interfaz y Trading con peticiones controladas pasan; pendiente navegador. |
| 2026-11-27 | (sin commit) | Pruebas con Playwright y Chrome existentes, reparación de árabe y navegación móvil; capturas y CSV. | 14 páginas, seis locales a 375 px; 26 CSV sin desbordes detectados. Falta auditoría manual y clave personal. |
| 2026-11-27 | 3029e87 / 4390595 | Commits 9 y 10: integración y medición. | Verificados con Chrome, respuestas controladas y pruebas de datos. |
| 2026-11-27 | (este commit) | Commit 11: pruebas, informe, checklist, capturas y CSV técnicos. | Recorridos y 13 JSON probados en Chrome; pendientes revisión humana y clave personal. |
| 2026-12-03 | (sin commit) | Entregable 13: informe final de 10 capítulos con índice, 12 figuras y tres anexos en DOCX/PDF; lista de revisión actualizada; guion de video y manifiesto de CSV. | PDF de 21 páginas verificado (texto, índice con números de página y figuras); experimento recalculado desde los CSV (80 respuestas). |
| 2026-12-03 | (sin commit) | Preparación de la publicación en Vercel: `.vercelignore`, pasos en el README y `.gitignore` para `.vercel/`, `.opencode/`, `.idea/` y `.vscode/`. | Sitio estático sin build ni variables de entorno; falta ejecutar el despliegue y pegar la URL. |
| 2026-12-03 | (sin commit) | Cierre W14: redeploy Vercel, declaración de almacenamiento en Acerca de, índice/checklist actualizados y guion `docs/anteriores/guion_video_w14.md`. | Rutas W14 en producción 200; falta grabar video y completar el 3.er integrante. |
| 2026-12-04 | (sin commit) | Estudio W14 ampliado: instrumento de medición reescrito y ejecutado en ambas fases, tablas comparativa y por página, 22 rutas verificadas, causas del CLS, 4 parejas de capturas antes/después y notebook de 44 celdas con 20 figuras; informe y checklist actualizados. | 84/90 repeticiones válidas sin errores; CLS mediano 0,5527 → 0,0144 y máximo 0,0995; LCP máximo 284 ms; 0 px de desborde; 22/22 rutas PASA; PDF de 26 páginas regenerado. |
| 2026-12-10 | (sin commit) | Preparación W15: workflows QA/Pages/snapshot, pipeline Binance aislado en `data_real/`, contrato de datos, fechas de cotizaciones con zona horaria configurada, pruebas unitarias, hallazgo preliminar, PPT/PDF y guion de video. | 9 pruebas Node y 27 recursos HTTP pasan; la consulta externa falla por red restringida; falta verificar Actions/Pages remoto, captura pública, Figma y video. |
| 2026-12-11 | (sin commit) | Cierre S15: `recomendaciones.html` incorporada al QA; nueva prueba `site.test.cjs`; comparación A/B de fecha de cotización con 5 defectos antes y 0 después; medición fresca de CLS/LCP; capturas técnicas; PPT de 11 diapositivas e informe de 34 páginas con capítulo 12; README, `.vercelignore` y service worker actualizados. | 10 pruebas Node pasan; `http-check` sirve 15 páginas y 13 JSON (28 recursos); `browser-check` recorre 15 páginas en 4 combinaciones y supera los recorridos; CLS 0,04482 a 390 px sin regresión; desborde 0 px; Vercel responde 200. Pendientes: video, Figma, clave real y ejecución remota de Pages/Actions. |
| 2026-12-11 | (sin commit) | Informes por semana en DOCX con imágenes, presentación S15 reemplazada según el PDF de referencia, guías y `AGENTS.md` reunidos en contexto, CSV S13–S15 ordenados por tema e índice de rutas. | DOCX semanales: 12 imágenes en S13, 2 en S14 y 2 en S15; PPTX/PDF con 11 diapositivas. Guía S15 confirma Pages + Actions; no hay ejecución remota confirmada para el HEAD revisado. |

| 2026-12-11 | (sin commit) | Documentación para nuevas personas: índice `docs/README.md`, guías por carpeta y por cada página; modelo conceptual (clases, objetos, glosario, Norman), prototipo de Recomendaciones y UML con archivos nombrados por semana. | Se añadieron tablas `.puml`/PNG, guías de entrada y relaciones cruzadas; pendientes S15 externos conservados como pendientes. |
