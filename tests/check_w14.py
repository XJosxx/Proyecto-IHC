# Verificación funcional del sitio W14 en Edge (sin dependencias externas de test).
import json
import os
import re
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
PAGINAS = sorted(f for f in os.listdir(RAIZ) if f.endswith(".html"))

fallos = []
notas = []


def check(cond, mensaje):
    if cond:
        notas.append("OK   " + mensaje)
    else:
        fallos.append(mensaje)
        notas.append("FALLO " + mensaje)


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=RAIZ, **k)

    def log_message(self, *a):
        pass


servidor = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
puerto = servidor.server_address[1]
threading.Thread(target=servidor.serve_forever, daemon=True).start()
BASE = "http://127.0.0.1:%d/" % puerto

with sync_playwright() as p:
    navegador = p.chromium.launch(executable_path=EDGE, headless=True)

    # 1. Recorrido de todas las páginas: errores, título, desborde a 375 px
    for pagina in PAGINAS:
        ctx = navegador.new_context(viewport={"width": 375, "height": 800})
        pg = ctx.new_page()
        errores = []
        pg.on("pageerror", lambda e, arr=errores: arr.append(str(e)))
        pg.on("console", lambda m, arr=errores: arr.append(m.text) if m.type == "error" else None)
        pg.goto(BASE + pagina, wait_until="load", timeout=30000)
        pg.wait_for_timeout(900)
        desborde = pg.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
        titulo = pg.title()
        check(not errores, "%s sin errores de consola (%s)" % (pagina, "; ".join(errores)[:160]))
        check(bool(titulo and "Ernesto" in titulo), "%s tiene título propio (%s)" % (pagina, titulo[:60]))
        check(desborde <= 1, "%s sin desborde a 375 px (scrollWidth+%d)" % (pagina, desborde))
        ctx.close()

    # 2. Estado en la URL y navegación Atrás/Adelante
    ctx = navegador.new_context(viewport={"width": 1280, "height": 900})
    pg = ctx.new_page()
    errores = []
    pg.on("pageerror", lambda e: errores.append(str(e)))

    pg.goto(BASE + "index.html?ticker=MSFT&group=Mineras%20con%20operaciones%20en%20Peru", wait_until="load")
    pg.wait_for_timeout(900)
    check(pg.input_value("#sel") == "MSFT", "index lee ?ticker=MSFT")
    check(pg.evaluate("() => document.querySelector('#grp').value") == "Mineras con operaciones en Peru", "index lee ?group=")
    check("MSFT" in pg.title(), "index incluye el activo en el título")

    pg.select_option("#sel", "NVDA")
    pg.wait_for_timeout(400)
    check("ticker=NVDA" in pg.url, "cambiar activo escribe ?ticker= en la URL")
    pg.go_back()
    pg.wait_for_timeout(500)
    check(pg.input_value("#sel") == "MSFT", "Atrás restaura el activo anterior")
    pg.go_forward()
    pg.wait_for_timeout(500)
    check(pg.input_value("#sel") == "NVDA", "Adelante reaplica el activo")

    # 3. Clasificación: filtros, ficha del modelo y URL
    pg.goto(BASE + "clasificacion.html?asset=MSFT&family=DL", wait_until="load")
    pg.wait_for_timeout(1000)
    check(pg.input_value("#asset") == "MSFT", "clasificación lee ?asset=MSFT")
    check(pg.input_value("#fam") == "DL", "clasificación lee ?family=DL")
    celdas = pg.evaluate("() => document.querySelectorAll('table.heat td').length")
    check(celdas == 26 * 7, "mapa de calor 26×7 con familia DL (%d celdas)" % celdas)
    pg.click("#tbl-metrics tbody button[data-model]")
    pg.wait_for_timeout(300)
    visible = pg.evaluate("() => !document.getElementById('fichaWrap').hidden")
    check(visible, "la ficha del modelo se abre con el botón de la fila")
    check("model=" in pg.url, "la ficha del modelo vive en ?model=")
    texto_ficha = pg.inner_text("#ficha")
    check("Observaciones de prueba" in texto_ficha and "Límites" in texto_ficha, "la ficha muestra muestra y límites")

    # 4. Regresión, optimizador, portafolios y recomendaciones
    pg.goto(BASE + "regresion.html?asset=MSFT&family=ML", wait_until="load")
    pg.wait_for_timeout(1000)
    check(pg.input_value("#asset") == "MSFT", "regresión lee ?asset=MSFT")
    check(pg.input_value("#fam") == "ML", "regresión lee ?family=ML")

    pg.goto(BASE + "optimizador.html?method=n2&point=n2:N2-02", wait_until="load")
    pg.wait_for_timeout(1200)
    check(pg.input_value("#method") == "n2", "optimizador lee ?method=n2")
    check(pg.input_value("#point") == "n2:N2-02", "optimizador lee ?point=n2:N2-02")

    pg.goto(BASE + "portafolios.html?level=Agresivo", wait_until="load")
    pg.wait_for_timeout(1000)
    activo = pg.evaluate("() => document.querySelector('#cards .card.active h2').textContent")
    check(activo.strip() == "Agresivo", "portafolios lee ?level=Agresivo")

    pg.goto(BASE + "recomendaciones.html?signal=conflict", wait_until="load")
    pg.wait_for_timeout(1000)
    tarjetas = pg.evaluate("() => document.querySelectorAll('#cards article.reco-card').length")
    conflictos = pg.evaluate("() => document.querySelectorAll('#cards article.reco-card.conflict').length")
    check(tarjetas > 0 and conflictos == tarjetas, "recomendaciones filtra solo conflictos (%d de %d)" % (conflictos, tarjetas))

    # Aceptar una recomendación y deshacer con Ctrl+Z
    pg.evaluate("() => localStorage.removeItem('eia_watch')")
    pg.click("#cards button[data-accion='aceptar']")
    pg.wait_for_timeout(300)
    en_watch = pg.evaluate("() => (JSON.parse(localStorage.getItem('eia_watch')) || []).length")
    check(en_watch >= 1, "aceptar recomendación añade el activo a la watchlist")
    check(pg.is_visible(".toast-action"), "el aviso ofrece un botón Deshacer visible")
    pg.keyboard.press("Control+z")
    pg.wait_for_timeout(400)
    tras = pg.evaluate("() => (JSON.parse(localStorage.getItem('eia_watch')) || []).length")
    check(tras == 0, "Ctrl+Z deshace la aceptación")

    # 5. Atajos globales: ? abre la ayuda y Escape la cierra
    pg.goto(BASE + "index.html?ticker=SPY", wait_until="load")
    pg.wait_for_timeout(900)
    pg.keyboard.press("?")
    pg.wait_for_timeout(300)
    check(pg.is_visible(".modal[role=dialog]"), "la tecla ? abre el diálogo de atajos")
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(300)
    check(pg.evaluate("() => document.querySelectorAll('.modal-backdrop').length") == 0, "Escape cierra el diálogo")
    pg.evaluate("() => localStorage.removeItem('eia_watch')")
    pg.keyboard.press("s")
    pg.wait_for_timeout(300)
    check(pg.evaluate("() => (JSON.parse(localStorage.getItem('eia_watch')) || []).indexOf('SPY') >= 0"), "la tecla S sigue el activo actual")

    # 6. Watchlist: quitar con deshacer, notificaciones y URL
    pg.goto(BASE + "watchlist.html?asset=NVDA", wait_until="load")
    pg.wait_for_timeout(400)
    pg.evaluate("() => localStorage.removeItem('eia_watch')")
    pg.reload(wait_until="load")
    pg.wait_for_timeout(1100)
    check(pg.is_visible("tr.hl-row"), "watchlist resalta el activo de ?asset=")
    antes = pg.evaluate("() => document.querySelectorAll('#tb tr[data-ticker]').length")
    pg.click("#tb tr[data-ticker='NVDA'] button[data-q]")
    pg.wait_for_timeout(300)
    despues = pg.evaluate("() => JSON.parse(localStorage.getItem('eia_watch')).length")
    check(despues == antes - 1, "quitar un activo actualiza la watchlist")
    pg.click(".toast-action")
    pg.wait_for_timeout(300)
    restaurado = pg.evaluate("() => JSON.parse(localStorage.getItem('eia_watch')).length")
    check(restaurado == antes, "el botón Deshacer restaura el activo")
    notif = pg.inner_text("#notif-count")
    pg.click("#notif-toggle")
    pg.wait_for_timeout(200)
    check(pg.is_visible("#notif"), "el centro de notificaciones se abre (%s pendientes)" % notif)
    check(pg.get_attribute("#notif-toggle", "aria-expanded") == "true", "el botón anuncia aria-expanded")
    pg.click("#notif-read")
    pg.wait_for_timeout(200)
    check(pg.inner_text("#notif-count") == "0", "marcar todo como leído pone el contador a cero")

    # 7. Rutas inválidas: se recuperan y se limpia la URL
    pg.goto(BASE + "regresion.html?asset=NOEXISTE", wait_until="load")
    pg.wait_for_timeout(900)
    check(pg.input_value("#asset") != "NOEXISTE", "un activo inválido se sustituye por uno válido")
    check("asset=NOEXISTE" not in pg.url, "la URL inválida se corrige con replaceState")

    # 8. RTL a 375 px en dos páginas
    for pagina in ["index.html?ticker=SPY", "recomendaciones.html"]:
        ctx2 = navegador.new_context(viewport={"width": 375, "height": 800})
        pg2 = ctx2.new_page()
        pg2.add_init_script("localStorage.setItem('eia_lang', 'ar-EG')")
        pg2.goto(BASE + pagina, wait_until="load")
        pg2.wait_for_timeout(1000)
        direccion = pg2.evaluate("() => document.documentElement.getAttribute('dir')")
        desborde = pg2.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
        check(direccion == "rtl", "%s aplica dir=rtl" % pagina)
        check(desborde <= 1, "%s RTL sin desborde a 375 px (+%d)" % (pagina, desborde))
        ctx2.close()

    # 9. PWA: manifiesto, iconos y service worker
    pg.goto(BASE + "index.html", wait_until="load")
    pg.wait_for_timeout(1200)
    manifiesto = pg.evaluate("() => fetch('manifest.webmanifest').then(r => r.ok ? r.json() : null)")
    check(bool(manifiesto and manifiesto.get("icons")), "manifest.webmanifest es válido y declara iconos")
    registrado = pg.evaluate("""() => navigator.serviceWorker
        .getRegistrations().then(rs => rs.length > 0)""")
    check(registrado, "el service worker queda registrado")

    check(not errores, "sin errores de página en el recorrido interactivo (%s)" % "; ".join(errores)[:200])
    ctx.close()
    navegador.close()

servidor.shutdown()

print("\n".join(notas))
print()
print("RESUMEN: %d comprobaciones, %d fallos" % (len(notas), len(fallos)))
for f in fallos:
    print("  -", f)
sys.exit(1 if fallos else 0)
