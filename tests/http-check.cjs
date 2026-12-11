/* Comprueba que páginas y JSON puedan servirse mediante HTTP local. */
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const files = ['index.html', 'watchlist.html', 'trading.html', 'leaderboard.html', 'clasificacion.html', 'regresion.html', 'optimizador.html', 'portafolios.html', 'backtesting.html', 'recomendaciones.html', 'perfil.html', 'configuracion.html', 'ayuda.html', 'acerca.html', 'medicion.html', ...fs.readdirSync(path.join(root, 'data')).filter(f => f.endsWith('.json')).map(f => `data/${f}`)];
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).slice(1), target = path.resolve(root, pathname);
  if (!target.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  fs.readFile(target, (error, data) => { if (error) { res.writeHead(404).end(); return; } res.writeHead(200, { 'Content-Type': pathname.endsWith('.json') ? 'application/json' : 'text/html; charset=utf-8' }); res.end(data); });
});
server.on('error', error => { console.error(error.message); process.exitCode = 1; });
server.listen(0, '127.0.0.1', async () => {
  try {
    const base = `http://127.0.0.1:${server.address().port}/`;
    for (const file of files) { const response = await fetch(base + file); assert.equal(response.status, 200, file); if (file.endsWith('.json')) await response.json(); }
    const paginas = files.filter(file => file.endsWith('.html')).length;
    const json = files.length - paginas;
    console.log(`${files.length} recursos servidos por HTTP local: ${paginas} páginas y ${json} JSON.`);
  } catch (error) { console.error(error); process.exitCode = 1; } finally { server.close(); }
});
