# -*- coding: utf-8 -*-
"""Construye las tablas antes/despues de la Semana 14 a partir de las mediciones crudas.

Entradas (las genera tests/measure_vitals.py):
  docs/anteriores/mediciones_w14/antes_web_vitals.csv
  docs/anteriores/mediciones_w14/despues_web_vitals.csv

Salidas:
  docs/anteriores/mediciones_w14/comparativo_antes_despues.csv  (una fila por pagina y ancho vital)
  docs/anteriores/mediciones_w14/resumen_por_pagina.csv          (una fila por pagina)

Reglas de integridad:
  - Solo se usan filas sin error y con CLS/LCP numericos.
  - La metrica de cada pagina y ancho es la MEDIANA de sus repeticiones validas.
  - Una pagina sin medicion previa (p. ej. recomendaciones.html, creada en la W14)
    deja la columna "antes" vacia y se marca nueva=SI; nunca se rellena con cero.
  - El desborde se mide en 360, 768 y 1366 px; se conserva el maximo observado.

Uso: python tests/build_tablas_w14.py
"""

import os
import sys

import pandas as pd

BASE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                    "docs", "rendimiento", "w14")
FASES = ["antes", "despues"]
ANCHOS_VITALES = [390, 1366]
ANCHOS_DESBORDE = [360, 768, 1366]
COLUMNAS_NUM = ["cls", "lcp_ms", "desborde_px", "app_ready_ms", "repeticion", "intento", "ancho_px"]


def cargar(fase):
    """Lee el CSV de una fase y normaliza tipos y errores."""
    ruta = os.path.join(BASE, fase + "_web_vitals.csv")
    if not os.path.exists(ruta):
        sys.exit("Falta el archivo de mediciones: " + ruta)
    df = pd.read_csv(ruta, encoding="utf-8-sig")
    for col in COLUMNAS_NUM:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce")
    if "error" not in df.columns:
        df["error"] = ""
    df["error"] = df["error"].fillna("").astype(str).str.strip()
    if "intento" not in df.columns:
        df["intento"] = 1
    if "app_ready_ms" not in df.columns:
        df["app_ready_ms"] = pd.NA
    if "elemento_lcp" not in df.columns:
        df["elemento_lcp"] = ""
    df["elemento_lcp"] = df["elemento_lcp"].fillna("").astype(str)
    return df


def mediana_vitales(df, fase):
    """Mediana de CLS y LCP por pagina y ancho, solo con repeticiones validas."""
    validas = df[(df["etiqueta"] == fase) & (df["error"] == "") & df["cls"].notna()].copy()
    if validas.empty:
        return pd.DataFrame(columns=["pagina", "ancho_px", "cls", "lcp", "n", "app", "reintentos"])
    tabla = (validas.groupby(["pagina", "ancho_px"], dropna=False)
             .agg(cls=("cls", "median"),
                  lcp=("lcp_ms", "median"),
                  n=("cls", "size"),
                  app=("app_ready_ms", "median"),
                  reintentos=("intento", lambda s: int((s.fillna(1) > 1).sum())))
             .reset_index())
    return tabla


def desborde(df, fase):
    """Maximo desborde observado por pagina y ancho de prueba."""
    filas = df[(df["etiqueta"] == fase + "-desborde") & (df["error"] == "")]
    salida = {}
    for _, r in filas.iterrows():
        clave = (r["pagina"], int(r["ancho_px"]))
        valor = 0 if pd.isna(r["desborde_px"]) else int(r["desborde_px"])
        salida[clave] = max(salida.get(clave, 0), valor)
    return salida


def fmt(valor, decimales):
    if valor is None or valor == "" or pd.isna(valor):
        return ""
    return ("%." + str(decimales) + "f") % float(valor)


def main():
    datos = {fase: cargar(fase) for fase in FASES}
    vitales = {fase: mediana_vitales(datos[fase], fase) for fase in FASES}
    desbordes = {fase: desborde(datos[fase], fase) for fase in FASES}

    paginas = sorted(set(vitales["despues"]["pagina"]) | set(vitales["antes"]["pagina"]))
    if not paginas:
        sys.exit("No hay mediciones validas para construir las tablas.")

    indice_antes = vitales["antes"].set_index(["pagina", "ancho_px"])
    indice_despues = vitales["despues"].set_index(["pagina", "ancho_px"])
    paginas_antes = set(vitales["antes"]["pagina"])

    filas = []
    for pagina in paginas:
        for ancho in ANCHOS_VITALES:
            a = indice_antes.loc[(pagina, ancho)] if (pagina, ancho) in indice_antes.index else None
            d = indice_despues.loc[(pagina, ancho)] if (pagina, ancho) in indice_despues.index else None

            cls_antes = None if a is None else a["cls"]
            cls_despues = None if d is None else d["cls"]
            lcp_antes = None if a is None else a["lcp"]
            lcp_despues = None if d is None else d["lcp"]

            delta_cls = "" if (cls_antes is None or cls_despues is None) else cls_despues - cls_antes
            mejora = ""
            if cls_antes not in (None, 0) and cls_despues is not None:
                mejora = round((cls_antes - cls_despues) / cls_antes * 100, 1)

            fila = {
                "pagina": pagina,
                "ancho_px": ancho,
                "cls_antes": fmt(cls_antes, 4),
                "cls_despues": fmt(cls_despues, 4),
                "delta_cls": fmt(delta_cls, 4),
                "mejora_cls_pct": "" if mejora == "" else mejora,
                "lcp_antes_ms": "" if lcp_antes is None or pd.isna(lcp_antes) else int(round(lcp_antes)),
                "lcp_despues_ms": "" if lcp_despues is None or pd.isna(lcp_despues) else int(round(lcp_despues)),
            }
            for ancho_desborde in ANCHOS_DESBORDE:
                fila["desborde_%d_antes_px" % ancho_desborde] = desbordes["antes"].get((pagina, ancho_desborde), "")
                fila["desborde_%d_despues_px" % ancho_desborde] = desbordes["despues"].get((pagina, ancho_desborde), "")

            if cls_despues is None or pd.isna(cls_despues):
                fila["cumple_cls_0_10"] = "SIN DATO"
            else:
                fila["cumple_cls_0_10"] = "SI" if cls_despues <= 0.10 else "NO"
            if lcp_despues is None or pd.isna(lcp_despues):
                fila["cumple_lcp_2500"] = "SIN DATO"
            else:
                fila["cumple_lcp_2500"] = "SI" if lcp_despues <= 2500 else "NO"

            fila["rep_antes"] = "" if a is None else int(a["n"])
            fila["rep_despues"] = "" if d is None else int(d["n"])
            fila["nueva"] = "SI" if pagina not in paginas_antes else "NO"
            nota = []
            if pagina not in paginas_antes:
                nota.append("sin medicion previa: pagina creada en la W14")
            if a is None and pagina in paginas_antes:
                nota.append("sin repeticiones validas en la fase antes")
            if d is None:
                nota.append("sin repeticiones validas en la fase despues")
            fila["nota"] = "; ".join(nota)
            filas.append(fila)

    columnas = ["pagina", "ancho_px", "cls_antes", "cls_despues", "delta_cls", "mejora_cls_pct",
                "lcp_antes_ms", "lcp_despues_ms",
                "desborde_360_antes_px", "desborde_360_despues_px",
                "desborde_768_antes_px", "desborde_768_despues_px",
                "desborde_1366_antes_px", "desborde_1366_despues_px",
                "cumple_cls_0_10", "cumple_lcp_2500", "rep_antes", "rep_despues", "nueva", "nota"]
    comparativo = pd.DataFrame(filas, columns=columnas)
    salida_comp = os.path.join(BASE, "comparativo_antes_despues.csv")
    comparativo.to_csv(salida_comp, index=False, encoding="utf-8-sig")

    # Resumen por pagina: el peor caso entre anchos, que es el que exige la meta G.5.3.
    resumen = []
    for pagina in paginas:
        sub = comparativo[comparativo["pagina"] == pagina]
        cls_a = pd.to_numeric(sub["cls_antes"], errors="coerce")
        cls_d = pd.to_numeric(sub["cls_despues"], errors="coerce")
        lcp_a = pd.to_numeric(sub["lcp_antes_ms"], errors="coerce")
        lcp_d = pd.to_numeric(sub["lcp_despues_ms"], errors="coerce")
        desb_a = pd.to_numeric(sub[[c for c in sub.columns if c.startswith("desborde_") and c.endswith("_antes_px")]].stack(), errors="coerce")
        desb_d = pd.to_numeric(sub[[c for c in sub.columns if c.startswith("desborde_") and c.endswith("_despues_px")]].stack(), errors="coerce")
        fila = {
            "pagina": pagina,
            "cls_390_antes": fmt(cls_a[sub["ancho_px"] == 390].max(), 4),
            "cls_390_despues": fmt(cls_d[sub["ancho_px"] == 390].max(), 4),
            "cls_1366_antes": fmt(cls_a[sub["ancho_px"] == 1366].max(), 4),
            "cls_1366_despues": fmt(cls_d[sub["ancho_px"] == 1366].max(), 4),
            "cls_max_antes": fmt(cls_a.max(), 4),
            "cls_max_despues": fmt(cls_d.max(), 4),
            "lcp_max_antes_ms": "" if lcp_a.dropna().empty else int(round(lcp_a.max())),
            "lcp_max_despues_ms": "" if lcp_d.dropna().empty else int(round(lcp_d.max())),
            "desborde_max_antes_px": "" if desb_a.dropna().empty else int(desb_a.max()),
            "desborde_max_despues_px": "" if desb_d.dropna().empty else int(desb_d.max()),
            "cumple_cls_0_10": "SI" if (not cls_d.dropna().empty and cls_d.max() <= 0.10) else ("SIN DATO" if cls_d.dropna().empty else "NO"),
            "cumple_lcp_2500": "SI" if (not lcp_d.dropna().empty and lcp_d.max() <= 2500) else ("SIN DATO" if lcp_d.dropna().empty else "NO"),
            "nueva": "SI" if pagina not in paginas_antes else "NO",
        }
        resumen.append(fila)
    resumen = pd.DataFrame(resumen)
    salida_res = os.path.join(BASE, "resumen_por_pagina.csv")
    resumen.to_csv(salida_res, index=False, encoding="utf-8-sig")

    # Informe por consola para verificar de inmediato.
    validas = {fase: int(((datos[fase]["etiqueta"] == fase) & (datos[fase]["error"] == "") & datos[fase]["cls"].notna()).sum()) for fase in FASES}
    errores = {fase: int((datos[fase]["error"] != "").sum()) for fase in FASES}
    print("Filas crudas:", {f: len(datos[f]) for f in FASES})
    print("Repeticiones vitales validas:", validas, "| filas con error:", errores)
    print("Paginas:", len(paginas), "| nuevas sin 'antes':", [p for p in paginas if p not in paginas_antes])
    print("Mediana global CLS antes:", round(pd.to_numeric(comparativo["cls_antes"], errors="coerce").median(), 4),
          "| despues:", round(pd.to_numeric(comparativo["cls_despues"], errors="coerce").median(), 4))
    print("Maximo CLS despues:", round(pd.to_numeric(comparativo["cls_despues"], errors="coerce").max(), 4),
          "| filas que cumplen <= 0,10:", int((comparativo["cumple_cls_0_10"] == "SI").sum()), "de", len(comparativo))
    print("Maximo desborde despues:", pd.to_numeric(
        comparativo[[c for c in comparativo.columns if c.startswith("desborde_") and c.endswith("_despues_px")]].stack(),
        errors="coerce").max())
    print("Archivos:", salida_comp, "|", salida_res)


if __name__ == "__main__":
    main()
