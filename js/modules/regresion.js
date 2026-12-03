/* Módulo de regresión de precios a 30 sesiones. Lee 06_regresores_precio_30d.json y 02_precios_sinteticos_504d.json. */
(function () {
  "use strict";

  var D = null;   // regresores y pronósticos
  var H = null;   // historia de cierres
  var chart = null;
  var state = { asset: "", family: "", sort: { key: "mape_30d_pct", dir: "asc" } };
  var HIST = 60;

  function css(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function rgba(hex, alpha) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + alpha + ")";
  }

  function pred() { return D.predicciones[state.asset]; }

  function renderKpis() {
    var host = $("#kpis");
    if (!host) return;
    var p = pred();
    if (!p) { UI.empty(host, "reg.empty"); return; }
    var ultimo = p.ensamble_mediana[p.ensamble_mediana.length - 1];
    var esperado = p.precio_ultimo * (1 + p.retorno_proyectado_30d_pct / 100);
    var desvio = Math.abs(ultimo - esperado);
    // El retorno viene redondeado a 0,01 %: la tolerancia incorpora ese redondeo sobre el precio.
    var tolerancia = Math.max(0.01, p.precio_ultimo * 0.00005);
    var ok = desvio <= tolerancia + 1e-9;
    var ret = p.retorno_proyectado_30d_pct;
    var p10 = p.banda_p10[p.banda_p10.length - 1];
    var p90 = p.banda_p90[p.banda_p90.length - 1];

    host.innerHTML =
      '<div class="card kpi"><div class="mut">' + UI.escape(t("common.last")) + "</div>" +
      '<div class="v">' + fmt.usd(p.precio_ultimo) + "</div></div>" +
      '<div class="card kpi"><div class="mut">' + UI.escape(t("reg.return30")) + "</div>" +
      '<div class="v ' + fmt.cls(ret) + '">' + fmt.arrow(ret) + " " + fmt.pct(ret) + "</div></div>" +
      '<div class="card kpi"><div class="mut">' + UI.escape(t("reg.median")) + "</div>" +
      '<div class="v">' + fmt.usd(ultimo) + "</div></div>" +
      '<div class="card kpi"><div class="mut">' + UI.escape(t("reg.band")) + "</div>" +
      '<div class="v" style="font-size:1.15rem">' + fmt.usd(p10) + " – " + fmt.usd(p90) + "</div></div>" +
      '<div class="card kpi"><div class="mut">' + UI.escape(t("reg.consistency")) + "</div>" +
      '<div class="v" style="font-size:.95rem"><span class="' + (ok ? "ok" : "bad") + '">' +
      UI.escape(t(ok ? "reg.checkOk" : "reg.checkBad", { diff: fmt.usd(desvio) })) + "</span></div></div>";
  }

  function renderChart() {
    var host = $("#chart");
    if (!host) return;
    if (!window.echarts) {
      host.innerHTML = '<div class="state" role="status">' + UI.escape(t("reg.noChart")) + "</div>";
      return;
    }
    var p = pred();
    if (!p) return;
    if (!chart) chart = echarts.init(host);
    host.setAttribute("aria-label", t("reg.chart"));

    var cierres = H.cierres[state.asset] || [];
    var hist = cierres.slice(-HIST);
    var fechasHist = H.fechas.slice(-HIST);
    var fechas = fechasHist.concat(D.fechas_pronostico);
    var n = hist.length;
    var relleno = function (arr) { return new Array(n).fill(null).concat(arr); };

    var mediana = new Array(n - 1).fill(null).concat([hist[n - 1] || p.precio_ultimo]).concat(p.ensamble_mediana);
    var bajo = relleno(p.banda_p10);
    var dif = relleno(p.banda_p90.map(function (v, i) { return v - p.banda_p10[i]; }));

    var fg = css("--fg"), mut = css("--mut"), bd = css("--bd"), panel = css("--panel");
    var ac = css("--ac"), ac2 = css("--ac2");
    var banda = t("reg.band");

    chart.setOption({
      backgroundColor: "transparent",
      animationDuration: 500,
      textStyle: { color: fg, fontFamily: "system-ui, Segoe UI, sans-serif" },
      tooltip: {
        trigger: "axis",
        backgroundColor: panel,
        borderColor: bd,
        textStyle: { color: fg },
        formatter: function (ps) {
          if (!ps || !ps.length) return "";
          var lines = [fmt.date(ps[0].axisValue)];
          var lo = null, hi = null;
          ps.forEach(function (x) {
            if (x.seriesName === "band-low") { lo = x.value; return; }
            if (x.seriesName === banda) { hi = x.value; return; }
            if (x.value == null) return;
            lines.push(x.marker + x.seriesName + ": " + fmt.usd(x.value));
          });
          if (lo != null && hi != null) {
            lines.push(banda + ": " + fmt.usd(lo) + " – " + fmt.usd(lo + hi));
          }
          return lines.join("<br>");
        }
      },
      legend: {
        top: 0,
        textStyle: { color: fg },
        data: [t("reg.history"), t("reg.median"), t("reg.band")]
      },
      grid: { left: 8, right: 16, top: 46, bottom: 8, containLabel: true },
      xAxis: {
        type: "category",
        data: fechas,
        boundaryGap: false,
        axisLine: { lineStyle: { color: bd } },
        axisLabel: {
          color: mut,
          fontSize: 10,
          interval: Math.max(0, Math.ceil(fechas.length / 9) - 1),
          rotate: 30,
          formatter: function (v) { return fmt.date(v); }
        }
      },
      yAxis: {
        type: "value",
        scale: true,
        axisLine: { show: false },
        splitLine: { lineStyle: { color: bd } },
        axisLabel: { color: mut, formatter: function (v) { return fmt.num(v, 2); } }
      },
      series: [
        {
          name: t("reg.history"), type: "line", data: hist.concat(new Array(D.fechas_pronostico.length).fill(null)),
          showSymbol: false, lineStyle: { width: 2, color: ac2 }, itemStyle: { color: ac2 }
        },
        {
          name: t("reg.median"), type: "line", data: mediana, showSymbol: false,
          lineStyle: { width: 2.5, color: ac }, itemStyle: { color: ac }
        },
        {
          name: "band-low", type: "line", stack: "band", data: bajo, showSymbol: false,
          lineStyle: { opacity: 0 }, areaStyle: { opacity: 0 }
        },
        {
          name: banda, type: "line", stack: "band", data: dif, showSymbol: false,
          lineStyle: { opacity: 0 }, areaStyle: { color: rgba(ac, 0.18) }
        }
      ]
    }, true);
  }

  function renderAltTable() {
    var host = $("#altTable");
    if (!host) return;
    var p = pred();
    if (!p) { UI.empty(host, "reg.empty"); return; }
    var rows = D.fechas_pronostico.map(function (f, i) {
      return "<tr><td class=\"l\">" + UI.escape(fmt.date(f)) + "</td><td>" + fmt.usd(p.ensamble_mediana[i]) +
        "</td><td>" + fmt.usd(p.banda_p10[i]) + "</td><td>" + fmt.usd(p.banda_p90[i]) + "</td></tr>";
    }).join("");
    host.innerHTML = '<table><caption class="sr">' + UI.escape(t("reg.table30")) + "</caption><thead><tr>" +
      '<th scope="col" class="l">' + UI.escape(t("reg.date")) + "</th>" +
      '<th scope="col">' + UI.escape(t("reg.median")) + "</th>" +
      '<th scope="col">' + UI.escape(t("reg.p10")) + "</th>" +
      '<th scope="col">' + UI.escape(t("reg.p90")) + "</th></tr></thead><tbody>" + rows + "</tbody></table>";
  }

  function renderMetrics() {
    var host = $("#metrics");
    if (!host) return;
    var list = D.modelos.filter(function (m) { return !state.family || m.familia === state.family; });
    list = fmt.sortBy(list, state.sort.key, state.sort.dir);
    if (!list.length) { UI.empty(host, "reg.empty"); return; }
    function aria(col) {
      if (state.sort.key !== col) return "";
      return ' aria-sort="' + (state.sort.dir === "asc" ? "ascending" : "descending") + '"';
    }
    var rows = list.map(function (m) {
      var mejor = m.mejora_vs_persistencia_pct;
      return "<tr><th scope=\"row\" class=\"l\">" + UI.escape(m.modelo) + "</th>" +
        "<td>" + UI.escape(m.familia) + "</td>" +
        "<td>" + fmt.percent(m.mape_30d_pct, 2) + "</td>" +
        "<td>" + fmt.percent(m.mae_relativo_pct, 2) + "</td>" +
        "<td>" + fmt.percent(m.rmse_relativo_pct, 2) + "</td>" +
        "<td>" + fmt.num(m.r2_retornos_30d, 3) + "</td>" +
        '<td class="' + fmt.cls(mejor) + '">' + fmt.arrow(mejor) + " " + fmt.pct(mejor) + "</td></tr>";
    }).join("");
    host.innerHTML = '<table id="tbl-reg"><caption class="sr">' + UI.escape(t("reg.metrics")) + "</caption><thead><tr>" +
      '<th scope="col" class="l" data-sort="modelo">' + UI.escape(t("reg.model")) + "</th>" +
      '<th scope="col" data-sort="familia"' + aria("familia") + ">" + UI.escape(t("reg.family")) + "</th>" +
      '<th scope="col" data-sort="mape_30d_pct"' + aria("mape_30d_pct") + ">" + UI.escape(t("reg.mape")) + "</th>" +
      '<th scope="col" data-sort="mae_relativo_pct"' + aria("mae_relativo_pct") + ">" + UI.escape(t("reg.mae")) + "</th>" +
      '<th scope="col" data-sort="rmse_relativo_pct"' + aria("rmse_relativo_pct") + ">" + UI.escape(t("reg.rmse")) + "</th>" +
      '<th scope="col" data-sort="r2_retornos_30d"' + aria("r2_retornos_30d") + ">" + UI.escape(t("reg.r2")) + "</th>" +
      '<th scope="col" data-sort="mejora_vs_persistencia_pct"' + aria("mejora_vs_persistencia_pct") + ">" + UI.escape(t("reg.improve")) + "</th>" +
      "</tr></thead><tbody>" + rows + "</tbody></table>";
    UI.sortable($("#tbl-reg"), function (key, dir) {
      state.sort = { key: key, dir: dir };
      renderMetrics();
    });
  }

  function renderAll() {
    if (!D) return;
    renderKpis();
    renderChart();
    renderAltTable();
    renderMetrics();
  }

  function llenarFiltros() {
    var tickers = fmt.sortBy(Object.keys(D.predicciones), function (x) { return x; });
    $("#asset").innerHTML = tickers.map(function (x) { return '<option value="' + UI.escape(x) + '">' + UI.escape(x) + "</option>"; }).join("");
    $("#asset").value = state.asset;
    $("#fam").innerHTML = '<option value="">' + UI.escape(t("common.all")) + "</option>" +
      '<option value="ML">' + UI.escape(t("common.ml")) + "</option>" +
      '<option value="DL">' + UI.escape(t("common.dl")) + "</option>";
    $("#fam").value = state.family;
  }

  function eventos() {
    $("#asset").addEventListener("change", function (e) {
      state.asset = e.target.value;
      store("eia_asset", state.asset);
      Router.set({ asset: state.asset });
      Router.updateTitle(state.asset);
      renderKpis();
      renderChart();
      renderAltTable();
    });
    $("#fam").addEventListener("change", function (e) {
      state.family = e.target.value;
      Router.set({ family: state.family });
      renderMetrics();
    });
    window.addEventListener("resize", function () { if (chart) chart.resize(); });
  }

  function sincronizar() {
    if ($("#asset")) $("#asset").value = state.asset;
    if ($("#fam")) $("#fam").value = state.family;
  }

  function leerURL() {
    var legado = Router.get("ticker", "");
    state.asset = Router.get("asset", "") || legado || store("eia_asset") || Object.keys(D.predicciones)[0];
    if (!D.predicciones[state.asset]) {
      if (Router.has("asset") || legado) Router.recover("asset", "router.invalidAsset");
      state.asset = Object.keys(D.predicciones)[0];
    }
    if (legado) Router.set({ ticker: null, asset: state.asset }, { replace: true });
    state.family = Router.get("family", "");
    if (state.family && ["ML", "DL"].indexOf(state.family) === -1) {
      Router.recover("family", "router.invalidFilter");
      state.family = "";
    }
  }

  window.onLocale = function () {
    if (!D) return;
    llenarFiltros();
    renderAll();
  };

  window.onTheme = function () { if (D) renderChart(); };

  window.init = async function () {
    UI.loading($("#kpis"), 3);
    UI.loading($("#altTable"), 5);
    UI.loading($("#metrics"), 5);
    var res = await Promise.all([loadJSON("06_regresores_precio_30d.json"), loadJSON("02_precios_sinteticos_504d.json")]);
    D = res[0]; H = res[1];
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
