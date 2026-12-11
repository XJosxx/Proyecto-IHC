# Perfil

## Propósito

Presenta la identidad local de la persona usuaria y sus datos de perfil asociados a la experiencia de demostración.

## Recorrido

Consulta los datos que la interfaz muestra y navega a Configuración para personalizar idioma, tema o zona horaria. No requiere una cuenta remota.

## Implementación

- Página: [`perfil.html`](../../../perfil.html); lógica de soporte en [`js/modules/perfil.js`](../../../js/modules/perfil.js).
- Utiliza navegación e internacionalización comunes.
- Los datos personales de demostración, si se guardan, permanecen en el navegador.

## Límites

No existe autenticación ni perfil sincronizado con un servidor. No introducir campos que aparenten verificación de identidad o almacenamiento remoto.

## Al modificar

Explica qué datos persisten y dónde; usa etiquetas accesibles y conserva la traducción de cada cadena. Revisa el estado inicial sin datos personalizados.
