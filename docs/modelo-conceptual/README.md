# Modelo conceptual del sistema

El modelo conceptual de **Ernesto Investing AI** parte de una separación estricta entre cálculo previo y visualización en navegador:

1. **Sin servidor propio ni entrenamiento en vivo:** El navegador lee resultados precalculados desde `data/*.json` y, opcionalmente, cotizaciones puntuales desde proveedores externos (`js/quotes.js`) o snapshots validados en `data_real/` (`pipeline/actualizar_datos_reales.mjs`).
2. **Estado compartido en cliente:** Las preferencias (idioma, tema, zona horaria), la lista de vigilancia, las alertas, las decisiones de recomendaciones y las órdenes simuladas se persisten localmente en el navegador (`localStorage` / `sessionStorage` según corresponda).
3. **Glosario unificado:** Se mantiene un solo rótulo por concepto en toda la interfaz (por ejemplo, `30 sesiones`, `SUBE`/`BAJA`, `p10–p90`).

## Artefactos relacionados

- Diagrama de clases del modelo conceptual: [`docs/uml/clases_modelo_conceptual.png`](../uml/clases_modelo_conceptual.png) y [`.puml`](../uml/clases_modelo_conceptual.puml)
- Matriz de Norman y declaración de pruebas con personas: [`docs/pruebas-personas.md`](../pruebas-personas.md)
- Contrato de snapshots externos: [`docs/CONTRATO_DATOS.md`](../CONTRATO_DATOS.md)
