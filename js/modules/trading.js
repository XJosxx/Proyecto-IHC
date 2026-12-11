/* Órdenes simuladas, confirmación y persistencia compartida. */
(function () {
  "use strict";
  var market, initial, portfolio, orders, submitting = false;
  function price(ticker) { var q = LiveQuotes.cached(ticker); return q ? q.price : null; }
  function quoteDate(value, sourceZone) { return sourceZone ? fmt.datetime(value, sourceZone) : String(value || "—"); }
  function quoteDisplayZone(sourceZone) { return sourceZone ? fmt.getTz() : "—"; }
  function showQuote(q) { $("#quote-status").textContent = q ? t("trade.quoteStatus", { ticker: q.symbol, price: fmt.usd(q.price), date: quoteDate(q.datetime, q.timezone), zone: quoteDisplayZone(q.timezone) }) : t("trade.quoteMissing"); }
  function message(key, error) { var el = $("#msg"); el.textContent = key ? t(key) : ""; el.className = error ? "err" : "mut"; $("#q").setAttribute("aria-invalid", error ? "true" : "false"); }
  function render() {
    var total = portfolio.efectivo, complete = true;
    $("#tb").innerHTML = portfolio.posiciones.map(function (position) {
      var p = price(position.ticker), gain = p == null ? null : (p - position.costo) * position.cantidad;
      if (p == null) complete = false; else total += p * position.cantidad;
      var currentQuote = LiveQuotes.cached(position.ticker);
      return '<tr><th scope="row">' + UI.escape(position.ticker) + '</th><td>' + fmt.num(position.cantidad, 0) + '</td><td>' + fmt.usd(position.costo) + '</td><td>' + (p == null ? '—' : fmt.usd(p) + '<small>' + UI.escape(quoteDate(currentQuote.datetime, currentQuote.timezone)) + ' · ' + UI.escape(quoteDisplayZone(currentQuote.timezone)) + '</small>') + '</td><td class="' + (gain == null ? 'mut' : fmt.cls(gain)) + '">' + (gain == null ? '—' : fmt.arrow(gain) + ' ' + fmt.usd(gain)) + '</td></tr>';
    }).join("") || '<tr><td colspan="5">' + UI.escape(t("common.empty")) + '</td></tr>';
    $("#cash").textContent = fmt.usd(portfolio.efectivo); $("#nav").textContent = complete ? fmt.usd(total) : '—';
    $("#orders").innerHTML = orders.slice().reverse().map(function (o) {
      var quoteDateText = o.quoteDate ? quoteDate(o.quoteDate, o.quoteTimezone) + ' · ' + quoteDisplayZone(o.quoteTimezone) : t("watch.simulatedHistory");
      return '<tr><th scope="row">' + UI.escape(fmt.datetime(o.date)) + '</th><td>' + UI.escape(o.ticker) + '</td><td>' + UI.escape(t(o.side === "C" ? "trade.buy" : "trade.sell")) + '</td><td>' + fmt.num(o.quantity, 0) + '</td><td>' + fmt.usd(o.price) + '<small>' + UI.escape(o.source ? o.source + ' · ' + quoteDateText : t("watch.simulatedHistory")) + '</small></td></tr>';
    }).join("") || '<tr><td colspan="5">' + UI.escape(t("trade.noOrders")) + '</td></tr>';
    var selected = store("eia_portfolio");
    $("#selected-portfolio").innerHTML = selected ? '<section class="card"><h2>' + UI.escape(t("trade.selected", { level: t("port.level" + selected.nivel) })) + '</h2><ul>' + Object.entries(selected.pesos || {}).map(function (entry) { return '<li>' + UI.escape(entry[0]) + ': ' + fmt.percent(entry[1] * 100) + '</li>'; }).join("") + '</ul></section>' : "";
  }
  async function submit(event) {
    event.preventDefault();
    if (submitting) return;
    var ticker = $("#t").value, quantity = Number($("#q").value), side = $("#s").value, quote, button = $("#f button[type=submit]");
    var position = portfolio.posiciones.find(function (x) { return x.ticker === ticker; });
    if (!Number.isSafeInteger(quantity) || quantity < 1) return message("trade.invalidQuantity", true);
    if (side === "V" && (!position || position.cantidad < quantity)) return message("trade.insufficientShares", true);
    submitting = true; button.disabled = true;
    try { quote = await LiveQuotes.fetchQuote(ticker); } catch (err) { $("#quote-status").textContent = t("live." + err.message); button.disabled = false; submitting = false; return; }
    if ($("#t").value !== ticker || Number($("#q").value) !== quantity || $("#s").value !== side) { showQuote(LiveQuotes.cached($("#t").value)); button.disabled = false; submitting = false; return message("trade.orderChanged"); }
    showQuote(quote); render(); var p = quote.price;
    if (side === "C" && quantity * p > portfolio.efectivo) { button.disabled = false; submitting = false; return message("trade.insufficientCash", true); }
    message();
    button.disabled = false; button.focus();
    var confirmed = await UI.confirm({ title: t("trade.confirmTitle"), body: t("trade.confirmBody", { side: t(side === "C" ? "trade.buy" : "trade.sell"), quantity: fmt.num(quantity, 0), ticker: ticker, price: fmt.usd(p) }) });
    submitting = false; if (!confirmed) return;
    if (side === "C") {
      portfolio.efectivo -= quantity * p;
      if (position) { position.costo = (position.costo * position.cantidad + quantity * p) / (position.cantidad + quantity); position.cantidad += quantity; }
      else portfolio.posiciones.push({ ticker: ticker, cantidad: quantity, costo: p });
    } else { position.cantidad -= quantity; portfolio.efectivo += quantity * p; portfolio.posiciones = portfolio.posiciones.filter(function (x) { return x.cantidad > 0; }); }
    orders.push({ date: new Date().toISOString(), ticker: ticker, side: side, quantity: quantity, price: p, source: quote.source, quoteDate: quote.datetime, quoteTimezone: quote.timezone });
    store("eia_port", portfolio); store("eia_orders", orders); store("eia_asset", ticker); render(); message("trade.executed");
  }
  window.onLocale = function () { if (market) { render(); message(); showQuote(LiveQuotes.cached($("#t").value)); } };
  window.init = async function () {
    UI.loading($("#trade-state"));
    market = await loadJSON("10_dashboard_mercado.json"); var demo = await loadJSON("11_watchlist_alertas_portafolio_demo.json"); initial = demo.portafolio_demo;
    portfolio = store("eia_port") || JSON.parse(JSON.stringify(initial)); orders = store("eia_orders") || [];
    $("#t").innerHTML = market.map(function (x) { return '<option>' + UI.escape(x.ticker) + '</option>'; }).join("");
    var selected = store("eia_asset"); if (market.some(function (x) { return x.ticker === selected; })) $("#t").value = selected;
    $("#f").addEventListener("submit", submit);
    $("#t").addEventListener("change", function () { showQuote(LiveQuotes.cached(this.value)); });
    $("#refresh-quote").addEventListener("click", async function () { var button = this, symbol = $("#t").value; button.disabled = true; $("#quote-status").textContent = t("common.loading"); try { var q = await LiveQuotes.fetchQuote(symbol); if ($("#t").value === symbol) showQuote(q); render(); } catch (err) { if ($("#t").value === symbol) $("#quote-status").textContent = t("live." + err.message); } finally { button.disabled = false; } });
    $("#rs").addEventListener("click", async function () { if (!await UI.confirm({ title: t("trade.reset"), body: t("trade.resetConfirm") })) return; portfolio = JSON.parse(JSON.stringify(initial)); orders = []; store("eia_port", portfolio); store("eia_orders", orders); render(); message("trade.resetDone"); });
    $("#trade-state").innerHTML = ""; render(); showQuote(LiveQuotes.cached($("#t").value));
  };
}());
