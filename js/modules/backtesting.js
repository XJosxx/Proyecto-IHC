/* Módulo de backtesting: curvas base 100, drawdown, métricas, rebalanceos e interpretación honesta. Lee 09_backtesting_portafolios.json. */
(function () {
  "use strict";

  var D = null;
  var cap = null;
  var dd = null;

  var LEVELS = {
    Conservador: "port.levelConservador",
    Moderado: "port.levelModerado",
    Agresivo: "port.levelAgresivo"
  };
  var REF_COLORS = {
    light: { SPY: "#425b76", QQQ: "#674092", EPU: "#884400", "Igual ponderado (1/N)": "#00675f" },
    dark: { SPY: "#afc4dd", QQQ: "#d2b8ff", EPU: "#ffc17f", "Igual ponderado (1/N)": "#7ce0d3" }
  };

  function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }

  function rgba(hex, alpha) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + alpha + ")";
  }

  function nombre(k) {
    if (LEVELS[k]) return t(LEVELS[k]);
    if (k === "Igual ponderado (1/N)") return t("bt.equalWeight");
    return k;
  }

  function seriesDefs() {
    var colors = REF_COLORS[currentTheme()];
    return [
      { key: "Conservador", src: "carteras", ref: false, color: css("--ac") },
      { key: "Moderado", src: "carteras", ref: false, color: css("--ac2") },
      { key: "Agresivo", src: "carteras", ref: false, color: css("--warn") },
      { key: "SPY", src: "referencias", ref: true, color: colors.SPY },
      { key: "QQQ", src: "referencias", ref: true, color: colors.QQQ },
      { key: "EPU", src: "referencias", ref: true, color: colors.EPU },
      { key: "Igual ponderado (1/N)", src: "referencias", ref: true, color: colors["Igual ponderado (1/N)"] }
    ];
  }

  function datos(s) { return s.src === "carteras" ? D.carteras[s.key] : D.referencias[s.key]; }
  function fechasEje() { return D.fechas.map(function (f) { return f === "inicio" ? D.periodo.inicio : f; }); }

  // Las referencias no traen drawdown precalculado: se deriva de su curva (máximo acumulado).
  function drawdownDe(s) {
    var c = datos(s);
    if (c.drawdown) return c.drawdown;
    var pico = -Infinity;
    return c.curva.map(function (v) {
      pico = Math.max(pico, v);
      return (v / pico - 1) * 100;
    });
  }

  function opcion(drawdown) {
    var fg = css("--fg"), mut = css("--mut"), bd = css("--bd"), panel = css("--panel");
    var defs = seriesDefs();
    var x = fechasEje();
    var series = defs.map(function (s) {
      var arr = drawdown ? drawdownDe(s) : datos(s).curva;
      return {
        name: nombre(s.key),
        type: "line",
        data: arr,
        showSymbol: false,
        lineStyle: { width: s.ref ? 1.4 : 2.2, color: s.color, type: s.ref ? "dashed" : "solid" },
        itemStyle: { color: s.color },
        areaStyle: drawdown && !s.ref ? { color: rgba(s.color, 0.16) } : undefined,
        emphasis: { focus: "series" }
      };
    });

    return {
      backgroundColor: "transparent",
      textStyle: { color: fg, fontFamily: "system-ui, Segoe UI, sans-serif" },
      tooltip: {
        trigger: "axis",
        backgroundColor: panel,
        borderColor: bd,
        textStyle: { color: fg },
        formatter: function (ps) {
          if (!ps || !ps.length) return "";
          var lines = [fmt.date(ps[0].axisValue)];
          ps.forEach(function (p) {
            if (p.value == null) return;
            lines.push(p.marker + UI.escape(p.seriesName) + ": " + (drawdown ? fmt.percent(p.value, 2) : fmt.num(p.value, 2)));
          });
          return lines.join("<br>");
        }
      },
      legend: { top: 0, textStyle: { color: fg }, data: series.map(function (s) { return s.name; }) },
      grid: { left: 8, right: 16, top: 56, bottom: 8, containLabel: true },
      xAxis: {
        type: "category", data: x, boundaryGap: false,
        axisLine: { lineStyle: { color: bd } },
        axisLabel: {
          color: mut, fontSize: 10, rotate: 30,
          interval: Math.max(0, Math.ceil(x.length / 9) - 1),
          formatter: function (v) { return fmt.date(v); }
        }
      },
      yAxis: {
        type: "value", scale: !drawdown, max: drawdown ? 0 : null,
        axisLine: { show: false }, splitLine: { lineStyle: { color: bd } },
        axisLabel: { color: mut, formatter: function (v) { return drawdown ? fmt.percent(v, 1) : fmt.num(v, 1); } }
      },
      series: series
    };
  }

  function renderCharts() {
    if (!window.echarts) {
      $("#capChart").innerHTML = '<div class="state" role="status">' + UI.escape(t("reg.noChart")) + "</div>";
      $("#ddChart").innerHTML = '<div class="state" role="status">' + UI.escape(t("reg.noChart")) + "</div>";
      return;
    }
    if (!cap) { $("#capChart").innerHTML = ""; cap = echarts.init($("#capChart")); }
    if (!dd) { $("#ddChart").innerHTML = ""; dd = echarts.init($("#ddChart")); }
    $("#capChart").setAttribute("aria-label", t("bt.chartCurve"));
    $("#ddChart").setAttribute("aria-label", t("bt.chartDrawdown"));
    cap.setOption(opcion(false), true);
    dd.setOption(opcion(true), true);
  }

  function renderMetrics() {
    var host = $("#metrics");
    if (!host) return;
    var defs = seriesDefs();
    var filas = defs.map(function (s) {
      var m = datos(s).metricas;
      return "<tr><th scope=\"row\" class=\"l\">" + UI.escape(nombre(s.key)) + "</th>" +
        '<td class="' + fmt.cls(m.retorno_total_pct) + '">' + fmt.arrow(m.retorno_total_pct) + " " + fmt.pct(m.retorno_total_pct) + "</td>" +
        '<td class="' + fmt.cls(m.cagr_pct) + '">' + fmt.pct(m.cagr_pct) + "</td>" +
        "<td>" + fmt.percent(m.volatilidad_anual_pct, 2) + "</td>" +
        '<td class="' + fmt.cls(m.max_drawdown_pct) + '">' + fmt.pct(m.max_drawdown_pct) + "</td>" +
        "<td>" + fmt.num(m.sharpe, 3) + "</td>" +
        "<td>" + fmt.num(m.calmar, 3) + "</td>" +
        "<td>" + fmt.percent(m.meses_positivos_pct, 1) + "</td></tr>";
    }).join("");
    host.innerHTML = '<table><caption class="sr">' + UI.escape(t("bt.metrics")) + "</caption><thead><tr>" +
      '<th scope="col" class="l">' + UI.escape(t("bt.portfolio")) + "</th>" +
      '<th scope="col">' + UI.escape(t("bt.returnTotal")) + "</th>" +
      '<th scope="col">' + UI.escape(t("bt.cagr")) + "</th>" +
      '<th scope="col">' + UI.escape(t("bt.volatility")) + "</th>" +
      '<th scope="col">' + UI.escape(t("bt.maxdd")) + "</th>" +
      '<th scope="col">' + UI.escape(t("port.sharpe")) + "</th>" +
      '<th scope="col">' + UI.escape(t("bt.calmar")) + "</th>" +
      '<th scope="col">' + UI.escape(t("bt.positiveMonths")) + "</th>" +
      "</tr></thead><tbody>" + filas + "</tbody></table>";
  }

  function renderChecks() {
    var host = $("#checks");
    if (!host) return;
    var items = Object.keys(D.carteras).map(function (k) {
      var c = D.carteras[k];
      var final = c.curva[c.curva.length - 1];
      var real = (final / D.base - 1) * 100;
      var esperado = c.metricas.retorno_total_pct;
      var ok = Math.abs(real - esperado) <= 0.05;
      return "<li><strong>" + UI.escape(nombre(k)) + "</strong>: " +
        '<span class="' + (ok ? "ok" : "bad") + '">' + UI.escape(t(ok ? "bt.checkOk" : "bt.checkBad")) + "</span> " +
        '<span class="mut">(' + fmt.pct(real) + " / " + fmt.pct(esperado) + ")</span></li>";
    }).join("");
    host.innerHTML = items;
  }

  function sampleIndices() {
    var idx = [0];
    var ultimo = "";
    D.fechas.forEach(function (f, i) {
      var iso = f === "inicio" ? D.periodo.inicio : f;
      var mes = iso.slice(0, 7);
      if (mes !== ultimo) { idx.push(i); ultimo = mes; }
    });
    idx.push(D.fechas.length - 1);
    var uniq = [];
    idx.forEach(function (i) { if (uniq.indexOf(i) < 0) uniq.push(i); });
    return uniq.sort(function (a, b) { return a - b; });
  }

  function renderAlt() {
    var defs = seriesDefs();
    var idx = sampleIndices();
    var x = fechasEje();
    function tabla(drawdown) {
      var head = '<tr><th scope="col" class="l">' + UI.escape(t("bt.date")) + "</th>" +
        defs.map(function (s) { return '<th scope="col">' + UI.escape(nombre(s.key)) + "</th>"; }).join("") + "</tr>";
      var body = idx.map(function (i) {
        var celdas = defs.map(function (s) {
          var v = drawdown ? drawdownDe(s)[i] : datos(s).curva[i];
          return "<td>" + (drawdown ? fmt.percent(v, 2) : fmt.num(v, 2)) + "</td>";
        }).join("");
        return '<tr><th scope="row" class="l">' + UI.escape(fmt.date(x[i])) + "</th>" + celdas + "</tr>";
      }).join("");
      return '<table><caption class="sr">' + UI.escape(t(drawdown ? "bt.chartDrawdown" : "bt.chartCurve")) +
        "</caption><thead>" + head + "</thead><tbody>" + body + "</tbody></table>";
    }
    $("#capTable").innerHTML = tabla(false);
    $("#ddTable").innerHTML = tabla(true);
  }

  function renderRebalance() {
    var host = $("#rebalance");
    if (!host) return;
    var n = D.carteras.Conservador.rebalanceos.length;
    var bloques = Object.keys(D.carteras).map(function (k) {
      var c = D.carteras[k];
      var items = c.rebalanceos.map(function (rb) {
        var chips = Object.keys(rb.pesos).sort(function (a, b) { return rb.pesos[b] - rb.pesos[a]; })
          .map(function (tk) { return '<span class="chip">' + UI.escape(tk) + " " + fmt.percent(rb.pesos[tk] * 100, 1) + "</span>"; })
          .join("");
        return "<li><strong>" + UI.escape(fmt.date(rb.fecha)) + "</strong> " +
          '<span class="mut">' + UI.escape(tp("common.assets", Object.keys(rb.pesos).length)) + "</span>" +
          '<div class="chips">' + chips + "</div></li>";
      }).join("");
      return "<h3>" + UI.escape(nombre(k)) + ' <span class="mut">' + UI.escape(tp("bt.rebalanceCount", c.rebalanceos.length)) + "</span></h3>" +
        '<ul class="checklist">' + items + "</ul>";
    }).join("");
    host.innerHTML = bloques;
  }

  function renderInterpret() {
    var host = $("#interpret");
    if (!host) return;
    var spy = D.referencias.SPY.metricas.retorno_total_pct;
    var items = Object.keys(D.carteras).map(function (k) {
      var ret = D.carteras[k].metricas.retorno_total_pct;
      var arriba = ret > spy;
      return "<li>" + UI.escape(t(arriba ? "bt.explainAbove" : "bt.explainBelow", { name: nombre(k) })) + " " +
        '<span class="mut">(' + fmt.pct(ret) + " / SPY " + fmt.pct(spy) + ")</span></li>";
    }).join("");
    host.innerHTML = '<ul class="checklist">' + items + "</ul>" +
      '<p class="aviso">' + UI.escape(t("bt.syntheticNote")) + "</p>";
  }

  function renderAll() {
    if (!D) return;
    renderCharts();
    renderAlt();
    renderMetrics();
    renderChecks();
    renderRebalance();
    renderInterpret();
  }

  function eventos() {
    window.addEventListener("resize", function () {
      if (cap) cap.resize();
      if (dd) dd.resize();
    });
  }

  window.onLocale = function () { if (D) renderAll(); };
  window.onTheme = function () { if (D) renderCharts(); };

  window.init = async function () {
    UI.loading($("#capChart"), 5);
    UI.loading($("#ddChart"), 5);
    UI.loading($("#capTable"), 5);
    UI.loading($("#ddTable"), 5);
    UI.loading($("#metrics"), 5);
    UI.loading($("#rebalance"), 4);
    UI.loading($("#interpret"), 3);
    D = await loadJSON("09_backtesting_portafolios.json");
    eventos();
    renderAll();
  };
})();
