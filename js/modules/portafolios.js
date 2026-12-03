/* Módulo de portafolios de 3 niveles. Lee 08_portafolios_3_niveles_riesgo.json y guarda el elegido para Trading. */
(function () {
  "use strict";

  var D = null;
  var chart = null;
  var state = { level: "" };

  var LEVEL_KEYS = {
    Conservador: "port.levelConservador",
    Moderado: "port.levelModerado",
    Agresivo: "port.levelAgresivo"
  };
  var PALETA = ["#2f6fbf", "#2a9d8f", "#e9a100", "#8e5bb5", "#d1495b", "#3a8fb7", "#c06c1f", "#5b8c2a", "#7a6fb0", "#0f8a8a", "#b04a7a", "#5d6b7a"];

  function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  function levelName(n) { return t(LEVEL_KEYS[n] || n); }
  function activo() { return D.niveles.filter(function (n) { return n.nivel === state.level; })[0] || D.niveles[0]; }
  function ordenados(pesos) {
    return Object.keys(pesos).map(function (k) { return { ticker: k, w: pesos[k] }; })
      .sort(function (a, b) { return b.w - a.w; });
  }

  function renderCards() {
    var host = $("#cards");
    if (!host) return;
    host.innerHTML = D.niveles.map(function (n) {
      var active = n.nivel === state.level;
      return '<article class="card' + (active ? " active" : "") + '">' +
        '<h2 style="margin-block-start:0">' + UI.escape(levelName(n.nivel)) + "</h2>" +
        '<p class="mut" style="min-block-size:3.4rem">' + UI.escape(n.descripcion) + "</p>" +
        '<div class="metric-grid">' +
        '<div class="metric"><div class="lbl">' + UI.escape(t("port.expected")) + '</div><div class="val">' + fmt.percent(n.retorno_esperado_anual_pct, 2) + "</div></div>" +
        '<div class="metric"><div class="lbl">' + UI.escape(t("port.volatility")) + '</div><div class="val">' + fmt.percent(n.volatilidad_anual_pct, 2) + "</div></div>" +
        '<div class="metric"><div class="lbl">' + UI.escape(t("port.sharpe")) + '</div><div class="val">' + fmt.num(n.sharpe, 3) + "</div></div>" +
        '<div class="metric"><div class="lbl">' + UI.escape(t("port.cvar")) + '</div><div class="val">' + fmt.percent(n.cvar95_diario_pct, 2) + "</div></div>" +
        "</div>" +
        '<div class="row" style="margin-top:.8rem">' +
        '<button type="button" class="sel" data-nivel="' + UI.escape(n.nivel) + '" aria-pressed="' + (active ? "true" : "false") + '">' + UI.escape(t("port.composition")) + "</button>" +
        '<button type="button" class="primary send" data-nivel="' + UI.escape(n.nivel) + '">' + UI.escape(t("port.sendToTrading")) + "</button>" +
        "</div></article>";
    }).join("");
  }

  function renderChart() {
    var host = $("#chart");
    if (!host) return;
    if (!window.echarts) {
      host.innerHTML = '<div class="state" role="status">' + UI.escape(t("reg.noChart")) + "</div>";
      return;
    }
    if (!chart) { host.innerHTML = ""; chart = echarts.init(host); }
    var n = activo();
    host.setAttribute("aria-label", t("port.chart"));
    var fg = css("--fg"), bd = css("--bd"), panel = css("--panel");
    var datos = ordenados(n.pesos).map(function (x) { return { name: x.ticker, value: x.w }; });

    chart.setOption({
      backgroundColor: "transparent",
      color: PALETA,
      textStyle: { color: fg, fontFamily: "system-ui, Segoe UI, sans-serif" },
      title: {
        text: levelName(n.nivel), left: "center", top: "center",
        textStyle: { color: fg, fontSize: 14, fontWeight: 600 }
      },
      tooltip: {
        trigger: "item",
        backgroundColor: panel,
        borderColor: bd,
        textStyle: { color: fg },
        formatter: function (p) {
          return UI.escape(p.name) + ": " + fmt.percent(p.value * 100, 2);
        }
      },
      series: [{
        type: "pie",
        radius: ["48%", "74%"],
        center: ["50%", "50%"],
        avoidLabelOverlap: true,
        minAngle: 2,
        itemStyle: { borderColor: panel, borderWidth: 2 },
        label: { color: fg, formatter: function (p) { return p.name + "\n" + fmt.percent(p.value * 100, 1); } },
        labelLine: { lineStyle: { color: bd } },
        data: datos
      }]
    }, true);
  }

  function renderSummary() {
    var host = $("#summary");
    if (!host) return;
    var n = activo();
    var ws = ordenados(n.pesos);
    var suma = ws.reduce(function (a, x) { return a + x.w; }, 0);
    var maxw = ws.reduce(function (a, x) { return Math.max(a, x.w); }, 0);
    var ok = Math.abs(suma - 1) <= 0.02 && maxw <= 0.2501;
    host.innerHTML =
      '<div class="mut">' + UI.escape(t("port.origin")) + "</div><p>" + UI.escape(n.origen) + "</p>" +
      '<div class="mut">' + UI.escape(t("port.restrictions")) + "</div><p>" + UI.escape(n.restricciones) + "</p>" +
      '<div class="metric-grid" style="margin-top:.6rem">' +
      '<div class="metric"><div class="lbl">' + UI.escape(t("opt.sum")) + '</div><div class="val">' + fmt.percent(suma * 100, 1) + "</div></div>" +
      '<div class="metric"><div class="lbl">' + UI.escape(t("opt.max")) + '</div><div class="val">' + fmt.percent(maxw * 100, 1) + "</div></div>" +
      "</div>" +
      '<p class="' + (ok ? "ok" : "bad") + '" style="margin-top:.5rem">' + UI.escape(t(ok ? "opt.checkOk" : "opt.checkBad")) + "</p>";
  }

  function renderWeights() {
    var host = $("#weightsTable");
    if (!host) return;
    var n = activo();
    var ws = ordenados(n.pesos);
    var maxw = ws.reduce(function (a, x) { return Math.max(a, x.w); }, 0);
    var filas = ws.map(function (x) {
      var ancho = maxw > 0 ? Math.max(2, Math.round(x.w / maxw * 100)) : 0;
      return '<tr><th scope="row" class="l">' + UI.escape(x.ticker) + "</th>" +
        '<td style="inline-size:55%"><span class="bar" style="inline-size:' + ancho + '%"></span></td>' +
        "<td>" + fmt.percent(x.w * 100, 1) + "</td></tr>";
    }).join("");
    host.innerHTML = '<table><caption class="sr">' + UI.escape(t("port.composition")) + "</caption><thead><tr>" +
      '<th scope="col" class="l">' + UI.escape(t("common.ticker")) + "</th>" +
      '<th scope="col"><span class="sr">' + UI.escape(t("port.weight")) + "</span></th>" +
      '<th scope="col">' + UI.escape(t("port.weight")) + "</th></tr></thead><tbody>" + filas + "</tbody></table>";
  }

  function renderReasons() {
    var host = $("#reasons");
    if (!host) return;
    var n = activo();
    var det = n.detalle_activos || [];
    if (!det.length) { UI.empty(host, "common.empty"); return; }
    var filas = det.map(function (d) {
      return '<tr><th scope="row" class="l">' + UI.escape(d.ticker) + "</th>" +
        "<td>" + UI.escape(d.grupo) + "</td>" +
        '<td class="l">' + UI.escape(d.razon) + "</td></tr>";
    }).join("");
    host.innerHTML = '<div class="tw"><table><caption class="sr">' + UI.escape(t("port.why")) + "</caption><thead><tr>" +
      '<th scope="col" class="l">' + UI.escape(t("common.ticker")) + "</th>" +
      '<th scope="col">' + UI.escape(t("common.group")) + "</th>" +
      '<th scope="col" class="l">' + UI.escape(t("port.reason")) + "</th></tr></thead><tbody>" + filas + "</tbody></table></div>";
  }

  function renderAll() {
    if (!D) return;
    if (!D.niveles.some(function (n) { return n.nivel === state.level; })) state.level = D.niveles[0].nivel;
    renderCards();
    renderChart();
    renderSummary();
    renderWeights();
    renderReasons();
  }

  function seleccionar(nivel, sincronizar) {
    state.level = nivel;
    store("eia_portfolio_view", nivel);
    renderAll();
    if (sincronizar !== false) {
      Router.set({ level: nivel });
      Router.updateTitle(levelName(nivel));
    }
  }

  function enviar(nivel) {
    var n = D.niveles.filter(function (x) { return x.nivel === nivel; })[0];
    if (!n) return;
    store("eia_portfolio", {
      nivel: n.nivel,
      fecha: D.fecha,
      origen: n.origen,
      pesos: n.pesos,
      retorno_esperado_anual_pct: n.retorno_esperado_anual_pct,
      volatilidad_anual_pct: n.volatilidad_anual_pct,
      sharpe: n.sharpe,
      cvar95_diario_pct: n.cvar95_diario_pct
    });
    UI.toast(t("port.sent"), "ok");
    setTimeout(function () { location.href = "trading.html"; }, 800);
  }

  function eventos() {
    $("#cards").addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      var nivel = b.getAttribute("data-nivel");
      if (b.classList.contains("send")) enviar(nivel);
      else if (b.classList.contains("sel")) seleccionar(nivel);
    });
    window.addEventListener("resize", function () { if (chart) chart.resize(); });
  }

  function leerURL() {
    var nivel = Router.get("level", "");
    if (nivel) {
      var valido = D.niveles.some(function (n) { return n.nivel === nivel; });
      if (!valido) {
        Router.recover("level", "router.invalidFilter");
        nivel = "";
      }
    }
    state.level = nivel || store("eia_portfolio_view") || D.niveles[0].nivel;
  }

  window.onLocale = function () { if (D) renderAll(); };
  window.onTheme = function () { if (D) renderChart(); };

  window.init = async function () {
    UI.loading($("#cards"), 6);
    UI.loading($("#summary"), 3);
    UI.loading($("#weightsTable"), 5);
    UI.loading($("#reasons"), 4);
    UI.loading($("#chart"), 4);
    D = await loadJSON("08_portafolios_3_niveles_riesgo.json");
    leerURL();
    eventos();
    renderAll();
    Router.updateTitle(levelName(state.level));
    Router.onChange(function () {
      leerURL();
      renderAll();
      Router.updateTitle(levelName(state.level));
    });
  };
})();
