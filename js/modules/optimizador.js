/* Módulo del optimizador: Markowitz (universo y elegibles), NSGA-II y NSGA-III. Lee 07_optimizador_markowitz_nsga.json. */
(function () {
  "use strict";

  var D = null;
  var chart = null;
  var puntos = [];
  var state = { method: "", selected: "" };

  var M = [
    { key: "mu", data: "markowitz_universo_completo", label: "opt.markowitz" },
    { key: "me", data: "markowitz_elegibles", label: "opt.markowitzEligible" },
    { key: "n2", data: "nsga2_elegibles", label: "opt.nsga2" },
    { key: "n3", data: "nsga3_elegibles", label: "opt.nsga3" }
  ];

  function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }

  function rgb(hex) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function mix(a, b, t) {
    var ca = rgb(a), cb = rgb(b);
    var c = ca.map(function (v, i) { return Math.round(v + (cb[i] - v) * t); });
    return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")";
  }

  function meta(mk) { return M.filter(function (m) { return m.key === mk; })[0]; }
  function metodosVisibles() { return M.filter(function (m) { return !state.method || m.key === state.method; }); }
  function puntosVisibles() {
    var ks = metodosVisibles().map(function (m) { return m.key; });
    return puntos.filter(function (p) { return ks.indexOf(p.mk) >= 0; });
  }

  function buildPuntos() {
    puntos = [];
    M.forEach(function (m) {
      (D[m.data] || []).forEach(function (p, i) {
        var id = p.id || ("i" + (i + 1));
        puntos.push({
          key: m.key + ":" + id, mk: m.key, id: id,
          ret: p.retorno_esperado_anual_pct, vol: p.volatilidad_anual_pct,
          sharpe: p.sharpe, cvar: p.cvar95_diario_pct, pesos: p.pesos || {}
        });
      });
    });
  }

  function rangoCvar() {
    var n3 = puntos.filter(function (p) { return p.mk === "n3"; });
    var vals = n3.map(function (p) { return p.cvar; });
    return { min: Math.min.apply(null, vals), max: Math.max.apply(null, vals) };
  }

  function colorCvar(v, min, max, c) {
    var t = max === min ? 0.5 : (v - min) / (max - min);
    return mix(c.up, c.dn, t);
  }

  function renderChart() {
    var host = $("#chart");
    if (!host) return;
    if (!window.echarts) {
      host.innerHTML = '<div class="state" role="status">' + UI.escape(t("reg.noChart")) + "</div>";
      return;
    }
    if (!chart) { host.innerHTML = ""; chart = echarts.init(host); }
    host.setAttribute("aria-label", t("opt.chart"));
    var c = { fg: css("--fg"), mut: css("--mut"), bd: css("--bd"), panel: css("--panel"), ac: css("--ac"), ac2: css("--ac2"), up: css("--up"), dn: css("--dn") };
    var rg = rangoCvar();

    var series = metodosVisibles().map(function (m) {
      var pts = puntos.filter(function (p) { return p.mk === m.key; });
      var esN3 = m.key === "n3";
      var color = m.key === "mu" ? c.mut : (m.key === "me" ? c.ac : (m.key === "n2" ? c.ac2 : c.ac));
      return {
        name: t(m.label),
        type: "scatter",
        symbolSize: m.key === "mu" ? 7 : (esN3 ? 11 : 9),
        emphasis: { focus: "series", scale: 1.3 },
        itemStyle: { color: color, opacity: m.key === "mu" ? 0.55 : 0.95 },
        data: pts.map(function (p) {
          var o = { value: [p.vol, p.ret], key: p.key, mk: p.mk, id: p.id, cvar: p.cvar, sharpe: p.sharpe };
          if (esN3) o.itemStyle = { color: colorCvar(p.cvar, rg.min, rg.max, c) };
          return o;
        })
      };
    });

    chart.setOption({
      backgroundColor: "transparent",
      textStyle: { color: c.fg, fontFamily: "system-ui, Segoe UI, sans-serif" },
      tooltip: {
        trigger: "item",
        backgroundColor: c.panel,
        borderColor: c.bd,
        textStyle: { color: c.fg },
        formatter: function (pr) {
          var d = pr.data;
          if (!d || !d.mk) return "";
          var m = meta(d.mk);
          return "<strong>" + UI.escape(t(m.label)) + " · " + UI.escape(d.id) + "</strong><br>" +
            UI.escape(t("opt.return")) + ": " + fmt.percent(d.ret, 2) + "<br>" +
            UI.escape(t("opt.risk")) + ": " + fmt.percent(d.vol, 2) + "<br>" +
            UI.escape(t("port.sharpe")) + ": " + fmt.num(d.sharpe, 3) + "<br>" +
            UI.escape(t("opt.cvar")) + ": " + fmt.percent(d.cvar, 2);
        }
      },
      legend: { top: 0, textStyle: { color: c.fg }, data: series.map(function (s) { return s.name; }) },
      grid: { left: 8, right: 18, top: 46, bottom: 44, containLabel: true },
      xAxis: {
        type: "value", scale: true, name: t("opt.risk"), nameLocation: "middle", nameGap: 30,
        nameTextStyle: { color: c.mut }, axisLine: { lineStyle: { color: c.bd } },
        splitLine: { lineStyle: { color: c.bd } },
        axisLabel: { color: c.mut, formatter: function (v) { return fmt.percent(v, 1); } }
      },
      yAxis: {
        type: "value", scale: true, name: t("opt.return"), nameLocation: "middle", nameGap: 40,
        nameTextStyle: { color: c.mut }, axisLine: { show: false },
        splitLine: { lineStyle: { color: c.bd } },
        axisLabel: { color: c.mut, formatter: function (v) { return fmt.percent(v, 1); } }
      },
      series: series
    }, true);

    chart.off("click");
    chart.on("click", function (pr) {
      if (pr.data && pr.data.key) selectPoint(pr.data.key);
    });
  }

  function renderLegend() {
    var host = $("#cvarLegend");
    if (!host) return;
    var vis = metodosVisibles().some(function (m) { return m.key === "n3"; });
    host.hidden = !vis;
    if (!vis) return;
    var rg = rangoCvar();
    var c = { up: css("--up"), dn: css("--dn") };
    var grad = $(".grad", host);
    if (grad) grad.style.background = "linear-gradient(90deg," + mix(c.up, c.dn, 0) + "," + mix(c.up, c.dn, 1) + ")";
    var min = $("#cvarMin"), max = $("#cvarMax");
    if (min) min.textContent = fmt.percent(rg.min, 2);
    if (max) max.textContent = fmt.percent(rg.max, 2);
  }

  function ensureSelection() {
    var vis = puntosVisibles();
    if (!vis.length) { state.selected = ""; return; }
    var existe = vis.some(function (p) { return p.key === state.selected; });
    if (!existe) {
      var mejor = vis.slice().sort(function (a, b) { return b.sharpe - a.sharpe; })[0];
      state.selected = mejor.key;
    }
  }

  function llenarPuntos() {
    var sel = $("#point");
    if (!sel) return;
    var vis = puntosVisibles();
    sel.innerHTML = vis.map(function (p) {
      return '<option value="' + UI.escape(p.key) + '">' + UI.escape(t(meta(p.mk).label)) + " · " +
        UI.escape(p.id) + " · " + fmt.percent(p.ret, 2) + "</option>";
    }).join("");
    sel.value = state.selected;
  }

  function selectPoint(key, sincronizar) {
    state.selected = key;
    var sel = $("#point");
    if (sel) sel.value = key;
    renderPanel();
    if (sincronizar !== false) {
      Router.set({ point: key });
      var p = puntos.filter(function (x) { return x.key === key; })[0];
      if (p) Router.updateTitle(t(meta(p.mk).label) + " · " + p.id);
    }
  }

  function renderPanel() {
    var host = $("#panel");
    if (!host) return;
    var p = puntos.filter(function (x) { return x.key === state.selected; })[0];
    if (!p) {
      host.innerHTML = '<div class="card"><p>' + UI.escape(t("opt.selectPoint")) + "</p></div>";
      return;
    }
    var ws = Object.keys(p.pesos).map(function (k) { return { ticker: k, w: p.pesos[k] }; })
      .sort(function (a, b) { return b.w - a.w; });
    var suma = ws.reduce(function (a, x) { return a + x.w; }, 0);
    var maxw = ws.reduce(function (a, x) { return Math.max(a, x.w); }, 0);
    var ok = Math.abs(suma - 1) <= 0.02 && maxw <= 0.2501;

    var filas = ws.map(function (x) {
      var ancho = maxw > 0 ? Math.max(2, Math.round(x.w / maxw * 100)) : 0;
      return '<tr><th scope="row" class="l">' + UI.escape(x.ticker) + "</th>" +
        '<td style="inline-size:55%"><span class="bar" style="inline-size:' + ancho + '%"></span></td>' +
        "<td>" + fmt.percent(x.w * 100, 1) + "</td></tr>";
    }).join("");

    host.innerHTML =
      '<div class="card">' +
      '<div class="mut">' + UI.escape(t(meta(p.mk).label)) + " · " + UI.escape(p.id) + "</div>" +
      '<div class="metric-grid" style="margin-top:.6rem">' +
      '<div class="metric"><div class="lbl">' + UI.escape(t("opt.return")) + '</div><div class="val">' + fmt.percent(p.ret, 2) + "</div></div>" +
      '<div class="metric"><div class="lbl">' + UI.escape(t("opt.risk")) + '</div><div class="val">' + fmt.percent(p.vol, 2) + "</div></div>" +
      '<div class="metric"><div class="lbl">' + UI.escape(t("port.sharpe")) + '</div><div class="val">' + fmt.num(p.sharpe, 3) + "</div></div>" +
      '<div class="metric"><div class="lbl">' + UI.escape(t("opt.cvar")) + '</div><div class="val">' + fmt.percent(p.cvar, 2) + "</div></div>" +
      "</div>" +
      '<p class="' + (ok ? "ok" : "bad") + '" style="margin-top:.6rem">' + UI.escape(t(ok ? "opt.checkOk" : "opt.checkBad")) + "</p>" +
      '<div class="metric-grid" style="margin-top:.4rem">' +
      '<div class="metric"><div class="lbl">' + UI.escape(t("opt.sum")) + '</div><div class="val">' + fmt.percent(suma * 100, 1) + "</div></div>" +
      '<div class="metric"><div class="lbl">' + UI.escape(t("opt.max")) + '</div><div class="val">' + fmt.percent(maxw * 100, 1) + "</div></div>" +
      "</div></div>" +
      '<div class="card"><div class="mut">' + UI.escape(t("opt.weights")) + "</div>" +
      '<div class="tw" style="max-block-size:22rem;margin-top:.5rem"><table><thead><tr>' +
      '<th scope="col" class="l">' + UI.escape(t("common.ticker")) + "</th>" +
      '<th scope="col"><span class="sr">' + UI.escape(t("port.weight")) + "</span></th>" +
      '<th scope="col">' + UI.escape(t("port.weight")) + "</th></tr></thead><tbody>" + filas + "</tbody></table></div></div>";
  }

  function renderAltTable() {
    var host = $("#altTable");
    if (!host) return;
    var vis = puntosVisibles();
    if (!vis.length) { UI.empty(host, "opt.empty"); return; }
    var filas = vis.map(function (p) {
      return "<tr><th scope=\"row\" class=\"l\">" + UI.escape(t(meta(p.mk).label)) + "</th>" +
        "<td>" + UI.escape(p.id) + "</td>" +
        "<td>" + fmt.percent(p.ret, 2) + "</td>" +
        "<td>" + fmt.percent(p.vol, 2) + "</td>" +
        "<td>" + fmt.percent(p.cvar, 2) + "</td>" +
        "<td>" + fmt.num(p.sharpe, 3) + "</td>" +
        '<td><button type="button" data-key="' + UI.escape(p.key) + '">' + UI.escape(t("opt.view")) + "</button></td></tr>";
    }).join("");
    host.innerHTML = '<table><caption class="sr">' + UI.escape(t("opt.tablePoints")) + "</caption><thead><tr>" +
      '<th scope="col" class="l">' + UI.escape(t("opt.method")) + "</th>" +
      '<th scope="col">' + UI.escape(t("opt.id")) + "</th>" +
      '<th scope="col">' + UI.escape(t("opt.return")) + "</th>" +
      '<th scope="col">' + UI.escape(t("opt.risk")) + "</th>" +
      '<th scope="col">' + UI.escape(t("opt.cvar")) + "</th>" +
      '<th scope="col">' + UI.escape(t("port.sharpe")) + "</th>" +
      '<th scope="col">' + UI.escape(t("common.select")) + "</th></tr></thead><tbody>" + filas + "</tbody></table>";
  }

  function renderElegibles() {
    var host = $("#elegibles");
    if (!host) return;
    var chips = D.elegibles.map(function (x) { return '<span class="chip">' + UI.escape(x) + "</span>"; }).join("");
    host.innerHTML = '<p class="mut">' + UI.escape(tp("common.assets", D.elegibles.length)) + "</p>" +
      '<div class="chips">' + chips + "</div>" +
      '<p class="mut" style="margin-top:.5rem">' + UI.escape(t("opt.criterion")) + ": " + UI.escape(D.criterio_elegibilidad) + "</p>";
  }

  function llenarFiltros() {
    var sel = $("#method");
    if (!sel) return;
    sel.innerHTML = '<option value="">' + UI.escape(t("common.all")) + "</option>" +
      M.map(function (m) { return '<option value="' + m.key + '">' + UI.escape(t(m.label)) + "</option>"; }).join("");
    sel.value = state.method;
  }

  function renderAll() {
    if (!D) return;
    ensureSelection();
    llenarPuntos();
    renderChart();
    renderLegend();
    renderPanel();
    renderAltTable();
    renderElegibles();
  }

  function eventos() {
    $("#method").addEventListener("change", function (e) {
      state.method = e.target.value;
      ensureSelection();
      Router.set({ method: state.method, point: state.selected });
      renderAll();
    });
    $("#point").addEventListener("change", function (e) { selectPoint(e.target.value); });
    $("#altTable").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-key]");
      if (b) {
        selectPoint(b.getAttribute("data-key"));
        var panel = $("#panel");
        if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
    window.addEventListener("resize", function () { if (chart) chart.resize(); });
  }

  function leerURL() {
    state.method = Router.get("method", "");
    if (state.method && M.every(function (m) { return m.key !== state.method; })) {
      Router.recover("method", "router.invalidFilter");
      state.method = "";
    }
    state.selected = Router.get("point", "");
    if (state.selected) {
      var visible = puntosVisibles().some(function (p) { return p.key === state.selected; });
      if (!visible) {
        Router.recover("point", "router.invalidPoint");
        state.selected = "";
      }
    }
    if (!state.selected) ensureSelection();
  }

  window.onLocale = function () {
    if (!D) return;
    llenarFiltros();
    renderAll();
  };
  window.onTheme = function () {
    if (!D) return;
    renderChart();
    renderLegend();
  };

  window.init = async function () {
    UI.loading($("#panel"), 3);
    UI.loading($("#altTable"), 5);
    UI.loading($("#elegibles"), 2);
    UI.loading($("#chart"), 4);
    D = await loadJSON("07_optimizador_markowitz_nsga.json");
    buildPuntos();
    leerURL();
    llenarFiltros();
    eventos();
    renderAll();
    var p = puntos.filter(function (x) { return x.key === state.selected; })[0];
    if (p) Router.updateTitle(t(meta(p.mk).label) + " · " + p.id);
    Router.onChange(function () {
      leerURL();
      if ($("#method")) $("#method").value = state.method;
      renderAll();
      var actual = puntos.filter(function (x) { return x.key === state.selected; })[0];
      Router.updateTitle(actual ? t(meta(actual.mk).label) + " · " + actual.id : "");
    });
  };
})();
