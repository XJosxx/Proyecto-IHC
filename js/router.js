/* Router de URL para el sitio estático: estado en la cadena de consulta, historial,
   títulos únicos, migas de pan y recuperación de rutas no válidas.
   No usa frameworks ni reescritura de servidor: cada vista vive en su propio HTML. */
(function () {
  "use strict";

  // Clave de traducción del título de cada vista.
  var TITLES = {
    dashboard: "market.title",
    watchlist: "watch.title",
    trading: "trade.title",
    leaderboard: "league.title",
    clasificacion: "clf.title",
    regresion: "reg.title",
    optimizador: "opt.title",
    portafolios: "port.title",
    backtesting: "bt.title",
    recomendaciones: "reco.title",
    perfil: "profile.title",
    configuracion: "config.title",
    ayuda: "help.title",
    acerca: "about.title",
    medicion: "measure.title"
  };

  var detalleActual = "";

  function pagina() {
    return document.body.getAttribute("data-page") || "";
  }

  function params() {
    return new URLSearchParams(location.search);
  }

  function get(clave, defecto) {
    var valor = params().get(clave);
    return valor == null || valor === "" ? (defecto == null ? "" : defecto) : valor;
  }

  function tiene(clave) {
    return params().has(clave);
  }

  function construir(patch) {
    var p = params();
    Object.keys(patch).forEach(function (clave) {
      var valor = patch[clave];
      if (valor === null || valor === undefined || valor === "") p.delete(clave);
      else p.set(clave, String(valor));
    });
    var qs = p.toString();
    return location.pathname + (qs ? "?" + qs : "") + location.hash;
  }

  // Escribe el estado en la URL. pushState agrega una entrada al historial;
  // replaceState solo corrige la entrada actual (por ejemplo, una ruta inválida).
  function set(patch, opciones) {
    var url = construir(patch);
    var actual = location.pathname + location.search + location.hash;
    if (url === actual) {
      actualizarCromo();
      return;
    }
    try {
      history[opciones && opciones.replace ? "replaceState" : "pushState"]({ pagina: pagina() }, "", url);
    } catch (e) {
      // Si el navegador bloquea el historial, se recarga con la misma cadena.
      location.search = url.split("?")[1] || "";
      return;
    }
    actualizarCromo();
    document.dispatchEvent(new CustomEvent("url:change", { detail: { params: params() } }));
  }

  // Sustituye un parámetro inválido por el valor predeterminado y avisa al usuario.
  function recuperar(clave, mensaje) {
    if (!tiene(clave)) return false;
    var p = params();
    p.delete(clave);
    var qs = p.toString();
    try {
      history.replaceState({ pagina: pagina() }, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
    } catch (e) { /* historial no disponible */ }
    if (window.UI) UI.toast(t(mensaje || "router.invalid"), "error");
    actualizarCromo();
    return true;
  }

  function claveTitulo() {
    return TITLES[pagina()] || "";
  }

  function aplicarTitulo() {
    if (!window.I18n) return;
    var clave = claveTitulo();
    var tituloPagina = clave ? t(clave) : document.title;
    var marca = t("app.brand");
    document.title = (detalleActual ? detalleActual + " · " : "") + tituloPagina + " · " + marca;
  }

  function actualizarTitulo(detalle) {
    detalleActual = detalle == null ? "" : String(detalle);
    aplicarTitulo();
    construirMigas();
  }

  function construirMigas() {
    var host = document.getElementById("crumbs");
    if (!host || !window.I18n) return;
    var clave = claveTitulo();
    host.setAttribute("aria-label", t("crumb.label"));
    var items = '<li><a href="index.html">' + UI.escape(t("crumb.home")) + "</a></li>" +
      '<li><span aria-current="page">' + UI.escape(clave ? t(clave) : "") + "</span></li>";
    if (detalleActual && pagina() !== "dashboard") {
      items += '<li><span class="mut">' + UI.escape(detalleActual) + "</span></li>";
    }
    host.innerHTML = "<ol>" + items + "</ol>";
  }

  // Lleva el foco al encabezado después de Atrás/Adelante o de un cambio de vista.
  function enfocarEncabezado() {
    var h = document.querySelector("main h1");
    if (!h) return;
    if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1");
    try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); }
  }

  function actualizarCromo() {
    aplicarTitulo();
    construirMigas();
  }

  function onChange(fn) {
    document.addEventListener("route:change", fn);
  }

  function start() {
    actualizarCromo();
    window.addEventListener("popstate", function () {
      actualizarCromo();
      document.dispatchEvent(new CustomEvent("route:change", { detail: { params: params() } }));
      enfocarEncabezado();
    });
    document.addEventListener("i18n:changed", actualizarCromo);
  }

  window.Router = {
    params: params,
    get: get,
    has: tiene,
    set: set,
    recover: recuperar,
    onChange: onChange,
    updateTitle: actualizarTitulo,
    focusHeading: enfocarEncabezado,
    start: start,
    page: pagina
  };
})();
