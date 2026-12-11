# Configuración

## Propósito

Centraliza preferencias de idioma, zona horaria y apariencia de la interfaz.

## Recorrido

Elige el idioma por endónimo, configura zona horaria y tema claro/oscuro, y verifica que los cambios se reflejen en el resto del sitio. Árabe activa dirección RTL. Árabe, japonés y quechua se identifican como traducciones en borrador.

## Implementación

- Página: [`configuracion.html`](../../../configuracion.html); lógica en [`js/modules/configuracion.js`](../../../js/modules/configuracion.js).
- Motor común: [`js/i18n.js`](../../../js/i18n.js), [`js/format.js`](../../../js/format.js) y [`css/styles.css`](../../../css/styles.css).
- Las preferencias persisten localmente en el navegador.

## Al modificar

Mantén `lang` y `dir` sincronizados, sin banderas, con endónimos y avisos de borrador. Formatea números/fechas con `Intl`; cambiar idioma no convierte cantidades USD. Usa propiedades CSS lógicas para RTL.
