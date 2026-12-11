# Portafolios

## Propósito

Compara tres carteras demostrativas —Conservadora, Moderada y Agresiva— y explica sus pesos y composición.

## Recorrido

Selecciona un perfil, revisa distribución y motivos asociados a los activos y usa “Llevar a Trading” para enviar una propuesta revisable. El envío no crea una orden automáticamente.

## Implementación

- Página: [`portafolios.html`](../../../portafolios.html).
- Lógica: [`js/modules/portafolios.js`](../../../js/modules/portafolios.js).
- Fuente: `08_portafolios_3_niveles_riesgo.json`.
- El estado de cartera elegida se comparte mediante las utilidades de almacenamiento local.

## Límites

Perfiles y razones son resultados precalculados y simulados. No recalcular asignaciones ni asumir que una cartera elegida equivale a posiciones existentes en Trading.

## Al modificar

Conserva sumas y límites tal como los define el dataset, compara los perfiles con las mismas unidades y ofrece texto/tabla alternativos para el gráfico de composición.
