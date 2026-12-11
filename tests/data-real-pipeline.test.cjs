/* Valida el contrato del snapshot sin red ni credenciales. */
const assert = require('node:assert/strict');
(async () => {
  const { validarCotizacion } = await import('../pipeline/actualizar_datos_reales.mjs');
  const fixture = { symbol: 'BTCUSDT', lastPrice: '64250.25', priceChangePercent: '-1.25', volume: '123.4', closeTime: 1796420000000 };
  const resultado = validarCotizacion(fixture, 'BTCUSDT', '2026-12-10T12:00:00.000Z');
  assert.equal(resultado.simbolo, 'BTCUSDT');
  assert.equal(resultado.precio_ultimo, 64250.25);
  assert.equal(resultado.moneda_cotizacion, 'USDT');
  assert.equal(resultado.cambio_24h_pct, -1.25);
  assert.equal(resultado.capturado_en_utc, '2026-12-10T12:00:00.000Z');
  assert.throws(() => validarCotizacion({ ...fixture, lastPrice: '0' }, 'BTCUSDT'), /numéricos inválidos/);
  assert.throws(() => validarCotizacion(fixture, 'ETHUSDT'), /no corresponde/);
  assert.throws(() => validarCotizacion(fixture, 'BTC/USDT'), /base alfanumérica/);
  console.log('Pipeline de snapshot externo: contrato, símbolo y campos inválidos verificados.');
})().catch(error => { console.error(error); process.exitCode = 1; });
