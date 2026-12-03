/* Motor de internacionalización: carga locales, aplica traducciones, gestiona lang/dir y pseudolocalización. */
(function () {
  "use strict";

  var LOCALES = [
    { code: "es-PE", endonym: "Español (Perú)", dir: "ltr", draft: false },
    { code: "en-US", endonym: "English (US)", dir: "ltr", draft: false },
    { code: "ar-EG", endonym: "العربية (مصر)", dir: "rtl", draft: true },
    { code: "ja-JP", endonym: "日本語", dir: "ltr", draft: true },
    { code: "qu-PE", endonym: "Runasimi", dir: "ltr", draft: true },
    { code: "pseudo", endonym: "Pseudo", dir: "ltr", draft: false }
  ];

  var STORAGE_KEY = "eia_lang";
  var DEFAULT_LOCALE = "es-PE";
  var current = DEFAULT_LOCALE;
  var dict = {};
  var fallback = {};

  // Oculta el cuerpo hasta aplicar el primer diccionario para evitar saltos (CLS) por textos vacíos.
  document.documentElement.classList.add("i18n-pending");
  setTimeout(function () { document.documentElement.classList.remove("i18n-pending"); }, 1500);

  // Acentos usados por la pseudolocalización para simular otras escrituras.
  var ACCENTS = { a: "á", e: "é", i: "í", o: "ö", u: "ú", n: "ñ", c: "ç", s: "š", y: "ý", z: "ž" };

  function meta(code) {
    for (var i = 0; i < LOCALES.length; i++) if (LOCALES[i].code === code) return LOCALES[i];
    return LOCALES[0];
  }

  function pseudoize(text) {
    if (typeof text !== "string" || !text.trim()) return text;
    var mapped = text.replace(/\{\w+\}|[A-Za-z]/g, function (ch) {
      if (ch.charAt(0) === "{") return ch;
      var low = ch.toLowerCase();
      var acc = ACCENTS[low];
      if (!acc) return ch;
      return ch === low ? acc : acc.toUpperCase();
    });
    var pad = new Array(Math.max(2, Math.round(text.length * 0.2)) + 1).join("·");
    return "[!! " + mapped + " " + pad + " !!]";
  }

  function deepMap(obj, fn) {
    if (typeof obj === "string") return fn(obj);
    if (Array.isArray(obj)) return obj.map(function (v) { return deepMap(v, fn); });
    if (obj && typeof obj === "object") {
      var out = {};
      for (var k in obj) if (Object.prototype.hasOwnProperty.call(obj, k)) out[k] = deepMap(obj[k], fn);
      return out;
    }
    return obj;
  }

  function getPath(path, obj) {
    var parts = String(path).split(".");
    var cur = obj;
    for (var i = 0; i < parts.length; i++) {
      if (cur == null || typeof cur !== "object") return null;
      cur = cur[parts[i]];
    }
    return cur;
  }

  function interpolate(text, params) {
    if (!params) return text;
    return String(text).replace(/\{(\w+)\}/g, function (m, key) {
      return Object.prototype.hasOwnProperty.call(params, key) ? params[key] : m;
    });
  }

  async function fetchDict(code) {
    if (code === "pseudo") {
      var base = await fetchDict(DEFAULT_LOCALE);
      return deepMap(base, pseudoize);
    }
    var res = await fetch("locales/" + code + ".json", { cache: "no-store" });
    if (!res.ok) throw new Error("No se pudo cargar locales/" + code + ".json");
    return res.json();
  }

  function t(key, params) {
    var value = getPath(key, dict);
    if (value == null) value = getPath(key, fallback);
    if (value == null) return key;
    if (typeof value === "object") value = value.other || value.one || key;
    return interpolate(value, params);
  }

  // Devuelve la forma plural correcta según Intl.PluralRules.
  function tp(key, count, params) {
    var value = getPath(key, dict);
    if (value == null) value = getPath(key, fallback);
    var base = { n: count };
    if (params) for (var k in params) base[k] = params[k];
    if (value == null) return key;
    if (typeof value === "string") return interpolate(value, base);
    var category = "other";
    try { category = new Intl.PluralRules(current === "pseudo" ? DEFAULT_LOCALE : current).select(count); } catch (e) { category = "other"; }
    var form = value[category] != null ? value[category] : (value.other != null ? value.other : value.one);
    return interpolate(form != null ? form : key, base);
  }

  function apply(root) {
    root = root || document;
    var nodes = root.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = t(nodes[i].getAttribute("data-i18n"));
    var htmlNodes = root.querySelectorAll("[data-i18n-html]");
    for (var j = 0; j < htmlNodes.length; j++) htmlNodes[j].innerHTML = t(htmlNodes[j].getAttribute("data-i18n-html"));
    var ariaNodes = root.querySelectorAll("[data-i18n-aria]");
    for (var a = 0; a < ariaNodes.length; a++) ariaNodes[a].setAttribute("aria-label", t(ariaNodes[a].getAttribute("data-i18n-aria")));
    var titleNodes = root.querySelectorAll("[data-i18n-title]");
    for (var ti = 0; ti < titleNodes.length; ti++) titleNodes[ti].setAttribute("title", t(titleNodes[ti].getAttribute("data-i18n-title")));
    var phNodes = root.querySelectorAll("[data-i18n-placeholder]");
    for (var p = 0; p < phNodes.length; p++) phNodes[p].setAttribute("placeholder", t(phNodes[p].getAttribute("data-i18n-placeholder")));
    var pluralNodes = root.querySelectorAll("[data-i18n-plural]");
    for (var pl = 0; pl < pluralNodes.length; pl++) {
      var n = parseInt(pluralNodes[pl].getAttribute("data-count"), 10) || 0;
      pluralNodes[pl].textContent = tp(pluralNodes[pl].getAttribute("data-i18n-plural"), n);
    }
  }

  function applyDocumentLanguage() {
    var m = meta(current);
    document.documentElement.setAttribute("lang", current === "pseudo" ? DEFAULT_LOCALE : current);
    document.documentElement.setAttribute("dir", m.dir);
  }

  async function setLocale(code, persist) {
    var m = meta(code);
    var next = m.code;
    dict = await fetchDict(next);
    current = next;
    if (persist !== false) {
      try { localStorage.setItem(STORAGE_KEY, current); } catch (e) { /* almacenamiento no disponible */ }
    }
    applyDocumentLanguage();
    apply(document);
    document.dispatchEvent(new CustomEvent("i18n:changed", { detail: { locale: current, meta: m } }));
    return current;
  }

  async function init() {
    fallback = await fetchDict(DEFAULT_LOCALE);
    var saved = DEFAULT_LOCALE;
    try { saved = localStorage.getItem(STORAGE_KEY) || DEFAULT_LOCALE; } catch (e) { saved = DEFAULT_LOCALE; }
    if (!meta(saved)) saved = DEFAULT_LOCALE;
    await setLocale(saved, false);
  }

  // Lectura síncrona del idioma guardado. Permite fijar lang/dir antes del
  // primer pintado y evitar el destello en LTR y el salto de dirección.
  function preload() {
    var saved = DEFAULT_LOCALE;
    try { saved = localStorage.getItem(STORAGE_KEY) || DEFAULT_LOCALE; } catch (e) { saved = DEFAULT_LOCALE; }
    if (!meta(saved)) saved = DEFAULT_LOCALE;
    current = saved;
    applyDocumentLanguage();
    return current;
  }

  function locale() { return current; }
  function dir() { return meta(current).dir; }
  function isRTL() { return dir() === "rtl"; }
  function locales() { return LOCALES.slice(); }
  function currentMeta() { return meta(current); }

  window.I18n = {
    init: init,
    preload: preload,
    t: t,
    tp: tp,
    apply: apply,
    setLocale: setLocale,
    locale: locale,
    locales: locales,
    dir: dir,
    isRTL: isRTL,
    meta: currentMeta
  };
  window.t = t;
  window.tp = tp;
})();
