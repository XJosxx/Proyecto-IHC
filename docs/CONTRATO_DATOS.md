# Contrato para snapshots externos — `data_real/`

## Propósito

Guardar snapshots generados por la acción de Semana 15 fuera de `data/`. Los JSON precalculados y sintéticos de `data/` permanecen intactos. El snapshot es evidencia de actualización y no sustituye el adaptador de cotizaciones de la aplicación.

## Fuente y proceso

- Fuente: endpoint público Binance Spot `ticker/24hr`.
- Referencias del proveedor: [especificación del endpoint](https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md#24hr-ticker-price-change-statistics) y [uso del dominio de datos públicos](https://github.com/binance/binance-spot-api-docs/blob/master/faqs/market_data_only.md).
- Instrumento por defecto: `BTCUSDT`; la ejecución manual permite indicar otro par spot terminado en `USDT`.
- Frecuencia: manual o una vez al día por GitHub Actions.
- Cada ejecución valida símbolo, precio, volumen y fecha antes de escribir `data_real/cotizacion_<SIMBOLO>.json`.
- En Actions, el archivo se adjunta como artefacto descargable de la ejecución. El workflow no modifica ni commitea la rama.
- `closeTime` es el final de la ventana móvil de 24 horas reportada por el proveedor; no se etiqueta como cierre bursátil.

## Campos

| Campo | Tipo | Significado |
|---|---|---|
| `fuente` | string | Nombre del proveedor |
| `endpoint` | URI | Ruta pública consultada, sin credenciales |
| `simbolo` | string | Par solicitado, por ejemplo BTCUSDT |
| `precio_ultimo` | number > 0 | Último precio del par en la moneda cotizada |
| `moneda_cotizacion` | string | Unidad de precio; USDT para pares terminados en USDT |
| `cambio_24h_pct` | number | Variación porcentual móvil de 24 horas |
| `volumen_base_24h` | number ≥ 0 | Volumen de la moneda base en la ventana móvil |
| `cierre_ventana_24h_utc` | fecha ISO | Marca de tiempo `closeTime` del proveedor |
| `capturado_en_utc` | fecha ISO | Instante en que se descargó y validó la respuesta |
| `naturaleza` | string | Nota sobre alcance y limitaciones del dato |

El esquema formal vive en `pipeline/schema_snapshot.schema.json`; el proceso está en `pipeline/actualizar_datos_reales.mjs`. No se agregan API keys, tokens ni cabeceras de autenticación. Para otros proveedores se debe crear un adaptador y actualizar el contrato, sin editar snapshots a mano.
