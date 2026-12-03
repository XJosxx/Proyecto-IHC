# Genera docs/informe_final.html a partir de docs/informe_final.md.
# Subconjunto de Markdown soportado: # / ## / ###, párrafos, listas, tablas,
# imágenes con pie, negrita, código en línea, enlaces y la marca \pagebreak.
# La conversión a DOCX y PDF se hace después con Microsoft Word (ver README del informe).

import html
import os
import re
import sys

BASE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(BASE, "informe_final.md")
OUT = os.path.join(BASE, "informe_final.html")


def inline(texto):
    """Aplica formato en línea sobre texto ya escapado."""
    texto = html.escape(texto)
    texto = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", texto)
    texto = re.sub(r"`(.+?)`", r'<span class="code">\1</span>', texto)
    texto = re.sub(
        r"\[([^\]]+)\]\(([^)]+)\)",
        r'<a href="\2">\1</a>',
        texto,
    )
    return texto


def main():
    with open(SRC, encoding="utf-8") as fh:
        lineas = fh.read().splitlines()

    # Separar portada (antes del primer \pagebreak) y cuerpo
    try:
        corte = lineas.index("\\pagebreak")
    except ValueError:
        corte = 0
    portada, cuerpo = lineas[:corte], lineas[corte + 1:]

    partes = []

    # ---------- Portada ----------
    partes.append('<div class="cover">')
    for linea in portada:
        t = linea.strip()
        if not t:
            continue
        if t.startswith("# "):
            partes.append('<p class="cover-title">%s</p>' % inline(t[2:]))
        elif t.startswith("## "):
            partes.append('<p class="cover-sub">%s</p>' % inline(t[3:]))
        else:
            partes.append('<p class="cover-meta">%s</p>' % inline(t))
    partes.append("</div>")
    partes.append('<div style="page-break-before:always"></div>')

    # ---------- Cuerpo ----------
    i = 0
    en_lista = None  # "ul" u "ol"
    en_tabla = False

    def cerrar_lista():
        nonlocal en_lista
        if en_lista:
            partes.append("</%s>" % en_lista)
            en_lista = None

    def cerrar_tabla():
        nonlocal en_tabla
        if en_tabla:
            partes.append("</table></div>")
            en_tabla = False

    while i < len(cuerpo):
        linea = cuerpo[i]
        t = linea.strip()

        if not t:
            cerrar_lista()
            cerrar_tabla()
            i += 1
            continue

        if t == "\\pagebreak":
            cerrar_lista()
            cerrar_tabla()
            partes.append('<div style="page-break-before:always"></div>')
            i += 1
            continue

        if t == "[[TOC]]":
            cerrar_lista()
            cerrar_tabla()
            partes.append("<p>[[TOC]]</p>")
            i += 1
            continue

        # Imagen con pie
        m = re.match(r"!\[(.*?)\]\((.*?)\)", t)
        if m:
            cerrar_lista()
            cerrar_tabla()
            alt, ruta = m.group(1), m.group(2)
            # Ruta relativa: el HTML funciona sin depender de la ruta absoluta del equipo.
            partes.append(
                '<div class="figure"><img src="%s" alt="%s"/>'
                '<p class="caption">%s</p></div>'
                % (html.escape(ruta), html.escape(alt), inline(alt))
            )
            i += 1
            continue

        # Tabla
        if t.startswith("|"):
            if not en_tabla:
                cerrar_lista()
                partes.append('<div class="tablewrap"><table>')
                en_tabla = True
                cabecera = [c.strip() for c in t.strip("|").split("|")]
                partes.append("<thead><tr>" + "".join("<th>%s</th>" % inline(c) for c in cabecera) + "</tr></thead><tbody>")
                i += 1
                # Saltar la línea separadora |---|---|
                if i < len(cuerpo) and re.match(r"^\|[\s:\-|]+\|$", cuerpo[i].strip()):
                    i += 1
                continue
            celdas = [c.strip() for c in t.strip("|").split("|")]
            partes.append("<tr>" + "".join("<td>%s</td>" % inline(c) for c in celdas) + "</tr>")
            i += 1
            continue

        # Títulos
        if t.startswith("#### "):
            cerrar_lista(); cerrar_tabla()
            partes.append("<h4>%s</h4>" % inline(t[5:])); i += 1; continue
        if t.startswith("### "):
            cerrar_lista(); cerrar_tabla()
            partes.append("<h3>%s</h3>" % inline(t[4:])); i += 1; continue
        if t.startswith("## "):
            cerrar_lista(); cerrar_tabla()
            partes.append("<h2>%s</h2>" % inline(t[3:])); i += 1; continue
        if t.startswith("# "):
            cerrar_lista(); cerrar_tabla()
            partes.append("<h1>%s</h1>" % inline(t[2:])); i += 1; continue

        # Listas
        if t.startswith("- "):
            cerrar_tabla()
            if en_lista != "ul":
                cerrar_lista()
                partes.append("<ul>")
                en_lista = "ul"
            partes.append("<li>%s</li>" % inline(t[2:]))
            i += 1
            continue

        m = re.match(r"^\d+\.\s+(.*)$", t)
        if m:
            cerrar_tabla()
            if en_lista != "ol":
                cerrar_lista()
                partes.append("<ol>")
                en_lista = "ol"
            partes.append("<li>%s</li>" % inline(m.group(1)))
            i += 1
            continue

        if t.startswith("> "):
            cerrar_lista(); cerrar_tabla()
            partes.append('<p class="nota">%s</p>' % inline(t[2:])); i += 1; continue

        # Párrafo
        cerrar_lista(); cerrar_tabla()
        partes.append("<p>%s</p>" % inline(t))
        i += 1

    cerrar_lista()
    cerrar_tabla()

    estilos = """
    @page { size: A4; margin: 2.4cm 2.4cm 2.4cm 2.4cm; }
    body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; line-height: 1.45;
           color: #1a1a1a; margin: 0; }
    .cover { text-align: center; margin-top: 6cm; }
    .cover-title { font-size: 24pt; font-weight: bold; line-height: 1.2; margin: 0 0 18pt 0; }
    .cover-sub { font-size: 15pt; margin: 0 0 40pt 0; color: #444; }
    .cover-meta { font-size: 11pt; margin: 4pt 0; }
    h1 { font-size: 20pt; margin: 0 0 12pt 0; }
    h2 { font-size: 15pt; margin: 20pt 0 8pt 0; padding-bottom: 3pt;
         border-bottom: 1px solid #bbb; page-break-after: avoid; }
    h3 { font-size: 12.5pt; margin: 14pt 0 6pt 0; page-break-after: avoid; }
    h4 { font-size: 11.5pt; margin: 12pt 0 6pt 0; page-break-after: avoid; }
    p { text-align: justify; margin: 0 0 8pt 0; }
    ul, ol { margin: 0 0 10pt 0; padding-left: 20pt; }
    li { margin-bottom: 4pt; text-align: justify; }
    .code { font-family: Consolas, monospace; font-size: 9.5pt; background: #f2f2f2; }
    .tablewrap { margin: 8pt 0 12pt 0; }
    table { border-collapse: collapse; width: 100%; font-size: 9pt; }
    th, td { border: 1px solid #999; padding: 3pt 4pt; vertical-align: top; text-align: left; }
    th { background: #e8eef5; }
    .figure { margin: 10pt 0 14pt 0; page-break-inside: avoid; text-align: center; }
    .figure img { width: 100%; max-width: 16cm; }
    .caption { font-size: 9pt; font-style: italic; text-align: center; margin-top: 4pt; color: #333; }
    .nota { font-size: 10pt; font-style: italic; color: #444; }
    a { color: #0b57a4; }
    """

    documento = (
        '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">'
        "<title>Informe del proyecto — Semana 13</title>"
        "<style>%s</style></head><body>%s</body></html>"
        % (estilos, "\n".join(partes))
    )

    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write(documento)

    print("HTML generado:", OUT)
    print("Tamaño:", os.path.getsize(OUT), "bytes")


if __name__ == "__main__":
    sys.exit(main())
