# Comparación funcional antes/después del formato de fecha de cotizaciones (Semana 15).
# Uso: python tests/medir_formato_s15.py antes|despues RUTA_RAIZ [SALIDA_CSV]
# Requiere Playwright de Python y Microsoft Edge. No usa la red: intercepta Twelve Data.
#
# Verifica dos tareas observables en Trading:
#   1) el estado de la cotización muestra fecha localizada y la zona elegida;
#   2) el historial de la orden simulada repite el mismo formato.
# Antes del cambio se mostraba el texto crudo del proveedor (YYYY-MM-DD HH:mm:ss)
# y la zona de origen; el resultado esperado es 0 defectos después.

import csv
import datetime
import os
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

NAVEGADOR = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
RAIZ = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ETIQUETA = sys.argv[1] if len(sys.argv) > 1 else "despues"
SALIDA = os.path.abspath(sys.argv[3]) if len(sys.argv) > 3 else os.path.join(RAIZ, "docs", "mediciones_s15", f"formato_{ETIQUETA}.csv")
CAPTURAS = os.path.join(os.path.dirname(SALIDA), "capturas_s15")
CRUDO = "2026-12-11 14:30:00"
ZONA_ORIGEN = "America/New_York"
ZONA_MOSTRADA = "America/Lima"


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=RAIZ, **kwargs)

    def log_message(self, *args):
        pass


def respuesta_cotizacion(route):
    """Respuesta controlada con la misma forma que Twelve Data."""
    route.fulfill(
        status=200,
        content_type="application/json",
        body=(
            '{"symbol":"AAPL","name":"Apple Inc","exchange":"NASDAQ","currency":"USD",'
            '"datetime":"2026-12-11 14:30:00","timestamp":1765473000,"open":"100.00",'
            '"high":"101.00","low":"99.00","close":"100.50","volume":"1000000",'
            '"previous_close":"100.00","change":"0.50","percent_change":"0.50",'
            '"average_volume":"9000000","is_market_open":true,'
            '"fifty_two_week":{"low":"80.00","high":"120.00"},'
            '"exchange_timezone":"America/New_York"}'
        ),
    )


def evaluar(texto):
    """Devuelve los defectos observables del texto mostrado."""
    crudo = CRUDO in texto
    zona_correcta = ZONA_MOSTRADA in texto
    localizado = any(mes in texto.lower() for mes in ("dic", "dec", "diciembre", "december"))
    return {
        "formato_crudo": int(crudo),
        "zona_elegida_visible": int(zona_correcta),
        "fecha_localizada": int(localizado),
        "defectos": int(crudo) + int(not zona_correcta) + int(not localizado),
    }


def main():
    servidor = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    puerto = servidor.server_address[1]
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    filas = []
    os.makedirs(CAPTURAS, exist_ok=True)
    with sync_playwright() as p:
        navegador = p.chromium.launch(executable_path=NAVEGADOR, headless=True)
        contexto = navegador.new_context(viewport={"width": 390, "height": 900}, locale="es-PE",
                                         timezone_id=ZONA_MOSTRADA, service_workers="block")
        contexto.add_init_script("try { sessionStorage.setItem('eia_market_api_key','clave-de-prueba'); } catch (e) {}")
        contexto.route("https://api.twelvedata.com/**", respuesta_cotizacion)
        hoja = contexto.new_page()
        try:
            hoja.goto(f"http://127.0.0.1:{puerto}/trading.html", wait_until="load", timeout=60000)
            hoja.wait_for_function("() => window.appReady === true", timeout=60000)
            hoja.locator("#refresh-quote").click()
            hoja.wait_for_function("() => document.querySelector('#quote-status').textContent.includes('AAPL')", timeout=30000)
            texto_cotizacion = hoja.locator("#quote-status").inner_text()
            filas.append({"caso": "estado_cotizacion", "texto": texto_cotizacion, **evaluar(texto_cotizacion)})
            hoja.screenshot(path=os.path.join(CAPTURAS, f"trading_{ETIQUETA}.png"), full_page=True)

            hoja.locator("#q").fill("1")
            hoja.locator("#f button[type=submit]").click()
            hoja.locator(".modal .ok").wait_for(timeout=15000)
            hoja.locator(".modal .ok").click()
            hoja.wait_for_function("() => document.querySelector('#orders').textContent.includes('AAPL')", timeout=15000)
            texto_historial = hoja.locator("#orders").inner_text()
            filas.append({"caso": "historial_orden", "texto": texto_historial, **evaluar(texto_historial)})
        finally:
            contexto.close()
            navegador.close()
            servidor.shutdown()
    os.makedirs(os.path.dirname(SALIDA), exist_ok=True)
    with open(SALIDA, "w", encoding="utf-8", newline="") as fh:
        escritor = csv.DictWriter(fh, fieldnames=["etiqueta", "fecha", "pagina", "caso", "formato_crudo",
                                                  "zona_elegida_visible", "fecha_localizada", "defectos", "texto"])
        escritor.writeheader()
        for fila in filas:
            escritor.writerow({"etiqueta": ETIQUETA, "fecha": datetime.datetime.now().isoformat(timespec="seconds"),
                               "pagina": "trading.html", **fila})
    total = sum(fila["defectos"] for fila in filas)
    print(f"Archivo: {SALIDA}")
    for fila in filas:
        print(f"{fila['caso']:20} defectos={fila['defectos']}  {fila['texto'][:90]!r}")
    print(f"Total de defectos: {total}")
    return 0 if total == 0 or ETIQUETA == "antes" else 1


if __name__ == "__main__":
    sys.exit(main())
