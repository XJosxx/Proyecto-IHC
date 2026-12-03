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

  // Aviso flotante. Si se pasa una acción {label, onClick}, se muestra un botón
  // visible equivalente a Ctrl+Z (por ejemplo, «Deshacer»).
  function toast(message, kind, action) {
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
    var texto = document.createElement("span");
    texto.textContent = message;
    item.appendChild(texto);
    var espera = 2600;
    if (action && typeof action.onClick === "function") {
      var boton = document.createElement("button");
      boton.type = "button";
      boton.className = "toast-action";
      boton.textContent = action.label || t("common.undo");
      boton.addEventListener("click", function () {
        action.onClick();
        if (item.parentNode) item.parentNode.removeChild(item);
      });
      item.appendChild(boton);
      espera = 6000;
    }
    host.appendChild(item);
    setTimeout(function () { item.classList.add("out"); }, espera);
    setTimeout(function () { if (item.parentNode) item.parentNode.removeChild(item); }, espera + 600);
  }

  // Diálogo modal genérico. Devuelve una promesa con el valor de la acción elegida.
  function modal(options) {
    var opts = options || {};
    return new Promise(function (resolve) {
      var lastFocus = document.activeElement;
      var acciones = opts.actions || [{ label: t("common.close"), value: null, primary: true }];
      var backdrop = document.createElement("div");
      backdrop.className = "modal-backdrop";
      backdrop.innerHTML =
        '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
        '<h2 id="modal-title">' + escapeHtml(opts.title || "") + "</h2>" +
        '<div class="modal-body">' + (opts.body || "") + "</div>" +
        '<div class="modal-actions"></div></div>';
      var cont = el(".modal-actions", backdrop);
      acciones.forEach(function (a) {
        var b = document.createElement("button");
        b.type = "button";
        if (a.primary) b.className = "primary";
        b.textContent = a.label;
        b.addEventListener("click", function () {
          close(typeof a.value === "function" ? a.value() : a.value);
        });
        cont.appendChild(b);
      });
      document.body.appendChild(backdrop);
      var focusables = Array.prototype.slice.call(backdrop.querySelectorAll("button"));
      function close(value) {
        document.removeEventListener("keydown", onKey);
        if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
        if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
        resolve(value);
      }
      function onKey(e) {
        if (e.key === "Escape") { e.preventDefault(); close(null); }
        if (e.key === "Tab" && focusables.length) {
          var idx = focusables.indexOf(document.activeElement);
          if (e.shiftKey && idx <= 0) { e.preventDefault(); focusables[focusables.length - 1].focus(); }
          else if (!e.shiftKey && idx === focusables.length - 1) { e.preventDefault(); focusables[0].focus(); }
        }
      }
      backdrop.addEventListener("click", function (e) { if (e.target === backdrop) close(null); });
      document.addEventListener("keydown", onKey);
      (focusables[focusables.length - 1] || backdrop).focus();
    });
  }

  // Menú contextual accesible. Se abre con clic derecho o con el botón visible ⋯.
  // items: [{label, onClick, disabled}]
  var menuAbierto = null;

  function cerrarMenu() {
    if (!menuAbierto) return;
    if (menuAbierto.parentNode) menuAbierto.parentNode.removeChild(menuAbierto);
    menuAbierto = null;
    document.removeEventListener("keydown", teclasMenu, true);
    document.removeEventListener("pointerdown", fueraMenu, true);
  }

  function teclasMenu(e) {
    if (!menuAbierto) return;
    var botones = Array.prototype.slice.call(menuAbierto.querySelectorAll("button"));
    var idx = botones.indexOf(document.activeElement);
    if (e.key === "Escape") { e.preventDefault(); cerrarMenu(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); botones[(idx + 1) % botones.length].focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); botones[(idx - 1 + botones.length) % botones.length].focus(); }
    else if (e.key === "Tab") { e.preventDefault(); }
  }

  function fueraMenu(e) {
    if (menuAbierto && !menuAbierto.contains(e.target)) cerrarMenu();
  }

  function contextMenu(items, x, y, etiqueta) {
    cerrarMenu();
    var menu = document.createElement("div");
    menu.className = "ctx-menu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", etiqueta || t("common.menu"));
    (items || []).forEach(function (item) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "menuitem");
      b.textContent = item.label;
      if (item.disabled) b.disabled = true;
      b.addEventListener("click", function () {
        cerrarMenu();
        if (typeof item.onClick === "function") item.onClick();
      });
      menu.appendChild(b);
    });
    document.body.appendChild(menu);
    // Se mantiene dentro de la ventana, incluso en RTL y a 375 px.
    var r = menu.getBoundingClientRect();
    var left = Math.min(x, window.innerWidth - r.width - 8);
    var top = Math.min(y, window.innerHeight - r.height - 8);
    menu.style.insetInlineStart = Math.max(8, left) + "px";
    menu.style.insetBlockStart = Math.max(8, top) + "px";
    menuAbierto = menu;
    document.addEventListener("keydown", teclasMenu, true);
    document.addEventListener("pointerdown", fueraMenu, true);
    var primero = menu.querySelector("button:not([disabled])");
    if (primero) primero.focus();
    return cerrarMenu;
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
    modal: modal,
    menu: contextMenu,
    closeMenu: cerrarMenu,
    confirm: confirmDialog,
    sortable: sortable
  };
})();
