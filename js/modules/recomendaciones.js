/* Vista de recomendaciones. Combina la señal de los 18 clasificadores (05) con el
   retorno mediano a 30 sesiones de los 18 regresores (06). No calcula modelos:
   solo aplica una regla declarada sobre resultados precalculados. */
(function () {
  "use strict";

  var C = null; // clasificadores
  var R = null; // regresores
  var U = null; // universo
  var state = { group: "", signal: "", asset: "" };
  var DEC_KEY = "eia_reco_decisions";

  function decisiones() { return store(DEC_KEY) || {}; }
  function guardarDecisiones(d) { store(DEC_KEY, d); }

  function confianzaClave(c) {
    return c === "alta" ? "clf.high" : (c === "media" ? "clf.medium" : "clf.low");
  }

  // Regla declarada: coincidencia entre consenso binario y signo del retorno mediano.
  function evaluar(ticker) {
    var c = C.predicciones[ticker];
    var r = R.predicciones[ticker];
    if (!c || !r) return null;
    var ret = r.retorno_proyectado_30d_pct;
    var sube = c.consenso === "SUBE";
    var coincide = (sube && ret > 0) || (!sube && ret < 0);
    return {
      ticker: ticker,
      consenso: c.consenso,
      votos_sube: c.votos_sube,
      votos_baja: c.votos_baja,
      prob: c.prob_media,
      confianza: c.confianza,
      retorno: ret,
      ultimo: r.precio_ultimo,
      p10: r.banda_p10[r.banda_p10.length - 1],
      p90: r.banda_p90[r.banda_p90.length - 1],
      mediana: r.ensamble_mediana[r.ensamble_mediana.length - 1],
      estado: coincide ? "aligned" : "conflict"
    };
  }

  function grupoDe(ticker) {
    var u = U.filter(function (x) { return x.ticker === ticker; })[0];
    return u ? u.grupo : "";
  }
  function nombreDe(ticker) {
    var u = U.filter(function (x) { return x.ticker === ticker; })[0];
    return u ? u.nombre : ticker;
  }

  function visibles(d) {
    var lista = Object.keys(C.predicciones).map(evaluar).filter(Boolean);
    return lista.filter(function (x) {
      if (state.group && grupoDe(x.ticker) !== state.group) return false;
      if (state.signal === "aligned" && x.estado !== "aligned") return false;
      if (state.signal === "conflict" && x.estado !== "conflict") return false;
      if (state.signal === "pending" && d[x.ticker]) return false;
      return true;
    }).sort(function (a, b) {
      if (a.estado !== b.estado) return a.estado === "aligned" ? -1 : 1;
      return Math.abs(b.retorno) - Math.abs(a.retorno);
    });
  }

  function tarjeta(x, decisionesGuardadas) {
    var d = decisionesGuardadas[x.ticker] || {};
    var sube = x.consenso === "SUBE";
    var clase = d.decision === "accepted" ? "accepted" : (d.decision === "discarded" ? "discarded" : (x.estado === "conflict" ? "conflict" : ""));
    var estadoTxt = x.estado === "aligned" ? t("reco.aligned") : t("reco.conflict");
    var signo = fmt.arrow(x.retorno) + " " + fmt.pct(x.retorno);
    return '<article class="card reco-card ' + clase + '" data-ticker="' + UI.escape(x.ticker) + '" tabindex="0">' +
      '<header><div><strong>' + UI.escape(x.ticker) + '</strong> <span class="mut">' + UI.escape(nombreDe(x.ticker)) + "</span></div>" +
      '<span class="pill ' + (x.estado === "aligned" ? "up" : "mut") + '">' + UI.escape(estadoTxt) + "</span></header>" +
      '<div class="metric-grid">' +
      '<div class="metric"><div class="lbl">' + UI.escape(t("reco.classifier")) + '</div><div class="val"><span class="pill ' + (sube ? "up" : "dn") + '">' + (sube ? "▲ " + t("clf.signalUp") : "▼ " + t("clf.signalDown")) + "</span></div>" +
      '<div class="mut">' + UI.escape(t("clf.votes")) + ": " + x.votos_sube + " / " + x.votos_baja + "</div></div>" +
      '<div class="metric"><div class="lbl">' + UI.escape(t("reco.regression")) + '</div><div class="val ' + fmt.cls(x.retorno) + '">' + signo + "</div>" +
      '<div class="mut">' + UI.escape(t("reg.band")) + ": " + fmt.usd(x.p10) + " – " + fmt.usd(x.p90) + "</div></div>" +
      '<div class="metric"><div class="lbl">' + UI.escape(t("clf.confidence")) + '</div><div class="val">' + UI.escape(t(confianzaClave(x.confianza))) + "</div>" +
      '<div class="mut">' + UI.escape(t("clf.avgProb")) + ": " + fmt.percent(x.prob * 100, 1) + "</div></div>" +
      "</div>" +
      (x.estado === "conflict" ? '<p class="bad">' + UI.escape(t("reco.conflictNote")) + "</p>" : "") +
      '<div class="reco-actions">' +
      (d.decision ? '<span class="tag">' + UI.escape(t(d.decision === "accepted" ? "reco.accepted" : "reco.discarded")) + "</span>" : "") +
      '<button type="button" class="primary" data-accion="aceptar" data-ticker="' + UI.escape(x.ticker) + '">' + UI.escape(t("reco.accept")) + "</button>" +
      '<button type="button" data-accion="descartar" data-ticker="' + UI.escape(x.ticker) + '">' + UI.escape(t("reco.discard")) + "</button>" +
      '<button type="button" class="menu-btn" data-menu="' + UI.escape(x.ticker) + '" aria-haspopup="menu" aria-label="' + UI.escape(t("reco.more", { ticker: x.ticker })) + '">⋯</button>' +
      "</div></article>";
  }

  function render() {
    var host = $("#cards");
    if (!host) return;
    var d = decisiones();
    var lista = visibles(d);
    if (!lista.length) { UI.empty(host, "reco.empty"); }
    else host.innerHTML = lista.map(function (x) { return tarjeta(x, d); }).join("");
    var total = Object.keys(C.predicciones).length;
    var alineadas = Object.keys(C.predicciones).map(evaluar).filter(function (x) { return x && x.estado === "aligned"; }).length;
    $("#reco-summary").textContent = t("reco.summary", {
      total: total, aligned: alineadas, conflict: total - alineadas,
      accepted: Object.keys(d).filter(function (k) { return d[k].decision === "accepted"; }).length
    });
    renderDecisiones(d);
    var sel = $("#rgrp");
    if (sel) sel.value = state.group;
    $("#rsig").value = state.signal;
  }

  function renderDecisiones(d) {
    var host = $("#decisions");
    if (!host) return;
    var claves = Object.keys(d);
    if (!claves.length) { UI.empty(host, "reco.noDecisions"); return; }
    var filas = claves.map(function (ticker) {
      var x = evaluar(ticker);
      if (!x) return "";
      return "<tr><th scope=\"row\" class=\"l\">" + UI.escape(ticker) + "</th>" +
        "<td>" + UI.escape(t(d[ticker].decision === "accepted" ? "reco.accepted" : "reco.discarded")) + "</td>" +
        "<td class=\"" + (x.estado === "aligned" ? "ok" : "bad") + "\">" + UI.escape(t(x.estado === "aligned" ? "reco.aligned" : "reco.conflict")) + "</td>" +
        "<td><button type=\"button\" data-revertir=\"" + UI.escape(ticker) + "\">" + UI.escape(t("reco.undoDecision")) + "</button></td></tr>";
    }).join("");
    host.innerHTML = '<div class="tw"><table><caption class="sr">' + UI.escape(t("reco.decisions")) + "</caption><thead><tr>" +
      '<th scope="col" class="l">' + UI.escape(t("common.ticker")) + "</th>" +
      '<th scope="col">' + UI.escape(t("reco.decision")) + "</th>" +
      '<th scope="col">' + UI.escape(t("reco.state")) + "</th>" +
      '<th scope="col">' + UI.escape(t("reco.actions")) + "</th></tr></thead><tbody>" + filas + "</tbody></table></div>";
  }

  // Aplica una decisión y registra cómo deshacerla (Ctrl+Z o botón del aviso).
  function decidir(ticker, decision) {
    var antes = decisiones();
    var previa = antes[ticker] ? antes[ticker].decision : null;
    var estabaEnWatch = (store("eia_watch") || []).indexOf(ticker) !== -1;
    antes[ticker] = { decision: decision, fecha: new Date().toISOString() };
    guardarDecisiones(antes);
    if (decision === "accepted") seguirActivo(ticker);
    function deshacer() {
      var actual = decisiones();
      if (previa) actual[ticker] = { decision: previa, fecha: new Date().toISOString() };
      else delete actual[ticker];
      guardarDecisiones(actual);
      if (decision === "accepted" && !estabaEnWatch) {
        var w = (store("eia_watch") || []).filter(function (x) { return x !== ticker; });
        store("eia_watch", w);
        document.dispatchEvent(new CustomEvent("watch:change"));
      }
      render();
    }
    pushUndo(deshacer);
    UI.toast(t(decision === "accepted" ? "reco.acceptedToast" : "reco.discardedToast", { ticker: ticker }), "ok", {
      label: t("common.undo"), onClick: deshacer
    });
    render();
  }

  function revertir(ticker) {
    var antes = decisiones();
    var previa = antes[ticker] ? antes[ticker].decision : null;
    delete antes[ticker];
    guardarDecisiones(antes);
    pushUndo(function () {
      var d = decisiones();
      if (previa) d[ticker] = { decision: previa, fecha: new Date().toISOString() };
      guardarDecisiones(d);
      render();
    });
    render();
  }

  function menu(ticker, x, y) {
    var d = decisiones()[ticker];
    UI.menu([
      { label: t("reco.accept"), onClick: function () { decidir(ticker, "accepted"); } },
      { label: t("reco.discard"), onClick: function () { decidir(ticker, "discarded"); } },
      { label: t("common.watchlist"), onClick: function () { seguirActivo(ticker); } },
      { label: t("reco.openRegression"), onClick: function () { location.href = "regresion.html?asset=" + encodeURIComponent(ticker); } },
      { label: t("reco.clearDecision"), disabled: !d, onClick: function () { revertir(ticker); } }
    ], x, y, t("reco.menuLabel", { ticker: ticker }));
  }

  function llenarGrupos() {
    var sel = $("#rgrp");
    var grupos = [];
    U.forEach(function (u) { if (grupos.indexOf(u.grupo) < 0) grupos.push(u.grupo); });
    grupos = fmt.sortBy(grupos, function (g) { return g; });
    sel.innerHTML = '<option value="">' + UI.escape(t("common.all")) + "</option>" +
      grupos.map(function (g) { return '<option value="' + UI.escape(g) + '">' + UI.escape(g) + "</option>"; }).join("");
    sel.value = state.group;
  }

  function eventos() {
    $("#rgrp").addEventListener("change", function (e) {
      state.group = e.target.value;
      Router.set({ group: state.group });
      render();
    });
    $("#rsig").addEventListener("change", function (e) {
      state.signal = e.target.value;
      Router.set({ signal: state.signal });
      render();
    });
    $("#rreset").addEventListener("click", function () {
      state.group = ""; state.signal = ""; state.asset = "";
      Router.set({ group: null, signal: null, asset: null });
      render();
    });
    $("#cards").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-accion]");
      if (b) {
        decidir(b.getAttribute("data-ticker"), b.getAttribute("data-accion") === "aceptar" ? "accepted" : "discarded");
        return;
      }
      var m = e.target.closest("button[data-menu]");
      if (m) {
        var r = m.getBoundingClientRect();
        menu(m.getAttribute("data-menu"), r.left, r.bottom + 4);
        return;
      }
      var card = e.target.closest("[data-ticker]");
      if (card) {
        state.asset = card.getAttribute("data-ticker");
        Router.set({ asset: state.asset });
        Router.updateTitle(state.asset);
      }
    });
    $("#cards").addEventListener("contextmenu", function (e) {
      var card = e.target.closest("[data-ticker]");
      if (!card) return;
      e.preventDefault();
      menu(card.getAttribute("data-ticker"), e.clientX, e.clientY);
    });
    $("#cards").addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      if (e.target.closest("button")) return;
      var card = e.target.closest("[data-ticker]");
      if (!card) return;
      e.preventDefault();
      var ticker = card.getAttribute("data-ticker");
      state.asset = ticker;
      Router.set({ asset: ticker });
      Router.updateTitle(ticker);
    });
    $("#decisions").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-revertir]");
      if (b) revertir(b.getAttribute("data-revertir"));
    });
    document.addEventListener("watch:change", render);
  }

  function leerURL() {
    state.group = Router.get("group", "");
    state.signal = Router.get("signal", "");
    if (["aligned", "conflict", "pending"].indexOf(state.signal) === -1) {
      if (state.signal) Router.recover("signal", "router.invalidFilter");
      state.signal = "";
    }
    state.asset = Router.get("asset", "");
    if (state.asset && !C.predicciones[state.asset]) {
      Router.recover("asset", "router.invalidAsset");
      state.asset = "";
    }
    if (state.group && !U.some(function (u) { return u.grupo === state.group; })) {
      Router.recover("group", "router.invalidFilter");
      state.group = "";
    }
  }

  window.onLocale = function () { if (C) { llenarGrupos(); render(); } };

  window.init = async function () {
    UI.loading($("#cards"), 6);
    UI.loading($("#decisions"), 3);
    var res = await Promise.all([
      loadJSON("05_clasificadores_binarios.json"),
      loadJSON("06_regresores_precio_30d.json"),
      loadJSON("01_universo_tickers.json")
    ]);
    C = res[0]; R = res[1]; U = res[2];
    leerURL();
    llenarGrupos();
    eventos();
    render();
    if (state.asset) Router.updateTitle(state.asset);
    Router.onChange(function () {
      leerURL();
      render();
      if (state.asset) Router.updateTitle(state.asset);
    });
  };
})();
