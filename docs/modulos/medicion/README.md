# Medición de interfaz

## Propósito

Ofrece una vista para medir truncamiento y desbordes en páginas, locales y tamaños seleccionados; permite exportar resultados CSV.

## Recorrido

Selecciona página, idioma y ancho de viewport. Revisa los elementos detectados y la comparación disponible; exporta CSV si necesitas conservar esa ejecución.

## Implementación

- Página: [`medicion.html`](../../../medicion.html).
- Lógica: [`js/medicion.js`](../../../js/medicion.js).
- La detección se basa en dimensiones DOM como `scrollWidth` y `clientWidth`; no equivale a auditoría completa de accesibilidad.
- Evidencias del proyecto: [`docs/i18n/`](../../i18n/README.md), [`docs/evaluacion/`](../../evaluacion/README.md) y [`docs/evidencias/`](../../evidencias/README.md).

## Límites

Una medición automática no cubre todos los estados interactivos, combinaciones de datos, lector de pantalla, contraste ni usabilidad. El CSV debe identificar su alcance y entorno.

## Al modificar

Conserva pseudolocalización, exportación utilizable, etiquetas accesibles y lectura de resultados. No presentes ausencia de desbordes como certificación WCAG.
