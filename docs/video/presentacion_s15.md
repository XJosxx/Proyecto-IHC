# Guion de diapositivas — Proyecto final IHC / Semana 15

Presentación de cierre del sistema **Ernesto Investing AI**. Las cifras y enlaces corresponden a la revisión del 11 de diciembre de 2026. Lo que depende de grabación o de ejecución remota se declara como pendiente; no se presenta como hecho.

## 1. Portada

- Ernesto Investing AI — proyecto final de IHC, 2026-II.
- Equipo D: integrantes registrados en el README del repositorio.
- Repositorio: https://github.com/XJosxx/Proyecto-IHC
- Demo verificada (Vercel, respuesta 200): https://proyecto-final-de-ihc.vercel.app/

## 2. Problema y objetivo

- Problema de interacción: entender señales y riesgo, separar datos de mercado de resultados simulados y usar el sistema en distintos idiomas y dispositivos.
- Objetivo: integrar exploración de mercado, análisis, carteras y recomendaciones en un sitio educativo, coherente y accesible.
- Alcance: no conecta a un bróker ni ejecuta operaciones reales; los modelos y el backtesting son simulados.

## 3. Producto y tareas

- Tarea principal demostrada: consultar una cotización externa en Trading y ejecutar una orden simulada, comprobando que la fecha respeta el idioma y la zona horaria elegidas.
- Flujo entre módulos: Backtesting → Portafolios → elegir una cartera → Llevar a Trading.
- Estado móvil: navegación y tablas a 375–390 px sin desborde horizontal en LTR y RTL.
- Datos: cotizaciones externas de Twelve Data y Binance; históricos, modelos, carteras y resultados precalculados son sintéticos.

## 4. Arquitectura

- Frontend estático: HTML5, CSS3 y JavaScript ES6; sin frameworks ni compilación.
- Utilidades compartidas: js/common.js, js/ui.js, js/router.js, js/i18n.js y js/format.js.
- 10 módulos principales y 5 pantallas de soporte y medición; datos precalculados en data/.
- Despliegue: Vercel verificado; GitHub Pages y Actions quedan definidos en .github/workflows/.

## 5. Diseño y accesibilidad

- Seis locales: es-PE, en-US, ar-EG (RTL), ja-JP, qu-PE y pseudo; endónimos sin banderas.
- Tema claro/oscuro, foco visible, navegación por teclado, etiquetas, tablas alternativas y enlace «Saltar al contenido».
- Evidencia reproducible: node tests/site.test.cjs, node tests/browser-check.cjs y capturas en docs/mediciones_s15/capturas_s15/.
- No se declara conformidad WCAG global: la auditoría de contraste y de estados interactivos sigue siendo parcial.

## 6. Evaluación del módulo

- Módulo evaluado: Trading; método: inspección heurística de Nielsen (consistencia y adaptación al contexto) más comparación técnica A/B en navegador.
- Tarea evaluada: consultar la cotización de AAPL y revisar la fecha en el estado de la cotización y en el historial de la orden.
- Hallazgo S15-01, severidad 2: se mostraba el texto crudo 2026-12-11 14:30:00 y la zona de origen America/New_York.
- No participaron personas: la evidencia es técnica y no una prueba de usabilidad con usuarios.

## 7. Mejora y medición

- Cambio implementado: formato con Intl.DateTimeFormat, zona de origen persistida y conversión a la zona elegida en Configuración.
- Comparación funcional: 5 defectos antes y 0 después, en estado de cotización e historial (docs/mediciones_s15/formato_antes.csv y formato_despues.csv).
- Rendimiento a 390 px: CLS 0.04482 → 0.04482; LCP mediano 112 → 120 ms. A 1366 px: CLS 0.03799 → 0.03799; LCP 112 → 116 ms.
- Equipo/red: Microsoft Edge 158 headless, HTTP local, America/Lima; sin red real ni sitio público. El cambio no degrada el rendimiento, pero no se presenta como optimización general.

## 8. Extensión del equipo

- Funcionalidad propia: módulo de Recomendaciones, que combina el consenso binario de los 18 clasificadores con el retorno mediano de los 18 regresores mediante una regla declarada.
- Incluye filtros por grupo y señal, aceptar/descartar con deshacer y estado compartido con el resto del sitio.
- Prototipo funcional en recomendaciones.html y js/modules/recomendaciones.js; no hay enlace de Figma verificable, por lo que se muestra el código y el recorrido real.
- Contrato de datos y pruebas: tests/data-integrity.cjs, tests/site.test.cjs y tests/browser-check.cjs.

## 9. Repositorio, QA y despliegue

- Historial: commits por etapas (base, i18n, clasificación, regresión, optimizador, portafolios, backtesting, soporte, integración, medición y cierre S15).
- QA local ejecutado: 10 pruebas Node sin dependencias, 15 páginas y 13 JSON por HTTP, navegación y locales coherentes.
- Workflows definidos: QA del sitio, Publicar en GitHub Pages y Actualizar datos reales; falta adjuntar la URL de una ejecución remota en verde.
- README con URL de Vercel, pasos de ejecución, pruebas y política de secretos; ninguna clave se publica.

## 10. Aplicación de los temas del curso (F.4.5)

- T03–T04: tareas principales por módulo y prototipo funcional propio de Recomendaciones.
- T05–T06: metáfora de panel de mercado, señales y cartera; glosario de un rótulo por concepto.
- T07 y T09: guías visuales, estados de carga/vacío/error, mensajes y ayuda contextual en ayuda.html.
- T10–T11: inspección heurística de Nielsen con hallazgo S15-01, severidad 2 y corrección medida.
- T12: color + texto + símbolo, foco visible, teclado, tablas alternativas y contraste de referencias ≥ 6,7:1.
- T13: es-PE, en-US y ar-EG con lang/dir, RTL y formatos Intl; T14: glosario, rutas y CLS/LCP.

## 11. Cierre

- Decisiones de IHC aplicadas: estados de carga/vacío/error, incertidumbre visible, redundancia color + texto + símbolo, RTL con propiedades lógicas y medición de truncados.
- Limitaciones: modelos y backtesting simulados; pruebas de rendimiento en un solo equipo; auditoría de accesibilidad y validación con personas pendientes.
- Enlaces finales: demo https://proyecto-final-de-ihc.vercel.app/ · repositorio https://github.com/XJosxx/Proyecto-IHC · informe docs/informe_final.pdf.
- Video de sustentación: pendiente de grabación y publicación por el equipo.
