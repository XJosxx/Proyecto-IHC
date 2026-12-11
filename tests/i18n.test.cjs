/* Comprueba interpolación, plural y dirección sin dependencias externas. */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const attributes = {};
const doc = { documentElement: { setAttribute: (name, value) => { attributes[name] = value; }, classList: { add: () => {}, remove: () => {} } }, querySelectorAll: () => [], dispatchEvent: () => {} };
const context = { window: {}, document: doc, localStorage: { getItem: () => null, setItem: () => {} }, Intl, setTimeout: () => 0, CustomEvent: function () {}, fetch: async url => ({ ok: true, json: async () => JSON.parse(fs.readFileSync(url, 'utf8')) }) };
vm.createContext(context); vm.runInContext(fs.readFileSync('js/i18n.js', 'utf8'), context);
(async () => {
  const i18n = context.window.I18n; await i18n.init();
  assert.equal(i18n.tp('watch.alertCount', 2), '2 alertas activas');
  await i18n.setLocale('ar-EG', false); assert.equal(attributes.dir, 'rtl'); assert.equal(attributes.lang, 'ar-EG');
  assert.match(i18n.t('nav.dashboard'), /[\u0600-\u06ff]/); assert.doesNotMatch(i18n.t('nav.dashboard'), /[ØÙ]/);
  await i18n.setLocale('pseudo', false); assert.match(i18n.tp('watch.alertCount', 2), /2/); assert.doesNotMatch(i18n.tp('watch.alertCount', 2), /\{n\}/); assert.equal(attributes.dir, 'ltr');
  console.log('Internacionalización: plural, interpolación pseudo y dirección RTL verificados.');
})().catch(error => { console.error(error); process.exitCode = 1; });
