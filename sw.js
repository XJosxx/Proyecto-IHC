/* Service worker de Ernesto Investing AI.
   Estrategia: red primero para las páginas (para no servir datos viejos cuando hay conexión)
   y caché de respaldo cuando no hay red. Los JSON se guardan para poder abrir la app offline.
   El aviso de datos desactualizados y la fecha de corte los muestra la propia página. */
"use strict";

var VERSION = "eia-w14-v1";
var NUCLEO = [
  "./",
  "index.html",
  "watchlist.html",
  "trading.html",
  "leaderboard.html",
  "clasificacion.html",
  "regresion.html",
  "optimizador.html",
  "portafolios.html",
  "backtesting.html",
  "recomendaciones.html",
  "perfil.html",
  "configuracion.html",
  "ayuda.html",
  "acerca.html",
  "medicion.html",
  "css/styles.css",
  "js/i18n.js",
  "js/format.js",
  "js/ui.js",
  "js/router.js",
  "js/common.js",
  "js/quotes.js",
  "manifest.webmanifest"
];

self.addEventListener("install", function (evento) {
  evento.waitUntil(
    caches.open(VERSION).then(function (cache) {
      // addAll falla por completo si un recurso no está; se guardan uno por uno.
      return Promise.all(NUCLEO.map(function (url) {
        return cache.add(url).catch(function () { /* recurso opcional */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (evento) {
  evento.waitUntil(
    caches.keys().then(function (claves) {
      return Promise.all(claves.map(function (clave) {
        return clave === VERSION ? null : caches.delete(clave);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (evento) {
  var solicitud = evento.request;
  if (solicitud.method !== "GET") return;
  var url = new URL(solicitud.url);
  if (url.origin !== location.origin) {
    // Recursos de CDN (ECharts): caché de respaldo si ya se descargaron.
    evento.respondWith(
      caches.match(solicitud).then(function (guardado) {
        return guardado || fetch(solicitud);
      })
    );
    return;
  }

  var esPagina = solicitud.mode === "navigate" || /\.html$/.test(url.pathname);
  if (esPagina) {
    evento.respondWith(
      fetch(solicitud).then(function (respuesta) {
        var copia = respuesta.clone();
        caches.open(VERSION).then(function (cache) { cache.put(solicitud, copia); });
        return respuesta;
      }).catch(function () {
        return caches.match(solicitud).then(function (guardado) {
          return guardado || caches.match("index.html");
        });
      })
    );
    return;
  }

  // Resto de recursos: se sirve la copia y se actualiza en segundo plano.
  evento.respondWith(
    caches.match(solicitud).then(function (guardado) {
      var red = fetch(solicitud).then(function (respuesta) {
        var copia = respuesta.clone();
        caches.open(VERSION).then(function (cache) { cache.put(solicitud, copia); });
        return respuesta;
      }).catch(function () { return guardado; });
      return guardado || red;
    })
  );
});
