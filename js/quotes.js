/* Cotizaciones de Twelve Data: la clave queda en la sesión del navegador. */
(function () {
  "use strict";
  var keyName = "eia_market_api_key", cacheName = "eia_market_quotes", quote = null, errorKey = null, crypto = null, cryptoError = null, stockRequest = 0, cryptoRequest = 0;
  function getKey() { try { return sessionStorage.getItem(keyName) || ""; } catch (_) { return ""; } }
  function cached(symbol) {
    try { var all = JSON.parse(sessionStorage.getItem(cacheName) || "{}"); var value = all[symbol]; return value && value.symbol === symbol && value.currency === "USD" && Number.isFinite(value.price) && value.price > 0 ? value : null; } catch (_) { return null; }
  }
  async function fetchQuote(symbol) {
    var key = getKey();
    if (!key) throw new Error("missingKey");
    var url = new URL("https://api.twelvedata.com/quote"); url.searchParams.set("symbol", symbol);
    var response;
    try { response = await fetch(url.href, { headers: { Authorization: "apikey " + key }, cache: "no-store" }); }
    catch (_) { throw new Error("networkError"); }
    if (!response.ok) throw new Error("providerError");
    var data;
    try { data = await response.json(); } catch (_) { throw new Error("providerError"); }
    if (data.status === "error" || data.symbol !== symbol || !Number.isFinite(Number(data.close)) || Number(data.close) <= 0 || data.currency !== "USD" || !data.datetime) throw new Error("providerError");
    var value = { symbol: symbol, price: Number(data.close), change: data.percent_change != null && data.percent_change !== "" && Number.isFinite(Number(data.percent_change)) ? Number(data.percent_change) : null, currency: "USD", datetime: String(data.datetime), exchange: String(data.exchange || ""), timezone: String(data.exchange_timezone || ""), source: "Twelve Data", received: new Date().toISOString() };
    try { if (getKey() === key) { var all = JSON.parse(sessionStorage.getItem(cacheName) || "{}"); all[symbol] = value; sessionStorage.setItem(cacheName, JSON.stringify(all)); } } catch (_) { /* La cotización sigue disponible para la petición actual. */ }
    return value;
  }
  async function fetchCrypto(symbol) {
    var url = new URL("https://data-api.binance.vision/api/v3/ticker/24hr");
    url.searchParams.set("symbol", symbol);
    var response;
    try { response = await fetch(url.href, { cache: "no-store" }); } catch (_) { throw new Error("networkError"); }
    if (!response.ok) throw new Error("providerError");
    var data;
    try { data = await response.json(); } catch (_) { throw new Error("providerError"); }
    var closeTime = new Date(Number(data.closeTime));
    if (data.symbol !== symbol || !Number.isFinite(Number(data.lastPrice)) || Number(data.lastPrice) <= 0 || !Number.isFinite(closeTime.getTime()) || Number(data.closeTime) <= 0) throw new Error("providerError");
    return { symbol: data.symbol, price: Number(data.lastPrice), change: data.priceChangePercent != null && data.priceChangePercent !== "" && Number.isFinite(Number(data.priceChangePercent)) ? Number(data.priceChangePercent) : null, time: closeTime.toISOString() };
  }
  function renderCrypto() {
    var result = document.querySelector("#crypto-result"); if (!result) return;
    if (cryptoError) { result.className = "state error"; result.textContent = t("live." + cryptoError); return; }
    if (!crypto) { result.className = "state"; result.textContent = t("crypto.empty"); return; }
    result.className = "live-quote";
    result.innerHTML = '<strong>' + UI.escape(crypto.symbol) + '</strong><span class="live-price">' + UI.escape(fmt.num(crypto.price)) + ' USDT</span>' +
      (Number.isFinite(crypto.change) ? '<p class="' + fmt.cls(crypto.change) + '">' + UI.escape(t("crypto.change")) + ': ' + fmt.arrow(crypto.change) + ' ' + fmt.pct(crypto.change) + '</p>' : '') +
      '<p>' + UI.escape(t("crypto.source", { date: fmt.datetime(crypto.time) })) + '</p>';
  }
  function render() {
    var result = document.querySelector("#live-result"); if (!result) return;
    renderCrypto();
    if (errorKey) { result.textContent = t("live." + errorKey); result.className = "state error"; return; }
    if (!quote) { result.textContent = t("live.empty"); result.className = "state"; return; }
    result.className = "live-quote";
    var quoteDate = quote.timezone ? fmt.datetime(quote.datetime, quote.timezone) : quote.datetime;
    var quoteZone = quote.timezone ? fmt.getTz() : "—";
    result.innerHTML = '<strong>' + UI.escape(quote.symbol) + '</strong> <span class="live-price">' + UI.escape(fmt.num(quote.price)) + ' ' + UI.escape(quote.currency) + '</span><p>' + UI.escape(t("live.source", { source: quote.source, exchange: quote.exchange || "—" })) + '</p><p>' + UI.escape(t("live.asOf", { date: quoteDate, zone: quoteZone })) + '</p><p>' + UI.escape(t("live.received", { date: fmt.datetime(quote.received) })) + '</p>';
  }
  function mount(assets) {
    var select = document.querySelector("#live-symbol"), field = document.querySelector("#live-key");
    select.innerHTML = assets.map(function (item) { return '<option value="' + UI.escape(item.ticker) + '">' + UI.escape(item.ticker) + '</option>'; }).join("");
    field.placeholder = getKey() ? "••••••••" : "";
    document.querySelector("#live-save").addEventListener("click", function () {
      var key = field.value.trim();
      if (!key) { errorKey = "missingKey"; render(); return; }
      try { sessionStorage.setItem(keyName, key); sessionStorage.removeItem(cacheName); } catch (_) { errorKey = "storageError"; render(); return; }
      stockRequest++; field.value = ""; field.placeholder = "••••••••"; quote = null; errorKey = null; render(); document.querySelector("#live-result").textContent = t("live.saved");
    });
    document.querySelector("#live-clear").addEventListener("click", function () {
      try { sessionStorage.removeItem(keyName); sessionStorage.removeItem(cacheName); } catch (_) { errorKey = "storageError"; render(); return; }
      stockRequest++; field.value = ""; field.placeholder = ""; quote = null; errorKey = null; render(); document.querySelector("#live-result").textContent = t("live.cleared");
    });
    document.querySelector("#live-refresh").addEventListener("click", async function () {
      var button = this, request = ++stockRequest, symbol = select.value; button.disabled = true; quote = null; errorKey = null; document.querySelector("#live-result").textContent = t("common.loading");
      try { var result = await fetchQuote(symbol); if (request === stockRequest) quote = result; } catch (error) { if (request === stockRequest) errorKey = error.message; }
      finally { button.disabled = false; if (request === stockRequest) render(); }
    });
    select.addEventListener("change", function () { stockRequest++; quote = null; errorKey = null; render(); });
    document.querySelector("#crypto-symbol").addEventListener("change", function () { cryptoRequest++; crypto = null; cryptoError = null; renderCrypto(); });
    document.querySelector("#crypto-refresh").addEventListener("click", async function () {
      var button = this, request = ++cryptoRequest, symbol = document.querySelector("#crypto-symbol").value; button.disabled = true; crypto = null; cryptoError = null; document.querySelector("#crypto-result").textContent = t("common.loading");
      try { var result = await fetchCrypto(symbol); if (request === cryptoRequest) crypto = result; } catch (error) { if (request === cryptoRequest) cryptoError = error.message; }
      finally { button.disabled = false; if (request === cryptoRequest) renderCrypto(); }
    });
    render();
  }
  window.LiveQuotes = { mount: mount, render: render, fetchQuote: fetchQuote, fetchCrypto: fetchCrypto, cached: cached };
}());
