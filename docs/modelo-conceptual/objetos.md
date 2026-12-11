# Objetos del dominio

## Alcance

El modelo conecta activos, series de precios, resultados precalculados, decisiones del usuario y preferencias locales. Sus clases describen responsabilidades del dominio, no necesariamente clases de JavaScript instanciadas en el navegador.

## Objetos principales

| Objeto | Responsabilidad | Datos principales | Relaciones |
|---|---|---|---|
| `Activo` | Identifica un instrumento del universo y sus métricas descriptivas. | ticker, nombre, grupo, precio de referencia, variaciones y riesgo | Tiene una serie histórica; puede ser evaluado por clasificadores y regresores. |
| `SeriePrecio` | Representa barras OHLCV para fechas de mercado. | fecha, apertura, máximo, mínimo, cierre y volumen | Pertenece a un activo; la historia de demostración es sintética. |
| `ClasificadorTendencia` | Describe una salida direccional precalculada. | modelo, familia, probabilidad y señal binaria | Evalúa activos; sus resultados alimentan el consenso y Recomendaciones. |
| `RegresorPrecio` | Contiene proyecciones y métricas de error precalculadas. | horizonte, mediana, bandas p10/p90 y retorno | Proyecta activos; sus resultados alimentan Recomendaciones. |
| `Recomendacion` | Expone la regla que combina señales existentes y la decisión local. | alineación/conflicto, regla y estado de decisión | Depende de clasificación y regresión para el mismo activo. |
| `FronteraOptimizacion` | Agrupa soluciones precalculadas por método. | método, riesgo, retorno y puntos | Puede presentar carteras modelo como propuestas. |
| `PortafolioModelo` | Describe una composición de activos y pesos. | perfil, activos, pesos y métricas | Puede compartirse con Trading como propuesta revisable. |
| `ResultadoBacktest` | Almacena curvas, métricas y rebalanceos comparables. | series base 100, drawdown, retorno y fechas | Compara una cartera con referencias. |
| `Watchlist` / `AlertaPrecio` | Representa seguimiento personal local y reglas de alerta. | tickers, umbral, tipo y estado | Vigila activos; persiste en el navegador. |
| `OrdenSimulada` | Registra una orden educativa confirmada por la persona. | lado, cantidad, precio de referencia y fecha | Se asocia con un activo, sin ejecución bursátil real. |
| `PreferenciasUsuario` | Personaliza idioma, zona horaria y tema. | locale, zona horaria y modo visual | Afecta formato y presentación de las páginas. |

## Límites del modelo

- No existe backend propio ni identidad autenticada.
- `data/*.json` contiene resultados sintéticos precalculados y se conserva intacto.
- Twelve Data y Binance pueden aportar cotizaciones puntuales; eso no convierte los modelos ni históricos en datos observados.
- Listas, decisiones y órdenes simuladas son estado local, no una cuenta sincronizada.
- La cartera que se envía desde Optimizador o Portafolios a Trading es una propuesta; no crea órdenes automáticamente.

## Artefactos

- [Diagrama de clases](S14_UML_clases.png) y [fuente](S14_UML_clases.puml).
- [Tabla CSV de objetos](S14_objetos.csv), [glosario](glosario.md) y [matriz de Norman](norman.md).
