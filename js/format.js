/* Formateo con Intl: números, moneda (USD sin conversión), fechas con zona horaria, porcentajes, plurales y orden. */
(function () {
  "use strict";

  var TZ_KEY = "eia_tz";
  var timeZone = null;
  try { timeZone = localStorage.getItem(TZ_KEY); } catch (e) { timeZone = null; }
  if (!timeZone) {
    try { timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Lima"; } catch (e) { timeZone = "America/Lima"; }
  }

  function locale() {
    var l = window.I18n ? I18n.locale() : "es-PE";
    return l === "pseudo" ? "es-PE" : l;
  }

  var cache = {};
  function numberFormat(opts) {
    var key = locale() + "|" + JSON.stringify(opts);
    if (!cache[key]) cache[key] = new Intl.NumberFormat(locale(), opts);
    return cache[key];
  }

  function isNum(x) { return x !== null && x !== undefined && x !== "" && !isNaN(Number(x)); }

  // Número con separadores y decimales del locale activo.
  function num(x, digits) {
    if (!isNum(x)) return "—";
    var d = digits === undefined ? 2 : digits;
    return numberFormat({ minimumFractionDigits: d, maximumFractionDigits: d }).format(Number(x));
  }

  // Porcentaje sin signo (para volatilidad, pesos, etc.).
  function percent(x, digits) {
    if (!isNum(x)) return "—";
    return num(x, digits) + " %";
  }

  // Variación porcentual con signo explícito (+/-).
  function pct(x, digits) {
    if (!isNum(x)) return "—";
    var d = digits === undefined ? 2 : digits;
    var body = num(Math.abs(Number(x)), d);
    return (Number(x) >= 0 ? "+" : "−") + body + " %";
  }

  // Moneda en USD: se conserva la divisa y la cantidad; nunca se convierte.
  function usd(x) {
    if (!isNum(x)) return "—";
    return numberFormat({ style: "currency", currency: "USD", currencyDisplay: "code", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(x));
  }

  function cls(x) { return Number(x) > 0 ? "up" : (Number(x) < 0 ? "dn" : "mut"); }
  function arrow(x) { return Number(x) > 0 ? "▲" : (Number(x) < 0 ? "▼" : "●"); }
  function arrowClass(x) { return Number(x) > 0 ? "up" : (Number(x) < 0 ? "dn" : "mut"); }

  function dateObj(input) {
    if (input instanceof Date) return input;
    if (typeof input === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input)) return new Date(input + "T12:00:00");
    return new Date(input);
  }

  // Fecha con la zona horaria elegida por la persona.
  function date(input, opts) {
    if (!input) return "—";
    var o = { timeZone: timeZone, year: "numeric", month: "short", day: "2-digit" };
    if (opts) for (var k in opts) o[k] = opts[k];
    try { return new Intl.DateTimeFormat(locale(), o).format(dateObj(input)); } catch (e) { return String(input); }
  }

  function datetime(input) { return date(input, { hour: "2-digit", minute: "2-digit" }); }
  function time(input) {
    if (!input) return "—";
    try {
      return new Intl.DateTimeFormat(locale(), { timeZone: timeZone, hour: "2-digit", minute: "2-digit" }).format(dateObj(input));
    } catch (e) { return String(input); }
  }

  function collator(opts) {
    var o = opts || {};
    if (!o.sensitivity) o.sensitivity = "base";
    if (!o.numeric) o.numeric = true;
    return new Intl.Collator(locale(), o);
  }

  // Ordena una copia del arreglo por una clave numérica o de texto.
  function sortBy(arr, key, direction) {
    var dir = direction === "desc" ? -1 : 1;
    var coll = collator();
    return arr.slice().sort(function (a, b) {
      var va = typeof key === "function" ? key(a) : a[key];
      var vb = typeof key === "function" ? key(b) : b[key];
      if (typeof va === "number" && typeof vb === "number") return (va - vb) * dir;
      return coll.compare(String(va), String(vb)) * dir;
    });
  }

  function getTz() { return timeZone; }
  function setTz(tz) {
    if (!tz) return;
    timeZone = tz;
    try { localStorage.setItem(TZ_KEY, tz); } catch (e) { /* almacenamiento no disponible */ }
    cache = {};
  }

  function timeZones() {
    try {
      if (typeof Intl.supportedValuesOf === "function") return Intl.supportedValuesOf("timeZone");
    } catch (e) { /* ignorar */ }
    return ["America/Lima", "America/New_York", "UTC", "Europe/Madrid", "Asia/Tokyo", "Africa/Cairo"];
  }

  window.fmt = {
    n: num,
    num: num,
    percent: percent,
    pct: pct,
    usd: usd,
    cls: cls,
    arrow: arrow,
    arrowClass: arrowClass,
    date: date,
    datetime: datetime,
    time: time,
    collator: collator,
    sortBy: sortBy,
    getTz: getTz,
    setTz: setTz,
    timeZones: timeZones
  };
})();
