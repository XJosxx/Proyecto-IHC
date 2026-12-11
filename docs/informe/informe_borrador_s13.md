# Informe del proyecto — Ernesto Investing AI

> **Versión final (Semana 13):** [`informe_final.md`](informe_final.md), [`informe_final.docx`](informe_final.docx) y [`informe_final.pdf`](informe_final.pdf), con 10 capítulos, índice, 12 figuras y tres anexos. Este archivo se conserva como borrador técnico de trabajo.

**Estado:** documento técnico del prototipo. Los campos identificados como pendientes requieren evidencia o información del equipo; no representan pruebas realizadas. El documento debe completarse con las capturas y revisarse antes de su presentación.

## 1. Resumen ejecutivo

Ernesto Investing AI es un sitio educativo para explorar información de mercado, predicciones simuladas y carteras hipotéticas. Reúne nueve módulos y cuatro pantallas de apoyo en una navegación compartida. Las operaciones no se envían a un bróker ni utilizan dinero real. Las cotizaciones externas disponibles dependen del proveedor y del plan; los modelos y el histórico de demostración son sintéticos. El sistema no ofrece asesoría de inversión.

## 2. Objetivos y usuarios

El objetivo es facilitar la exploración de activos, la comparación de señales y la comprensión de riesgo e incertidumbre. El usuario puede observar una cotización, revisar una clasificación binaria, consultar proyecciones con intervalos, comparar carteras y ensayar una orden. Las tareas se presentan con indicadores textuales y numéricos, avisos y controles de configuración.

**Evidencia pendiente:** perfiles y necesidades validados con usuarios; integrantes y distribución de tareas.

## 3. Arquitectura

El sitio utiliza HTML, CSS y JavaScript sin compilación. `js/common.js` construye la navegación, el aviso y el tema; `js/i18n.js` y `js/format.js` gestionan idiomas y formatos. Cada módulo carga los JSON que necesita mediante `fetch`. ECharts se usa para gráficos y los componentes compartidos de `js/ui.js` proporcionan estados y confirmación. El almacenamiento del navegador conserva preferencias, watchlist, cartera y órdenes; la clave de cotizaciones y sus respuestas se guardan en la sesión de la pestaña.

**Evidencia disponible:** [captura del Dashboard en español a 1280 px](capturas/index-es-PE-1280.png) y [captura en árabe a 375 px](capturas/index-ar-EG-375.png). Falta completar el diagrama de arquitectura y las capturas de estados interactivos.

## 4. Datos y servicios

Los trece archivos de `data/` contienen resultados precalculados y datos de demostración; no se entrenan modelos ni se recalculan algoritmos evolutivos en el navegador. Twelve Data ofrece consultas de acciones y ETF sujetas a clave, cobertura y límites del plan; Binance ofrece una consulta pública de criptomonedas en pares USDT. USDT se muestra como tal y no se convierte a USD. Las fechas de los proveedores se muestran junto a los precios. Las posiciones iniciales, umbrales, series históricas y modelos siguen siendo de demostración.

Las respuestas de Twelve Data para AAPL en modo de demostración y de Binance para BTC/USDT se comprobaron por HTTP desde el entorno de desarrollo. Falta verificar una clave personal y los recorridos de la aplicación en navegador.

## 5. Interfaz y pautas IHC

La pantalla de ayuda documenta las pautas G1, G2, G10, G11 y G17. La interfaz incluye enlace para saltar al contenido, foco visible, etiquetas en controles, tablas y estados comunes. Los resultados direccionales combinan signo, símbolo y color. El aviso compartido identifica los resultados simulados y la información externa.

**Evidencia disponible:** 28 capturas de primera pantalla de las 14 páginas en [español a 1280 px y árabe a 375 px](capturas/), y cuatro capturas adicionales en tema oscuro. Falta comprobar cada pauta en todos los estados interactivos.

## 6. Modelos y resultados

La clasificación contiene 18 modelos y usa exclusivamente las señales SUBE y BAJA. La regresión presenta 30 sesiones y bandas p10–p90. El optimizador muestra resultados ya calculados para Markowitz, NSGA-II y NSGA-III; hay tres niveles de cartera. El backtesting presenta los resultados y referencias incluidos en el archivo original sin alterarlos.

La prueba `tests/data-integrity.cjs` comprueba las dimensiones, las clases, los límites de pesos y la coherencia de curvas. La tolerancia de ±0,01 entre mediana final y retorno redondeado no se cumple para META, MSFT y SPY: la mayor diferencia es 0,021411. Los JSON se preservan intactos.

## 7. Internacionalización

Existen recursos para español de Perú, inglés de Estados Unidos, árabe de Egipto, japonés, quechua y pseudolocalización. Árabe utiliza dirección RTL; árabe, japonés y quechua se marcan como borradores. Los números, fechas y moneda usan `Intl` y se respeta la zona horaria seleccionada. El usuario puede comparar una página a 375 o 1280 px con pseudolocalización y exportar un CSV de prueba técnica.

**Evidencia disponible:** 26 CSV `PRUEBA_TECNICA_BOT` de las 13 páginas en [español y árabe a 375 px](capturas/mediciones/). El método midió 843 elementos sin detectar desbordes; no examina todos los estados ni sustituye la revisión manual. Falta la revisión de traducciones por hablantes competentes, especialmente del quechua, y una captura en inglés.

## 8. Accesibilidad y adaptación

El diseño incorpora propiedades lógicas para RTL y una estructura adaptable. La medición automatizada y el smoke preparado permiten buscar desbordes, pero no demuestran por sí solos conformidad WCAG 2.2 AA. Hay que comprobar manualmente teclado, foco, contraste, alternativas de gráficos y estados interactivos en ambos temas y direcciones.

**Evidencia disponible:** capturas y prueba automatizada a 375 px en LTR y RTL; se comprobaron el primer foco, las etiquetas de controles, los encabezados de tablas y los nombres de gráficos en español y árabe, además del foco inicial del diálogo y la persistencia del tema. Falta la auditoría completa de contraste y navegación por teclado.

## 9. Pruebas

Las pruebas sin dependencias verifican referencias y sintaxis, disponibilidad de 14 páginas y 13 JSON mediante HTTP local, invariantes de los datos, plurales y dirección, adaptadores con respuestas controladas y validación/cancelación/ejecución de órdenes simuladas. El 27 de noviembre de 2026 se ejecutó `tests/browser-check.cjs` con el Playwright existente de Python y Chrome 158.0.8127.37: 14 páginas a 1280 y 375 px en español y árabe; las 14 páginas a 375 px en inglés, japonés, quechua y pseudo; y tema oscuro en español y árabe a 375 px. También pasaron los recorridos controlados de cotización, orden, Watchlist, exportación CSV y persistencia del tema. `tests/smoke.spec.js` no se ejecutó porque requiere `@playwright/test`.

**Evidencia disponible:** capturas y CSV en `docs/capturas/`; ver `docs/revision_estado.md` para el alcance y limitaciones. Falta registrar una prueba con clave personal y completar la revisión manual.

## 10. Conclusiones, responsabilidades y uso de IA

El prototipo integra las vistas principales y separa las cotizaciones externas de los datos de demostración. Persisten verificaciones de navegador, revisión de traducciones y evidencia de accesibilidad. El código se elaboró con asistencia de IA y debe ser revisado por el equipo; las respuestas de las API, los resultados y las conclusiones deben comprobarse antes de su presentación.

**Pendiente del equipo:** nombres, contribuciones, reuniones, enlace de Figma y capturas reales. La publicación no forma parte del alcance acordado en este repositorio.
