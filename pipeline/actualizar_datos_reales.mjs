import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const simboloSeguro = /^[A-Z0-9]{2,16}USDT$/;

export function validarCotizacion(data, simbolo, capturadaEn = new Date().toISOString()) {
  if (!simboloSeguro.test(simbolo)) throw new Error('El símbolo debe tener una base alfanumérica seguida por USDT.');
  if (!data || data.symbol !== simbolo) throw new Error('La respuesta del proveedor no corresponde al símbolo solicitado.');
  const precio = Number(data.lastPrice);
  const variacion = Number(data.priceChangePercent);
  const volumen = Number(data.volume);
  const cierreMs = Number(data.closeTime);
  if (![precio, variacion, volumen, cierreMs].every(Number.isFinite) || precio <= 0 || volumen < 0 || cierreMs <= 0) {
    throw new Error('La respuesta del proveedor contiene campos numéricos inválidos.');
  }
  const cierre = new Date(cierreMs);
  const capturada = new Date(capturadaEn);
  if (!Number.isFinite(cierre.getTime()) || !Number.isFinite(capturada.getTime())) throw new Error('La respuesta contiene una fecha inválida.');
  return {
    fuente: 'Binance Spot REST API',
    endpoint: 'https://data-api.binance.vision/api/v3/ticker/24hr',
    simbolo,
    precio_ultimo: precio,
    moneda_cotizacion: 'USDT',
    cambio_24h_pct: variacion,
    volumen_base_24h: volumen,
    cierre_ventana_24h_utc: cierre.toISOString(),
    capturado_en_utc: capturada.toISOString(),
    naturaleza: 'Cotización externa de ventana móvil de 24 horas; no equivale a precio de cierre bursátil ni a asesoría.'
  };
}

export async function actualizar(simbolo = process.env.BINANCE_SYMBOL || 'BTCUSDT') {
  if (!simboloSeguro.test(simbolo)) throw new Error('Símbolo inválido: usa un par spot cuya moneda cotizada sea USDT.');
  const url = new URL('https://data-api.binance.vision/api/v3/ticker/24hr');
  url.searchParams.set('symbol', simbolo);
  const respuesta = await fetch(url, { signal: AbortSignal.timeout(15000), headers: { accept: 'application/json' } });
  if (!respuesta.ok) throw new Error(`Binance respondió HTTP ${respuesta.status}.`);
  const data = await respuesta.json();
  const registro = validarCotizacion(data, simbolo);
  const salida = path.join(raiz, 'data_real', `cotizacion_${simbolo}.json`);
  await fs.mkdir(path.dirname(salida), { recursive: true });
  await fs.writeFile(salida, JSON.stringify(registro, null, 2) + '\n', 'utf8');
  return salida;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  actualizar(process.argv[2]).then(salida => {
    console.log(`Snapshot externo validado: ${path.relative(raiz, salida)}`);
  }).catch(error => {
    console.error(`No se actualizó el snapshot: ${error.message}`);
    process.exitCode = 1;
  });
}
