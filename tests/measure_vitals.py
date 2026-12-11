# Mide CLS y LCP de laboratorio (3 repeticiones) y desborde horizontal.
# Uso: python tests/measure_vitals.py antes|despues [ancho1,ancho2]
# Requiere Playwright de Python y Microsoft Edge instalado. Sirve su propio HTTP local.
#
# Cada repetición espera a que la aplicación termine de inicializarse
# (window.appReady) antes de leer las métricas, y se reintenta si la navegación
# falla, para que el CSV no contenga filas vacías por timeouts puntuales.

import csv
import datetime
import os
import statistics
import sys
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

RAIZ = os.path.abspath(os.environ.get("EIA_RAIZ") or os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SALIDA_DIR = os.path.abspath(os.environ.get("EIA_SALIDA") or os.path.join(RAIZ, "docs", "anteriores", "mediciones_w14"))
# Se usa Edge porque el Chrome instalado en este equipo inyecta un artefacto
# de Flutter en las páginas y evita que el JavaScript del sitio se ejecute.
NAVEGADOR = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
PUERTO = 0  # el sistema elige un puerto libre; evita servidores viejos en el mismo puerto
REPS = 3
INTENTOS = 2
ANCHOS_VITALES = [1366, 390]
ANCHOS_DESBORDE = [360, 768, 1366]
ESPERA_MS = 1400
TIEMPO_MAX_MS = 60000

INIT = """
window.__v = { cls: 0, lcp: 0, lcpEl: "" };
(function () {
  try {
    var sesion = { valor: 0, primera: 0, ultima: 0 };
    new PerformanceObserver(function (lista) {
      lista.getEntries().forEach(function (e) {
        if (e.hadRecentInput) return;
        var t = e.startTime;
        if (!sesion.primera) { sesion = { valor: 0, primera: t, ultima: t }; }
        else if (t - sesion.ultima < 1000 && t - sesion.primera < 5000) { sesion.ultima = t; }
        else { sesion = { valor: 0, primera: t, ultima: t }; }
        sesion.valor += e.value;
        if (sesion.valor > window.__v.cls) window.__v.cls = sesion.valor;
      });
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver(function (lista) {
      var es = lista.getEntries();
      var ultimo = es[es.length - 1];
      if (ultimo) {
        window.__v.lcp = ultimo.startTime;
        window.__v.lcpEl = ultimo.element ? (ultimo.element.tagName + "." + (ultimo.element.className || "")) : "";
      }
    }).observe({ type: "largest-contentful-paint", buffered: true });
  } catch (e) { window.__v.error = String(e); }
})();
"""

MEDIR = """
() => {
  const de = document.documentElement;
  const desborde = de.scrollWidth - de.clientWidth;
  const ancho = window.innerWidth;
  const culpables = [];
  document.querySelectorAll("body *").forEach(function (el) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.right > ancho + 1) {
      culpables.push(el.tagName.toLowerCase() + "." + String(el.className || "").split(" ")[0]);
    }
  });
  return {
    cls: window.__v ? window.__v.cls : null,
    lcp: window.__v ? window.__v.lcp : null,
    lcpEl: window.__v ? window.__v.lcpEl : "",
    desborde: desborde,
    culpables: culpables.slice(0, 5)
  };
}
"""


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=RAIZ, **kwargs)

    def log_message(self, *args):
        pass


def paginas():
    # EIA_PAGINAS permite medir solo las páginas indicadas (separadas por comas)
    # para una comparación antes/después centrada en el módulo intervenido.
    filtro = [p.strip() for p in (os.environ.get("EIA_PAGINAS") or "").split(",") if p.strip()]
    disponibles = sorted(f for f in os.listdir(RAIZ) if f.endswith(".html"))
    if filtro:
        return [p if p.endswith(".html") else p + ".html" for p in filtro if (p if p.endswith(".html") else p + ".html") in disponibles]
    return disponibles


def medir_pagina(navegador, url, ancho, esperar_app=True):
    """Devuelve (datos, app_ready_ms, error). Reintenta la navegación si falla."""
    error = ""
    datos = {}
    app_ready = ""
    for intento in range(1, INTENTOS + 1):
        contexto = navegador.new_context(viewport={"width": ancho, "height": 900})
        contexto.add_init_script(INIT)
        hoja = contexto.new_page()
        inicio = time.time()
        try:
            hoja.goto(url, wait_until="load", timeout=TIEMPO_MAX_MS)
            if esperar_app:
                hoja.wait_for_function("() => window.appReady === true", timeout=TIEMPO_MAX_MS)
            app_ready = int(round((time.time() - inicio) * 1000))
            hoja.wait_for_timeout(ESPERA_MS)
            datos = hoja.evaluate(MEDIR)
            contexto.close()
            return datos, app_ready, intento, ""
        except Exception as exc:  # noqa: BLE001
            error = str(exc).splitlines()[0][:160]
            contexto.close()
            if intento == INTENTOS:
                return {}, "", intento, error
            time.sleep(1)
    return datos, app_ready, INTENTOS, error


def main():
    etiqueta = sys.argv[1] if len(sys.argv) > 1 else "antes"
    salida = os.path.join(SALIDA_DIR, etiqueta + "_web_vitals.csv")
    os.makedirs(os.path.dirname(salida), exist_ok=True)

    servidor = ThreadingHTTPServer(("127.0.0.1", PUERTO), Handler)
    puerto = servidor.server_address[1]
    hilo = threading.Thread(target=servidor.serve_forever, daemon=True)
    hilo.start()

    filas = []
    with sync_playwright() as p:
        navegador = p.chromium.launch(executable_path=NAVEGADOR, headless=True)

        # Calentamiento: resuelve DNS/TLS del CDN y del servidor local antes de medir.
        calentar = navegador.new_context(viewport={"width": 1366, "height": 900})
        try:
            calentar.new_page().goto("http://127.0.0.1:%d/index.html" % puerto, wait_until="load", timeout=TIEMPO_MAX_MS)
        except Exception:  # noqa: BLE001
            pass
        calentar.close()

        for pagina in paginas():
            url = "http://127.0.0.1:%d/%s" % (puerto, pagina)

            # CLS y LCP: 3 repeticiones por ancho
            for ancho in ANCHOS_VITALES:
                for rep in range(1, REPS + 1):
                    datos, app_ready, intento, error = medir_pagina(navegador, url, ancho)
                    filas.append([
                        etiqueta, datetime.datetime.now().isoformat(timespec="seconds"),
                        pagina, ancho, rep, intento, app_ready,
                        round(datos.get("cls") or 0, 5),
                        int(round(datos.get("lcp") or 0)),
                        datos.get("lcpEl") or "",
                        int(datos.get("desborde") or 0),
                        " | ".join(datos.get("culpables") or []),
                        error,
                    ])

            # Desborde: un pase por ancho
            for ancho in ANCHOS_DESBORDE:
                datos, app_ready, intento, error = medir_pagina(navegador, url, ancho)
                filas.append([
                    etiqueta + "-desborde", datetime.datetime.now().isoformat(timespec="seconds"),
                    pagina, ancho, 1, intento, app_ready, "", "", "",
                    int(datos.get("desborde") or 0),
                    " | ".join(datos.get("culpables") or []), error,
                ])

        navegador.close()

    servidor.shutdown()

    with open(salida, "w", encoding="utf-8-sig", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["etiqueta", "fecha", "pagina", "ancho_px", "repeticion", "intento",
                    "app_ready_ms", "cls", "lcp_ms", "elemento_lcp", "desborde_px",
                    "elementos_desbordados", "error"])
        w.writerows(filas)

    # Resumen por pagina y ancho (mediana de las repeticiones válidas).
    resumen = {}
    for f in filas:
        if f[0] != etiqueta or f[12]:
            continue
        resumen.setdefault((f[2], f[3]), []).append((f[7], f[8]))
    print("Archivo:", salida)
    print("%-22s %6s %8s %10s" % ("pagina", "ancho", "CLS", "LCP ms"))
    for (pag, ancho), vals in sorted(resumen.items()):
        cls = statistics.median([v[0] for v in vals])
        lcp = statistics.median([v[1] for v in vals])
        print("%-22s %6d %8.3f %10d" % (pag, ancho, cls, lcp))


if __name__ == "__main__":
    main()
