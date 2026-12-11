/* Verificación con Playwright ya instalado y un navegador Chromium existente. */
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
// Al cerrar el navegador, Playwright puede rechazar una promesa interna con
// TargetClosedError aunque todas las comprobaciones ya hayan pasado. Se ignora
// solo ese caso de cierre; cualquier otro rechazo no controlado sí se informa.
process.on('unhandledRejection',error=>{
  if(error && error.name==='TargetClosedError') return;
  console.error('Rechazo no controlado:',error);
  process.exitCode=1;
});
const { chromium } = require(process.env.PLAYWRIGHT_CORE_PATH || 'playwright');
const root = path.resolve(__dirname, '..');
const allPages = ['index.html','watchlist.html','trading.html','leaderboard.html','clasificacion.html','regresion.html','optimizador.html','portafolios.html','backtesting.html','recomendaciones.html','perfil.html','configuracion.html','ayuda.html','acerca.html','medicion.html'];
const pages = process.env.TEST_PAGES ? process.env.TEST_PAGES.split(',') : allPages;
const server = http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1), target=path.resolve(root,pathname||'index.html');
  if(!target.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  fs.readFile(target,(error,data)=>{if(error){res.writeHead(404).end();return;} const ext=path.extname(target);res.writeHead(200,{'Content-Type':({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8'})[ext]||'application/octet-stream'});res.end(data);});
});
(async()=>{
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  const base=`http://127.0.0.1:${server.address().port}/`;
  const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH||undefined});
  let failures=0;
  try {
    for(const locale of (process.env.TEST_LOCALES||'es-PE,ar-EG').split(',')) for(const width of (process.env.TEST_WIDTHS||'1280,375').split(',').map(Number)) {
      const context=await browser.newContext({viewport:{width,height:900}});
      await context.addInitScript(value=>localStorage.setItem('eia_lang',value),locale);
      if(process.env.TEST_THEME)await context.addInitScript(value=>localStorage.setItem('eia_theme',JSON.stringify(value)),process.env.TEST_THEME);
      for(const file of pages){
        const page=await context.newPage(), errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
        try {
          const response=await page.goto(base+file,{waitUntil:'domcontentloaded',timeout:30000});
          await page.waitForFunction(()=>window.appReady===true,{timeout:30000});
          const state=await page.evaluate(()=>({direction:document.documentElement.dir,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,failed:!!window.appFailed,notice:!!document.querySelector('main .aviso'),charts:!!window.echarts}));
          assert.equal(response.status(),200);assert.equal(state.direction,locale==='ar-EG'?'rtl':'ltr');assert.ok(state.overflow<=1,`overflow ${state.overflow}px`);assert.equal(state.failed,false);assert.equal(state.notice,true);assert.deepEqual(errors,[]);
          if(process.env.TEST_THEME)assert.equal(await page.getAttribute('html','data-theme'),process.env.TEST_THEME);
          if(['index.html','regresion.html','optimizador.html','portafolios.html','backtesting.html'].includes(file)) assert.ok(state.charts,'ECharts CDN no disponible');
          if(process.env.TEST_KEYBOARD) {
            await page.keyboard.press('Tab');
            assert.equal(await page.evaluate(()=>document.activeElement.classList.contains('skip')),true,'el primer foco debe ser el enlace para saltar');
            const skip=await page.evaluate(()=>{const r=document.activeElement.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right};});
            assert.ok(skip.top>=0&&skip.bottom<=900&&skip.left>=0&&skip.right<=width,'el enlace enfocado debe ser visible');
          }
          if(process.env.TEST_A11Y) {
            const violations=await page.evaluate(()=>{
              const visible=e=>!!e.getClientRects().length&&!e.closest('[hidden]');
              const controls=Array.from(document.querySelectorAll('input:not([type=hidden]),select,textarea')).filter(visible).filter(e=>!(e.labels&&e.labels.length)&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')).map(e=>`control sin etiqueta: ${e.tagName}#${e.id}`);
              const buttons=Array.from(document.querySelectorAll('button')).filter(visible).filter(e=>!e.textContent.trim()&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')).map(e=>`botón sin nombre: #${e.id}`);
              const headers=Array.from(document.querySelectorAll('th')).filter(e=>!e.hasAttribute('scope')).map(e=>`th sin scope: ${e.textContent.trim().slice(0,30)}`);
              const charts=Array.from(document.querySelectorAll('.chart[role=img]')).filter(visible).filter(e=>!e.getAttribute('aria-label')).map(e=>`gráfico sin nombre: #${e.id}`);
              return [...controls,...buttons,...headers,...charts];
            });
            assert.deepEqual(violations,[],violations.join(' | '));
          }
          if(process.env.BROWSER_SCREENSHOT && locale==='es-PE' && width===1280 && file==='index.html') await page.screenshot({path:process.env.BROWSER_SCREENSHOT,fullPage:false});
          if(process.env.BROWSER_CAPTURE_DIR && ((locale==='es-PE'&&width===1280)||(locale==='ar-EG'&&width===375))) {
            const dir=path.resolve(root,process.env.BROWSER_CAPTURE_DIR);if(!dir.startsWith(root+path.sep))throw new Error('La carpeta de capturas debe estar dentro del proyecto');fs.mkdirSync(dir,{recursive:true});
            await page.waitForTimeout(1200);
            await page.screenshot({path:path.join(dir,`${file.replace('.html','')}-${locale}-${width}${process.env.TEST_THEME ? '-' + process.env.TEST_THEME : ''}.png`),fullPage:false});
          }
        } catch(e){failures++;console.error(`${file} ${locale} ${width}: ${e.message}`);if(String(e.message).includes('overflow')){const offenders=await page.evaluate(()=>({items:Array.from(document.querySelectorAll('body *')).map(e=>({tag:e.tagName,id:e.id,cls:typeof e.className==='string'?e.className:'',rect:e.getBoundingClientRect()})).filter(x=>x.rect.left < -2 || x.rect.right > innerWidth+2).slice(0,8).map(x=>`${x.tag}#${x.id}.${x.cls} ${Math.round(x.rect.left)}..${Math.round(x.rect.right)}`),nav:(()=>{let e=document.querySelector('nav'),r=e.getBoundingClientRect();return `${Math.round(r.left)}..${Math.round(r.right)} ${getComputedStyle(e).overflowX}`})()}));console.error(offenders.nav,offenders.items.join(' | '));}}
        await page.close();
      }
      await context.close(); console.log(`Revisadas ${pages.length} páginas: ${locale}, ${width}px.`);
    }
    if (!process.env.SKIP_INTERACTIONS) {
    const context=await browser.newContext({viewport:{width:1280,height:900},acceptDownloads:true,serviceWorkers:'block'});
    await context.route('https://api.twelvedata.com/**',async route=>{
      const symbol=new URL(route.request().url()).searchParams.get('symbol');
      const data={symbol,close:'100',currency:'USD',datetime:'2026-11-27 16:00:00',exchange:'NASDAQ',exchange_timezone:'America/New_York'};
      await route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'authorization','access-control-allow-methods':'GET,OPTIONS'},body:JSON.stringify(data)});
    });
    const page=await context.newPage();
    try {
      await page.goto(base+'index.html',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.appReady);
      const jsonFiles=fs.readdirSync(path.join(root,'data')).filter(name=>name.endsWith('.json'));
      const jsonStatus=await page.evaluate(async files=>Promise.all(files.map(async file=>{const response=await fetch('data/'+file);if(!response.ok)throw new Error(file);await response.json();return file;})),jsonFiles);
      assert.equal(jsonStatus.length,13);
      console.log('Recorrido: cotización controlada');
      await page.fill('#live-key','test-key');await page.click('#live-save');await page.click('#live-refresh');await page.waitForFunction(()=>document.querySelector('#live-result').textContent.includes('100')).catch(async error=>{console.error('Texto de #live-result:',await page.locator('#live-result').innerText());throw error;});
      await page.selectOption('#sel','AAPL');await page.goto(base+'trading.html',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.appReady);
      console.log('Recorrido: orden simulada');
      assert.equal(await page.inputValue('#t'),'AAPL');await page.fill('#q','1.5');await page.click('#f button[type=submit]');assert.equal(await page.getAttribute('#q','aria-invalid'),'true');
      await page.fill('#q','1');await page.click('#f button[type=submit]');await page.waitForSelector('.modal');assert.equal(await page.evaluate(()=>document.activeElement.className),'cancel');
      await page.click('.modal .ok');await page.waitForFunction(()=>JSON.parse(localStorage.getItem('eia_orders')||'[]').length===1);
      await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.appReady);assert.equal(await page.locator('#orders tr').count(),1);
      console.log('Recorrido: watchlist');
      await page.goto(base+'watchlist.html',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.appReady);await page.selectOption('#add','AAPL');await page.click('#bt');assert.ok(await page.locator('#tb th').filter({hasText:'AAPL'}).count());
      console.log('Recorrido: medición y exportación');
      await page.goto(base+'medicion.html',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.appReady);await page.click('#measure');await page.waitForFunction(()=>!document.querySelector('#export').disabled,{timeout:35000});
      const downloadPromise=page.waitForEvent('download');await page.click('#export');const download=await downloadPromise;assert.match(download.suggestedFilename(),/PRUEBA_TECNICA_BOT/);
      if(process.env.BROWSER_CAPTURE_DIR)await download.saveAs(path.join(root,process.env.BROWSER_CAPTURE_DIR,'PRUEBA_TECNICA_BOT-es-375.csv'));
      console.log('Recorrido: RTL');
      await page.selectOption('#lang','ar-EG');await page.waitForFunction(()=>document.documentElement.dir==='rtl');await page.click('#measure');await page.waitForFunction(()=>!document.querySelector('#measure').disabled,{timeout:35000});assert.equal(await page.locator('#measurement-state').textContent(),'');
      const rtlDownloadPromise=page.waitForEvent('download');await page.click('#export');const rtlDownload=await rtlDownloadPromise;
      if(process.env.BROWSER_CAPTURE_DIR)await rtlDownload.saveAs(path.join(root,process.env.BROWSER_CAPTURE_DIR,'PRUEBA_TECNICA_BOT-ar-375.csv'));
      if(process.env.BROWSER_MEASURE_ALL && process.env.BROWSER_CAPTURE_DIR) {
        const dir=path.resolve(root,process.env.BROWSER_CAPTURE_DIR,'mediciones');if(!dir.startsWith(root+path.sep))throw new Error('Carpeta de medición fuera del proyecto');fs.mkdirSync(dir,{recursive:true});
        for(const locale of ['es-PE','ar-EG']) {
          await page.selectOption('#lang',locale);await page.waitForFunction(value=>document.documentElement.lang===value,locale);
          for(const file of allPages.filter(name=>name!=='medicion.html')) {
            await page.selectOption('#measure-page',file);await page.click('#measure');await page.waitForFunction(()=>!document.querySelector('#measure').disabled,{timeout:35000});assert.equal(await page.locator('#measurement-state').textContent(),'');
            const next=page.waitForEvent('download');await page.click('#export');const csv=await next;await csv.saveAs(path.join(dir,`PRUEBA_TECNICA_BOT-${file.replace('.html','')}-${locale}-375.csv`));
          }
          console.log(`CSV de ${allPages.filter(name=>name!=='medicion.html').length} páginas: ${locale}, 375px.`);
        }
      }
      await page.goto(base+'configuracion.html',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.appReady);await page.locator('input[name=theme][value=dark]').check();assert.equal(await page.getAttribute('html','data-theme'),'dark');await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.appReady);assert.equal(await page.getAttribute('html','data-theme'),'dark');
      console.log('Recorridos: cotización controlada, orden simulada, watchlist, CSV y tema superados.');
    } catch(e){failures++;console.error('Recorridos:',e.message);} finally {try{await page.close();}catch(_){} await context.close();}
    }
    console.log(failures ? `${failures} comprobaciones fallaron.` : 'Navegación, errores y desbordes: comprobaciones superadas.');
    if(failures) process.exitCode=1;
  } finally {try{await browser.close();}catch(error){if(error.name!=='TargetClosedError')throw error;}server.close();}
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
