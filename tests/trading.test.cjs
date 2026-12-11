/* Prueba la ejecución simulada con cotizaciones controladas y sin navegador. */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const elements = new Map(), saved = new Map(), handlers = new Map();
for (const id of ['#trade-state','#selected-portfolio','#tb','#cash','#nav','#orders','#msg','#q','#t','#s','#f','#rs','#refresh-quote','#quote-status','#f button[type=submit]']) {
  elements.set(id, { value: '', textContent: '', innerHTML: '', disabled: false, className: '', focus() {}, setAttribute(name, value) { this[name] = value; }, addEventListener(name, fn) { handlers.set(id + ':' + name, fn); } });
}
elements.get('#t').value = 'AAPL'; elements.get('#s').value = 'C';
const demo = { efectivo: 1000, posiciones: [] }, market = [{ ticker: 'AAPL' }];
let canConfirm = true, failQuote = false, requests = 0, quote = null;
const context = { window: {}, document: {}, console, Number, JSON, Object, Date,
  $: selector => elements.get(selector), t: (key, params) => params ? key + JSON.stringify(params) : key,
  store: (key, value) => value === undefined ? saved.get(key) : (saved.set(key, value), value),
  loadJSON: async name => name.startsWith('10_') ? market : { portafolio_demo: demo },
  LiveQuotes: { cached: () => quote, fetchQuote: async ticker => { requests++; if (failQuote) throw new Error('networkError'); return quote = { symbol: ticker, price: 100, source: 'Test', datetime: '2026-11-27', timezone: 'UTC' }; } },
  UI: { escape: String, loading: () => {}, confirm: async () => canConfirm },
  fmt: { num: String, usd: String, percent: String, cls: () => '', arrow: () => '+', datetime: String, getTz: () => 'America/Lima' }
};
vm.createContext(context); vm.runInContext(fs.readFileSync('js/modules/trading.js', 'utf8'), context);
(async () => {
  await context.window.init(); const submit = handlers.get('#f:submit'), event = { preventDefault() {} };
  elements.get('#q').value = '1.5'; await submit(event); assert.equal(requests, 0); assert.equal(elements.get('#q')['aria-invalid'], 'true');
  elements.get('#q').value = '1'; failQuote = true; await submit(event); assert.equal(saved.has('eia_orders'), false); assert.equal(elements.get('#quote-status').textContent, 'live.networkError');
  failQuote = false; canConfirm = false; await submit(event); assert.equal(saved.has('eia_orders'), false);
  canConfirm = true; await submit(event); assert.equal(saved.get('eia_orders').length, 1); assert.equal(saved.get('eia_port').efectivo, 900); assert.equal(saved.get('eia_port').posiciones[0].cantidad, 1);
  assert.equal(saved.get('eia_orders')[0].source, 'Test');
  let release;
  context.LiveQuotes.fetchQuote = ticker => new Promise(resolve => { release = () => resolve({ symbol: ticker, price: 100, source: 'Test', datetime: '2026-11-27', timezone: 'UTC' }); });
  const pending = submit(event); elements.get('#t').value = 'MSFT'; release(); await pending;
  assert.equal(saved.get('eia_orders').length, 1);
  assert.equal(elements.get('#msg').textContent, 'trade.orderChanged');
  console.log('Trading: validación, error del proveedor, cancelación y orden simulada verificados.');
})().catch(error => { console.error(error); process.exitCode = 1; });
