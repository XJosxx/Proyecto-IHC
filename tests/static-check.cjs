/* Verifica archivos locales y referencias sin instalar dependencias. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const pages = ['index', 'watchlist', 'trading', 'leaderboard', 'clasificacion', 'regresion', 'optimizador', 'portafolios', 'backtesting', 'recomendaciones', 'perfil', 'configuracion', 'ayuda', 'acerca', 'medicion'];
let errors = 0;
for (const name of pages) {
  const file = name + '.html', html = fs.readFileSync(file, 'utf8');
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const ref = match[1].split('?')[0].split('#')[0];
    if (ref && !/^(https?:|mailto:|data:)/.test(ref) && !fs.existsSync(path.resolve(ref))) { console.error(`${file}: falta ${ref}`); errors++; }
  }
  for (const match of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { new vm.Script(match[1], { filename: file }); } catch (error) { console.error(error); errors++; }
  }
}
for (const dir of ['data', 'locales']) for (const file of fs.readdirSync(dir).filter(x => x.endsWith('.json'))) {
  try { JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')); } catch (error) { console.error(error); errors++; }
}
if (errors) process.exitCode = 1; else console.log(`${pages.length} páginas: referencias y scripts inline válidos; JSON válidos.`);
