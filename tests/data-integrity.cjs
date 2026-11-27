/* Comprueba invariantes de los datos precalculados sin modificarlos. */
const fs = require('fs'), assert = require('node:assert/strict');
const read = name => JSON.parse(fs.readFileSync(`data/${name}`, 'utf8'));
const classification = read('05_clasificadores_binarios.json');
assert.equal(classification.modelos.length, 18);
assert.equal(Object.keys(classification.predicciones).length, 26);
for (const [ticker, prediction] of Object.entries(classification.predicciones)) {
  assert.equal(prediction.modelos.length, 18, ticker);
  assert.ok(['SUBE', 'BAJA'].includes(prediction.consenso), ticker);
  for (const model of prediction.modelos) assert.ok(['SUBE', 'BAJA'].includes(model.senal) && model.prob_sube >= 0 && model.prob_sube <= 1, ticker);
}
const regression = read('06_regresores_precio_30d.json');
assert.equal(regression.modelos.length, 18); assert.equal(regression.fechas_pronostico.length, 30);
for (const [ticker, prediction] of Object.entries(regression.predicciones)) {
  for (const key of ['ensamble_mediana', 'banda_p10', 'banda_p90']) assert.equal(prediction[key].length, 30, `${ticker} ${key}`);
  assert.ok(Math.abs(prediction.ensamble_mediana[29] - prediction.precio_ultimo * (1 + prediction.retorno_proyectado_30d_pct / 100)) <= 0.03, ticker);
}
const optimization = read('07_optimizador_markowitz_nsga.json');
for (const key of ['markowitz_universo_completo', 'markowitz_elegibles', 'nsga2_elegibles', 'nsga3_elegibles']) for (const point of optimization[key]) {
  const weights = Object.values(point.pesos); assert.ok(Math.abs(weights.reduce((a, b) => a + b, 0) - 1) <= 0.02, `${key} ${point.id}`); assert.ok(Math.max(...weights) <= 0.2501, `${key} ${point.id}`);
}
const portfolios = read('08_portafolios_3_niveles_riesgo.json'); assert.equal(portfolios.niveles.length, 3);
const backtest = read('09_backtesting_portafolios.json');
for (const [name, item] of Object.entries(backtest.carteras)) assert.ok(Math.abs(item.curva.at(-1) - backtest.base - item.metricas.retorno_total_pct) <= 0.05, name);
console.log('Clasificación, regresión, restricciones de pesos y backtesting: invariantes válidos.');
