/* Ejecutar con @playwright/test disponible y el servidor local en el puerto 8000. */
const { test, expect } = require('@playwright/test');
const pages = ['index.html', 'watchlist.html', 'trading.html', 'leaderboard.html', 'clasificacion.html', 'regresion.html', 'optimizador.html', 'portafolios.html', 'backtesting.html', 'perfil.html', 'configuracion.html', 'ayuda.html', 'acerca.html', 'medicion.html'];
for (const width of [1280, 375]) {
  for (const locale of ['es-PE', 'ar-EG']) {
    for (const path of pages) {
      test(`${path} ${locale} ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        // El motor guarda el locale como texto plano, no como JSON.
        await page.addInitScript(value => localStorage.setItem('eia_lang', value), locale);
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        const response = await page.goto(`http://127.0.0.1:8000/${path}`, { waitUntil: 'networkidle' });
        expect(response.ok()).toBeTruthy();
        await expect(page.locator('html')).toHaveAttribute('dir', locale === 'ar-EG' ? 'rtl' : 'ltr');
        await expect(page.locator('main .aviso').first()).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBeTruthy();
        expect(errors).toEqual([]);
      });
    }
  }
}
test('trading validates and records a confirmed order', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('eia_market_api_key', 'test-key'));
  await page.route('https://api.twelvedata.com/quote**', async route => {
    const ticker = new URL(route.request().url()).searchParams.get('symbol');
    await route.fulfill({ json: { symbol: ticker, close: '100', currency: 'USD', datetime: '2026-11-27 16:00:00', exchange: 'NASDAQ', exchange_timezone: 'America/New_York' }, headers: { 'access-control-allow-origin': '*' } });
  });
  await page.goto('http://127.0.0.1:8000/trading.html');
  await page.locator('#q').fill('1.5'); await page.locator('#f button[type=submit]').click();
  await expect(page.locator('#q')).toHaveAttribute('aria-invalid', 'true');
  await page.locator('#q').fill('1'); await page.locator('#f button[type=submit]').click();
  await expect(page.locator('.modal .cancel')).toBeFocused();
  await expect(page.locator('.modal')).toHaveAttribute('aria-describedby', 'modal-description');
  await page.locator('.modal .ok').click();
  await expect(page.locator('#orders tr')).toHaveCount(1);
  await page.reload(); await expect(page.locator('#orders tr')).toHaveCount(1);
});
test('watchlist and selected asset persist between pages', async ({ page }) => {
  await page.goto('http://127.0.0.1:8000/index.html');
  await page.locator('#sel').selectOption('AAPL');
  await page.goto('http://127.0.0.1:8000/trading.html');
  await expect(page.locator('#t')).toHaveValue('AAPL');
  await page.goto('http://127.0.0.1:8000/watchlist.html');
  await page.locator('#add').selectOption('AAPL'); await page.locator('#bt').click();
  await page.reload(); await expect(page.locator('#tb th', { hasText: 'AAPL' })).toBeVisible();
});
test('measurement exports CSV and restores language', async ({ page }) => {
  await page.goto('http://127.0.0.1:8000/medicion.html');
  await page.locator('#measure').click(); await expect(page.locator('#export')).toBeEnabled();
  const download = page.waitForEvent('download'); await page.locator('#export').click();
  expect((await download).suggestedFilename()).toContain('PRUEBA_TECNICA_BOT');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es-PE');
});
