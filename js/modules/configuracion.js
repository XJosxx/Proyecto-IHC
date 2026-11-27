/* Pantalla de configuración: idioma, zona horaria, tema y pseudolocalización persistentes. */
(function () {
  "use strict";

  function muestra() {
    var el = $("#muestra");
    if (el) el.textContent = fmt.datetime(new Date());
  }

  function llenar() {
    var lang = $("#cfg-lang");
    if (lang) {
      lang.innerHTML = I18n.locales().map(function (l) {
        return '<option value="' + UI.escape(l.code) + '">' + UI.escape(l.endonym) + "</option>";
      }).join("");
      lang.value = I18n.locale();
    }

    var tz = $("#cfg-tz");
    if (tz) {
      var zonas = fmt.timeZones();
      if (zonas.indexOf(fmt.getTz()) < 0) zonas = [fmt.getTz()].concat(zonas);
      tz.innerHTML = zonas.map(function (z) { return '<option value="' + UI.escape(z) + '">' + UI.escape(z) + "</option>"; }).join("");
      tz.value = fmt.getTz();
    }

    var tema = store("eia_theme") || "system";
    $$('input[name="theme"]').forEach(function (r) { r.checked = r.value === tema; });

    var pseudo = $("#pseudo");
    if (pseudo) pseudo.checked = I18n.locale() === "pseudo";

    muestra();
  }

  async function cambiarIdioma(code) {
    var prev = I18n.locale();
    if (code === "pseudo" && prev !== "pseudo") store("eia_lang_prev", prev);
    await I18n.setLocale(code);
    llenar();
  }

  function eventos() {
    $("#cfg-lang").addEventListener("change", function (e) {
      cambiarIdioma(e.target.value).catch(function (err) { console.error(err); });
    });

    $("#cfg-tz").addEventListener("change", function (e) {
      fmt.setTz(e.target.value);
      muestra();
      UI.toast(t("config.saved"), "ok");
    });

    $$('input[name="theme"]').forEach(function (r) {
      r.addEventListener("change", function (e) {
        if (!e.target.checked) return;
        var v = e.target.value;
        if (v === "system") {
          applyTheme(null);
          store("eia_theme", null);
        } else {
          applyTheme(v);
          store("eia_theme", v);
        }
        updateThemeButton();
        UI.toast(t("config.saved"), "ok");
      });
    });

    $("#pseudo").addEventListener("change", function (e) {
      var destino;
      if (e.target.checked) {
        var prev = I18n.locale();
        if (prev !== "pseudo") store("eia_lang_prev", prev);
        destino = "pseudo";
      } else {
        destino = store("eia_lang_prev") || "es-PE";
        if (destino === "pseudo") destino = "es-PE";
      }
      cambiarIdioma(destino).catch(function (err) { console.error(err); });
    });
  }

  window.onLocale = function () { llenar(); };

  window.init = function () {
    llenar();
    eventos();
  };
})();
