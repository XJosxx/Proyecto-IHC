# -*- coding: utf-8 -*-
"""Captura la linea base (commit 26d3d60) para la comparacion visual antes/despues.

Guarda las imagenes en docs/anteriores/capturas/antes/ con el mismo viewport y nombres que
las capturas del estado final, de modo que puedan compararse lado a lado.

Uso: python tests/capturas_antes.py
"""

import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ANTES = os.environ.get("EIA_ANTES") or os.path.join(
    os.environ.get("TEMP", r"C:\Users\User\AppData\Local\Temp"), "opencode", "antes_w14")
SALIDA = os.path.join(RAIZ, "docs", "capturas", "antes")
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

CASOS = [
    ("index.html", "es-PE", 1280),
    ("index.html", "ar-EG", 375),
    ("clasificacion.html", "es-PE", 1280),
    ("optimizador.html", "es-PE", 1280),
]


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ANTES, **kwargs)

    def log_message(self, *args):
        pass


def main():
    if not os.path.isdir(ANTES):
        raise SystemExit("No existe la copia base en " + ANTES)
    os.makedirs(SALIDA, exist_ok=True)

    servidor = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    puerto = servidor.server_address[1]
    threading.Thread(target=servidor.serve_forever, daemon=True).start()

    with sync_playwright() as p:
        navegador = p.chromium.launch(executable_path=EDGE, headless=True)
        for pagina, idioma, ancho in CASOS:
            contexto = navegador.new_context(viewport={"width": ancho, "height": 900})
            if idioma != "es-PE":
                contexto.add_init_script("localStorage.setItem('eia_lang', '%s')" % idioma)
            hoja = contexto.new_page()
            hoja.goto("http://127.0.0.1:%d/%s" % (puerto, pagina), wait_until="load", timeout=60000)
            try:
                hoja.wait_for_function("() => window.appReady === true", timeout=60000)
            except Exception:  # noqa: BLE001
                pass
            hoja.wait_for_timeout(1400)
            nombre = "%s-%s-%d.png" % (pagina.replace(".html", ""), idioma, ancho)
            hoja.screenshot(path=os.path.join(SALIDA, nombre))
            print("Guardado:", nombre)
            contexto.close()
        navegador.close()

    servidor.shutdown()


if __name__ == "__main__":
    main()
