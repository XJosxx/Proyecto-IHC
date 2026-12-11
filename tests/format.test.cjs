/* Verifica la conversión de hora local del proveedor a la zona seleccionada. */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const i18n = { locale: () => 'en-US' };
const context = {
  window: { I18n: i18n }, I18n: i18n,
  localStorage: { getItem: () => 'America/Lima', setItem: () => {} },
  Intl, Date, Number, String, JSON, Object, Array, Math
};
vm.createContext(context);
vm.runInContext(fs.readFileSync('js/format.js', 'utf8'), context);
const fmt = context.window.fmt;
fmt.setTz('Asia/Tokyo');
function esperado(utc) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Tokyo', year: 'numeric', month: 'short', day: '2-digit',
    hour: '2-digit', minute: '2-digit'
  }).format(new Date(utc));
}
assert.equal(fmt.datetime('2026-12-04 16:00:00', 'America/New_York'), esperado('2026-12-04T21:00:00Z'));
assert.equal(fmt.datetime('2026-03-08 03:30:00', 'America/New_York'), esperado('2026-03-08T07:30:00Z'));
assert.equal(fmt.getTz(), 'Asia/Tokyo');
console.log('Fechas de proveedor: hora de origen, cambio DST y zona seleccionada verificados.');
