# Guion de exposición — Semana 15

**Duración objetivo:** un video de 45–60 minutos, o 2–3 videos de alrededor de 20 minutos. **Resolución mínima:** 720p; recomendada: 1080p. Los integrantes deben hablar y operar el sistema desplegado; este documento no reemplaza la grabación.

**Sitio para la demo:** <https://proyecto-final-de-ihc.vercel.app/> (verificado con HTTP 200 el 11-12-2026). **Repositorio:** <https://github.com/XJosxx/Proyecto-IHC>.

## Video único (45–60 min)

| Bloque | Tiempo | Qué mostrar |
|---|---:|---|
| 1. Presentación | 5–8 min | Curso, equipo, problema, objetivos y resumen de arquitectura. Cada integrante se presenta. |
| 2. Demo del sistema | 12–15 min | URL pública, navegación, Dashboard, Watchlist, Trading, Clasificación, Regresión, Optimizador, Portafolios, Backtesting y Recomendaciones. Cambiar idioma a `ar-EG` (RTL) y tema oscuro; mostrar móvil a 390 px. |
| 3. Arquitectura y código | 10–15 min | Árbol real del repositorio en el IDE: `js/common.js`, `js/ui.js`, `js/router.js`, `js/i18n.js`, `js/format.js`, `js/modules/*.js`, `data/*.json` y `sw.js`. Explicar el flujo de una cotización y el estado compartido. |
| 4. Despliegue y QA | 8–10 min | Vercel en producción; `.github/workflows/qa.yml` y `pages.yml`; ejecutar en vivo `node tests/site.test.cjs`, `node tests/http-check.cjs` y una prueba de Trading. Explicar que Pages/Actions requiere una ejecución remota en verde. No mostrar claves. |
| 5. Evaluación y mejora | 8–10 min | Inspección heurística de Nielsen en Trading, hallazgo S15-01, capturas antes/después y comparación 5 → 0 defectos. Mostrar `docs/evaluacion/resultados_mediciones_s15.md`. |
| 6. Aplicación del curso y cierre | 8–10 min | Tabla F.4.5 (T03–T14), límites, datos simulados, declaración de IA y siguientes pasos. |

## Detalle de la evaluación que se explicará

- **Método:** inspección heurística de Nielsen sobre código y formatos, con énfasis en consistencia/estándares y adaptación al contexto.
- **Tarea:** consultar una cotización externa de AAPL y ejecutar una orden simulada; revisar la fecha en el estado de la cotización y en el historial.
- **Hallazgo S15-01 (severidad 2):** antes se mostraba `2026-12-11 14:30:00` y `America/New_York`; después se muestra la fecha localizada y la zona elegida `America/Lima`.
- **Evidencia:** `docs/evaluacion/formato_antes.csv`, `formato_despues.csv`, capturas en `docs/capturas/s15/` y `tests/format.test.cjs`.
- **Medición:** CLS 0,04482 → 0,04482 y LCP mediano 112 → 120 ms a 390 px; CLS 0,03799 → 0,03799 y LCP 112 → 116 ms a 1366 px; desborde 0 px. El cambio es funcional, no una optimización de rendimiento.
- **Honestidad:** no hubo participantes; la API se interceptó con una respuesta controlada. La prueba con clave real en producción queda pendiente.

## Aplicación de los temas del curso (F.4.5)

| Tema | Evidencia en el proyecto |
|---|---|
| T03–T04 | Tareas principales por módulo y prototipo funcional de Recomendaciones |
| T05–T06 | Metáfora de panel de mercado, señales y cartera; glosario de un rótulo por concepto |
| T07 | Guías visuales, jerarquía, tema claro/oscuro y diseño adaptable |
| T09 | Estados de carga/vacío/error, mensajes y ayuda contextual |
| T10–T11 | Heurística de Nielsen, severidad y corrección medida |
| T12 | Color + texto + símbolo, foco visible, teclado, tablas alternativas y contraste ≥ 6,7:1 en referencias |
| T13 | `es-PE`, `en-US`, `ar-EG` con `lang`/`dir`, RTL y `Intl` |
| T14 | Glosario, rutas propias, modelo conceptual y CLS/LCP |

## Alternativa en tres videos

1. **Producto y demo (~20 min):** problema, usuarios, arquitectura de información, recorrido y estados.
2. **Evaluación y mejora (~20 min):** método, hallazgo S15-01, capturas, mediciones y límites.
3. **Código y entrega (~20 min):** arquitectura, aportes propios, QA, Vercel/Pages, README, informe y cierre.

## Lista de control para grabar

- [x] Enlaces y evidencias principales identificados en README, informe y PPT.
- [x] Método, tarea, hallazgo y métricas definidos sin inventar participantes.
- [ ] Todos los integrantes confirman nombres, alias y aportes.
- [ ] Probar micrófono, compartir pantalla y preparar la demo sin credenciales.
- [ ] Mostrar las etiquetas de datos sintéticos y explicar qué cotizaciones son externas.
- [ ] Comprobar duración total, resolución y audio antes de publicar.
- [ ] Añadir URL de YouTube y fecha de publicación a `docs/entrega/entregable_15.md` y al README.
