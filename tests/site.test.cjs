/* QA de registro del sitio: páginas, navegación, service worker, manifiesto y locales.
   No instala dependencias ni abre navegador; se ejecuta con `node tests/site.test.cjs`. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.resolve(__dirname, '..');
const leer = archivo => fs.readFileSync(path.join(raiz, archivo), 'utf8');
const paginas = [
  'index', 'watchlist', 'trading', 'leaderboard', 'clasificacion', 'regresion',
  'optimizador', 'portafolios', 'backtesting', 'recomendaciones',
  'perfil', 'configuracion', 'ayuda', 'acerca', 'medicion'
];

// 1. Todas las páginas existen y declaran su identificador de página.
for (const nombre of paginas) {
  const html = leer(nombre + '.html');
  const identificador = nombre === 'index' ? 'dashboard' : nombre;
  assert.match(html, /<html[^>]+lang="[^"]+"/i, `${nombre}: falta lang`);
  assert.match(html, new RegExp(`data-page="${identificador}"`), `${nombre}: data-page distinto`);
  assert.match(html, /<main[\s>]/i, `${nombre}: falta <main>`);
  assert.match(html, /<meta[^>]+name="viewport"[^>]+width=device-width/i, `${nombre}: falta viewport móvil`);
}

// 2. Navegación única: cada página está registrada una sola vez en common.js.
const common = leer('js/common.js');
for (const nombre of paginas.filter(nombre => nombre !== 'medicion')) {
  const href = nombre + '.html';
  const veces = (common.match(new RegExp(`href: "${href.replace('.', '\\.')}"`, 'g')) || []).length;
  assert.equal(veces, 1, `${nombre}: registrada ${veces} veces en la navegación`);
}
// La página de medición se enlaza desde el pie y se precarga en el service worker.
assert.match(common, /href="medicion\.html"/, 'common.js: falta el enlace a medicion.html');
assert.match(common, /var SUPPORT_PAGES/, 'common.js: falta SUPPORT_PAGES');

// 3. El service worker precarga las 15 páginas y los recursos base.
const sw = leer('sw.js');
for (const nombre of paginas) assert.ok(sw.includes(`"${nombre}.html"`), `sw.js: falta ${nombre}.html`);
for (const recurso of ['css/styles.css', 'js/i18n.js', 'js/format.js', 'js/common.js', 'js/quotes.js', 'manifest.webmanifest']) {
  assert.ok(sw.includes(`"${recurso}"`), `sw.js: falta ${recurso}`);
}
assert.match(sw, /var VERSION = "[^"]+"/, 'sw.js: falta VERSION');

// 4. Manifiesto instalable y sus iconos existen.
const manifiesto = JSON.parse(leer('manifest.webmanifest'));
assert.equal(manifiesto.display, 'standalone');
assert.ok(manifiesto.start_url && manifiesto.scope, 'manifiesto: faltan start_url/scope');
for (const icono of manifiesto.icons) assert.ok(fs.existsSync(path.join(raiz, icono.src)), `manifiesto: falta ${icono.src}`);

// 5. Locales válidos: cada locale cubre las claves de es-PE y las categorías
//    plurales que exige Intl.PluralRules (el árabe tiene seis; el japonés, una).
//    El pseudolocale se genera en tiempo de ejecución y solo cubre una parte,
//    por eso únicamente se valida su estructura.
const completos = ['es-PE', 'en-US', 'ar-EG', 'ja-JP', 'qu-PE'];
const categoriasPlural = new Set(['zero', 'one', 'two', 'few', 'many', 'other']);
// Devuelve un mapa ruta -> valor y otro con las rutas que son grupos plurales.
const aplanar = (objeto, prefijo = '', valores = new Map(), plurales = new Set()) => {
  for (const [clave, valor] of Object.entries(objeto)) {
    if (clave === '_meta') continue;
    const ruta = prefijo ? `${prefijo}.${clave}` : clave;
    const llaves = valor && typeof valor === 'object' && !Array.isArray(valor) ? Object.keys(valor) : [];
    if (llaves.length && llaves.every(llave => categoriasPlural.has(llave))) {
      valores.set(ruta, valor);
      plurales.add(ruta);
    } else if (llaves.length) aplanar(valor, ruta, valores, plurales);
    else valores.set(ruta, valor);
  }
  return { valores, plurales };
};
const diccionarios = {};
for (const codigo of completos) diccionarios[codigo] = JSON.parse(leer(`locales/${codigo}.json`));
const base = aplanar(diccionarios['es-PE']);
for (const codigo of completos) {
  const { valores, plurales } = aplanar(diccionarios[codigo]);
  const faltan = [...base.valores.keys()].filter(clave => !valores.has(clave));
  assert.equal(faltan.length, 0, `${codigo}: faltan ${faltan.slice(0, 5).join(', ')}`);
  // La categoría «other» es el respaldo obligatorio de Intl.PluralRules;
  // las categorías adicionales (p. ej. las seis del árabe) son opcionales.
  for (const clave of base.plurales) {
    assert.ok('other' in valores.get(clave), `${codigo}: falta ${clave}.other`);
  }
  for (const clave of plurales) {
    const extra = Object.keys(valores.get(clave)).filter(categoria => !(categoria in base.valores.get(clave)));
    assert.ok(!extra.length || base.plurales.has(clave), `${codigo}: grupo plural no declarado en ${clave}`);
  }
}
assert.doesNotThrow(() => JSON.parse(leer('locales/pseudo.json')), 'pseudo: JSON inválido');

// 6. Cero texto visible sin traducción: cada data-i18n de las páginas existe en es-PE.
for (const nombre of paginas) {
  const html = leer(nombre + '.html');
  for (const coincidencia of html.matchAll(/data-i18n(?:-[a-z]+)?="([^"]+)"/g)) {
    assert.ok(base.valores.has(coincidencia[1]), `${nombre}: clave i18n inexistente ${coincidencia[1]}`);
  }
}

// 7. Enlaces internos de las páginas y del armazón apuntan a archivos reales.
for (const nombre of paginas) {
  const html = leer(nombre + '.html');
  for (const coincidencia of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const destino = coincidencia[1].split('?')[0].split('#')[0];
    if (!destino || /^(https?:|mailto:|data:)/.test(destino)) continue;
    assert.ok(fs.existsSync(path.join(raiz, destino)), `${nombre}: referencia rota ${destino}`);
  }
}

console.log(`${paginas.length} páginas registradas; navegación, service worker, manifiesto y ${completos.length} locales coherentes.`);
