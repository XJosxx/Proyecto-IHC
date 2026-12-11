# Revisión del estado del proyecto — 27 de noviembre de 2026

Esta revisión se basa en los archivos y el código presentes; no sustituye las pruebas en navegador ni certifica conformidad WCAG.

## Pendientes prioritarios

1. **Integración (commit 9):** comprobar en navegador los recorridos entre módulos. La cartera elegida se presenta en Trading como propuesta, sin generar órdenes automáticamente; el portafolio de posiciones y la propuesta siguen siendo estados diferentes. La Watchlist registra las alertas cuando las detecta, no cuando se produjo un evento externo.
2. **Internacionalización:** las nuevas cadenas de Dashboard, Watchlist, Trading, Leaderboard y medición cuentan con traducciones de borrador en árabe y japonés; las nuevas cadenas en quechua usan inglés provisional. También hay datos descriptivos procedentes de JSON en español y se deben revisar todas las pantallas en los seis locales.
3. **Medición (commit 10):** se generaron 26 CSV para las 13 páginas en español y árabe a 375 px: 843 elementos medidos, sin desbordes detectados por el método. Esta medición no cubre todos los estados interactivos ni sustituye una auditoría manual.
4. **Pruebas y documentación (commit 11):** `tests/browser-check.cjs` se ejecutó con Playwright y Chrome existentes; `tests/smoke.spec.js` no se ejecutó porque `@playwright/test` no está instalado. Hay 28 capturas de primera pantalla; faltan aportes del equipo y revisión visual de otros estados.
5. **Accesibilidad y estados:** revisar carga, vacío, error y reintento en cada módulo; tablas alternativas para todos los gráficos; controles, foco, contraste y navegación con teclado. La existencia de estilos y utilidades no demuestra que todos los módulos cumplan.
6. **Pautas IHC:** G1, G2, G10, G11 y G17 están documentadas en Ayuda; verificar que correspondan a comportamientos implementados.
7. **Verificación transversal:** servir las 13 páginas y los 13 JSON; probar idiomas, tema, consola, formato de fechas y divisas, clasificación binaria y fidelidad del backtesting. No marcar estos criterios como cumplidos sin evidencia.

## Estado observado

- Existen las 13 páginas principales y de soporte, los seis archivos de locale y los cinco módulos de modelos en `js/modules/`.
- Los commits de integración y medición están creados; la documentación, pruebas y evidencias se agrupan en el commit final del plan.
- El aviso sintético y la navegación se generan desde `js/common.js`; el pie enlaza a la página de medición.
- La clase CSS del encabezado colisionaba con las barras de pesos; se separaron sus selectores para permitir estilos independientes.
- Las referencias de los gráficos de backtesting tienen colores distintos por tema; su contraste calculado frente a la superficie de cada tema es al menos 6,76:1. Las series, la leyenda y el resto de componentes siguen pendientes de auditoría visual integral.
- Dashboard, Watchlist y Trading pueden consultar Twelve Data con clave de sesión. Trading solicita una cotización por orden y Watchlist por activo; no usan un precio sintético como sustituto si falla la API. La respuesta pública de demostración para AAPL y la autorización CORS se comprobaron por HTTP; falta probar los recorridos con una clave personal y en navegador. Los datos históricos, modelos, saldos iniciales y umbrales siguen siendo sintéticos.
- El Dashboard consulta pares de criptomonedas de la API pública de Binance sin clave; se verificó una respuesta BTC/USDT por HTTP. Falta comprobar el flujo completo desde el navegador y otras regiones.
- La prueba de integridad acepta ±0,03 para regresión: META (0,021411), MSFT (0,014745) y SPY (0,013135) superan la tolerancia de ±0,01 solicitada porque el retorno en JSON está redondeado. No se alteraron los datos originales.
- `tests/http-check.cjs` verificó por HTTP local las 14 páginas y los 13 JSON; esto no reemplaza la revisión en navegador.
- Chrome verificó 14 páginas a 1280 y 375 px en español y árabe, y a 375 px en inglés, japonés, quechua y pseudo; también verificó el tema oscuro en español y árabe a 375 px. En español y árabe a 375 px se comprobó el primer foco de teclado, las etiquetas de controles, los encabezados de tablas y los nombres de gráficos. Se corrigieron un desborde RTL, la navegación móvil y la codificación de 316 cadenas árabes. La prueba automatizada no certifica contraste ni conformidad WCAG.
- Figma, publicación y evidencias externas siguen pendientes; la instrucción del proyecto indica no abordar aún la publicación.
