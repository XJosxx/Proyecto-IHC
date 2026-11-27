/* Comprueba que respuestas lentas no cambien el activo mostrado. */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const ids = ['#live-symbol','#live-key','#live-save','#live-clear','#live-refresh','#live-result','#crypto-symbol','#crypto-refresh','#crypto-result'];
const elements = Object.fromEntries(ids.map(id => [id, { value:'', textContent:'', innerHTML:'', className:'', placeholder:'', disabled:false, handlers:{}, addEventListener(event, fn) { this.handlers[event] = fn; } }]));
const data = new Map([['eia_market_api_key', 'test-key']]); let resolveFetch;
const context = { window:{}, URL, Date, Number, String, Error,
  document:{ querySelector: id => elements[id] },
  sessionStorage:{ getItem:key => data.get(key)||null, setItem:(key,value)=>data.set(key,value), removeItem:key=>data.delete(key) },
  fetch:()=>new Promise(resolve=>{ resolveFetch=resolve; }), t:key=>key,
  UI:{escape:String}, fmt:{num:String,datetime:String,cls:()=>'',arrow:()=>'+',pct:String} };
vm.createContext(context); vm.runInContext(fs.readFileSync('js/quotes.js','utf8'),context);
(async () => {
  elements['#live-symbol'].value='AAPL'; elements['#crypto-symbol'].value='BTCUSDT';
  context.window.LiveQuotes.mount([{ticker:'AAPL'},{ticker:'MSFT'}]);
  const stock=elements['#live-refresh'].handlers.click.call(elements['#live-refresh']);
  elements['#live-symbol'].value='MSFT'; elements['#live-symbol'].handlers.change();
  resolveFetch({ok:true,json:async()=>({symbol:'AAPL',close:'100',currency:'USD',datetime:'2026-11-27'})});
  await stock; assert.equal(elements['#live-result'].textContent,'live.empty'); assert.equal(elements['#live-refresh'].disabled,false);
  const crypto=elements['#crypto-refresh'].handlers.click.call(elements['#crypto-refresh']);
  elements['#crypto-symbol'].value='ETHUSDT'; elements['#crypto-symbol'].handlers.change();
  resolveFetch({ok:true,json:async()=>({symbol:'BTCUSDT',lastPrice:'100',closeTime:1800000000000})});
  await crypto; assert.equal(elements['#crypto-result'].textContent,'crypto.empty'); assert.equal(elements['#crypto-refresh'].disabled,false);
  console.log('Cotizaciones: las respuestas tardías no sustituyen el activo seleccionado.');
})().catch(error=>{console.error(error);process.exitCode=1;});
