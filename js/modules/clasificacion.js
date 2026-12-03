/* Módulo de clasificación binaria de tendencia. Lee 05_clasificadores_binarios.json.
   El estado (activo, grupo, familia y ficha del modelo) vive en la URL para que
   Atrás/Adelante y los enlaces compartidos reconstruyan la misma vista. */
(function () {
  "use strict";

  var D = null;          // datos de clasificadores
  var U = null;          // universo de tickers
  var state = { group: "", family: "", asset: "", model: "", sort: { key: "exactitud", dir: "desc" } };

  function pct(v) { return fmt.percent(Number(v) * 100, 1); }

  function signalPill(signal, prob) {
    var up = signal === "SUBE";
    var cls = up ? "up" : "dn";
    var arrow = up ? "▲" : "▼";
    var label = up ? t("clf.signalUp") : t("clf.signalDown");
    return '<span class="pill ' + cls + '">' + arrow + " " + label + "</span>" +
      '<div class="mut" style="font-size:.8rem">' + pct(prob) + "</div>";
  }

  function tickersFiltrados() {
    var list = U.filter(function (u) { return !state.group || u.grupo === state.group; });
    return fmt.sortBy(list, "ticker");
  }

  function modelosFiltrados() {
    return D.modelos.filter(function (m) { return !state.family || m.familia === state.family; });
  }

  function modeloPorNombre(nombre) {
    return D.modelos.filter(function (m) { return m.modelo === nombre; })[0] || null;
  }

  // --- Ficha del modelo: qué es, cómo se midió y cuáles son sus límites ---

  function abrirFicha(nombre) {
    if (!modeloPorNombre(nombre)) return;
    state.model = nombre;
    Router.set({ model: nombre });
    renderFicha();
    var host = $("#fichaWrap");
    if (host) {
      host.hidden = false;
      var titulo = $("#ficha-title");
      if (titulo && titulo.scrollIntoView) titulo.scrollIntoView({ block: "nearest" });
    }
  }

  function cerrarFicha() {
    state.model = "";
    Router.set({ model: null });
    renderFicha();
  }

  function renderFicha() {
    var host = $("#ficha");
    var wrap = $("#fichaWrap");
    if (!host || !wrap) return;
    var m = state.model ? modeloPorNombre(state.model) : null;
    if (!m) {
      wrap.hidden = true;
      host.innerHTML = "";
      return;
    }
    wrap.hidden = false;
    var c = m.matriz_confusion || {};
    var pred = null;
    if (state.asset && D.predicciones[state.asset]) {
      pred = D.predicciones[state.asset].modelos.filter(function (x) { return x.modelo === m.modelo; })[0] || null;
    }
    var senal = pred
      ? '<span class="pill ' + (pred.senal === "SUBE" ? "up" : "dn") + '">' +
        (pred.senal === "SUBE" ? "▲ " + t("clf.signalUp") : "▼ " + t("clf.signalDown")) + "</span> " + pct(pred.prob_sube)
      : t("common.none");
    host.innerHTML =
      '<header class="ficha-head"><h3>' + UI.escape(m.modelo) + " · " + UI.escape(m.familia) + "</h3>" +
      '<button type="button" id="ficha-cerrar">' + UI.escape(t("ficha.close")) + "</button></header>" +
      '<dl>' +
      "<dt>" + UI.escape(t("clf.accuracy")) + "</dt><dd>" + pct(m.exactitud) + "</dd>" +
      "<dt>" + UI.escape(t("clf.precision")) + "</dt><dd>" + pct(m.precision) + "</dd>" +
      "<dt>" + UI.escape(t("clf.recall")) + "</dt><dd>" + pct(m.recall) + "</dd>" +
      "<dt>" + UI.escape(t("clf.f1")) + "</dt><dd>" + fmt.num(m.f1, 3) + "</dd>" +
      "<dt>" + UI.escape(t("clf.auc")) + "</dt><dd>" + fmt.num(m.auc, 3) + "</dd>" +
      "<dt>" + UI.escape(t("ficha.sample")) + "</dt><dd>" + fmt.num(m.n_prueba, 0) + "</dd>" +
      "<dt>" + UI.escape(t("ficha.signal", { ticker: state.asset })) + "</dt><dd>" + senal + "</dd>" +
      "</dl>" +
      '<div class="tw"><table class="ficha-matrix"><caption>' + UI.escape(t("ficha.matrix")) + "</caption><thead><tr>" +
      '<th scope="col"> </th><th scope="col">' + UI.escape(t("ficha.predUp")) + '</th><th scope="col">' + UI.escape(t("ficha.predDown")) + "</th></tr></thead><tbody>" +
      '<tr><th scope="row">' + UI.escape(t("ficha.realUp")) + "</th><td>" + (c.VP || 0) + "</td><td>" + (c.FN || 0) + "</td></tr>" +
      '<tr><th scope="row">' + UI.escape(t("ficha.realDown")) + "</th><td>" + (c.FP || 0) + "</td><td>" + (c.VN || 0) + "</td></tr>" +
      "</tbody></table></div>" +
      '<p class="mut">' + UI.escape(t("ficha.limits", { n: m.n_prueba, acc: pct(m.exactitud) })) + "</p>" +
      '<p class="mut">' + UI.escape(t("ficha.version")) + "</p>";
    var b = $("#ficha-cerrar");
    if (b) b.addEventListener("click", cerrarFicha);
  }

  function renderConsensus() {
    var host = $("#consensus");
    if (!host) return;
    var p = D.predicciones[state.asset];
    if (!p) { UI.empty(host, "clf.empty"); return; }
    var conf = p.confianza === "alta" ? t("clf.high") : (p.confianza === "media" ? t("clf.medium") : t("clf.low"));
    var up = p.consenso === "SUBE";
    host.innerHTML =
      '<div class="card">' +
      '<div class="mut">' + UI.escape(t("clf.consensus")) + "</div>" +
      '<div class="v" style="font-size:1.6rem;font-weight:700">' + UI.escape(state.asset) + " " +
      '<span class="pill ' + (up ? "up" : "dn") + '">' + (up ? "▲ " + t("clf.signalUp") : "▼ " + t("clf.signalDown")) + "</span></div>" +
      '<div class="metric-grid" style="margin-top:.8rem">' +
      '<div class="metric"><div class="lbl">' + UI.escape(t("clf.votes")) + "</div><div class=\"val\">" + p.votos_sube + " / " + p.votos_baja + "</div><div class=\"mut\">" + t("clf.signalUp") + " / " + t("clf.signalDown") + "</div></div>" +
      '<div class="metric"><div class="lbl">' + UI.escape(t("clf.avgProb")) + "</div><div class=\"val\">" + pct(p.prob_media) + "</div></div>" +
      '<div class="metric"><div class="lbl">' + UI.escape(t("clf.confidence")) + "</div><div class=\"val\">" + UI.escape(conf) + "</div></div>" +
      "</div>" +
      '<p style="margin-top:.8rem"><a href="regresion.html?asset=' + encodeURIComponent(state.asset) + '">' + UI.escape(t("clf.linkRegression")) + " →</a></p>" +
      "</div>";
  }

  function renderHeat() {
    var host = $("#heatWrap");
    if (!host) return;
    var tickers = tickersFiltrados();
    var modelos = modelosFiltrados();
    if (!tickers.length) { UI.empty(host, "clf.empty"); return; }
    var head = '<tr><th scope="col" class="l">' + UI.escape(t("common.ticker")) + "</th>" +
      modelos.map(function (m) {
        return '<th scope="col"><button type="button" class="th-btn" data-model="' + UI.escape(m.modelo) + '">' + UI.escape(m.modelo) + "</button></th>";
      }).join("") + "</tr>";
    var body = tickers.map(function (u) {
      var p = D.predicciones[u.ticker];
      if (!p) return "";
      var cells = modelos.map(function (m) {
        var pred = p.modelos.filter(function (x) { return x.modelo === m.modelo; })[0];
        if (!pred) return '<td class="mut">—</td>';
        var up = pred.senal === "SUBE";
        var label = up ? t("clf.cellUp") : t("clf.cellDown");
        var arrow = up ? "▲" : "▼";
        return '<td class="' + (up ? "h-up" : "h-dn") + '" title="' + UI.escape(u.ticker + " · " + m.modelo + ": " + label + " " + pct(pred.prob_sube)) + '" aria-label="' + UI.escape(u.ticker + " " + m.modelo + ": " + label + " " + pct(pred.prob_sube)) + '">' +
          arrow + " " + label + "<br><span style=\"font-size:.72rem\">" + pct(pred.prob_sube) + "</span></td>";
      }).join("");
      return '<tr><th scope="row" class="rowhead">' + UI.escape(u.ticker) + "</th>" + cells + "</tr>";
    }).join("");
    host.innerHTML = '<table class="heat"><caption class="sr">' + UI.escape(t("clf.heatmap")) + "</caption><thead>" + head + "</thead><tbody>" + body + "</tbody></table>";
  }

  function renderSummary() {
    var host = $("#summary");
    if (!host) return;
    var tickers = tickersFiltrados();
    if (!tickers.length) { UI.empty(host, "clf.empty"); return; }
    var rows = tickers.map(function (u) {
      var p = D.predicciones[u.ticker];
      if (!p) return "";
      var up = p.consenso === "SUBE";
      var conf = p.confianza === "alta" ? t("clf.high") : (p.confianza === "media" ? t("clf.medium") : t("clf.low"));
      return "<tr><th scope=\"row\" class=\"l\"><a href=\"regresion.html?asset=" + encodeURIComponent(u.ticker) + "\">" + UI.escape(u.ticker) + "</a></th>" +
        '<td><span class="badge ' + (up ? "up" : "dn") + '">' + (up ? "▲ " + t("clf.signalUp") : "▼ " + t("clf.signalDown")) + "</span></td>" +
        "<td>" + p.votos_sube + " / " + p.votos_baja + "</td>" +
        "<td>" + pct(p.prob_media) + "</td>" +
        "<td>" + UI.escape(conf) + "</td></tr>";
    }).join("");
    host.innerHTML = '<table><caption class="sr">' + UI.escape(t("clf.summary")) + "</caption><thead><tr>" +
      '<th scope="col" class="l">' + UI.escape(t("common.ticker")) + "</th>" +
      '<th scope="col">' + UI.escape(t("clf.consensus")) + "</th>" +
      '<th scope="col">' + UI.escape(t("clf.votes")) + "</th>" +
      '<th scope="col">' + UI.escape(t("clf.avgProb")) + "</th>" +
      '<th scope="col">' + UI.escape(t("clf.confidence")) + "</th></tr></thead><tbody>" + rows + "</tbody></table>";
  }

  function renderMetrics() {
    var host = $("#metrics");
    if (!host) return;
    var modelos = fmt.sortBy(modelosFiltrados(), state.sort.key, state.sort.dir);
    if (!modelos.length) { UI.empty(host, "clf.empty"); return; }
    function aria(col) {
      if (state.sort.key !== col) return "";
      return ' aria-sort="' + (state.sort.dir === "asc" ? "ascending" : "descending") + '"';
    }
    var rows = modelos.map(function (m) {
      var c = m.matriz_confusion || {};
      return "<tr><th scope=\"row\" class=\"l\"><button type=\"button\" class=\"row-btn\" data-model=\"" + UI.escape(m.modelo) + "\">" + UI.escape(m.modelo) + "</button></th>" +
        "<td>" + UI.escape(m.familia) + "</td>" +
        "<td>" + pct(m.exactitud) + "</td>" +
        "<td>" + pct(m.precision) + "</td>" +
        "<td>" + pct(m.recall) + "</td>" +
        "<td>" + fmt.num(m.f1, 3) + "</td>" +
        "<td>" + fmt.num(m.auc, 3) + "</td>" +
        "<td>" + (c.VP || 0) + " / " + (c.FP || 0) + " / " + (c.VN || 0) + " / " + (c.FN || 0) + "</td></tr>";
    }).join("");
    host.innerHTML = '<table id="tbl-metrics"><caption class="sr">' + UI.escape(t("clf.metrics")) + "</caption><thead><tr>" +
      '<th scope="col" class="l" data-sort="modelo">' + UI.escape(t("clf.model")) + "</th>" +
      '<th scope="col" data-sort="familia"' + aria("familia") + ">" + UI.escape(t("clf.family")) + "</th>" +
      '<th scope="col" data-sort="exactitud"' + aria("exactitud") + ">" + UI.escape(t("clf.accuracy")) + "</th>" +
      '<th scope="col" data-sort="precision"' + aria("precision") + ">" + UI.escape(t("clf.precision")) + "</th>" +
      '<th scope="col" data-sort="recall"' + aria("recall") + ">" + UI.escape(t("clf.recall")) + "</th>" +
      '<th scope="col" data-sort="f1"' + aria("f1") + ">" + UI.escape(t("clf.f1")) + "</th>" +
      '<th scope="col" data-sort="auc"' + aria("auc") + ">" + UI.escape(t("clf.auc")) + "</th>" +
      '<th scope="col" title="' + UI.escape(t("clf.vp") + " / " + t("clf.fp") + " / " + t("clf.vn") + " / " + t("clf.fn")) + '">' + UI.escape(t("clf.confusion")) + "</th>" +
      "</tr></thead><tbody>" + rows + "</tbody></table>";
    UI.sortable($("#tbl-metrics"), function (key, dir) {
      state.sort = { key: key, dir: dir };
      renderMetrics();
    });
  }

  function renderAll() {
    if (!D) return;
    renderConsensus();
    renderHeat();
    renderSummary();
    renderMetrics();
    renderFicha();
  }

  function llenarFiltros() {
    var grp = $("#grp"), fam = $("#fam"), asset = $("#asset");
    var grupos = [];
    U.forEach(function (u) { if (grupos.indexOf(u.grupo) < 0) grupos.push(u.grupo); });
    grupos = fmt.sortBy(grupos, function (g) { return g; });
    grp.innerHTML = '<option value="">' + UI.escape(t("common.all")) + "</option>" +
      grupos.map(function (g) { return '<option value="' + UI.escape(g) + '">' + UI.escape(g) + "</option>"; }).join("");
    fam.innerHTML = '<option value="">' + UI.escape(t("common.all")) + "</option>" +
      '<option value="ML">' + UI.escape(t("common.ml")) + "</option>" +
      '<option value="DL">' + UI.escape(t("common.dl")) + "</option>";
    var tickers = fmt.sortBy(U, "ticker");
    asset.innerHTML = tickers.map(function (u) { return '<option value="' + UI.escape(u.ticker) + '">' + UI.escape(u.ticker) + "</option>"; }).join("");
    grp.value = state.group;
    fam.value = state.family;
    asset.value = state.asset;
  }

  // Sincroniza los controles con el estado leído de la URL.
  function sincronizar() {
    if ($("#grp")) $("#grp").value = state.group;
    if ($("#fam")) $("#fam").value = state.family;
    if ($("#asset")) $("#asset").value = state.asset;
  }

  function eventos() {
    $("#grp").addEventListener("change", function (e) {
      state.group = e.target.value;
      Router.set({ group: state.group });
      renderHeat();
      renderSummary();
    });
    $("#fam").addEventListener("change", function (e) {
      state.family = e.target.value;
      Router.set({ family: state.family });
      renderHeat();
      renderMetrics();
    });
    $("#asset").addEventListener("change", function (e) {
      state.asset = e.target.value;
      store("eia_asset", state.asset);
      Router.set({ asset: state.asset });
      Router.updateTitle(state.asset);
      renderConsensus();
      renderFicha();
    });
    // Abre la ficha desde el mapa de calor o desde la tabla de métricas,
    // con ratón o teclado (los elementos son botones reales).
    document.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-model]");
      if (b) abrirFicha(b.getAttribute("data-model"));
    });
  }

  function leerURL() {
    var legado = Router.get("ticker", "");
    state.asset = Router.get("asset", "") || legado || store("eia_asset") || "AAPL";
    if (!D.predicciones[state.asset]) {
      var primero = fmt.sortBy(U, "ticker")[0];
      if (Router.has("asset") || legado) Router.recover("asset", "router.invalidAsset");
      state.asset = primero ? primero.ticker : "";
    }
    if (legado) Router.set({ ticker: null, asset: state.asset }, { replace: true });
    state.group = Router.get("group", "");
    if (state.group && !U.some(function (u) { return u.grupo === state.group; })) {
      Router.recover("group", "router.invalidFilter");
      state.group = "";
    }
    state.family = Router.get("family", "");
    if (state.family && ["ML", "DL"].indexOf(state.family) === -1) {
      Router.recover("family", "router.invalidFilter");
      state.family = "";
    }
    state.model = Router.get("model", "");
    if (state.model && !modeloPorNombre(state.model)) {
      Router.recover("model", "router.invalidModel");
      state.model = "";
    }
  }

  window.onLocale = function () {
    if (!D) return;
    llenarFiltros();
    renderAll();
  };

  window.init = async function () {
    var heat = $("#heatWrap"), summary = $("#summary"), metrics = $("#metrics"), cons = $("#consensus");
    UI.loading(heat, 5);
    UI.loading(summary, 4);
    UI.loading(metrics, 4);
    UI.loading(cons, 2);
    var res = await Promise.all([loadJSON("05_clasificadores_binarios.json"), loadJSON("01_universo_tickers.json")]);
    D = res[0]; U = res[1];
    leerURL();
    llenarFiltros();
    eventos();
    renderAll();
    Router.updateTitle(state.asset);
    Router.onChange(function () {
      leerURL();
      sincronizar();
      renderAll();
      Router.updateTitle(state.asset);
    });
  };
})();
