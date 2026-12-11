# Declaración de uso de IA y trazabilidad

El registro completo y literal de los prompts utilizados durante el proyecto (Semanas 13, 14 y 15) se mantiene en la raíz del repositorio:

- [`PROMPTS_USADOS.md`](../../PROMPTS_USADOS.md)

## Resumen de alcance y veracidad

1. **Asistencia de IA generativa:** Parte del código HTML/CSS/JS, pruebas automatizadas, diagramas PlantUML y redacción técnica fueron asistidos por herramientas de IA generativa. Todo el código y las mediciones de laboratorio fueron ejecutados, revisados y verificados por el equipo en el repositorio.
2. **Datos sintéticos y simulaciones:** Los modelos de clasificación y regresión, los frentes de Pareto (Markowitz, NSGA-II, NSGA-III), los portafolios y el backtesting son **simulados** y precalculados en `data/*.json`. El navegador no entrena modelos.
3. **Datos externos:** Las cotizaciones en vivo de Dashboard, Watchlist y Trading provienen de Twelve Data (con clave personal en `sessionStorage`) y de la API pública de Binance (`ticker/24hr`), conservando la divisa sin conversión.
4. **Pruebas automatizadas:** Toda ejecución automatizada en navegador se etiqueta `PRUEBA_TECNICA_BOT` y no se presenta como prueba con participantes humanos.
