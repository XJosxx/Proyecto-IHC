# Guía funcional y técnica de los módulos

Ernesto Investing AI es una aplicación web estática para explorar datos de mercado de demostración, observar resultados precalculados y recorrer tareas de portafolio. No ejecuta modelos de inversión en el navegador y no ofrece asesoría financiera.

## Empezar en cinco minutos

Desde la raíz del repositorio, inicia un servidor HTTP local:

```bash
python -m http.server 8000
```

Abre `http://127.0.0.1:8000`. No abras los HTML con `file://`: el navegador necesita `fetch()` para leer `data/*.json` y `locales/*.json`.

## Arquitectura en una mirada

- **Páginas:** cada módulo tiene su HTML en la raíz, por ejemplo `clasificacion.html`.
- **Estilos:** `css/styles.css` contiene componentes, temas, diseño adaptable y reglas RTL.
- **Arranque común:** las páginas cargan `js/i18n.js`, `js/format.js`, `js/ui.js`, `js/router.js` y `js/common.js`.
- **Lógica propia:** `js/modules/` contiene módulos de modelos y algunas pantallas; Dashboard, Watchlist y Trading conservan lógica propia en su HTML o en `js/quotes.js`.
- **Datos:** `data/*.json` contiene datasets precalculados de demostración. `data_real/` es independiente y se rige por [`CONTRATO_DATOS.md`](../CONTRATO_DATOS.md).
- **Gráficos:** ECharts 5.5.1 desde CDN. Las tablas alternativas son la forma accesible de consultar los valores del gráfico.
- **Idiomas:** `locales/*.json`; `ar-EG` activa RTL. El estado compartido de preferencias y actividad se guarda en el navegador.

## Mapa de páginas

Cada guía enlazada explica el propósito, recorrido de uso, dependencias, límites de los datos y archivos de entrada de la página.

| Módulo | Página | Guía |
|---|---|---|
| Dashboard, detalle y comparación | [`index.html`](../../index.html) | [Dashboard](dashboard/README.md) |
| Watchlist y alertas | [`watchlist.html`](../../watchlist.html) | [Watchlist](watchlist/README.md) |
| Trading simulado | [`trading.html`](../../trading.html) | [Trading](trading/README.md) |
| Leaderboard | [`leaderboard.html`](../../leaderboard.html) | [Leaderboard](leaderboard/README.md) |
| Clasificación | [`clasificacion.html`](../../clasificacion.html) | [Clasificación](clasificacion/README.md) |
| Regresión | [`regresion.html`](../../regresion.html) | [Regresión](regresion/README.md) |
| Optimizador | [`optimizador.html`](../../optimizador.html) | [Optimizador](optimizador/README.md) |
| Portafolios | [`portafolios.html`](../../portafolios.html) | [Portafolios](portafolios/README.md) |
| Backtesting | [`backtesting.html`](../../backtesting.html) | [Backtesting](backtesting/README.md) |
| Recomendaciones | [`recomendaciones.html`](../../recomendaciones.html) | [Recomendaciones](recomendaciones/README.md) |
| Perfil | [`perfil.html`](../../perfil.html) | [Perfil](perfil/README.md) |
| Configuración | [`configuracion.html`](../../configuracion.html) | [Configuración](configuracion/README.md) |
| Ayuda | [`ayuda.html`](../../ayuda.html) | [Ayuda](ayuda/README.md) |
| Acerca de | [`acerca.html`](../../acerca.html) | [Acerca de](acerca/README.md) |
| Medición | [`medicion.html`](../../medicion.html) | [Medición](medicion/README.md) |

## Flujos entre módulos

1. **Explorar:** Dashboard → detalle del activo → Regresión.
2. **Comparar señales:** Clasificación → Regresión → Optimizador → Portafolios.
3. **Decidir qué revisar:** Recomendaciones combina resultados existentes y enlaza a los módulos de análisis.
4. **Simular una operación:** Watchlist o Portafolios → Trading. La cartera seleccionada es una propuesta; no genera órdenes sin acción explícita.
5. **Revisar resultados históricos:** Backtesting presenta las curvas precalculadas con sus comparadores y limitaciones.

Los módulos comparten activo seleccionado, idioma, tema y algunas decisiones mediante utilidades del navegador. Revisa [`js/common.js`](../../js/common.js), [`js/ui.js`](../../js/ui.js) y [`js/router.js`](../../js/router.js) antes de cambiar comportamiento transversal.

## Reglas para contribuir

- No modificar `data/*.json` ni `figma-src/`.
- No añadir framework, compilador ni dependencias de ejecución; se usa HTML, CSS y JavaScript nativo.
- El texto visible debe venir de `locales/*.json`; conservar los seis locales y las claves equivalentes.
- No calcular modelos en vivo ni convertir las cantidades USD al cambiar de idioma.
- Mantener señales binarias `SUBE`/`BAJA`, incertidumbre visible, aviso de simulación y una alternativa tabular para cada gráfico.
- Para cambios visuales comprobar LTR/RTL y ancho móvil; para cambios funcionales consultar las pruebas y el estado vivo en [`AGENTS.md`](../../AGENTS.md).

## Referencias

- [Guía de usuario](../guia-usuario/README.md)
- [Especificaciones y guías de curso](../contexto/README.md)
- [Contrato de datos externos](../CONTRATO_DATOS.md)
- [Informes](../informe/README.md) y [evidencias CSV](../evidencias/README.md)
