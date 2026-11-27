/* Componentes de interfaz: estados (carga, vacío, error), avisos, diálogo de confirmación y orden de tablas. */
(function () {
  "use strict";

  function el(sel, root) { return (root || document).querySelector(sel); }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function loading(target, rows) {
    var host = typeof target === "string" ? el(target) : target;
    if (!host) return;
    var n = rows || 3;
    var bars = "";
    for (var i = 0; i < n; i++) bars += '<span class="sk-bar"></span>';
    host.innerHTML = '<div class="sk" role="status" aria-live="polite"><span class="sr">' + t("common.loading") + "</span>" + bars + "</div>";
  }

  function empty(target, key) {
    var host = typeof target === "string" ? el(target) : target;
    if (!host) return;
    host.innerHTML = '<div class="state empty" role="status"><p>' + escapeHtml(t(key || "common.empty")) + "</p></div>";
  }

  function error(target, err, retry) {
    var host = typeof target === "string" ? el(target) : target;
    if (!host) return;
    var msg = err && err.message ? err.message : t("common.error");
    host.innerHTML = '<div class="state error" role="alert"><p>' + escapeHtml(msg) + '</p><button type="button" class="retry">' + escapeHtml(t("common.retry")) + "</button></div>";
    var btn = el(".retry", host);
    if (btn && typeof retry === "function") btn.addEventListener("click", retry);
  }

  function toast(message, kind) {
    var host = el("#toast");
    if (!host) {
      host = document.createElement("div");
      host.id = "toast";
      host.className = "toast-host";
      host.setAttribute("aria-live", "polite");
      document.body.appendChild(host);
    }
    var item = document.createElement("div");
    item.className = "toast " + (kind || "");
    item.setAttribute("role", "status");
    item.textContent = message;
    host.appendChild(item);
    setTimeout(function () { item.classList.add("out"); }, 2600);
    setTimeout(function () { if (item.parentNode) item.parentNode.removeChild(item); }, 3200);
  }

  // Diálogo modal accesible; devuelve una promesa que resuelve true/false.
  function confirmDialog(options) {
    var opts = options || {};
    return new Promise(function (resolve) {
      var lastFocus = document.activeElement;
      var backdrop = document.createElement("div");
      backdrop.className = "modal-backdrop";
      backdrop.innerHTML =
        '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby="modal-description">' +
        '<h2 id="modal-title">' + escapeHtml(opts.title || t("common.confirm")) + "</h2>" +
        '<p id="modal-description" class="modal-body">' + escapeHtml(opts.body || "") + "</p>" +
        '<div class="modal-actions">' +
        '<button type="button" class="cancel">' + escapeHtml(t("common.cancel")) + "</button>" +
        '<button type="button" class="primary ok">' + escapeHtml(opts.confirmLabel || t("common.confirm")) + "</button>" +
        "</div></div>";
      document.body.appendChild(backdrop);
      var ok = el(".ok", backdrop);
      var cancel = el(".cancel", backdrop);
      function close(value) {
        document.removeEventListener("keydown", onKey);
        if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
        if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
        resolve(value);
      }
      function onKey(e) {
        if (e.key === "Escape") { e.preventDefault(); close(false); }
        if (e.key === "Tab") {
          var focusables = [cancel, ok];
          var idx = focusables.indexOf(document.activeElement);
          if (e.shiftKey && idx <= 0) { e.preventDefault(); ok.focus(); }
          else if (!e.shiftKey && idx === focusables.length - 1) { e.preventDefault(); cancel.focus(); }
        }
      }
      ok.addEventListener("click", function () { close(true); });
      cancel.addEventListener("click", function () { close(false); });
      backdrop.addEventListener("click", function (e) { if (e.target === backdrop) close(false); });
      document.addEventListener("keydown", onKey);
      cancel.focus();
    });
  }

  // Hace ordenables las columnas con data-sort de una tabla.
  function sortable(table, onSort) {
    if (!table) return;
    var ths = table.querySelectorAll("th[data-sort]");
    for (var i = 0; i < ths.length; i++) {
      (function (th) {
        th.tabIndex = 0;
        th.setAttribute("role", "button");
        function activate() {
          var key = th.getAttribute("data-sort");
          var dir = th.getAttribute("aria-sort") === "ascending" ? "desc" : "asc";
          for (var j = 0; j < ths.length; j++) ths[j].removeAttribute("aria-sort");
          th.setAttribute("aria-sort", dir === "asc" ? "ascending" : "descending");
          if (typeof onSort === "function") onSort(key, dir);
        }
        th.addEventListener("click", activate);
        th.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); } });
      })(ths[i]);
    }
  }

  window.UI = {
    escape: escapeHtml,
    loading: loading,
    empty: empty,
    error: error,
    toast: toast,
    confirm: confirmDialog,
    sortable: sortable
  };
})();
