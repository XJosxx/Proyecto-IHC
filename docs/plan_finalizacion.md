# Plan de finalización

Este plan sigue el orden de `AGENTS.md` y el cambio posterior solicitado: cotizaciones externas, operaciones y modelos simulados. Las marcas indican trabajo realizado, no una certificación global.

## 1. Integración de mercado

- [x] Conectar la consulta de acciones y ETF en Dashboard a Twelve Data con clave de sesión.
- [x] Conectar precios de Watchlist y ejecución simulada de órdenes a cotizaciones del proveedor, sin sustitución silenciosa por precios sintéticos.
- [x] Mostrar valores incompletos cuando faltan cotizaciones y conservar el historial de órdenes.
- [x] Conectar cotizaciones de criptomonedas a la API pública de Binance sin clave.
- [x] Comprobar una respuesta de demostración de Twelve Data y las cabeceras CORS por HTTP.
- [ ] Probar acciones y ETF con una clave personal válida y comprobar límites, cobertura y retraso del plan.
- [x] Probar en Chrome el recorrido de cotización controlada, orden, Watchlist, exportación y tema; los históricos, posiciones iniciales y modelos siguen siendo de demostración.

## 2. Internacionalización y accesibilidad

- [x] Corregir interpolación de parámetros en pseudolocalización.
- [x] Permitir medir las páginas a 375 y 1280 px y exportar CSV de prueba técnica.
- [x] Mejorar el foco y la descripción del diálogo y verificar cancelación con una prueba aislada.
- [ ] Revisar todas las traducciones, especialmente quechua y contenidos descriptivos en español procedentes de JSON.
- [x] Ejecutar mediciones técnicas LTR y RTL para las 13 páginas a 375 px y comprobar el primer foco de teclado, etiquetas, encabezados y nombres de gráficos en Chrome.
- [ ] Completar la auditoría manual de teclado, contraste, estados y alternativas de gráficos en ambos temas; las pruebas automáticas no certifican WCAG.

## 3. Verificación

- [x] Verificar HTTP local, referencias, JSON, invariantes de modelos, i18n y lógica de Trading con pruebas sin dependencias.
- [x] Preparar smoke de Playwright para páginas, idioma, anchura y recorridos.
- [x] Ejecutar una comprobación equivalente con Playwright y Chrome existentes: 14 páginas, 1280 y 375 px en español/árabe; 375 px en los otros cuatro locales; recorridos principales y tema oscuro.
- [ ] Completar la revisión visual de todos los estados interactivos. El archivo `smoke.spec.js` usa `@playwright/test` y no se ejecutó; se usó `browser-check.cjs` con Playwright existente.
- [x] Documentar el desfase de regresión por redondeo sin alterar los datos originales.

## 4. Entrega

- [x] Actualizar lista de revisión, bitácora y documentación de ejecución.
- [x] Incorporar capturas y resultados técnicos al informe.
- [ ] Incorporar nombres, aportes del equipo y validación lingüística al informe.
- [ ] Revisar el checklist final y marcar solo lo comprobado. La publicación sigue fuera del alcance acordado.
