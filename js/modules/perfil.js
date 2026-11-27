/* Pantalla de perfil: alias, equipo y rol persistidos, más un resumen del estado guardado. */
(function () {
  "use strict";

  var LEVELS = {
    Conservador: "port.levelConservador",
    Moderado: "port.levelModerado",
    Agresivo: "port.levelAgresivo"
  };

  function levelName(n) { return LEVELS[n] ? t(LEVELS[n]) : n; }

  function renderResumen() {
    var host = $("#resumen");
    if (!host) return;
    var p = store("eia_portfolio");
    var w = store("eia_watch") || store("eia_watchlist");
    var o = store("eia_orders");
    var nw = Array.isArray(w) ? w.length : 0;
    var no = Array.isArray(o) ? o.length : 0;

    var cartera = p
      ? '<p style="font-size:1.2rem;font-weight:700">' + UI.escape(levelName(p.nivel)) + "</p>" +
        '<p class="mut">' + UI.escape(fmt.date(p.fecha)) + " · " + UI.escape(tp("common.assets", Object.keys(p.pesos || {}).length)) + "</p>"
      : '<p class="mut">' + UI.escape(t("profile.noData")) + "</p>";

    host.innerHTML =
      '<div class="card"><div class="mut">' + UI.escape(t("profile.savedPortfolio")) + "</div>" + cartera + "</div>" +
      '<div class="card kpi"><div class="mut">' + UI.escape(t("profile.savedWatchlist")) + '</div><div class="v">' + fmt.num(nw, 0) + "</div>" +
      '<div class="mut">' + UI.escape(tp("common.assets", nw)) + "</div></div>" +
      '<div class="card kpi"><div class="mut">' + UI.escape(t("profile.trades")) + '</div><div class="v">' + fmt.num(no, 0) + "</div>" +
      '<div class="mut">' + UI.escape(tp("common.results", no)) + "</div></div>";
  }

  function llenar() {
    var p = store("eia_profile") || {};
    var a = $("#alias"), e = $("#equipo"), r = $("#rol");
    if (a) a.value = p.alias || "";
    if (e) e.value = p.team || "";
    if (r) r.value = p.role || "";
  }

  function eventos() {
    $("#form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      store("eia_profile", {
        alias: $("#alias").value.trim(),
        team: $("#equipo").value.trim(),
        role: $("#rol").value.trim()
      });
      UI.toast(t("profile.saved"), "ok");
    });
  }

  window.onLocale = function () { renderResumen(); };

  window.init = function () {
    llenar();
    eventos();
    renderResumen();
  };
})();
