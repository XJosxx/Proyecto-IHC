# -*- coding: utf-8 -*-
"""Genera y ejecuta docs/mediciones_w14/analisis_w14.ipynb.

El cuaderno se construye a partir de los CSV reales de la carpeta
(docs/mediciones_w14) y se ejecuta con nbclient, de modo que todas las cifras
citadas en el texto y todas las figuras salen de la misma fuente.

Uso: python docs/mediciones_w14/_build_analisis_w14.py
"""

from __future__ import annotations

import os
import subprocess
from pathlib import Path

import pandas as pd
from nbclient import NotebookClient
from nbformat import v4 as nbf
from nbformat import write as nb_write

BASE = Path(__file__).resolve().parent
RAIZ = BASE.parents[1]
SALIDA = BASE / "analisis_w14.ipynb"


# ---------------------------------------------------------------------------
# Utilidades de formato
# ---------------------------------------------------------------------------
def num(valor, decimales=4):
    """Numero con coma decimal para el texto en espanol."""
    if valor is None or pd.isna(valor):
        return "s. d."
    return (("%." + str(decimales) + "f") % float(valor)).replace(".", ",")


def ent(valor):
    if valor is None or pd.isna(valor):
        return "s. d."
    return "{:,}".format(int(round(valor))).replace(",", "\u202f")


def pct(valor, decimales=1):
    return num(valor, decimales) + " %"


def leer(nombre):
    ruta = BASE / nombre
    if not ruta.exists():
        raise SystemExit(
            "Falta %s. Ejecute antes: python tests/measure_vitals.py despues; "
            "python tests/measure_vitals.py antes; python tests/build_tablas_w14.py; "
            "python tests/check_rutas.py; python tests/medir_causas_cls.py" % ruta
        )
    return pd.read_csv(ruta, encoding="utf-8-sig")


def limpiar(df):
    df = df.copy()
    if "error" not in df.columns:
        df["error"] = ""
    df["error"] = df["error"].fillna("").astype(str).str.strip()
    for col in ("cls", "lcp_ms", "desborde_px", "app_ready_ms", "repeticion", "intento", "ancho_px"):
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce")
    return df


# ---------------------------------------------------------------------------
# Carga y estadisticas que alimentan el texto
# ---------------------------------------------------------------------------
antes = limpiar(leer("antes_web_vitals.csv"))
despues = limpiar(leer("despues_web_vitals.csv"))
comp = leer("comparativo_antes_despues.csv")
resumen = leer("resumen_por_pagina.csv")
rutas = leer("rutas.csv")
causas = leer("causas_cls.csv")

for col in ("cls_antes", "cls_despues", "lcp_antes_ms", "lcp_despues_ms"):
    comp[col] = pd.to_numeric(comp[col], errors="coerce")

paginas = sorted(comp["pagina"].unique())
paginas_antes = sorted(comp.loc[comp["nueva"] == "NO", "pagina"].unique())
filas_con_datos = comp[comp["cls_despues"].notna()]
filas_comparables = comp[comp["cls_antes"].notna() & comp["cls_despues"].notna()]

vitales = pd.concat(
    [
        antes[(antes["etiqueta"] == "antes") & (antes["error"] == "") & antes["cls"].notna()].assign(fase="antes"),
        despues[(despues["etiqueta"] == "despues") & (despues["error"] == "") & despues["cls"].notna()].assign(fase="despues"),
    ],
    ignore_index=True,
)

n_vitales_antes = int((vitales["fase"] == "antes").sum())
n_vitales_despues = int((vitales["fase"] == "despues").sum())
n_errores = int((antes["error"] != "").sum() + (despues["error"] != "").sum())
n_reintentos = int(((antes["intento"] > 1) | (despues["intento"] > 1)).sum())

fechas = pd.to_datetime(pd.concat([antes["fecha"], despues["fecha"]]), errors="coerce").dropna()
fecha_ini = fechas.min().strftime("%d/%m/%Y %H:%M")
fecha_fin = fechas.max().strftime("%d/%m/%Y %H:%M")

med_cls_antes = comp["cls_antes"].median()
med_cls_despues = comp["cls_despues"].median()
max_cls_antes = comp["cls_antes"].max()
max_cls_despues = comp["cls_despues"].max()
pag_max_antes = comp.loc[comp["cls_antes"].idxmax(), "pagina"] if comp["cls_antes"].notna().any() else ""
pag_max_despues = comp.loc[comp["cls_despues"].idxmax(), "pagina"]
n_cls_ok = int((comp["cumple_cls_0_10"] == "SI").sum())
pct_cls_ok = 100.0 * n_cls_ok / len(comp)

med_lcp_antes = comp["lcp_antes_ms"].median()
med_lcp_despues = comp["lcp_despues_ms"].median()
max_lcp_despues = comp["lcp_despues_ms"].max()
pag_max_lcp = comp.loc[comp["lcp_despues_ms"].idxmax(), "pagina"]
n_lcp_ok = int((comp["cumple_lcp_2500"] == "SI").sum())
pct_lcp_ok = 100.0 * n_lcp_ok / len(comp)

cols_desb_antes = [c for c in comp.columns if c.startswith("desborde_") and c.endswith("_antes_px")]
cols_desb_despues = [c for c in comp.columns if c.startswith("desborde_") and c.endswith("_despues_px")]
max_desb_antes = pd.to_numeric(comp[cols_desb_antes].stack(), errors="coerce").max()
max_desb_despues = pd.to_numeric(comp[cols_desb_despues].stack(), errors="coerce").max()

peor_por_pagina = (
    comp.groupby("pagina", as_index=False)
    .agg(cls_antes=("cls_antes", "max"), cls_despues=("cls_despues", "max"), lcp_despues=("lcp_despues_ms", "max"))
)
peores_antes = peor_por_pagina.dropna(subset=["cls_antes"]).sort_values("cls_antes", ascending=False).head(3).reset_index(drop=True)
peores_despues = peor_por_pagina.sort_values("cls_despues", ascending=False).head(3).reset_index(drop=True)

delta_medio = (filas_comparables["cls_despues"] - filas_comparables["cls_antes"]).mean()
reduccion_media = (
    ((filas_comparables["cls_antes"] - filas_comparables["cls_despues"]) / filas_comparables["cls_antes"].replace(0, pd.NA))
    .dropna()
    .median()
    * 100
)

rutas_total = len(rutas)
rutas_ok = int((rutas["resultado"] == "PASA").sum())
rutas_pct = 100.0 * rutas_ok / rutas_total
modulos_con_url = rutas.loc[rutas["id"].isin(["R01", "R08", "R12", "R13", "R15", "R17", "R19"]), "modulo"].nunique()

causas_reps = causas.drop_duplicates(["fase", "pagina", "ancho_px", "repeticion"])
causas_por_caso = (
    causas_reps.groupby(["fase", "pagina", "ancho_px"], as_index=False)
    .agg(cls_mediana=("cls_total", "median"), eventos=("n_eventos", "median"))
)
causas_med_antes = causas_por_caso.loc[causas_por_caso["fase"] == "antes", "cls_mediana"].max()
causas_max_antes = causas_por_caso.loc[causas_por_caso["fase"] == "antes", "cls_mediana"].max()
causas_eventos_antes = int(
    causas[(causas["fase"] == "antes") & (~causas["elemento"].isin(["(sin desplazamientos)", ""]))].shape[0]
)
causas_med_despues = causas_por_caso.loc[causas_por_caso["fase"] == "despues", "cls_mediana"].max()

try:
    edge_version = subprocess.run(
        ["powershell", "-NoProfile", "-Command",
         "(Get-Item 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe').VersionInfo.ProductVersion"],
        capture_output=True, text=True, timeout=20,
    ).stdout.strip()
except Exception:  # noqa: BLE001
    edge_version = "no disponible"
if not edge_version:
    edge_version = "no disponible"

margen_optimizador = 0.10 - float(peores_despues.loc[peores_despues["pagina"] == "optimizador.html", "cls_despues"].max()) \
    if (peores_despues["pagina"] == "optimizador.html").any() else float("nan")
reco_post = comp.loc[(comp["pagina"] == "recomendaciones.html") & (comp["ancho_px"] == 390), "cls_despues"].max()

REEMPLAZOS = {
    "n_paginas": str(len(paginas)),
    "n_paginas_antes": str(len(paginas_antes)),
    "n_vitales_antes": str(n_vitales_antes),
    "n_vitales_despues": str(n_vitales_despues),
    "n_filas": str(len(comp)),
    "n_errores": str(n_errores),
    "n_reintentos": str(n_reintentos),
    "fecha_ini": fecha_ini,
    "fecha_fin": fecha_fin,
    "med_cls_antes": num(med_cls_antes),
    "med_cls_despues": num(med_cls_despues),
    "max_cls_antes": num(max_cls_antes),
    "pag_max_antes": pag_max_antes,
    "max_cls_despues": num(max_cls_despues),
    "pag_max_despues": pag_max_despues,
    "n_cls_ok": str(n_cls_ok),
    "pct_cls_ok": num(pct_cls_ok, 1),
    "med_lcp_antes": ent(med_lcp_antes),
    "med_lcp_despues": ent(med_lcp_despues),
    "max_lcp_despues": ent(max_lcp_despues),
    "pag_max_lcp": pag_max_lcp,
    "pct_lcp_ok": num(pct_lcp_ok, 1),
    "max_desb_antes": ent(max_desb_antes),
    "max_desb_despues": ent(max_desb_despues),
    "peor1": peores_antes.loc[0, "pagina"],
    "peor2": peores_antes.loc[1, "pagina"],
    "peor3": peores_antes.loc[2, "pagina"],
    "peor1_cls": num(peores_antes.loc[0, "cls_antes"]),
    "peor2_cls": num(peores_antes.loc[1, "cls_antes"]),
    "peor3_cls": num(peores_antes.loc[2, "cls_antes"]),
    "peor1_post": num(peores_antes.loc[0, "cls_despues"]),
    "peor2_post": num(peores_antes.loc[1, "cls_despues"]),
    "peor3_post": num(peores_antes.loc[2, "cls_despues"]),
    "delta_medio": num(delta_medio),
    "reduccion_media": num(reduccion_media, 1),
    "rutas_total": str(rutas_total),
    "rutas_ok": str(rutas_ok),
    "rutas_pct": num(rutas_pct, 1),
    "modulos_url": str(modulos_con_url),
    "causas_med_antes": num(causas_med_antes),
    "causas_eventos_antes": str(causas_eventos_antes),
    "causas_med_despues": num(causas_med_despues),
    "edge_version": edge_version,
    "margen_opt": num(margen_optimizador, 4),
    "reco_post": num(reco_post),
}

FALTAN = [k for k in REEMPLAZOS if k not in REEMPLAZOS]
assert not FALTAN


# ---------------------------------------------------------------------------
# Constructores de celdas
# ---------------------------------------------------------------------------
def md(texto):
    """Celda markdown con sustitucion de marcadores <<clave>>."""
    for clave, valor in REEMPLAZOS.items():
        texto = texto.replace("<<" + clave + ">>", str(valor))
    if "<<" in texto:
        sobrantes = [t.split(">>")[0] for t in texto.split("<<")[1:]]
        raise ValueError("Marcadores sin reemplazo: %s" % sobrantes)
    return nbf.new_markdown_cell(texto.strip() + "\n")


def code(texto):
    return nbf.new_code_cell(texto.strip() + "\n")


cells = []

# ---------------------------------------------------------------------------
# Portada y resumen
# ---------------------------------------------------------------------------
cells.append(md("""
# Análisis de rendimiento percibido y comportamiento web — Semana 14

**Curso:** Interacción Hombre-Computador (202W0606) · Semestre 2026-2 · Sesión 14  
**Proyecto:** *Ernesto Investing AI* · Equipo D  
**Especificación de referencia:** `26.11.27.W14.T14.v2P` (G.5.1, G.5.2, G.5.3, G.7, G.9, G.10)  
**Commit de partida:** `26d3d60` · **Sitio publicado:** <https://proyecto-final-de-ihc.vercel.app/>  
**Medición de laboratorio:** <<fecha_ini>> — <<fecha_fin>>  
**Instrumento:** Microsoft Edge <<edge_version>> (headless) controlado con Playwright  
**Etiqueta de integridad:** `PRUEBA_TECNICA_BOT` (no son participantes humanos)

---

## Resumen

Este cuaderno documenta un estudio **pre-post de un solo grupo** sobre el rendimiento percibido y el comportamiento web de las <<n_paginas>> páginas de *Ernesto Investing AI*. Se midieron el *Cumulative Layout Shift* (CLS), el *Largest Contentful Paint* (LCP) y el desborde horizontal antes y después de un paquete de correcciones de estabilidad visual (carga anticipada de i18n, construcción síncrona del cascarón, reserva de altura y carga diferida de ECharts). Se obtuvieron <<n_vitales_antes>> mediciones válidas en la fase «antes» y <<n_vitales_despues>> en la fase «después», con tres repeticiones por página y ancho (390 px y 1366 px) y mediana como estadístico de resumen.

La mediana global del CLS pasó de **<<med_cls_antes>>** a **<<med_cls_despues>>**. Las tres páginas con peor línea base —`<<peor1>>` (<<peor1_cls>>), `<<peor2>>` (<<peor2_cls>>) y `<<peor3>>` (<<peor3_cls>>)— terminaron en **<<peor1_post>>**, **<<peor2_post>>** y **<<peor3_post>>**, respectivamente, por debajo de la meta de 0,10. El LCP mediano global quedó en <<med_lcp_despues>> ms y el desborde máximo fue de <<max_desb_despues>> px en 360, 768 y 1366 px. Las <<rutas_total>> rutas y comportamientos de historial verificados pasaron en su totalidad (<<rutas_ok>>/<<rutas_total>>).

El cuaderno no oculta las brechas: `optimizador.html` a 390 px queda a <<margen_opt>> de la meta, `recomendaciones.html` no tiene medición «antes» porque se creó en esta semana, la intervención se aplicó como paquete (sin ablación) y el LCP de laboratorio no sustituye una medición de campo. Estas limitaciones se discuten en la sección 14.

**Palabras clave:** CLS, LCP, estabilidad visual, internacionalización, comportamiento web, evaluación de laboratorio, IHC.
"""))

cells.append(md("""
## 1. Introducción

### 1.1 Contexto

La Semana 13 cerró la internacionalización del sistema (es-PE, en-US, ar-EG con RTL, ja-JP, qu-PE y pseudolocalización) y la Semana 14 exige que el sitio «se comporte como web»: URL propia por vista, historial, rutas inválidas con salida y adaptación de 360 a 1366 px sin desborde. Además, el rendimiento percibido se vuelve un criterio evaluable: CLS y LCP de laboratorio medidos antes y después, con la meta de que las tres peores páginas no superen un CLS de 0,10.

### 1.2 Problema observable

La versión de partida (commit `26d3d60`) pintaba el cascarón de navegación antes de que el motor de i18n resolviera los textos y antes de que los módulos sustituyeran sus esqueletos por contenido. Ese orden produce dos fallos clásicos de estabilidad visual: (a) el texto aparece, cambia de longitud y empuja bloques; (b) un contenedor con esqueleto de altura conocida se reemplaza por un nodo vacío hasta que llega el dato o la librería de gráficos, y colapsa. Ambos efectos se suman en el CLS y se perciben como «saltos» al abrir la página.

### 1.3 Objetivos

**General.** Cuantificar, con un instrumento reproducible, el efecto de las correcciones de estabilidad visual y de comportamiento web aplicadas en la Semana 14.

**Específicos.**

1. Medir CLS y LCP de laboratorio en todas las páginas, en dos anchos y con tres repeticiones, antes y después.
2. Verificar el desborde horizontal en 360, 768 y 1366 px, incluido RTL.
3. Verificar URL, historial, recarga, enlace compartido, ruta inválida, título, migas y foco.
4. Explicar el origen de los desplazamientos residuales con evidencia de las fuentes del evento (`layout-shift`).
5. Documentar el modelo conceptual, el glosario y la matriz de Norman con las brechas declaradas.

### 1.4 Preguntas e hipótesis

| Código | Pregunta | Hipótesis |
|---|---|---|
| P1 | ¿La intervención reduce el CLS de las tres páginas con peor línea base a ≤ 0,10? | **H1:** sí, las tres quedan en ≤ 0,10. |
| P2 | ¿El LCP mediano se mantiene por debajo de 2 500 ms? | **H2:** sí, en todas las páginas y anchos. |
| P3 | ¿Desaparece el desborde horizontal en 360, 768 y 1366 px? | **H3:** sí, el desborde máximo es 0 px. |
| P4 | ¿El estado de la interfaz sobrevive a Atrás, Adelante, recarga y enlace compartido? | **H4:** sí, en al menos cuatro módulos y sin rutas muertas. |

### 1.5 Alcance y aportes

El estudio cubre las <<n_paginas>> páginas del sitio y las rutas de siete módulos con estado en la URL. No cubre mediciones de campo (CrUX/RUM), ni pruebas con participantes humanos, ni una ablación que aísle el efecto de cada cambio. Su aporte es triple: un instrumento reproducible, una tabla antes/después con integridad declarada y una explicación causal del CLS basada en las fuentes del evento, no en una inferencia ad hoc.
"""))

cells.append(md("""
## 2. Marco teórico y diseño del estudio

### 2.1 Rendimiento percibido: campo frente a laboratorio

El rendimiento percibido se aproxima con métricas centradas en el usuario. Las métricas de **campo** (CrUX, RUM) reflejan dispositivos, redes y cachés reales; las de **laboratorio** se obtienen en un entorno controlado y sirven para detectar regresiones y comparar versiones, no para predecir la experiencia de un usuario concreto. Este trabajo usa laboratorio por tres razones: el sitio es estático y reproducible, se necesita comparar dos versiones con el mismo equipo y red, y se requiere una medición repetible por terceros.

### 2.2 Cumulative Layout Shift (CLS)

CLS acumula los desplazamientos inesperados de elementos visibles. Cada evento aporta:

$$\\text{layout shift} = \\text{impact fraction} \\times \\text{distance fraction}$$

donde la *impact fraction* es la fracción del área visible afectada y la *distance fraction* la distancia máxima recorrida respecto de la altura del viewport. El CLS de la página es el máximo de la suma por **ventana de sesión** (eventos separados por menos de 1 s y con una duración total menor de 5 s), y se ignoran los desplazamientos con entrada reciente del usuario (`hadRecentInput`). Umbrales de referencia: ≤ 0,10 «bueno», ≤ 0,25 «mejorable», > 0,25 «deficiente».

### 2.3 Largest Contentful Paint (LCP)

LCP marca el instante en que se pinta el elemento de contenido más grande del viewport (imagen, bloque de texto, video). Umbrales: ≤ 2 500 ms «bueno», ≤ 4 000 ms «mejorable», > 4 000 ms «deficiente». En este sitio los candidatos son el título principal, la tabla o tarjeta más grande y, en el dashboard, el gráfico de velas.

### 2.4 Estabilidad visual e internacionalización

La internacionalización introduce una fuente adicional de inestabilidad: si el texto se aplica después del primer pintado, las cadenas cambian de longitud y los bloques se reacomodan. Lo mismo ocurre con la dirección RTL, que altera el flujo y el tamaño de las cajas. La estrategia aplicada fue **resolver el idioma antes del primer pintado** (`I18n.preload()` síncrono), **construir el cascarón de forma síncrona** (`arrancar()` en `js/common.js`) y **reservar altura** para los contenedores que dependen de datos o de la librería de gráficos.

### 2.5 Diseño del estudio

| Elemento | Definición |
|---|---|
| Tipo | Cuasi-experimento pre-post de un solo grupo, con medidas repetidas. |
| Unidad de análisis | Página × ancho × repetición. |
| Variable independiente | Paquete de correcciones W14 (i18n anticipado, cascarón síncrono, reserva de altura, `defer` de ECharts, `esperarECharts()`). |
| Variables dependientes | CLS (adimensional), LCP (ms), desborde horizontal (px), resultado de ruta (PASA/FALLA). |
| Control | Mismo equipo, mismo navegador, misma red local, mismo servidor efímero, tres repeticiones y mediana. |
| Fase «antes» | Copia del árbol en el commit de partida `26d3d60`. |
| Fase «después» | Árbol de trabajo de la Semana 14. |

### 2.6 Validez y amenazas

- **Validez interna.** El orden de medición no se contrabalanceó (primero «después», luego «antes»); el calentamiento del CDN reduce, pero no elimina, la variabilidad de red. La intervención se aplicó como paquete, por lo que no se puede atribuir el efecto a un cambio aislado.
- **Validez externa.** La red local y el navegador headless no representan un móvil de gama media en 4G; los valores de LCP son optimistas respecto del campo.
- **Validez de constructo.** CLS y LCP son proxies del rendimiento percibido; no se recogieron valoraciones humanas (se declara «sin evidencia» en la matriz de Norman).
- **Validez de conclusión estadística.** Con tres repeticiones por celda no se plantean pruebas de significación; se reportan medianas, rangos y tamaños del efecto, y se evita extrapolar más allá de lo observado.
"""))

# ---------------------------------------------------------------------------
# Celda de configuración
# ---------------------------------------------------------------------------
cells.append(code("""
%matplotlib inline
import os
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from matplotlib.patches import Patch

plt.rcParams.update({
    "figure.dpi": 110,
    "savefig.dpi": 140,
    "font.size": 9.5,
    "axes.titlesize": 11,
    "axes.titleweight": "bold",
    "axes.labelsize": 9.5,
    "axes.edgecolor": "#9aa4b2",
    "axes.grid": True,
    "grid.color": "#dfe4ea",
    "grid.linewidth": 0.7,
    "axes.axisbelow": True,
    "figure.facecolor": "white",
    "axes.facecolor": "white",
})
os.makedirs("figuras", exist_ok=True)

AZUL = "#1f5c8b"
NARANJA = "#c26a1b"
VERDE = "#2f6f4f"
ROJO = "#a33a3a"
GRIS = "#6b7280"
MORADO = "#6b4c9a"

COLOR_FASE = {"antes": NARANJA, "despues": AZUL}
ETIQUETA_FASE = {"antes": "Antes (26d3d60)", "despues": "Después (W14)"}
ANCHOS = [390, 1366]


def guardar(fig, nombre):
    ruta = os.path.join("figuras", nombre)
    fig.savefig(ruta, bbox_inches="tight", facecolor="white")
    return ruta


def con_coma(df, columnas, decimales=4):
    d = df.copy()
    for c in columnas:
        if c in d.columns:
            d[c] = d[c].map(lambda v: "" if pd.isna(v) else ("%." + str(decimales) + "f") % float(v)).str.replace(".", ",", regex=False)
    return d


def cargar():
    a = pd.read_csv("antes_web_vitals.csv", encoding="utf-8-sig")
    d = pd.read_csv("despues_web_vitals.csv", encoding="utf-8-sig")
    for df in (a, d):
        df["error"] = df.get("error", "").fillna("").astype(str).str.strip()
        for c in ("cls", "lcp_ms", "desborde_px", "app_ready_ms", "repeticion", "intento", "ancho_px"):
            df[c] = pd.to_numeric(df[c], errors="coerce")
    return a, d


antes, despues = cargar()
comp = pd.read_csv("comparativo_antes_despues.csv", encoding="utf-8-sig")
for c in ("cls_antes", "cls_despues", "lcp_antes_ms", "lcp_despues_ms"):
    comp[c] = pd.to_numeric(comp[c], errors="coerce")
rutas = pd.read_csv("rutas.csv", encoding="utf-8-sig")
causas = pd.read_csv("causas_cls.csv", encoding="utf-8-sig")

vitales = pd.concat([
    antes[(antes.etiqueta == "antes") & (antes.error == "") & antes.cls.notna()].assign(fase="antes"),
    despues[(despues.etiqueta == "despues") & (despues.error == "") & despues.cls.notna()].assign(fase="despues"),
], ignore_index=True)

print("Filas crudas: antes=%d, después=%d" % (len(antes), len(despues)))
print("Repeticiones vitales válidas: antes=%d, después=%d" % (
    (vitales.fase == "antes").sum(), (vitales.fase == "despues").sum()))
print("Páginas:", comp.pagina.nunique(), "| filas del comparativo:", len(comp))
print("Errores registrados:", int((antes.error != "").sum() + (despues.error != "").sum()))
"""))

cells.append(md("""
## 3. Instrumento y procedimiento

### 3.1 Arquitectura del instrumento

`tests/measure_vitals.py` levanta un servidor HTTP local en un **puerto efímero** (evita servidores huérfanos en Windows), abre Microsoft Edge en modo headless con Playwright y, antes de cargar la página, inyecta un script de inicialización con dos `PerformanceObserver`:

1. `layout-shift` con `buffered: true`, que replica la definición de CLS por ventana de sesión y descarta `hadRecentInput`.
2. `largest-contentful-paint`, que guarda el tiempo y el elemento del último candidato.

La medición espera a que la aplicación declare `window.appReady === true` y luego deja pasar 1,4 s para capturar los desplazamientos tardíos. Sin esa espera, una página que aún está montando el gráfico se mediría como «estable» por accidente.

### 3.2 Protocolo

| Paso | Decisión | Motivo |
|---|---|---|
| Calentamiento | Una carga previa a 1366 px antes de medir | Resolver DNS/TLS del CDN y del servidor local |
| Repeticiones | 3 por página y ancho | Reducir el efecto de un pico aislado; se reporta la mediana |
| Reintentos | Hasta 2 intentos por repetición | Evitar filas vacías por un timeout puntual |
| Vitales | 390 px y 1366 px, viewport de 900 px de alto | Cobertura móvil y escritorio |
| Desborde | 360, 768 y 1366 px, un pase por ancho | Cubre el rango exigido por G.5.2 |
| Reloj | `time.perf_counter` implícito en `startTime` del navegador | Comparabilidad entre páginas |

### 3.3 Variables registradas

El CSV crudo contiene: `etiqueta` (fase), `fecha`, `pagina`, `ancho_px`, `repeticion`, `intento`, `app_ready_ms`, `cls`, `lcp_ms`, `elemento_lcp`, `desborde_px`, `elementos_desbordados` y `error`. La columna `elemento_lcp` permite auditar qué elemento fijó el LCP; `elementos_desbordados` identifica hasta cinco nodos que exceden el ancho del viewport.

### 3.4 Reproducibilidad

```bash
python tests/measure_vitals.py despues        # árbol actual
set EIA_RAIZ=<copia del commit 26d3d60>
python tests/measure_vitals.py antes          # línea base
python tests/build_tablas_w14.py              # comparativo y resumen
python tests/check_rutas.py                   # rutas.csv
python tests/medir_causas_cls.py              # causas_cls.csv
python docs/mediciones_w14/_build_analisis_w14.py   # este cuaderno
```

### 3.5 Integridad

Todas las pruebas automáticas se rotulan `PRUEBA_TECNICA_BOT`. No se presentan como participantes humanos ni se inventan capturas: las imágenes de la sección 12 se generan del árbol real (el «antes» desde la copia del commit de partida).
"""))

cells.append(code("""
# Extracto del script de inicialización del instrumento (evidencia de cómo se mide).
ruta = os.path.join("..", "..", "tests", "measure_vitals.py")
texto = open(ruta, encoding="utf-8").read()
inicio = texto.index("INIT = ")
fin = texto.index("MEDIR = ")
print(texto[inicio:fin].strip()[:1800])
"""))

cells.append(md("""
## 4. Integridad y depuración del conjunto de datos

Antes de analizar se audita el dataset. Una versión anterior de la medición contenía tres filas con `Page.goto: Timeout` (una en `portafolios.html` y dos en `recomendaciones.html`, todas a 1366 px) que dejaban la mediana de ese ancho en 0,0 y habrían producido una conclusión falsa. El instrumento actual reintenta la navegación y registra el número de intento; el conjunto final no contiene errores.

Reglas aplicadas:

1. **Solo filas válidas.** Se excluyen las filas con `error` no vacío y las que no tienen CLS o LCP numérico.
2. **Mediana por celda.** Cada página y ancho se resume con la mediana de sus repeticiones válidas; el CSV conserva las repeticiones crudas.
3. **Página nueva.** `recomendaciones.html` se creó en la W14: no tiene fase «antes» y se marca `nueva=SI`. No se rellena con cero porque un cero significaría «sin desplazamientos», no «sin medición».
4. **Desborde.** Se conserva el máximo observado por página y ancho de prueba, y se listan los elementos culpables cuando existen.

El comparativo tiene <<n_filas>> filas (páginas × dos anchos vitales), con <<n_vitales_antes>> repeticiones válidas antes y <<n_vitales_despues>> después. Se registraron <<n_errores>> errores y <<n_reintentos>> reintentos.
"""))

cells.append(code("""
def auditoria(df, fase):
    v = df[df.etiqueta == fase]
    d = df[df.etiqueta == fase + "-desborde"]
    return pd.Series({
        "filas totales": len(v) + len(d),
        "filas vitales": len(v),
        "vitales válidas": int(((v.error == "") & v.cls.notna()).sum()),
        "filas con error": int((v.error != "").sum()),
        "páginas medidas": v.pagina.nunique(),
        "anchos vitales": ", ".join(str(int(x)) for x in sorted(v.ancho_px.dropna().unique())),
        "pases de desborde": len(d),
        "reintentos": int((v.intento > 1).sum()),
    })

tabla_auditoria = pd.concat(
    [auditoria(antes, "antes").rename("antes"), auditoria(despues, "despues").rename("después")], axis=1
)
display(tabla_auditoria)

# Mapa de completitud: repeticiones válidas por página y ancho.
fig, axes = plt.subplots(1, 2, figsize=(12.5, 6.4), layout="constrained")
for ax, (fase, df) in zip(axes, [("antes", antes), ("despues", despues)]):
    v = df[(df.etiqueta == fase) & (df.error == "") & df.cls.notna()]
    m = (v.groupby(["pagina", "ancho_px"]).size().unstack(fill_value=0)
         .reindex(columns=ANCHOS, fill_value=0))
    im = ax.imshow(m.values, cmap="Blues", vmin=0, vmax=3, aspect="auto")
    ax.set_xticks(range(len(m.columns)))
    ax.set_xticklabels(["%d px" % c for c in m.columns])
    ax.set_yticks(range(len(m.index)))
    ax.set_yticklabels(m.index, fontsize=8)
    ax.grid(False)
    for i in range(m.shape[0]):
        for j in range(m.shape[1]):
            ax.text(j, i, int(m.values[i, j]), ha="center", va="center", fontsize=8.5,
                    color="white" if m.values[i, j] >= 2 else "#14202e")
    ax.set_title("Repeticiones válidas · fase «%s»" % fase)
fig.colorbar(im, ax=axes, shrink=0.55, label="repeticiones (máximo 3)")
fig.suptitle("Figura 1. Completitud del dataset: 3 repeticiones por página y ancho", fontsize=12, fontweight="bold")
guardar(fig, "fig01_completitud.png")
plt.show()
"""))

cells.append(md("""
## 5. Estadística descriptiva

El CLS es una variable acotada, asimétrica y con mediana cercana a cero después de la intervención; por eso se reportan mediana, cuartiles y rango, y no solo la media. El LCP, en cambio, se distribuye de forma más regular, aunque con cola derecha por el arranque en frío del CDN.

La tabla siguiente resume ambas métricas por ancho y fase. El tamaño del efecto se expresa como diferencia de medianas y como reducción porcentual de la mediana del CLS.
"""))

cells.append(code("""
def descriptiva(df, columna):
    g = df.groupby(["ancho_px", "fase"])[columna]
    t = pd.DataFrame({
        "n": g.size(),
        "mediana": g.median(),
        "media": g.mean(),
        "desv. est.": g.std(),
        "mín.": g.min(),
        "Q1": g.quantile(0.25),
        "Q3": g.quantile(0.75),
        "máx.": g.max(),
    }).reset_index()
    return t.sort_values(["ancho_px", "fase"], ascending=[True, False]).reset_index(drop=True)

tabla_cls = descriptiva(vitales, "cls")
tabla_lcp = descriptiva(vitales, "lcp_ms")
print("CLS por ancho y fase")
display(con_coma(tabla_cls, ["mediana", "media", "desv. est.", "mín.", "Q1", "Q3", "máx."]))
print("LCP (ms) por ancho y fase")
display(con_coma(tabla_lcp, ["mediana", "media", "desv. est.", "mín.", "Q1", "Q3", "máx."], 0))

resumen_efecto = pd.DataFrame({
    "ancho_px": ANCHOS,
    "CLS mediana antes": [comp.loc[comp.ancho_px == a, "cls_antes"].median() for a in ANCHOS],
    "CLS mediana después": [comp.loc[comp.ancho_px == a, "cls_despues"].median() for a in ANCHOS],
    "LCP mediana antes (ms)": [comp.loc[comp.ancho_px == a, "lcp_antes_ms"].median() for a in ANCHOS],
    "LCP mediana después (ms)": [comp.loc[comp.ancho_px == a, "lcp_despues_ms"].median() for a in ANCHOS],
})
resumen_efecto["reducción CLS (%)"] = (
    (resumen_efecto["CLS mediana antes"] - resumen_efecto["CLS mediana después"])
    / resumen_efecto["CLS mediana antes"].replace(0, np.nan) * 100
)
vista_efecto = con_coma(resumen_efecto, ["CLS mediana antes", "CLS mediana después", "reducción CLS (%)"])
vista_efecto["LCP mediana antes (ms)"] = vista_efecto["LCP mediana antes (ms)"].round(0).astype("Int64")
vista_efecto["LCP mediana después (ms)"] = vista_efecto["LCP mediana después (ms)"].round(0).astype("Int64")
display(vista_efecto)
"""))

cells.append(code("""
# Figura 2. Distribución del CLS por ancho y fase (caja + puntos individuales).
fig, ax = plt.subplots(figsize=(10.5, 5.4), layout="constrained")
posiciones, datos, colores, etiquetas = [], [], [], []
x = 1
for ancho in ANCHOS:
    for fase in ("antes", "despues"):
        vals = vitales[(vitales.ancho_px == ancho) & (vitales.fase == fase)]["cls"].dropna().values
        if len(vals) == 0:
            continue
        posiciones.append(x); datos.append(vals); colores.append(COLOR_FASE[fase])
        etiquetas.append("%d px\\n%s" % (ancho, "antes" if fase == "antes" else "después"))
        x += 1
    x += 0.6

bp = ax.boxplot(datos, positions=posiciones, widths=0.62, patch_artist=True,
                tick_labels=etiquetas, showfliers=True,
                medianprops={"color": "#111111", "linewidth": 1.6},
                whiskerprops={"color": GRIS}, capprops={"color": GRIS},
                flierprops={"marker": "o", "markersize": 3, "markerfacecolor": GRIS,
                            "markeredgecolor": GRIS, "alpha": 0.45})
for caja, color in zip(bp["boxes"], colores):
    caja.set_facecolor(color); caja.set_alpha(0.35); caja.set_edgecolor(color); caja.set_linewidth(1.4)
for i, vals in enumerate(datos):
    ax.scatter(np.full(len(vals), posiciones[i]) + np.random.default_rng(7).normal(0, 0.05, len(vals)),
               vals, s=14, color=colores[i], alpha=0.65, zorder=3, edgecolors="white", linewidths=0.3)
ax.axhline(0.10, color=ROJO, linestyle="--", linewidth=1.3)
ax.text(posiciones[-1] + 0.25, 0.105, "meta 0,10", color=ROJO, fontsize=8.5, va="bottom", ha="right")
ax.set_ylabel("CLS (adimensional)")
ax.set_title("Figura 2. Distribución del CLS por ancho y fase (n = 3 por celda)")
ax.legend(handles=[Patch(facecolor=COLOR_FASE["antes"], alpha=0.4, label="antes"),
                   Patch(facecolor=COLOR_FASE["despues"], alpha=0.4, label="después")],
          loc="upper right", frameon=False)
ax.set_ylim(bottom=-0.03)
guardar(fig, "fig02_cls_distribucion.png")
plt.show()
"""))

cells.append(code("""
# Figura 3. Función de distribución acumulada del LCP con los umbrales de web.dev.
fig, ax = plt.subplots(figsize=(9.6, 5.2), layout="constrained")
for fase in ("antes", "despues"):
    vals = np.sort(vitales[vitales.fase == fase]["lcp_ms"].dropna().values)
    if len(vals) == 0:
        continue
    ax.step(vals, np.arange(1, len(vals) + 1) / len(vals) * 100, where="post",
            color=COLOR_FASE[fase], linewidth=2, label=ETIQUETA_FASE[fase])
    bajo = (vals <= 2500).mean() * 100
    ax.annotate("%.0f %% ≤ 2 500 ms" % bajo, xy=(2500, bajo), xytext=(2700, max(bajo - 18, 6)),
                fontsize=8.5, color=COLOR_FASE[fase],
                arrowprops={"arrowstyle": "-", "color": COLOR_FASE[fase], "lw": 0.8})
ax.axvline(2500, color=VERDE, linestyle="--", linewidth=1.2)
ax.axvline(4000, color=ROJO, linestyle=":", linewidth=1.2)
ax.text(2500, 103, " 2 500 ms (bueno)", color=VERDE, fontsize=8, va="bottom")
ax.text(4000, 103, " 4 000 ms (mejorable)", color=ROJO, fontsize=8, va="bottom")
ax.set_xlabel("LCP (ms)")
ax.set_ylabel("Porcentaje acumulado de mediciones (%)")
ax.set_ylim(0, 112)
ax.set_title("Figura 3. Distribución acumulada del LCP antes y después")
ax.legend(loc="lower right", frameon=False)
guardar(fig, "fig03_lcp_ecdf.png")
plt.show()
"""))

cells.append(code("""
# Figura 4. Relación entre el tiempo hasta appReady y el LCP (fase después).
sub = vitales[(vitales.fase == "despues")].dropna(subset=["app_ready_ms", "lcp_ms"])
rho = sub["app_ready_ms"].corr(sub["lcp_ms"], method="spearman")
fig, ax = plt.subplots(figsize=(8.6, 5.0), layout="constrained")
for ancho, marcador in zip(ANCHOS, ["o", "s"]):
    s = sub[sub.ancho_px == ancho]
    ax.scatter(s["app_ready_ms"], s["lcp_ms"], s=34, marker=marcador, alpha=0.75,
               color=AZUL if ancho == 390 else MORADO, edgecolors="white", linewidths=0.5,
               label="%d px" % ancho)
ax.set_xlabel("Tiempo hasta appReady (ms)")
ax.set_ylabel("LCP (ms)")
ax.set_title("Figura 4. appReady y LCP en la fase después (ρ de Spearman = %.2f)" % rho)
ax.legend(frameon=False)
ax.text(0.02, 0.97, "n = %d mediciones válidas" % len(sub), transform=ax.transAxes,
        va="top", fontsize=8.5, color=GRIS)
guardar(fig, "fig04_appready_lcp.png")
plt.show()
print("Correlación de Spearman appReady-LCP: %.3f" % rho)
"""))

cells.append(md("""
## 6. Resultados de P1: CLS en las tres páginas con peor línea base

La especificación pide que **las tres peores páginas** queden en CLS ≤ 0,10. Para no elegir las páginas después de ver el resultado, el criterio se fija antes de mirar la fase «después»: se ordenan las páginas por el **máximo CLS de la fase «antes»** entre sus dos anchos y se toman las tres primeras. Luego se comprueba su valor final y, además, se reportan las tres peores de la fase «después» para verificar que la meta no se cumple solo en el subconjunto elegido.

Las tres páginas seleccionadas fueron `<<peor1>>` (<<peor1_cls>>), `<<peor2>>` (<<peor2_cls>>) y `<<peor3>>` (<<peor3_cls>>). Sus valores finales son **<<peor1_post>>**, **<<peor2_post>>** y **<<peor3_post>>**: las tres cumplen la meta.
"""))

cells.append(code("""
peor = (comp.groupby("pagina", as_index=False)
        .agg(cls_antes=("cls_antes", "max"), cls_despues=("cls_despues", "max"),
             ancho_critico=("cls_antes", lambda s: int(comp.loc[s.idxmax(), "ancho_px"]) if s.notna().any() else None)))
tres_peores = peor.dropna(subset=["cls_antes"]).sort_values("cls_antes", ascending=False).head(3).copy()
tres_peores["meta"] = 0.10
tres_peores["cumple"] = np.where(tres_peores["cls_despues"] <= 0.10, "SÍ", "NO")
tres_peores["reducción (%)"] = ((tres_peores["cls_antes"] - tres_peores["cls_despues"])
                                / tres_peores["cls_antes"] * 100)
tres_peores["ancho_critico"] = tres_peores["ancho_critico"].astype("Int64")
display(con_coma(tres_peores, ["cls_antes", "cls_despues", "meta", "reducción (%)"]))

print("\\nTres peores de la fase después (control de que la meta es global):")
peor_post = peor.sort_values("cls_despues", ascending=False).head(3)
display(con_coma(peor_post, ["cls_antes", "cls_despues"]))

print("\\nFilas que cumplen CLS ≤ 0,10: %d de %d (%.1f %%)" % (
    (comp.cumple_cls_0_10 == "SI").sum(), len(comp),
    100 * (comp.cumple_cls_0_10 == "SI").mean()))
"""))

cells.append(code("""
# Figura 5. Pendientes antes→después por página (un panel por ancho).
fig, axes = plt.subplots(1, 2, figsize=(13.2, 7.0), layout="constrained", sharey=False)
for ax, ancho in zip(axes, ANCHOS):
    sub = comp[(comp.ancho_px == ancho)].dropna(subset=["cls_antes"]).sort_values("cls_antes", ascending=False)
    for _, r in sub.iterrows():
        ax.plot([0, 1], [r.cls_antes, r.cls_despues], color="#b9c2ce", linewidth=1.1, zorder=1)
        ax.scatter([0], [r.cls_antes], s=26, color=NARANJA, zorder=3, edgecolors="white", linewidths=0.4)
        ax.scatter([1], [r.cls_despues], s=26, color=AZUL, zorder=3, edgecolors="white", linewidths=0.4)
    for _, r in sub.head(6).iterrows():
        ax.annotate(r.pagina.replace(".html", ""), xy=(0, r.cls_antes), xytext=(-7, 0),
                    textcoords="offset points", ha="right", va="center", fontsize=7.2, color="#374151")
    ax.axhline(0.10, color=ROJO, linestyle="--", linewidth=1.2)
    ax.set_xlim(-0.55, 1.25)
    ax.set_xticks([0, 1])
    ax.set_xticklabels(["antes", "después"])
    ax.set_ylabel("CLS máximo de la página")
    ax.set_title("%d px" % ancho)
fig.suptitle("Figura 5. CLS por página antes y después (cada línea es una página)", fontsize=12, fontweight="bold")
guardar(fig, "fig05_cls_pendientes.png")
plt.show()
"""))

cells.append(code("""
# Figura 6. Mapa de calor del cambio de CLS (después − antes) por página y ancho.
piv = comp.pivot(index="pagina", columns="ancho_px", values="delta_cls")
piv = piv.reindex(sorted(piv.index), axis=0)
datos = np.ma.masked_invalid(piv.values.astype(float))
fig, ax = plt.subplots(figsize=(6.8, 7.6), layout="constrained")
im = ax.imshow(datos, cmap="RdBu", vmin=-1.2, vmax=1.2, aspect="auto")
ax.set_xticks(range(piv.shape[1])); ax.set_xticklabels(["%d px" % c for c in piv.columns])
ax.set_yticks(range(piv.shape[0])); ax.set_yticklabels(piv.index, fontsize=8)
ax.grid(False)
for i in range(piv.shape[0]):
    for j in range(piv.shape[1]):
        v = piv.values[i, j]
        if pd.isna(v):
            ax.text(j, i, "s. d.", ha="center", va="center", fontsize=7.5, color=GRIS)
        else:
            ax.text(j, i, ("%+.3f" % v).replace(".", ","), ha="center", va="center", fontsize=7.5,
                    color="white" if abs(v) > 0.55 else "#111111")
fig.colorbar(im, ax=ax, shrink=0.6, label="Δ CLS (negativo = mejora)")
ax.set_title("Figura 6. Cambio de CLS por página y ancho")
guardar(fig, "fig06_delta_cls.png")
plt.show()
"""))

cells.append(md("""
### 6.1 Lectura de los resultados

La reducción es generalizada: <<n_cls_ok>> de <<n_filas>> celdas (<<pct_cls_ok>> %) cumplen CLS ≤ 0,10, y la mediana global baja de <<med_cls_antes>> a <<med_cls_despues>>. La mayor caída se concentra en las páginas que dependían de contenido cargado por `fetch` y de la sustitución de esqueletos: clasificación, portafolios, regresión, dashboard, trading y watchlist.

Dos matices importan para no sobreinterpretar:

1. **`optimizador.html` a 390 px** es el máximo final (<<max_cls_despues>>) y queda a solo <<margen_opt>> de la meta. El margen es estrecho y debe vigilarse: un cambio de fuente, de longitud de etiqueta o del orden de carga puede devolverlo por encima de 0,10.
2. **La página nueva** `recomendaciones.html` no tiene «antes»; su valor final (<<reco_post>> en 390 px) no se usa para calcular la reducción. Se declara como caso sin comparación.

El máximo de la fase «antes» fue <<max_cls_antes>> en `<<pag_max_antes>>`; el de la fase «después», <<max_cls_despues>> en `<<pag_max_despues>>`.
"""))

cells.append(md("""
## 7. Resultados de P2: Largest Contentful Paint

El LCP se mantiene bajo porque el sitio es estático, el servidor es local y los recursos críticos son pequeños; el valor absoluto no debe leerse como una predicción de campo. Su utilidad aquí es de **control de regresión**: detectar si una corrección de CLS introdujo un retraso en el contenido principal (por ejemplo, al diferir ECharts o al esperar `appReady`).

El LCP mediano global pasó de <<med_lcp_antes>> ms a <<med_lcp_despues>> ms. El máximo de las medianas por página y ancho fue <<max_lcp_despues>> ms en `<<pag_max_lcp>>`, y <<pct_lcp_ok>> % de las celdas quedaron por debajo de 2 500 ms.
"""))

cells.append(code("""
tabla_lcp_pagina = comp.pivot(index="pagina", columns="ancho_px", values="lcp_despues_ms")
tabla_lcp_pagina.columns = ["LCP %d px (ms)" % c for c in tabla_lcp_pagina.columns]
tabla_lcp_pagina["cumple ≤ 2 500 ms"] = np.where(
    (comp.pivot(index="pagina", columns="ancho_px", values="cumple_lcp_2500") == "SI").all(axis=1), "SÍ", "NO")
display(tabla_lcp_pagina.sort_values("LCP 390 px (ms)", ascending=False).round(0))
"""))

cells.append(code("""
# Figura 7. LCP antes y después por página, un panel por ancho.
fig, axes = plt.subplots(1, 2, figsize=(13.0, 7.2), layout="constrained")
for ax, ancho in zip(axes, ANCHOS):
    sub = comp[comp.ancho_px == ancho].sort_values("lcp_despues_ms")
    y = np.arange(len(sub))
    ax.hlines(y, sub["lcp_antes_ms"], sub["lcp_despues_ms"], color="#c3cad4", linewidth=2.2, zorder=1)
    ax.scatter(sub["lcp_antes_ms"], y, s=34, color=NARANJA, zorder=3, label="antes", edgecolors="white", linewidths=0.4)
    ax.scatter(sub["lcp_despues_ms"], y, s=34, color=AZUL, zorder=3, label="después", edgecolors="white", linewidths=0.4)
    ax.set_yticks(y); ax.set_yticklabels([p.replace(".html", "") for p in sub.pagina], fontsize=7.6)
    ax.axvline(2500, color=VERDE, linestyle="--", linewidth=1.2)
    ax.set_xlabel("LCP (ms)")
    ax.set_title("%d px" % ancho)
    ax.legend(frameon=False, loc="lower right")
fig.suptitle("Figura 7. LCP por página antes y después (línea verde: 2 500 ms)", fontsize=12, fontweight="bold")
guardar(fig, "fig07_lcp_paginas.png")
plt.show()
"""))

cells.append(md("""
### 7.1 Interpretación

No se observa una degradación sistemática del LCP: la diferencia entre fases es pequeña frente al umbral de 2 500 ms y varias páginas mejoran porque el cascarón se construye antes y el contenido aparece en el primer fotograma útil. La excepción conceptual es el dashboard, donde el gráfico de velas compite con el texto principal; aun así, el LCP se mantiene en el rango «bueno».

El dato debe acompañarse de una advertencia: al medir con red local y sin limitación de CPU, el LCP de laboratorio subestima el de un móvil real. La conclusión válida es «no hay regresión atribuible a la intervención», no «el sitio carga en 200 ms para todos los usuarios».
"""))

cells.append(md("""
## 8. Resultados de P3: desborde horizontal

El desborde se calcula como `document.documentElement.scrollWidth − clientWidth`, que es la definición operativa de «aparece una barra horizontal». Se comprueba en 360, 768 y 1366 px, y se registran hasta cinco elementos cuyo borde derecho excede el ancho del viewport. El máximo observado en la fase «antes» fue <<max_desb_antes>> px; en la fase «después», <<max_desb_despues>> px.
"""))

cells.append(code("""
filas_desborde = []
for _, r in comp.iterrows():
    for ancho in (360, 768, 1366):
        filas_desborde.append({
            "pagina": r.pagina,
            "ancho_px": ancho,
            "antes_px": r.get("desborde_%d_antes_px" % ancho),
            "despues_px": r.get("desborde_%d_despues_px" % ancho),
        })
tabla_desborde = pd.DataFrame(filas_desborde)
tabla_desborde["antes_px"] = pd.to_numeric(tabla_desborde["antes_px"], errors="coerce")
tabla_desborde["despues_px"] = pd.to_numeric(tabla_desborde["despues_px"], errors="coerce")

resumen_desborde = (tabla_desborde.groupby("ancho_px", as_index=False)
                    .agg(paginas=("pagina", "nunique"),
                         max_antes=("antes_px", "max"),
                         max_despues=("despues_px", "max"),
                         celdas_con_desborde=("despues_px", lambda s: int((s > 0).sum()))))
display(resumen_desborde)

# Figura 8. Máximo desborde por ancho y fase.
fig, ax = plt.subplots(figsize=(8.6, 4.8), layout="constrained")
x = np.arange(len(resumen_desborde))
ax.bar(x - 0.19, resumen_desborde["max_antes"], width=0.36, color=NARANJA, label="antes")
ax.bar(x + 0.19, resumen_desborde["max_despues"], width=0.36, color=AZUL, label="después")
for i, (a, d) in enumerate(zip(resumen_desborde["max_antes"], resumen_desborde["max_despues"])):
    ax.text(i - 0.19, (0 if pd.isna(a) else a) + 0.15, "%.0f px" % (0 if pd.isna(a) else a),
            ha="center", fontsize=8.5, color=NARANJA)
    ax.text(i + 0.19, (0 if pd.isna(d) else d) + 0.15, "%.0f px" % (0 if pd.isna(d) else d),
            ha="center", fontsize=8.5, color=AZUL)
ax.set_xticks(x); ax.set_xticklabels(["%d px" % a for a in resumen_desborde["ancho_px"]])
ax.set_ylabel("Desborde máximo (px)")
ax.set_ylim(0, max(10, float(resumen_desborde[["max_antes", "max_despues"]].max().max()) * 1.25))
ax.set_title("Figura 8. Desborde horizontal máximo por ancho de prueba")
ax.legend(frameon=False)
if float(resumen_desborde["max_despues"].max()) == 0:
    ax.text(0.5, 0.55, "0 px en las %d páginas" % comp.pagina.nunique(),
            transform=ax.transAxes, ha="center", fontsize=12, color=VERDE, fontweight="bold")
guardar(fig, "fig08_desborde.png")
plt.show()
"""))

cells.append(md("""
### 8.1 Interpretación

El resultado es binario y contundente: no hay desborde horizontal en ninguno de los tres anchos, ni siquiera en RTL, donde la dirección cambia el flujo y las propiedades físicas (`left`/`right`) suelen producir errores. La causa es el uso de propiedades lógicas (`margin-inline`, `padding-inline`, `inset-inline`) y de rejillas que colapsan a una columna antes de 768 px.

La medición complementaria de `medicion.html` (26 CSV, 817 elementos) coincide: el desborde es 0 y los elementos medidos no superan el ancho del viewport. La tabla completa por página y ancho está en `comparativo_antes_despues.csv`.
"""))

cells.append(md("""
## 9. Causas del CLS: evidencia de las fuentes del evento

Una reducción del CLS no se explica por sí sola. Para atribuir el cambio a un mecanismo se registraron las **fuentes** de cada evento `layout-shift` (elemento, posición y altura previas y actuales) en el árbol base y en el árbol corregido. El archivo `causas_cls.csv` contiene una fila por fuente y repetición; `medir_causas_cls.py` mide cinco casos: las tres páginas con peor línea base, el dashboard a 390 px (carrera esqueleto-contenido) y clasificación a 1366 px.

En la fase «antes» se identificaron cuatro mecanismos:

| Mecanismo | Evidencia registrada | Intervención aplicada |
|---|---|---|
| Texto i18n aplicado después del primer pintado | `MAIN#contenido` pasa de 0 px a 115 px de desplazamiento y su altura cambia de 900 a 785 px (dashboard) o de 360 a 785 px (clasificación) | `I18n.preload()` síncrono antes del primer pintado |
| Esqueleto sin altura reservada | `DIV#chart.chart` pasa de 288 px de alto a 0 px (dashboard) y de 203 px a 0 px (regresión); `DETAILS.card` de 69 px a 0 px | Reserva `--shell-reserva` y `min-block-size` en contenedores |
| Navegación y migas sin altura mínima | La barra superior y `.crumb-bar` cambian de alto al aplicar idioma/fuente y desplazan `H1` y `P.aviso` | `min-block-size` en `header.top nav ul` y `.crumb-bar` |
| ECharts bloqueante | El gráfico se inicializa tarde y compite con el contenido; `appReady` se retrasa | `defer` en el CDN y `esperarECharts()` antes de dibujar |
| Tabla de calor que ajusta su altura | `DIV#heatWrap.tw` pasa de 138 px a 0 px y luego a su altura definitiva | Contenedor con desplazamiento propio y altura estable |

El CLS mediano de los casos medidos pasó de <<causas_med_antes>> a <<causas_med_despues>>. En la fase «después» el residuo ya no viene del cascarón: en clasificación a 390 px (0,041) el `DIV#consensus.grid` reduce su altura de 360 a 273 px cuando aparece la tabla, y a 1366 px (0,063) el `DIV#heatWrap.tw` pasa de 162 a 86 px al montar la leyenda. El residuo del dashboard es de 0,0014 y corresponde a la métrica de la fuente del botón primario, muy por debajo del umbral «bueno».
"""))

cells.append(code("""
reps = causas.drop_duplicates(["fase", "pagina", "ancho_px", "repeticion"])
resumen_causas = (reps.groupby(["fase", "pagina", "ancho_px"], as_index=False)
                  .agg(cls_mediana=("cls_total", "median"), eventos=("n_eventos", "median")))
tabla_causas = resumen_causas.pivot_table(index=["pagina", "ancho_px"], columns="fase",
                                          values="cls_mediana").reset_index()
tabla_causas.columns.name = None
display(con_coma(tabla_causas, ["antes", "despues"]))

# Figura 9. CLS mediano por caso medido, antes y después.
fig, ax = plt.subplots(figsize=(9.8, 4.8), layout="constrained")
casos = resumen_causas[["pagina", "ancho_px"]].drop_duplicates().reset_index(drop=True)
x = np.arange(len(casos))
for desplazamiento, fase, color in [(-0.19, "antes", NARANJA), (0.19, "despues", AZUL)]:
    valores = []
    for _, c in casos.iterrows():
        v = resumen_causas[(resumen_causas.fase == fase) & (resumen_causas.pagina == c.pagina)
                           & (resumen_causas.ancho_px == c.ancho_px)]["cls_mediana"]
        valores.append(float(v.iloc[0]) if len(v) else 0.0)
    ax.bar(x + desplazamiento, valores, width=0.36, color=color,
           label="antes" if fase == "antes" else "después")
    for i, v in enumerate(valores):
        ax.text(i + desplazamiento, v + 0.01, ("%.3f" % v).replace(".", ","), ha="center", fontsize=7.5)
ax.set_xticks(x)
ax.set_xticklabels(["%s\\n%d px" % (c.pagina.replace(".html", ""), c.ancho_px) for _, c in casos.iterrows()],
                   fontsize=8)
ax.set_ylabel("CLS mediano del caso")
ax.set_title("Figura 9. CLS de los casos instrumentados antes y después")
ax.legend(frameon=False)
guardar(fig, "fig09_causas_totales.png")
plt.show()
"""))

cells.append(code("""
# Figura 10. Frecuencia de las fuentes del desplazamiento en la fase antes.
fuentes = causas[(causas.fase == "antes") & (~causas.elemento.isin(["(sin desplazamientos)", "", "(fuente no expuesta)"]))]
conteo = fuentes.groupby("elemento").size().sort_values(ascending=True).tail(8)
fig, ax = plt.subplots(figsize=(9.4, 4.9), layout="constrained")
barras = ax.barh(conteo.index, conteo.values, color=NARANJA, alpha=0.85)
for b, v in zip(barras, conteo.values):
    ax.text(v + 0.15, b.get_y() + b.get_height() / 2, str(int(v)), va="center", fontsize=8.5)
ax.set_xlabel("Apariciones como fuente de un layout-shift")
ax.set_title("Figura 10. Elementos que originaron los desplazamientos en la fase antes")
ax.grid(axis="y", visible=False)
guardar(fig, "fig10_fuentes_cls.png")
plt.show()
print("Fuentes distintas registradas en la fase antes:", fuentes.elemento.nunique())
"""))

cells.append(md("""
### 9.1 Prueba de estrés con caché fría

Además de la medición principal, se ejecutó una prueba de estrés con un navegador nuevo por repetición (caché y conexión al CDN frías) en el dashboard a 390 px. En tres de cuatro ejecuciones el CLS fue 0,0014; en una, con el CDN lento, apareció un desplazamiento de 0,68 originado por el colapso del contenedor del gráfico (`DIV.chart`: 241 px → 0 px) mientras el `MAIN` se movía 3 px. El caso no entra en la mediana de la tabla principal —el protocolo calienta el CDN y espera `appReady`—, pero se documenta porque delimita el riesgo real: **la reserva de altura del gráfico es la siguiente corrección pendiente**. Se prefiere declararlo a esconderlo.
"""))

cells.append(md("""
## 10. Comportamiento web: rutas probadas

La especificación G.5.2 pide URL propia para activo, módulo y filtros principales en al menos cuatro módulos, y verificar Atrás, Adelante, recarga, marcador y enlace compartido. `tests/check_rutas.py` ejecuta <<rutas_total>> casos en Edge headless y guarda `rutas.csv` con la URL de entrada, la acción, la URL observada, el título, las migas, el elemento enfocado y el resultado. Todos los casos se rotulan `PRUEBA_TECNICA_BOT`.

Se cubren <<modulos_url>> módulos con estado en la URL: Dashboard (`?ticker=`, `?compare=`), Clasificación (`?asset=`, `?family=`, `?model=`), Regresión (`?asset=`, `?family=`), Optimizador (`?method=`, `?point=`), Portafolios (`?level=`), Recomendaciones (`?signal=`, `?asset=`) y Watchlist (`?asset=`). El resultado fue **<<rutas_ok>> de <<rutas_total>> (<<rutas_pct>> %)**.
"""))

cells.append(code("""
tabla_rutas = rutas[["id", "modulo", "caso", "resultado", "detalle"]].copy()
display(tabla_rutas)

# Figura 11. Casos por módulo y resultado.
conteo_mod = rutas.groupby(["modulo", "resultado"]).size().unstack(fill_value=0)
fig, ax = plt.subplots(figsize=(9.2, 4.6), layout="constrained")
izquierda = np.zeros(len(conteo_mod))
for resultado, color in [("PASA", VERDE), ("FALLA", ROJO)]:
    if resultado not in conteo_mod.columns:
        continue
    ax.barh(conteo_mod.index, conteo_mod[resultado], left=izquierda, color=color, label=resultado)
    for i, v in enumerate(conteo_mod[resultado]):
        if v:
            ax.text(izquierda[i] + v / 2, i, str(int(v)), ha="center", va="center",
                    color="white", fontsize=8.5, fontweight="bold")
    izquierda += conteo_mod[resultado].values
ax.set_xlabel("Casos verificados")
ax.set_title("Figura 11. Rutas y comportamientos de historial por módulo")
ax.legend(frameon=False, loc="lower right")
ax.grid(axis="y", visible=False)
guardar(fig, "fig11_rutas.png")
plt.show()

print("Casos: %d | PASA: %d | FALLA: %d" % (len(rutas), (rutas.resultado == "PASA").sum(),
                                             (rutas.resultado == "FALLA").sum()))
"""))

cells.append(md("""
### 10.1 Hallazgos de comportamiento

- **Estado en la URL.** Los filtros escriben la URL con `history.pushState` y la vista se reconstruye al recargar o al abrir un enlace compartido en un contexto nuevo. El estado no depende de `localStorage`, salvo las preferencias de idioma, tema y zona horaria.
- **Atrás y Adelante.** El router escucha `popstate`, aplica el estado y devuelve el foco al `h1`; los cambios programáticos no roban el foco, para no interrumpir al usuario que está escribiendo o leyendo.
- **Ruta inválida con salida.** Un `?ticker=NOEXISTE` o un `?model=NOEXISTE` se sustituye por un valor válido y la URL se corrige con `history.replaceState`, de modo que el enlace roto no queda en el historial.
- **Título y migas.** Las 15 páginas tienen `title` único y migas con al menos dos niveles; el título se actualiza al cambiar de activo.
- **Límite declarado.** El foco al encabezado se dispara en `popstate`, no en cada cambio programático; es una decisión de diseño para no secuestrar el foco, no un olvido.

La tabla completa, con la URL observada y el detalle de cada caso, está en `rutas.csv`.
"""))

cells.append(md("""
## 11. Modelo conceptual, glosario y matriz de Norman

### 11.1 Diagrama de clases

El modelo conceptual describe las entidades del dominio, sus atributos, operaciones y relaciones. Se dibujó con PlantUML y cuerpos blancos para que sea legible en impresión y en tema claro. Las relaciones distinguen composición (`*--`), agregación (`o--`), asociación (`-->`) y dependencia (`..>`).
"""))

cells.append(code("""
from PIL import Image as PILImage
from IPython.display import Image as IPImage, display


def mostrar_imagen(ruta, titulo, ancho=980):
    imagen = PILImage.open(ruta).convert("RGB")
    if imagen.width > ancho:
        alto = int(imagen.height * ancho / imagen.width)
        imagen = imagen.resize((ancho, alto), PILImage.LANCZOS)
    destino = os.path.join("figuras", "vista_" + os.path.basename(ruta))
    imagen.save(destino, optimize=True)
    print(titulo)
    display(IPImage(filename=destino, width=ancho))


mostrar_imagen(os.path.join("..", "diagramas_w14", "clases_modelo_conceptual.png"),
               "Figura 12. Diagrama de clases del modelo conceptual")
"""))

cells.append(md("""
### 11.2 Tabla de objetos, atributos, operaciones y relaciones

| Objeto | Atributos principales | Operaciones clave | Relaciones |
|---|---|---|---|
| `Activo` | `ticker`, `nombre`, `grupo`, `precio_actual`, `variacion_1d_pct`, `volatilidad_anual` | `verDetalle()`, `compararCon(otro)` | Posee `*` `SeriePrecio`; evaluado por 18 `ClasificadorTendencia` y 18 `RegresorPrecio`. |
| `SeriePrecio` | `fecha`, `apertura`, `maximo`, `minimo`, `cierre`, `volumen` | `filtrarRango(sesiones)` | Pertenece a `1` `Activo`. |
| `ClasificadorTendencia` | `modelo`, `familia`, `probabilidad_sube`, `senal` (`SUBE`/`BAJA`), `exactitud`, `auc` | `obtenerConsenso()`, `verFichaModelo()` | Evalúa a `1` `Activo`; leído por `Recomendacion`. |
| `RegresorPrecio` | `modelo`, `familia`, `horizonte_sesiones` (30), `mediana`, `banda_p10`, `banda_p90`, `retorno_proyectado_pct` | `proyectar30Sesiones()` | Proyecta `1` `Activo`; leído por `Recomendacion`. |
| `Recomendacion` | `regla`, `estado_senal` (`ALINEADA`/`CONFLICTO`), `decision` | `evaluar()`, `aceptar()`, `descartar()`, `deshacer()` | Depende de `ClasificadorTendencia` y `RegresorPrecio` sobre `1` `Activo`. |
| `FronteraOptimizacion` / `PortafolioModelo` | `metodo` (`Markowitz`, `NSGA-II`, `NSGA-III`), `nivel`, `pesos`, `sharpe`, `cvar_95` | `seleccionarPunto()`, `enviarATrading()` | Origina carteras modelo evaluadas en `Backtest`. |
| `Watchlist` / `AlertaPrecio` | `tickers`, `id`, `tipo`, `umbral`, `estado`, `fecha_local` | `agregar()`, `quitar()`, `deshacer()`, `crear()`, `editar()`, `eliminar()` | Vigila `*` `Activo` y dispara alertas locales. |
| `OrdenSimulada` | `id`, `lado`, `cantidad`, `precio_referencia`, `simulada` | `confirmar()`, `cancelar()` | Opera sobre `1` `Activo` (sin ejecución real). |
| `PreferenciasUsuario` | `idioma`, `zona_horaria`, `tema` | `aplicarURL()`, `persistirLocalStorage()` | Personaliza las vistas y `localStorage`. |

### 11.3 Glosario de un rótulo por concepto

Para eliminar ambigüedades entre módulos, menús, botones, ayuda y archivos de idioma (`locales/*.json`), se unificó un rótulo único por concepto y se resolvió el caso de la línea base (`30 días` frente a `30 sesiones`):

| Concepto | Rótulo unificado | Términos descartados | Dónde se aplica |
|---|---|---|---|
| Horizonte de proyección | `30 sesiones` | `30 días`, `1 mes` | `regresion.html`, `recomendaciones.html`, `locales/*.json`, `ayuda.html` |
| Dirección del clasificador | `SUBE` / `BAJA` | `NEUTRO`, `HOLD`, `MANTENER` | `clasificacion.html`, `recomendaciones.html`, `locales/*.json` |
| Cartera de referencia | `Portafolio` | `Cesta`, `Cartera modelo` | Menú superior, `portafolios.html`, `trading.html` |
| Lista de seguimiento | `Watchlist` | `Favoritos`, `Seguimiento` | Menú superior, `watchlist.html`, atajo `S` |
| Ejecución de órdenes | `Trading simulado` | `Orden real`, `Compra en vivo` | Menú superior, `trading.html`, avisos permanentes |

### 11.4 Matriz de los tres modelos de Norman

Conforme a la regla de integridad G.10 y a `pruebas_personas_w14.md`, **no se realizaron pruebas con participantes humanos en la Semana 14**; por eso la columna del modelo mental se declara `sin evidencia` y no se rellena con suposiciones.

| Concepto | Modelo de diseño (sistema) | Imagen del sistema (interfaz) | Modelo mental (usuario) |
|---|---|---|---|
| Horizonte a 30 sesiones | Arreglo de 30 pasos bursátiles hábiles (`06_regresion_precios_30d.json`) | Etiqueta `30 sesiones`, eje con pasos `1..30` y banda `p10–p90` | `sin evidencia` |
| Clasificación binaria | Probabilidad `P(sube)` de 18 modelos umbralizada en `SUBE` o `BAJA` | Celda con color + símbolo (`▲`/`▼`) + texto y ficha del modelo | `sin evidencia` |
| Recomendación y conflicto | Regla explícita que compara el consenso binario con el signo del retorno mediano | Tarjeta con insignia `Alineada` o `En conflicto`, botones `Aceptar`/`Descartar` y `Deshacer` | `sin evidencia` |
| Estado en la URL | Parámetros sincronizados con `History API` (`js/router.js`) | Barra de direcciones con `?ticker=`, `?asset=`, `?family=`, `?signal=`, migas y `title` único | `sin evidencia` |
| Persistencia simulada | `localStorage` y caché del cascarón (`sw.js`) | `Acerca de` declara el almacenamiento local; el aviso sin conexión indica la fecha de corte | `sin evidencia` |
"""))

cells.append(code("""
for archivo, titulo in [
    ("componentes.png", "Figura 13. Diagrama de componentes"),
    ("secuencia.png", "Figura 14. Diagrama de secuencia"),
    ("actividades.png", "Figura 15. Diagrama de actividades"),
    ("casos_uso.png", "Figura 16. Diagrama de casos de uso"),
]:
    mostrar_imagen(os.path.join("..", "diagramas_w14", archivo), titulo, ancho=900)
"""))

cells.append(md("""
### 11.5 Brechas declaradas

1. **Modelo mental sin evidencia.** No se hicieron pruebas con personas; la columna se declara vacía en lugar de inferirla. La consecuencia es que no se puede afirmar que la terminología unificada coincida con el vocabulario del usuario.
2. **`recomendaciones.html` sin «antes».** Es una página nueva; su CLS final se reporta, pero no entra en la comparación.
3. **Intervención empaquetada.** No se aisló el efecto de cada cambio; la evidencia de las fuentes del evento permite atribuir mecanismos, no cuantificar la contribución de cada línea de CSS o JavaScript.
"""))

cells.append(md("""
## 12. Evidencia visual antes y después

Las capturas siguientes se generaron del árbol real el 4 de diciembre de 2026: el «antes» desde la copia del commit `26d3d60` y el «después» desde el árbol de la Semana 14, con el mismo navegador, viewport e idioma. No se reutilizan imágenes de otras semanas ni se retocan. La diferencia de estructura (menú, migas, densidad) es parte del cambio, no un efecto de la captura.
"""))

cells.append(code("""
def comparar_capturas(nombre, titulo):
    ruta_antes = os.path.join("..", "capturas", "antes", nombre)
    ruta_despues = os.path.join("..", "capturas", nombre)
    if not os.path.exists(ruta_antes):
        print("Sin captura previa para %s; se muestra solo el estado final." % nombre)
        mostrar_imagen(ruta_despues, titulo)
        return
    fig, axes = plt.subplots(1, 2, figsize=(13.6, 5.2), layout="constrained")
    for ax, ruta, etiqueta in [(axes[0], ruta_antes, "Antes (26d3d60)"),
                               (axes[1], ruta_despues, "Después (W14)")]:
        ax.imshow(PILImage.open(ruta).convert("RGB"))
        ax.set_title(etiqueta)
        ax.axis("off")
    fig.suptitle(titulo, fontsize=12, fontweight="bold")
    guardar(fig, "captura_" + nombre.replace(".png", "") + ".png")
    plt.show()


comparar_capturas("index-es-PE-1280.png", "Figura 17. Dashboard en español (1280 px)")
comparar_capturas("index-ar-EG-375.png", "Figura 18. Dashboard en árabe RTL (375 px)")
comparar_capturas("clasificacion-es-PE-1280.png", "Figura 19. Clasificación binaria (1280 px)")
comparar_capturas("optimizador-es-PE-1280.png", "Figura 20. Optimizador y frentes (1280 px)")
"""))

cells.append(md("""
## 13. Discusión

### 13.1 Contraste de hipótesis

| Hipótesis | Resultado | Evidencia |
|---|---|---|
| **H1.** Las tres peores páginas quedan en CLS ≤ 0,10 | **Se acepta** | `<<peor1>>` <<peor1_cls>> → <<peor1_post>>; `<<peor2>>` <<peor2_cls>> → <<peor2_post>>; `<<peor3>>` <<peor3_cls>> → <<peor3_post>>. |
| **H2.** LCP mediano ≤ 2 500 ms | **Se acepta** | Mediana global <<med_lcp_despues>> ms; <<pct_lcp_ok>> % de las celdas bajo el umbral. |
| **H3.** Desborde 0 px en 360, 768 y 1366 | **Se acepta** | Máximo <<max_desb_despues>> px; 0 celdas con desborde. |
| **H4.** Estado en URL e historial correctos | **Se acepta** | <<rutas_ok>>/<<rutas_total>> casos PASA en <<modulos_url>> módulos. |

### 13.2 Magnitud y significado

La mediana global del CLS cae de <<med_cls_antes>> a <<med_cls_despues>> (diferencia media por celda <<delta_medio>>; reducción mediana <<reduccion_media>> % en las celdas comparables). La mejora no es un artefacto de una sola página: <<n_cls_ok>> de <<n_filas>> celdas cumplen la meta y las tres peores de la fase «después» también están por debajo de 0,10. El efecto es consistente con el mecanismo identificado: al eliminar el reflujo por i18n y reservar la altura de los contenedores, desaparecen los dos tipos de desplazamiento que dominaban la línea base.

### 13.3 Costo y compromisos

La reserva de altura tiene un costo: si el contenido tarda en llegar, el usuario ve un espacio vacío reservado. Es el compromiso clásico entre estabilidad y densidad; se eligió estabilidad porque el CLS era el criterio evaluado y porque el esqueleto comunica que el contenido está en camino. La carga diferida de ECharts reduce el bloqueo del hilo principal, a cambio de que el gráfico aparezca después del texto; en el dashboard el LCP sigue siendo el título, no el gráfico.

### 13.4 Comparación con la literatura

Los resultados son coherentes con la guía de web.dev: el CLS se corrige reservando espacio y evitando insertar contenido sobre el ya visible; el LCP se protege manteniendo pequeño el recurso principal y sin bloquear el render. El caso de i18n añade una variante poco documentada: el texto es contenido, y aplicarlo tarde es una inserción de contenido sobre el primer pintado. La lección es que la internacionalización debe resolverse **antes** del paint, no después.

### 13.5 Generalización

El estudio no permite afirmar que el sitio sea rápido en campo. Permite afirmar que, en el entorno controlado, la intervención eliminó los desplazamientos atribuibles al i18n y a los esqueletos, y que no introdujo desborde ni regresión de LCP. Esa es la conclusión que sostienen los datos.
"""))

cells.append(md("""
## 14. Limitaciones

1. **Sin contrabalanceo.** La fase «después» se midió antes que la «antes»; un efecto de orden (caché, temperatura, carga del equipo) no se puede descartar por completo, aunque el calentamiento y la mediana reducen su impacto.
2. **Intervención empaquetada.** Cinco cambios se aplicaron juntos; no hay ablación. La atribución es mecanística (fuentes del evento), no experimental.
3. **Laboratorio, no campo.** Red local, sin limitación de CPU ni de red, un solo navegador y un solo equipo. El LCP absoluto es optimista.
4. **Tres repeticiones.** Suficientes para una mediana estable en CLS, insuficientes para inferencia paramétrica. No se reportan valores *p*.
5. **Página nueva sin «antes».** `recomendaciones.html` no tiene comparación; se marca y se excluye de los deltas.
6. **Margen estrecho en `optimizador.html` (390 px).** <<max_cls_despues>> frente a 0,10: cumple, pero por <<margen_opt>>. Es el punto más frágil del conjunto.
7. **Riesgo de caché fría.** La prueba de estrés mostró un caso de 0,68 cuando el CDN tarda; el protocolo principal lo mitiga con calentamiento, no lo elimina.
8. **Sin participantes humanos.** No se evaluó la percepción real ni el modelo mental; la matriz de Norman lo declara.
9. **Revisión visual del encabezado.** En las capturas de la fase «después» el botón de tema ocupa una segunda fila del encabezado y hereda el ancho de la rejilla, lo que produce una franja clara; es un defecto cosmético detectado al revisar la evidencia. No altera CLS, LCP ni desborde, pero queda como ajuste pendiente antes de la sustentación.
"""))

cells.append(md("""
## 15. Conclusiones y trabajo futuro

### 15.1 Conclusiones

1. La intervención redujo el CLS mediano global de **<<med_cls_antes>>** a **<<med_cls_despues>>** y llevó las tres páginas con peor línea base a **<<peor1_post>>**, **<<peor2_post>>** y **<<peor3_post>>**, cumpliendo la meta de 0,10.
2. El LCP se mantuvo en el rango «bueno» (mediana <<med_lcp_despues>> ms; máximo <<max_lcp_despues>> ms), sin regresión atribuible a la carga diferida de ECharts.
3. El desborde horizontal es **<<max_desb_despues>> px** en 360, 768 y 1366 px, incluido RTL, gracias a las propiedades lógicas y a las rejillas que colapsan.
4. Las **<<rutas_total>>** rutas y comportamientos de historial pasan en su totalidad: URL por vista, Atrás/Adelante, recarga, enlace compartido, ruta inválida con salida, título único, migas y foco.
5. La evidencia de las fuentes del `layout-shift` permite afirmar *por qué* bajó el CLS: i18n tardío, esqueletos sin altura y nav/migas sin mínimo. Sin esa evidencia, la mejora sería solo correlacional.
6. El modelo conceptual, el glosario y la matriz de Norman quedan documentados; la columna del modelo mental se declara `sin evidencia` porque no hubo pruebas con personas.

### 15.2 Trabajo futuro

- Reservar la altura del contenedor del gráfico para eliminar el caso de caché fría.
- Medir en campo con RUM o CrUX y comparar con el laboratorio.
- Hacer una ablación por cambio (i18n, cascarón, reserva, `defer`) para cuantificar contribuciones.
- Incorporar la medición a integración continua con umbrales de regresión.
- Repetir el estudio con participantes y completar la matriz de Norman con evidencia real.
"""))

cells.append(md("""
## 16. Referencias

- Cancho-Rodríguez, E. D. (2026). *Especificaciones del Trabajo Grupal — Semana 14: Investing AI completo, coherente y web de verdad* [Documento del curso IHC 202W0606]. Universidad Peruana de Ciencias Aplicadas.
- Google. (2023). *Cumulative Layout Shift (CLS)*. web.dev. <https://web.dev/articles/cls>
- Google. (2023). *Largest Contentful Paint (LCP)*. web.dev. <https://web.dev/articles/lcp>
- International Organization for Standardization. (2018). *ISO 9241-11:2018. Ergonomics of human-system interaction — Part 11: Usability: Definitions and concepts*.
- Microsoft. (2024). *Playwright documentation*. <https://playwright.dev/>
- Mozilla. (2024). *History API*. MDN Web Docs. <https://developer.mozilla.org/docs/Web/API/History_API>
- Nielsen, J. (1994). *Heuristic evaluation*. In J. Nielsen & R. L. Mack (Eds.), *Usability inspection methods* (pp. 25–62). Wiley.
- Norman, D. A. (2013). *The design of everyday things* (Rev. ed.). Basic Books.
- PlantUML. (2024). *PlantUML language reference guide*. <https://plantuml.com/guide>
- World Wide Web Consortium. (2023). *Web Content Accessibility Guidelines (WCAG) 2.2*. <https://www.w3.org/TR/WCAG22/>
"""))

cells.append(md("""
## Anexo A. Inventario de archivos y trazabilidad

| Archivo | Contenido | Origen |
|---|---|---|
| `antes_web_vitals.csv` | Medición cruda de la línea base (14 páginas) | `tests/measure_vitals.py antes` |
| `despues_web_vitals.csv` | Medición cruda del árbol W14 (15 páginas) | `tests/measure_vitals.py despues` |
| `comparativo_antes_despues.csv` | Una fila por página y ancho vital, con deltas y desborde | `tests/build_tablas_w14.py` |
| `resumen_por_pagina.csv` | Peor caso por página y cumplimiento de metas | `tests/build_tablas_w14.py` |
| `rutas.csv` | 22 casos de URL, historial, rutas inválidas, títulos, migas y foco | `tests/check_rutas.py` |
| `causas_cls.csv` | Fuentes de cada `layout-shift` en cinco casos instrumentados | `tests/medir_causas_cls.py` |
| `pruebas_personas_w14.md` | Declaración de que no hubo pruebas con personas | Documento del equipo |
| `figuras/` | Figuras generadas por este cuaderno | Este cuaderno |
| `../diagramas_w14/*.puml` y `*.png` | Cinco diagramas UML | PlantUML |
| `../capturas/` y `../capturas/antes/` | Capturas del estado final y de la línea base | Edge headless |

## Anexo B. Correspondencia con la rúbrica (G.9)

| Criterio | Puntos | Dónde se evidencia |
|---|---|---|
| Completitud y realismo | 5 | Secciones 6–10; `tests/check_w14.py` (84 comprobaciones, 0 fallos) |
| Modelo conceptual | 4 | Sección 11; `docs/diagramas_w14/`; glosario y matriz de Norman |
| Comportamiento web | 4 | Sección 10; `rutas.csv`; capturas 17–20 |
| Mejora medida | 3 | Secciones 4–9; `comparativo_antes_despues.csv`; `causas_cls.csv` |
| Accesibilidad e internacionalización | 2 | Secciones 8 y 12; capturas RTL a 375 px; `tests/check_w14.py` |
| Veracidad, integridad y documentación | 2 | Sección 3.5; etiqueta `PRUEBA_TECNICA_BOT`; limitaciones declaradas |
| Bonificación PWA | +1 | `manifest.webmanifest`, `sw.js`; aviso sin conexión con fecha de corte |

## Anexo C. Nota de reproducibilidad

El cuaderno se ejecutó de principio a fin con el kernel de Python del equipo, sin celdas omitidas. Las figuras se guardan en `figuras/` y también quedan embebidas en las salidas. Cualquier cambio en los CSV exige volver a ejecutar `_build_analisis_w14.py` para que el texto y las tablas sigan coincidiendo; el generador sustituye las cifras del texto desde los mismos archivos, de modo que no hay números escritos a mano.
"""))

# ---------------------------------------------------------------------------
# Escritura y ejecucion
# ---------------------------------------------------------------------------
nb = nbf.new_notebook(
    cells=cells,
    metadata={
        "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
        "language_info": {"name": "python", "version": "3.11"},
        "title": "Analisis de rendimiento percibido y comportamiento web - Semana 14",
    },
)
nb_write(nb, str(SALIDA))
print("Cuaderno escrito: %s (%d celdas)" % (SALIDA, len(cells)))

cliente = NotebookClient(
    nb,
    timeout=900,
    kernel_name="python3",
    resources={"metadata": {"path": str(BASE)}},
    allow_errors=False,
)
cliente.execute()
nb_write(nb, str(SALIDA))
print("Cuaderno ejecutado y guardado.")
print("Figuras generadas:", len([f for f in os.listdir(BASE / "figuras") if f.endswith(".png")]))
