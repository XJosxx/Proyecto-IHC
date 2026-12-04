# Verifica el comportamiento web de la Semana 14 en Microsoft Edge:
# estado en la URL, Atrás/Adelante, recarga, enlace compartido, ruta inválida,
# título único, migas y foco en el encabezado.
#
# Genera docs/mediciones_w14/rutas.csv (entregable G.7 n.º 3: «rutas probadas»).
# Uso: python tests/check_rutas.py
# Etiqueta de integridad: PRUEBA_TECNICA_BOT (no son participantes humanos).

import csv
import datetime
import os
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SALIDA = os.path.join(RAIZ, "docs", "mediciones_w14", "rutas.csv")
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

filas = []


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=RAIZ, **kwargs)

    def log_message(self, *args):
        pass


def registrar(caso_id, modulo, caso, url_entrada, accion, hoja, resultado, detalle):
    titulo = ""
    migas = ""
    enfoque = ""
    try:
        titulo = hoja.title()
        migas = hoja.evaluate(
            "() => Array.from(document.querySelectorAll('#crumbs ol li')).map(li => li.textContent.trim()).join(' > ')"
        )
        enfoque = hoja.evaluate(
            "() => { const a = document.activeElement; return a ? a.tagName + (a.id ? '#' + a.id : '') : ''; }"
        )
    except Exception:  # noqa: BLE001
        pass
    filas.append({
        "id": caso_id,
        "modulo": modulo,
        "caso": caso,
        "url_entrada": url_entrada,
        "accion": accion,
        "url_observada": hoja.url,
        "titulo": titulo,
        "migas": migas,
        "enfoque": enfoque,
        "resultado": resultado,
        "detalle": detalle,
        "fecha": datetime.datetime.now().isoformat(timespec="seconds"),
        "etiqueta": "PRUEBA_TECNICA_BOT",
    })


def esperar(hoja, ms=900):
    hoja.wait_for_function("() => window.appReady === true", timeout=30000)
    hoja.wait_for_timeout(ms)


def main():
    servidor = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    puerto = servidor.server_address[1]
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%d/" % puerto

    with sync_playwright() as p:
        navegador = p.chromium.launch(executable_path=EDGE, headless=True)

        # ---------- Dashboard: estado en la URL e historial ----------
        ctx = navegador.new_context(viewport={"width": 1280, "height": 900})
        hoja = ctx.new_page()
        url = base + "index.html?ticker=MSFT&compare=NVDA"
        hoja.goto(url, wait_until="load")
        esperar(hoja)
        ok = (
            hoja.input_value("#sel") == "MSFT"
            and hoja.input_value("#compare") == "NVDA"
            and "MSFT" in hoja.title()
        )
        registrar("R01", "Dashboard", "La URL define activo y comparador", url, "abrir enlace",
                  hoja, "PASA" if ok else "FALLA",
                  "activo=%s comparador=%s" % (hoja.input_value("#sel"), hoja.input_value("#compare")))

        hoja.select_option("#sel", "NVDA")
        hoja.wait_for_timeout(500)
        ok = "ticker=NVDA" in hoja.url
        registrar("R02", "Dashboard", "Cambiar de activo escribe la URL", url, "elegir NVDA",
                  hoja, "PASA" if ok else "FALLA", "URL con pushState")

        hoja.go_back()
        hoja.wait_for_timeout(700)
        ok = hoja.input_value("#sel") == "MSFT" and "ticker=MSFT" in hoja.url
        registrar("R03", "Dashboard", "Atrás restaura el activo anterior", hoja.url, "botón Atrás del navegador",
                  hoja, "PASA" if ok else "FALLA", "activo=%s" % hoja.input_value("#sel"))

        hoja.go_forward()
        hoja.wait_for_timeout(700)
        ok = hoja.input_value("#sel") == "NVDA"
        registrar("R04", "Dashboard", "Adelante reaplica el estado", hoja.url, "botón Adelante del navegador",
                  hoja, "PASA" if ok else "FALLA", "activo=%s" % hoja.input_value("#sel"))

        hoja.reload(wait_until="load")
        esperar(hoja)
        ok = hoja.input_value("#sel") == "NVDA"
        registrar("R05", "Dashboard", "Recargar conserva el estado", hoja.url, "F5 / recargar",
                  hoja, "PASA" if ok else "FALLA", "activo=%s" % hoja.input_value("#sel"))
        compartida = hoja.url
        ctx.close()

        # Enlace compartido: contexto nuevo, sin historial ni almacenamiento previo.
        ctx = navegador.new_context(viewport={"width": 1280, "height": 900})
        hoja = ctx.new_page()
        hoja.goto(compartida, wait_until="load")
        esperar(hoja)
        ok = hoja.input_value("#sel") == "NVDA" and "NVDA" in hoja.title()
        registrar("R06", "Dashboard", "El enlace compartido reconstruye la vista", compartida, "abrir en pestaña nueva",
                  hoja, "PASA" if ok else "FALLA", "activo=%s" % hoja.input_value("#sel"))

        hoja.goto(base + "index.html?ticker=NOEXISTE", wait_until="load")
        esperar(hoja)
        ok = hoja.input_value("#sel") != "NOEXISTE" and "ticker=NOEXISTE" not in hoja.url
        registrar("R07", "Dashboard", "Ruta inválida con salida", base + "index.html?ticker=NOEXISTE",
                  "abrir enlace inválido", hoja, "PASA" if ok else "FALLA",
                  "se muestra %s y se limpia la URL" % hoja.input_value("#sel"))
        ctx.close()

        # ---------- Clasificación: activo, familia y ficha del modelo ----------
        ctx = navegador.new_context(viewport={"width": 1280, "height": 900})
        hoja = ctx.new_page()
        url = base + "clasificacion.html?asset=MSFT&family=DL"
        hoja.goto(url, wait_until="load")
        esperar(hoja, 1200)
        celdas = hoja.evaluate("() => document.querySelectorAll('table.heat td').length")
        ok = hoja.input_value("#asset") == "MSFT" and hoja.input_value("#fam") == "DL" and celdas == 26 * 7
        registrar("R08", "Clasificación", "La URL define activo y familia", url, "abrir enlace",
                  hoja, "PASA" if ok else "FALLA", "celdas del mapa=%d" % celdas)

        hoja.click("#tbl-metrics tbody button[data-model]")
        hoja.wait_for_timeout(500)
        ok = "model=" in hoja.url and not hoja.evaluate("() => document.getElementById('fichaWrap').hidden")
        registrar("R09", "Clasificación", "La ficha del modelo vive en la URL", hoja.url, "abrir ficha",
                  hoja, "PASA" if ok else "FALLA", "model=%s" % hoja.evaluate("() => new URLSearchParams(location.search).get('model')"))

        hoja.go_back()
        hoja.wait_for_timeout(700)
        ok = hoja.evaluate("() => document.getElementById('fichaWrap').hidden") and "model=" not in hoja.url
        registrar("R10", "Clasificación", "Atrás cierra la ficha del modelo", hoja.url, "botón Atrás",
                  hoja, "PASA" if ok else "FALLA", "la ficha vuelve a ocultarse")

        hoja.goto(base + "clasificacion.html?model=NOEXISTE", wait_until="load")
        esperar(hoja, 1200)
        ok = "model=NOEXISTE" not in hoja.url and hoja.evaluate("() => document.getElementById('fichaWrap').hidden")
        registrar("R11", "Clasificación", "Modelo inválido se recupera", base + "clasificacion.html?model=NOEXISTE",
                  "abrir enlace inválido", hoja, "PASA" if ok else "FALLA", "ficha cerrada y URL corregida")
        ctx.close()

        # ---------- Regresión ----------
        ctx = navegador.new_context(viewport={"width": 1280, "height": 900})
        hoja = ctx.new_page()
        url = base + "regresion.html?asset=MSFT&family=ML"
        hoja.goto(url, wait_until="load")
        esperar(hoja, 1200)
        ok = hoja.input_value("#asset") == "MSFT" and hoja.input_value("#fam") == "ML" and "MSFT" in hoja.title()
        registrar("R12", "Regresión", "La URL define activo y familia de regresores", url, "abrir enlace",
                  hoja, "PASA" if ok else "FALLA", "título=%s" % hoja.title()[:60])
        ctx.close()

        # ---------- Optimizador ----------
        ctx = navegador.new_context(viewport={"width": 1280, "height": 900})
        hoja = ctx.new_page()
        url = base + "optimizador.html?method=n2&point=n2:N2-02"
        hoja.goto(url, wait_until="load")
        esperar(hoja, 1400)
        ok = hoja.input_value("#method") == "n2" and hoja.input_value("#point") == "n2:N2-02"
        registrar("R13", "Optimizador", "La URL define método y portafolio de la frontera", url, "abrir enlace",
                  hoja, "PASA" if ok else "FALLA", "punto=%s" % hoja.input_value("#point"))

        hoja.goto(base + "optimizador.html?method=n2&point=n2:NOEXISTE", wait_until="load")
        esperar(hoja, 1400)
        ok = hoja.input_value("#point") != "n2:NOEXISTE" and "NOEXISTE" not in hoja.url
        registrar("R14", "Optimizador", "Punto inválido se recupera", base + "optimizador.html?point=n2:NOEXISTE",
                  "abrir enlace inválido", hoja, "PASA" if ok else "FALLA", "se elige %s" % hoja.input_value("#point"))
        ctx.close()

        # ---------- Portafolios ----------
        ctx = navegador.new_context(viewport={"width": 1280, "height": 900})
        hoja = ctx.new_page()
        url = base + "portafolios.html?level=Agresivo"
        hoja.goto(url, wait_until="load")
        esperar(hoja, 1200)
        activo = hoja.evaluate("() => document.querySelector('#cards .card.active h2').textContent.trim()")
        ok = activo == "Agresivo" and "Agresivo" in hoja.title()
        registrar("R15", "Portafolios", "La URL define el nivel de riesgo", url, "abrir enlace",
                  hoja, "PASA" if ok else "FALLA", "nivel activo=%s" % activo)

        hoja.click("#cards .card:not(.active) button")
        hoja.wait_for_timeout(600)
        ok = "level=" in hoja.url
        registrar("R16", "Portafolios", "Cambiar de nivel escribe la URL", hoja.url, "elegir otro nivel",
                  hoja, "PASA" if ok else "FALLA", "nivel=%s" % hoja.evaluate("() => new URLSearchParams(location.search).get('level')"))
        ctx.close()

        # ---------- Recomendaciones ----------
        ctx = navegador.new_context(viewport={"width": 1280, "height": 900})
        hoja = ctx.new_page()
        url = base + "recomendaciones.html?signal=conflict"
        hoja.goto(url, wait_until="load")
        esperar(hoja, 1200)
        tarjetas = hoja.evaluate("() => document.querySelectorAll('#cards article.reco-card').length")
        conflictos = hoja.evaluate("() => document.querySelectorAll('#cards article.reco-card.conflict').length")
        ok = tarjetas > 0 and conflictos == tarjetas
        registrar("R17", "Recomendaciones", "El filtro de estado vive en la URL", url, "abrir enlace",
                  hoja, "PASA" if ok else "FALLA", "%d tarjetas, %d en conflicto" % (tarjetas, conflictos))

        hoja.goto(base + "recomendaciones.html?asset=AAPL", wait_until="load")
        esperar(hoja, 1200)
        ok = "AAPL" in hoja.title()
        registrar("R18", "Recomendaciones", "El activo elegido fija el título", base + "recomendaciones.html?asset=AAPL",
                  "abrir enlace", hoja, "PASA" if ok else "FALLA", "título=%s" % hoja.title()[:60])
        ctx.close()

        # ---------- Watchlist ----------
        ctx = navegador.new_context(viewport={"width": 1280, "height": 900})
        hoja = ctx.new_page()
        url = base + "watchlist.html?asset=NVDA"
        hoja.goto(url, wait_until="load")
        esperar(hoja, 1200)
        resaltada = hoja.evaluate("() => !!document.querySelector('tr.hl-row')")
        ok = resaltada and "NVDA" in hoja.title()
        registrar("R19", "Watchlist", "El activo de la URL queda resaltado", url, "abrir enlace",
                  hoja, "PASA" if ok else "FALLA", "fila resaltada=%s" % resaltada)
        ctx.close()

        # ---------- Globales: títulos únicos, migas y foco ----------
        paginas = sorted(f for f in os.listdir(RAIZ) if f.endswith(".html"))
        ctx = navegador.new_context(viewport={"width": 1280, "height": 900})
        hoja = ctx.new_page()
        titulos = {}
        sin_migas = []
        for pagina in paginas:
            hoja.goto(base + pagina, wait_until="load")
            esperar(hoja, 500)
            titulos[pagina] = hoja.title()
            items = hoja.evaluate("() => document.querySelectorAll('#crumbs ol li').length")
            if items < 2:
                sin_migas.append(pagina)
        unicos = len(set(titulos.values()))
        ok = unicos == len(paginas) and all(titulos.values())
        registrar("R20", "Transversal", "Título único y descriptivo en las 15 páginas", base, "recorrer las 15 páginas",
                  hoja, "PASA" if ok else "FALLA", "%d títulos distintos de %d" % (unicos, len(paginas)))
        ok = not sin_migas
        registrar("R21", "Transversal", "Migas de pan en las 15 páginas", base, "recorrer las 15 páginas",
                  hoja, "PASA" if ok else "FALLA", "sin migas: %s" % (", ".join(sin_migas) or "ninguna"))

        # Foco al encabezado tras Atrás (indicador de ubicación para lectores de pantalla).
        hoja.goto(base + "index.html?ticker=MSFT", wait_until="load")
        esperar(hoja)
        hoja.select_option("#sel", "NVDA")
        hoja.wait_for_timeout(400)
        hoja.go_back()
        hoja.wait_for_timeout(700)
        activo = hoja.evaluate("() => { const a = document.activeElement; return a ? a.tagName : ''; }")
        ok = activo == "H1"
        registrar("R22", "Transversal", "El foco vuelve al encabezado tras Atrás", hoja.url, "botón Atrás",
                  hoja, "PASA" if ok else "FALLA", "elemento enfocado=%s" % activo)
        ctx.close()

        navegador.close()

    servidor.shutdown()

    columnas = ["id", "modulo", "caso", "url_entrada", "accion", "url_observada", "titulo",
                "migas", "enfoque", "resultado", "detalle", "fecha", "etiqueta"]
    os.makedirs(os.path.dirname(SALIDA), exist_ok=True)
    with open(SALIDA, "w", encoding="utf-8-sig", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=columnas)
        w.writeheader()
        w.writerows(filas)

    fallos = [f for f in filas if f["resultado"] != "PASA"]
    print("Archivo:", SALIDA)
    print("%-4s %-16s %-52s %s" % ("id", "módulo", "caso", "resultado"))
    for f in filas:
        print("%-4s %-16s %-52s %s" % (f["id"], f["modulo"], f["caso"][:52], f["resultado"]))
    print("\nRESUMEN: %d casos, %d fallos" % (len(filas), len(fallos)))
    for f in fallos:
        print("  -", f["id"], f["caso"], "|", f["detalle"])
    return 1 if fallos else 0


if __name__ == "__main__":
    sys.exit(main())
