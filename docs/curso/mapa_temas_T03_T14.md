# Mapa de integración de temas del curso (T03–T14)

Referencia: Especificación Semana 15 (`F.4.5`) y Guía de Laboratorio 15 (`L.3.4`).

| Tema | Qué exige la especificación | Evidencia verificable en el repositorio |
|---|---|---|
| **T03–T04** Análisis de tareas y prototipos | Tareas principales y prototipos de los módulos nuevos | `recomendaciones.html`, `js/modules/recomendaciones.js`, `docs/prototipos/S15_como_funciona.md` (Figma Make pendiente de enlace) |
| **T05–T06** Factores humanos y metáforas | Metáforas y modelo mental coherentes | Metáfora de panel bursátil, cartera y señales binarias (`index.html`, `trading.html`, `portafolios.html`); glosario de un rótulo por concepto (`30 sesiones`) |
| **T07** Diseño de interfaces | Guías y principios aplicados a las pantallas | `css/styles.css` (jerarquía visual, tema claro/oscuro, propiedades lógicas, diseño adaptable a 375 px) |
| **T09** Errores y ayuda | Mensajes, estados de error y ayuda contextual | `js/ui.js` (`UI.loading`, `UI.empty`, `UI.error`), `ayuda.html`, confirmaciones en `trading.html` |
| **T10–T11** Evaluación y heurística | Evaluación documentada con método y severidad | `docs/evaluacion/hallazgos_s15.csv`, `docs/evaluacion/resultados_mediciones_s15.md`, `docs/evaluacion/formato_antes.csv` y `formato_despues.csv` |
| **T12** Accesibilidad | Cumplimiento WCAG verificado; el color nunca es único indicador | Enlace «Saltar al contenido», `:focus-visible`, `scope` en tablas, tablas alternativas, señal binaria con color + texto + símbolo (`▲`/`▼`) + signo |
| **T13** Internacionalización | `es-PE`, `en-US` y `ar-EG` con `lang` y `dir` correctos | `locales/*.json` (6 locales), `js/i18n.js`, `js/format.js` (`Intl`), `medicion.html`, `docs/i18n/` |
| **T14** Modelos conceptuales y web | Glosario, rutas propias, rendimiento percibido | `js/router.js`, `docs/uml/`, `docs/rendimiento/w14/`, `docs/pruebas-personas.md`, `manifest.webmanifest`, `sw.js` |
