# Guía rápida de uso — Ernesto Investing AI

## Ejecución local

Los navegadores bloquean `fetch()` al abrir archivos HTML directamente (`file://`). Inicia un servidor HTTP local desde la raíz del proyecto:

```bash
python -m http.server 8000
```

Luego abre <http://127.0.0.1:8000>.

## Cotizaciones externas

- **Acciones y ETF (Twelve Data):** En el Dashboard (`index.html`), introduce tu clave gratuita de Twelve Data. Se guarda únicamente en `sessionStorage` de la pestaña actual y no se sube al repositorio.
- **Criptomonedas (Binance):** El panel de criptomonedas consulta el endpoint público `ticker/24hr` sin clave ni registro y muestra precios en `USDT`.

## Ayuda y accesibilidad en la interfaz

- `ayuda.html`: documentación integrada de pautas IHC y atajos de teclado (`?`, `S`, `Esc`, `Ctrl+Z`).
- `configuracion.html`: selección de idioma (`es-PE`, `en-US`, `ar-EG`, `ja-JP`, `qu-PE`, `pseudo`), zona horaria y tema claro/oscuro.
- `acerca.html`: alcance educativo, licencia CC BY 4.0 y detalle de almacenamiento local.
