/* Verifica foco, descripción y cancelación del diálogo compartido. */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
let active, backdrop, keyHandler;
function button() { return { handlers: {}, addEventListener(event, fn) { this.handlers[event] = fn; }, focus() { active = this; } }; }
const cancel = button(), ok = button(), previous = button(); active = previous;
const doc = {
  get activeElement() { return active; },
  createElement() { backdrop = { className: '', innerHTML: '', querySelector: selector => selector === '.ok' ? ok : cancel, addEventListener() {}, parentNode: null }; return backdrop; },
  body: { appendChild(node) { node.parentNode = this; }, removeChild(node) { node.parentNode = null; } },
  addEventListener(name, handler) { if (name === 'keydown') keyHandler = handler; },
  removeEventListener() { keyHandler = null; }
};
const context = { window: {}, document: doc, t: key => key, Promise, String };
vm.createContext(context); vm.runInContext(fs.readFileSync('js/ui.js', 'utf8'), context);
(async () => {
  const result = context.window.UI.confirm({ title: 'Title', body: 'Description' });
  assert.equal(active, cancel); assert.match(backdrop.innerHTML, /aria-describedby="modal-description"/);
  keyHandler({ key: 'Escape', preventDefault() {} });
  assert.equal(await result, false); assert.equal(active, previous); assert.equal(backdrop.parentNode, null);
  console.log('Diálogo: foco inicial, descripción y cancelación por teclado verificados.');
})().catch(error => { console.error(error); process.exitCode = 1; });
