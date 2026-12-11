# Guía de uso de Ernesto Investing AI

Esta guía está dirigida a quien visita o revisa la aplicación por primera vez.

## Abrir el proyecto

Desde la raíz del repositorio ejecuta:

```bash
python -m http.server 8000
```

Abre <http://127.0.0.1:8000>. El servidor local permite a la aplicación leer sus JSON con `fetch()`; abrir el HTML directamente con `file://` no ofrece esa capacidad.

## Recorrido recomendado

1. Comienza en [Dashboard](../../index.html): selecciona activo, examina su historia y compara dos instrumentos.
2. Abre [Clasificación](../../clasificacion.html) y [Regresión](../../regresion.html) para conocer las señales y proyecciones precalculadas.
3. Revisa [Recomendaciones](../../recomendaciones.html) para entender la regla combinada y sus conflictos.
4. Compara carteras en [Optimizador](../../optimizador.html) y [Portafolios](../../portafolios.html).
5. Usa [Trading](../../trading.html) para completar una orden de demostración con confirmación explícita.
6. Revisa [Backtesting](../../backtesting.html) para comparar carteras y referencias.

Las guías de cada pantalla están en el [mapa de módulos](../modulos/README.md).

## Cotizaciones externas

- **Acciones y ETF:** Dashboard puede consultar Twelve Data si la persona configura una clave propia. Se guarda solo en `sessionStorage` de esa pestaña.
- **Criptomonedas:** el panel disponible usa el endpoint público de Binance y presenta precios en USDT.
- La aplicación puede mostrar errores de red o límites del proveedor. No reemplaza automáticamente una cotización fallida con datos simulados presentados como actuales.

## Datos simulados y decisiones

La historia de precios, métricas de modelos, portafolios y backtesting son precalculados/sintéticos. Las órdenes nunca salen a un broker. El aviso de simulación y la explicación ampliada están en [Acerca de](../../acerca.html).

## Preferencias y ayudas

- [Configuración](../../configuracion.html): locale, tema y zona horaria.
- [Perfil](../../perfil.html): datos y estado de perfil local.
- [Ayuda](../../ayuda.html): conceptos y atajos disponibles.
- `ar-EG` activa RTL. Los locales árabe, japonés y quechua se muestran como borradores.
