/* Ernesto Investing AI — utilidades comunes, navegación única, tema e internacionalización. Datos SINTÉTICOS. */
"use strict";

var PAGES = [
  { href: "index.html", key: "nav.dashboard", page: "dashboard" },
  { href: "watchlist.html", key: "nav.watchlist", page: "watchlist" },
  { href: "trading.html", key: "nav.trading", page: "trading" },
  { href: "leaderboard.html", key: "nav.leaderboard", page: "leaderboard" },
  { href: "clasificacion.html", key: "nav.clasificacion", page: "clasificacion", isNew: true },
  { href: "regresion.html", key: "nav.regresion", page: "regresion", isNew: true },
  { href: "optimizador.html", key: "nav.optimizador", page: "optimizador", isNew: true },
  { href: "portafolios.html", key: "nav.portafolios", page: "portafolios", isNew: true },
  { href: "backtesting.html", key: "nav.backtesting", page: "backtesting", isNew: true },
  { href: "recomendaciones.html", key: "nav.recomendaciones", page: "recomendaciones", isNew: true }
];

var SUPPORT_PAGES = [
  { href: "perfil.html", key: "nav.perfil", page: "perfil" },
  { href: "configuracion.html", key: "nav.configuracion", page: "configuracion" },
  { href: "ayuda.html", key: "nav.ayuda", page: "ayuda" },
  { href: "acerca.html", key: "nav.acerca", page: "acerca" }
];

var $ = function (sel, root) { return (root || document).querySelector(sel); };
var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

var fmt = window.fmt;

var cache = {};
async function loadJSON(name) {
  if (cache[name]) return cache[name];
  var res = await fetch("data/" + name);
  if (!res.ok) throw new Error(t("errors.fetch", { file: name + " (" + res.status + ")" }));
  cache[name] = await res.json();
  return cache[name];
}

function store(key, value) {
  try {
    if (value === undefined) {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    }
    localStorage.setItem(key, JSON.stringify(value));
    return value;
  } catch (e) { return null; }
}

function applyTheme(theme) {
  if (theme) document.documentElement.setAttribute("data-theme", theme);
  else document.documentElement.removeAttribute("data-theme");
}

function currentTheme() {
  var explicit = document.documentElement.getAttribute("data-theme");
  if (explicit) return explicit;
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function updateThemeButton() {
  var btn = $("#tema");
  if (!btn) return;
  var cur = currentTheme();
  btn.setAttribute("aria-pressed", cur === "dark" ? "true" : "false");
  btn.setAttribute("aria-label", t("theme.toggle"));
  btn.setAttribute("title", t("theme.toggle"));
}

function navItems(list, page) {
  return list.map(function (p) {
    var current = p.page === page ? ' aria-current="page"' : "";
    var badge = p.isNew ? '<span class="sr"> (' + t("nav.new") + ")</span>" : "";
    return '<li><a href="' + p.href + '"' + current + '><span data-i18n="' + p.key + '"></span>' + badge + "</a></li>";
  }).join("");
}

/* Pila de acciones reversibles. Ctrl+Z y el botón «Deshacer» del aviso usan la misma pila. */
var undoStack = [];
function pushUndo(fn) {
  if (typeof fn !== "function") return;
  undoStack.push(fn);
  if (undoStack.length > 20) undoStack.shift();
}
function undoLast() {
  var fn = undoStack.pop();
  if (typeof fn === "function") {
    fn();
    return true;
  }
  return false;
}
window.EIAUndo = {
  push: pushUndo,
  undo: undoLast,
  canUndo: function () { return undoStack.length > 0; }
};

// Añade un activo a la watchlist desde cualquier vista (atajo S o botón visible).
function seguirActivo(ticker) {
  if (!ticker) return;
  var lista = store("eia_watch") || [];
  if (lista.indexOf(ticker) === -1) {
    lista.push(ticker);
    store("eia_watch", lista);
    UI.toast(t("watch.added", { ticker: ticker }), "ok");
  } else {
    UI.toast(t("watch.already", { ticker: ticker }), "ok");
  }
  document.dispatchEvent(new CustomEvent("watch:change", { detail: { ticker: ticker } }));
}
window.EIAFollow = seguirActivo;

function avisoAtajos() {
  var filas = [
    ["?", t("shortcut.help")],
    ["S", t("shortcut.follow")],
    ["Ctrl+Z", t("shortcut.undo")],
    [t("shortcut.menuKey"), t("shortcut.menu")],
    ["Tab / Enter / Esc", t("shortcut.keyboard")]
  ];
  var cuerpo = '<table class="table-shortcuts"><caption class="sr">' + UI.escape(t("shortcut.title")) + "</caption><thead><tr>" +
    '<th scope="col" class="l">' + UI.escape(t("shortcut.key")) + "</th>" +
    '<th scope="col" class="l">' + UI.escape(t("shortcut.action")) + "</th></tr></thead><tbody>" +
    filas.map(function (f) {
      return '<tr><th scope="row" class="l"><kbd>' + UI.escape(f[0]) + "</kbd></th><td class=\"l\">" + UI.escape(f[1]) + "</td></tr>";
    }).join("") + "</tbody></table>" +
    '<p class="mut">' + UI.escape(t("shortcut.note")) + "</p>" +
    '<p><a href="ayuda.html#atajos">' + UI.escape(t("shortcut.more")) + "</a></p>";
  UI.modal({ title: t("shortcut.title"), body: cuerpo });
}

function esCampoDeTexto(el) {
  if (!el) return false;
  var tag = (el.tagName || "").toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || el.isContentEditable;
}

function atajosDeTeclado() {
  document.addEventListener("keydown", function (e) {
    if (e.defaultPrevented) return;
    var tecla = e.key || "";
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (tecla === "z" || tecla === "Z")) {
      if (esCampoDeTexto(e.target)) return;
      if (window.EIAUndo && window.EIAUndo.canUndo()) {
        e.preventDefault();
        window.EIAUndo.undo();
      }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || esCampoDeTexto(e.target)) return;
    if (tecla === "?") {
      e.preventDefault();
      avisoAtajos();
      return;
    }
    if (tecla === "s" || tecla === "S") {
      e.preventDefault();
      var actual = store("eia_asset") || "";
      seguirActivo(actual);
    }
  });
  var btn = $("#atajos");
  if (btn) btn.addEventListener("click", avisoAtajos);
}

/* PWA: registra el service worker y avisa cuando no hay red, con la fecha de corte de los datos. */
function iniciarPWA() {
  var banner = $("#offline-banner");
  var texto = $("#offline-text");
  function fechaCorte() {
    return loadJSON("13_patrones_y_parametros.json").then(function (d) {
      var fecha = d.fecha_generacion || d.fecha_ancla_precios || "";
      return fecha ? fmt.date(fecha) : "";
    }).catch(function () { return ""; });
  }
  function pintar() {
    if (!banner) return;
    if (navigator.onLine) {
      banner.hidden = true;
      return;
    }
    banner.hidden = false;
    fechaCorte().then(function (f) {
      if (texto) texto.textContent = t("pwa.offline", { date: f || t("pwa.unknownDate") });
    });
  }
  window.addEventListener("online", pintar);
  window.addEventListener("offline", pintar);
  pintar();
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    navigator.serviceWorker.register("sw.js").catch(function (e) {
      console.warn("Service worker no registrado:", e.message);
    });
  }
}


function buildShell() {
  applyTheme(store("eia_theme"));
  var page = document.body.getAttribute("data-page") || "";
  var options = (window.I18n ? I18n.locales() : []).map(function (l) {
    return '<option value="' + l.code + '"' + (I18n.locale() === l.code ? " selected" : "") + ">" + l.endonym + "</option>";
  }).join("");
  var nav = navItems(PAGES, page) + '<li class="sep" aria-hidden="true"></li>' + navItems(SUPPORT_PAGES, page);

  document.body.insertAdjacentHTML("afterbegin",
    '<a class="skip" href="#contenido" data-i18n="common.skip">Saltar al contenido</a>' +
    '<header class="top"><div class="shell-bar">' +
    '<a class="brand" href="index.html"><span data-i18n="app.brand">Ernesto Investing AI</span></a>' +
    '<nav aria-label="' + t("nav.label") + '" data-i18n-aria="nav.label"><ul>' + nav + "</ul></nav>" +
    '<span class="sp"></span>' +
    '<label class="sr" for="lang" data-i18n="lang.label">Idioma</label>' +
    '<select id="lang" class="lang-select" aria-label="' + t("lang.label") + '" data-i18n-aria="lang.label">' + options + "</select>" +
    '<button id="atajos" type="button" aria-label="' + t("shortcut.title") + '" title="' + t("shortcut.title") + '" data-i18n-aria="shortcut.title" data-i18n-title="shortcut.title"><span aria-hidden="true">?</span></button>' +
    '<button id="tema" type="button" aria-pressed="false"><span aria-hidden="true">◐</span></button>' +
    "</div></header>" +
    '<div class="crumb-bar"><nav id="crumbs" class="crumbs" aria-label="' + t("crumb.label") + '"></nav></div>' +
    '<p id="draft-banner" class="aviso draft" hidden><span data-i18n="notice.draft"></span> <strong id="draft-lang"></strong></p>' +
    '<p id="offline-banner" class="aviso offline" hidden role="status"><span aria-hidden="true">⚠</span> <span id="offline-text"></span></p>'
  );

  var main = document.querySelector("main");
  if (main) {
    main.id = "contenido";
    var notice = ["dashboard", "watchlist", "trading", "leaderboard"].indexOf(page) !== -1 ? "live.mixedNotice" : "notice.synthetic";
    main.insertAdjacentHTML("afterbegin", '<p class="aviso" data-i18n="' + notice + '"></p>');
  }
  document.body.insertAdjacentHTML("beforeend",
    '<footer class="foot"><p data-i18n="app.tagline"></p><p><a href="medicion.html" data-i18n="nav.medicion"></a></p></footer>'
  );
  // Quita la reserva de espacio en el mismo fotograma en que aparece el
  // armazón: así no hay ningún desplazamiento visible.
  document.body.classList.add("shell-listo");

  var themeBtn = $("#tema");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      applyTheme(next);
      store("eia_theme", next);
      updateThemeButton();
      if (window.onTheme) window.onTheme(next);
    });
  }

  var lang = $("#lang");
  if (lang) {
    lang.addEventListener("change", async function () {      try {
        await I18n.setLocale(lang.value);
        if (window.onLocale) await window.onLocale();
      } catch (err) {
        showError(err);
      }
    });
  }

  // Mantiene sincronizados el aviso de borrador, el botón de tema y el selector global.
  document.addEventListener("i18n:changed", function () {
    updateDraft();
    updateThemeButton();
    var headerLang = $("#lang");
    if (headerLang) headerLang.value = I18n.locale();
  });
}

function updateDraft() {
  var banner = $("#draft-banner");
  if (!banner || !window.I18n) return;
  var m = I18n.meta();
  banner.hidden = !m.draft;
  var strong = $("#draft-lang");
  if (strong) strong.textContent = m.draft ? m.endonym : "";
}

function showError(err) {
  console.error(err);
  var main = document.querySelector("main");
  if (!main) return;
  if (window.UI) UI.error(main, err, function () { location.reload(); });
  else main.insertAdjacentHTML("afterbegin", '<p class="err" role="alert">' + (err.message || err) + "</p>");
}

window.applyTheme = applyTheme;
window.updateThemeButton = updateThemeButton;
window.updateDraft = updateDraft;

async function bootstrap() {
  try { await I18n.init(); } catch (e) { window.appFailed = true; console.error("i18n:", e); }
  try { I18n.apply(document); } catch (e) { console.error(e); }
  updateDraft();
  updateThemeButton();
  if (window.Router) Router.start();
  document.documentElement.classList.remove("i18n-pending");
  atajosDeTeclado();
  iniciarPWA();
  if (window.init) {
    await esperarECharts();
    try { await window.init(); }
    catch (e) { window.appFailed = true; showError(e); }
  }
  window.appReady = true;
  document.dispatchEvent(new Event("app:ready"));
}

// ECharts se carga con defer para no bloquear el análisis del documento.
// Las vistas con gráficos esperan a que esté disponible antes de dibujar.
function esperarECharts() {
  if (window.echarts) return Promise.resolve();
  if (!document.querySelector('script[src*="echarts"]')) return Promise.resolve();
  return new Promise(function (resolve) {
    var inicio = Date.now();
    (function comprobar() {
      if (window.echarts || Date.now() - inicio > 8000) return resolve();
      setTimeout(comprobar, 40);
    })();
  });
}

// El armazón (cabecera, ruta, avisos) se construye al analizar el documento,
// antes del primer pintado: así no desplaza el contenido que ya está visible,
// que era la causa principal de CLS. Las traducciones llegan después con
// I18n.init() y no cambian la estructura, solo el texto.
function arrancar() {
  document.removeEventListener("DOMContentLoaded", arrancar);
  try { if (window.I18n && I18n.preload) I18n.preload(); } catch (e) { console.error(e); }
  try { buildShell(); } catch (e) { console.error(e); }
  bootstrap();
}

arrancar();
