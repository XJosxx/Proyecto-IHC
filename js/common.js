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
  { href: "backtesting.html", key: "nav.backtesting", page: "backtesting", isNew: true }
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
    '<button id="tema" type="button" aria-pressed="false"><span aria-hidden="true">◐</span></button>' +
    "</div></header>" +
    '<p id="draft-banner" class="aviso draft" hidden><span data-i18n="notice.draft"></span> <strong id="draft-lang"></strong></p>'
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
    lang.addEventListener("change", async function () {
      try {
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
  buildShell();
  try { I18n.apply(document); } catch (e) { console.error(e); }
  updateDraft();
  updateThemeButton();
  if (window.init) {
    var loading = document.createElement("div");
    loading.setAttribute("role", "status");
    loading.setAttribute("aria-live", "polite");
    loading.className = "state";
    loading.textContent = t("common.loading");
    var main = document.querySelector("main");
    if (main) main.insertBefore(loading, main.firstChild);
    try { await window.init(); }
    catch (e) { window.appFailed = true; showError(e); }
    finally { loading.remove(); }
  }
  window.appReady = true;
  document.dispatchEvent(new Event("app:ready"));
}

document.addEventListener("DOMContentLoaded", bootstrap);
