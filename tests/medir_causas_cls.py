# -*- coding: utf-8 -*-
"""Registra el origen de los desplazamientos de diseno (layout shifts) que suman el CLS.

Se ejecuta sobre dos arboles: el actual (fase "despues") y una copia del commit de
partida (fase "antes", por defecto en la carpeta temporal indicada en EIA_ANTES).
Para cada pagina y ancho guarda cada evento con sus fuentes: elemento, posicion y
altura previas y actuales. Es la evidencia que explica la causa del CLS (G.5.3).

Salida: docs/anteriores/mediciones_w14/causas_cls.csv
Uso:    python tests/medir_causas_cls.py
"""

import csv
import datetime
import os
import statistics
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ANTES = os.environ.get("EIA_ANTES") or os.path.join(
    os.environ.get("TEMP", r"C:\Users\User\AppData\Local\Temp"), "opencode", "antes_w14")
SALIDA = os.path.join(RAIZ, "docs", "rendimiento", "w14", "causas_cls.csv")
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

# Tres paginas con mayor CLS en la fase "antes" (clasificacion, portafolios y
# regresion), el caso de carrera esqueleto-contenido del dashboard y el peor
# caso de escritorio.
CASOS = [
    ("clasificacion.html", 390),
    ("portafolios.html", 390),
    ("regresion.html", 390),
    ("index.html", 390),
    ("clasificacion.html", 1366),
]
REPS = 3
ESPERA_MS = 1600

INIT = """
window.__shifts = [];
new PerformanceObserver(function (lista) {
  lista.getEntries().forEach(function (e) {
    if (e.hadRecentInput) return;
    var fuentes = (e.sources || []).map(function (s) {
      var n = s.node;
      var nombre = n ? (n.nodeName + (n.id ? '#' + n.id : '') + '.' + String(n.className || '').split(' ')[0]) : '(nodo eliminado)';
      return {
        elemento: nombre,
        prev_y: Math.round(s.previousRect.y), prev_h: Math.round(s.previousRect.height),
        curr_y: Math.round(s.currentRect.y), curr_h: Math.round(s.currentRect.height)
      };
    });
    window.__shifts.push({ valor: Math.round(e.value * 100000) / 100000,
                           t: Math.round(e.startTime), fuentes: fuentes.slice(0, 5) });
  });
}).observe({ type: 'layout-shift', buffered: true });
"""


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, raiz=RAIZ, **kwargs):
        super().__init__(*args, directory=raiz, **kwargs)

    def log_message(self, *args):
        pass


def servir(raiz):
    manejador = lambda *a, **k: Handler(*a, raiz=raiz, **k)  # noqa: E731
    servidor = ThreadingHTTPServer(("127.0.0.1", 0), manejador)
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    return servidor, servidor.server_address[1]


def medir(navegador, url, ancho):
    contexto = navegador.new_context(viewport={"width": ancho, "height": 900})
    contexto.add_init_script(INIT)
    hoja = contexto.new_page()
    hoja.goto(url, wait_until="load", timeout=60000)
    hoja.wait_for_function("() => window.appReady === true", timeout=60000)
    hoja.wait_for_timeout(ESPERA_MS)
    eventos = hoja.evaluate("() => window.__shifts")
    contexto.close()
    return eventos


def main():
    if not os.path.isdir(ANTES):
        sys.exit("No existe la copia base en " + ANTES + ". Defina EIA_ANTES.")
    servidores = {}
    puertos = {}
    for fase, raiz in (("antes", ANTES), ("despues", RAIZ)):
        servidores[fase], puertos[fase] = servir(raiz)

    filas = []
    with sync_playwright() as p:
        navegador = p.chromium.launch(executable_path=EDGE, headless=True)
        # Calentamiento del CDN para que la primera medicion no cargue con la red fria.
        calentar = navegador.new_context(viewport={"width": 1366, "height": 900})
        try:
            calentar.new_page().goto("http://127.0.0.1:%d/index.html" % puertos["despues"],
                                      wait_until="load", timeout=60000)
        except Exception:  # noqa: BLE001
            pass
        calentar.close()

        for fase in ("antes", "despues"):
            for pagina, ancho in CASOS:
                url = "http://127.0.0.1:%d/%s" % (puertos[fase], pagina)
                for rep in range(1, REPS + 1):
                    try:
                        eventos = medir(navegador, url, ancho)
                    except Exception as exc:  # noqa: BLE001
                        filas.append([fase, pagina, ancho, rep, "", "", "", "(error)", "", "", "", str(exc).splitlines()[0][:160]])
                        continue
                    total = round(sum(e["valor"] for e in eventos), 5)
                    if not eventos:
                        filas.append([fase, pagina, ancho, rep, total, 0, 0, "(sin desplazamientos)", "", "", "", ""])
                        continue
                    for e in eventos:
                        if not e["fuentes"]:
                            filas.append([fase, pagina, ancho, rep, total, len(eventos), e["valor"],
                                          "(fuente no expuesta)", "", "", "", ""])
                        for f in e["fuentes"]:
                            filas.append([fase, pagina, ancho, rep, total, len(eventos), e["valor"],
                                          f["elemento"], f["prev_y"], f["prev_h"], f["curr_y"], f["curr_h"]])
        navegador.close()

    for servidor in servidores.values():
        servidor.shutdown()

    os.makedirs(os.path.dirname(SALIDA), exist_ok=True)
    with open(SALIDA, "w", encoding="utf-8-sig", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["fase", "pagina", "ancho_px", "repeticion", "cls_total", "n_eventos",
                    "valor_evento", "elemento", "prev_y", "prev_h", "curr_y", "curr_h", "fecha"])
        ahora = datetime.datetime.now().isoformat(timespec="seconds")
        for f in filas:
            w.writerow(f + [ahora])

    # Resumen por consola: mediana del total y fuentes mas frecuentes.
    print("Archivo:", SALIDA)
    for fase in ("antes", "despues"):
        for pagina, ancho in CASOS:
            sub = [f for f in filas if f[0] == fase and f[1] == pagina and f[2] == ancho and f[4] != ""]
            totales = {}
            for f in sub:
                totales.setdefault(f[3], f[4])
            if not totales:
                print("%-7s %-22s %5d  sin datos" % (fase, pagina, ancho))
                continue
            mediana = statistics.median(totales.values())
            fuentes = [f[7] for f in sub if f[7] not in ("(sin desplazamientos)",)]
            print("%-7s %-22s %5d  CLS mediana=%.4f  eventos=%d  fuentes=%s"
                  % (fase, pagina, ancho, mediana, len(fuentes),
                     ", ".join(sorted(set(fuentes))[:4]) or "ninguna"))


if __name__ == "__main__":
    main()
