/* Compara elementos visibles de una página del sitio en una ventana controlada. */
(function () {
  "use strict";
  var rows = [];
  var pages = ["index.html", "watchlist.html", "trading.html", "leaderboard.html", "clasificacion.html", "regresion.html", "optimizador.html", "portafolios.html", "backtesting.html", "perfil.html", "configuracion.html", "ayuda.html", "acerca.html"];
  function snapshot(nodes) { return nodes.map(function (node) { return { scroll: node.scrollWidth, client: node.clientWidth, overflow: node.scrollWidth > node.clientWidth + 1 }; }); }
  function frame(win) { return new Promise(function (resolve) { win.requestAnimationFrame(function () { win.requestAnimationFrame(resolve); }); }); }
  function render() {
    $("#measurement-results").innerHTML = rows.map(function (row) {
      return '<tr><th scope="row">' + UI.escape(row.key) + '</th><td>' + fmt.num(row.before.scroll, 0) + ' / ' + fmt.num(row.before.client, 0) + '</td><td>' + fmt.num(row.after.scroll, 0) + ' / ' + fmt.num(row.after.client, 0) + '</td><td>' + UI.escape(t(row.after.overflow ? "measure.overflow" : "measure.ok")) + '</td></tr>';
    }).join("");
    $("#measurement-state").textContent = rows.length ? "" : t("measure.empty");
  }
  function loadPage(page, width) {
    return new Promise(function (resolve, reject) {
      var iframe = document.createElement("iframe"), timeout;
      iframe.setAttribute("aria-hidden", "true"); iframe.tabIndex = -1;
      iframe.style.cssText = "position:fixed;inset-block-start:0;inset-inline-start:-10000px;opacity:0;pointer-events:none;border:0;height:900px;width:" + width + "px";
      timeout = setTimeout(function () { iframe.remove(); reject(new Error(t("measure.loadError"))); }, 30000);
      iframe.onload = function () {
        var win = iframe.contentWindow;
        function ready() { clearTimeout(timeout); if (win.appFailed) { iframe.remove(); reject(new Error(t("measure.loadError"))); } else resolve(iframe); }
        if (win.appReady) ready(); else win.document.addEventListener("app:ready", ready, { once: true });
      };
      iframe.src = page + "?measure=1"; document.body.appendChild(iframe);
    });
  }
  async function measure() {
    var button = $("#measure"), iframe, page = $("#measure-page").value, width = Number($("#measure-width").value);
    button.disabled = true; $("#measurement-state").textContent = t("common.loading");
    try {
      iframe = await loadPage(page, width); var win = iframe.contentWindow, doc = win.document;
      await frame(win);
      var nodes = Array.from(doc.querySelectorAll("[data-i18n]")).filter(function (node) { return node.getClientRects().length && !node.closest(".sr"); });
      nodes.unshift(doc.documentElement);
      var direction = doc.documentElement.dir;
      var before = snapshot(nodes); await win.I18n.setLocale("pseudo", false); doc.documentElement.dir = direction; await frame(win); var after = snapshot(nodes);
      rows = nodes.map(function (node, i) { return { page: page, width: width, key: node.getAttribute("data-i18n") || "document", before: before[i], after: after[i] }; });
      render(); $("#export").disabled = !rows.length;
    } finally { if (iframe) iframe.remove(); button.disabled = false; }
  }
  function csv() {
    var lines = [["type", "page", "viewport_px", "element", "before_scroll", "before_client", "after_scroll", "after_client", "overflow"]];
    rows.forEach(function (r) { lines.push(["PRUEBA_TECNICA_BOT", r.page, r.width, r.key, r.before.scroll, r.before.client, r.after.scroll, r.after.client, r.after.overflow]); });
    var content = lines.map(function (line) { return line.map(function (value) { return '"' + String(value).replace(/"/g, '""') + '"'; }).join(","); }).join("\r\n");
    var url = URL.createObjectURL(new Blob(["\ufeff", content], { type: "text/csv;charset=utf-8" })), link = document.createElement("a");
    link.href = url; link.download = "PRUEBA_TECNICA_BOT_i18n.csv"; link.click(); setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }
  window.onLocale = render;
  window.init = function () {
    $("#measure-page").innerHTML = pages.map(function (page) { return '<option value="' + page + '">' + page + '</option>'; }).join("");
    $("#measure").addEventListener("click", function () { measure().catch(function () { $("#measurement-state").textContent = t("measure.loadError"); }); });
    $("#export").addEventListener("click", csv);
  };
}());
