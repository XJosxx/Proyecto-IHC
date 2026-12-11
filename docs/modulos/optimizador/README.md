# Optimizador de carteras

## Propósito

Visualiza soluciones precalculadas de Markowitz, NSGA-II y NSGA-III, incluyendo riesgo, rendimiento y composición de cartera.

## Recorrido

Elige el método o conjunto de puntos, explora el frente y selecciona una solución. Revisa pesos y métricas de la selección y, si procede, envíala como propuesta a Portafolios/Trading mediante el control explícito.

## Implementación

- Página: [`optimizador.html`](../../../optimizador.html).
- Lógica: [`js/modules/optimizador.js`](../../../js/modules/optimizador.js).
- Fuente: `07_optimizador_markowitz_nsga.json`.
- El gráfico interactivo se acompaña de detalle tabular y selección accesible por teclado.

## Límites

No ejecuta Markowitz ni algoritmos evolutivos en el navegador. Los puntos y pesos provienen del JSON sintético. La selección es una sugerencia de demostración.

## Al modificar

Respeta restricciones de pesos codificadas por los datos, distingue series/métodos y conserva detalle del punto seleccionado, navegación por teclado y aviso de simulación.
