# Genera docs/informe_final.docx a partir de docs/informe_final.md.
# Usa python-docx: portada, ├¡ndice actualizable, t├¡tulos, tablas, figuras y pie de p├ígina.
# El PDF se obtiene despu├⌐s con Word (docs/convertir_informe.ps1) o con Chrome.

import os
import re
import sys

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor
from PIL import Image

BASE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(BASE, "informe_final.md")
OUT = os.path.join(BASE, "informe_final.docx")

AZUL = RGBColor(0x1F, 0x3B, 0x57)


def quitar_marca(texto):
    """Devuelve el texto sin ** ni ` para el pie de figura."""
    return texto.replace("**", "").replace("`", "")


def agregar_runs(parrafo, texto, tam=None, negrita=False):
    """A├▒ade texto con **negrita** y `c├│digo` como runs separados."""
    for trozo in re.split(r"(\*\*.+?\*\*|`.+?`)", texto):
        if not trozo:
            continue
        if trozo.startswith("**") and trozo.endswith("**"):
            run = parrafo.add_run(trozo[2:-2])
            run.bold = True
        elif trozo.startswith("`") and trozo.endswith("`"):
            run = parrafo.add_run(trozo[1:-1])
            run.font.name = "Consolas"
            run.font.size = Pt((tam or 10.5) - 0.5)
        else:
            run = parrafo.add_run(trozo)
            if negrita:
                run.bold = True
        if tam:
            run.font.size = Pt(tam)


def sombrear_celda(celda, color="E8EEF5"):
    tcPr = celda._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:fill"), color)
    tcPr.append(shd)


def borde_inferior(parrafo):
    pPr = parrafo._p.get_or_add_pPr()
    pbdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), "4")
    bottom.set(qn("w:space"), "4")
    bottom.set(qn("w:color"), "BBBBBB")
    pbdr.append(bottom)
    pPr.append(pbdr)


def campo_toc(doc):
    parrafo = doc.add_paragraph()
    run = parrafo.add_run()
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    begin.set(qn("w:dirty"), "true")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = 'TOC \\o "1-1" \\h \\z \\u'
    sep = OxmlElement("w:fldChar")
    sep.set(qn("w:fldCharType"), "separate")
    texto = OxmlElement("w:t")
    texto.text = "├ìndice: actualice el campo en Word si no aparece (Ctrl+E, F9)."
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    for el in (begin, instr, sep, texto, end):
        run._r.append(el)


def numeracion_pie(section):
    pie = section.footer
    parrafo = pie.paragraphs[0]
    parrafo.alignment = WD_ALIGN_PARAGRAPH.CENTER
    fld = OxmlElement("w:fldSimple")
    fld.set(qn("w:instr"), " PAGE ")
    r = OxmlElement("w:r")
    t = OxmlElement("w:t")
    t.text = "1"
    r.append(t)
    fld.append(r)
    parrafo._p.append(fld)


def imagen(doc, ruta, ancho_cm):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after = Pt(2)
    p.add_run().add_picture(ruta, width=Cm(ancho_cm))
    return p


def main():
    with open(SRC, encoding="utf-8") as fh:
        lineas = fh.read().splitlines()

    try:
        corte = lineas.index("\\pagebreak")
    except ValueError:
        corte = 0
    portada, cuerpo = lineas[:corte], lineas[corte + 1:]

    doc = Document()

    # P├ígina A4 y m├írgenes
    section = doc.sections[0]
    section.page_width = Cm(21.0)
    section.page_height = Cm(29.7)
    section.top_margin = section.bottom_margin = Cm(2.4)
    section.left_margin = section.right_margin = Cm(2.4)
    numeracion_pie(section)

    # Estilos base
    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(11)
    normal.paragraph_format.line_spacing = 1.35
    normal.paragraph_format.space_after = Pt(6)
    normal.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

    for nivel, tam in ((1, 15), (2, 12.5)):
        st = doc.styles["Heading %d" % nivel]
        st.font.name = "Calibri"
        st.font.size = Pt(tam)
        st.font.bold = True
        st.font.color.rgb = AZUL
        st.paragraph_format.space_before = Pt(16 if nivel == 1 else 10)
        st.paragraph_format.space_after = Pt(6)
        st.paragraph_format.keep_with_next = True
        st.paragraph_format.line_spacing = 1.1

    # ---------------- Portada ----------------
    for _ in range(6):
        doc.add_paragraph()
    for linea in portada:
        t = linea.strip()
        if not t:
            continue
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(6)
        if t.startswith("# "):
            run = p.add_run(t[2:])
            run.bold = True
            run.font.size = Pt(24)
            run.font.color.rgb = AZUL
            p.paragraph_format.space_after = Pt(14)
        elif t.startswith("## "):
            run = p.add_run(t[3:])
            run.font.size = Pt(14)
            run.font.color.rgb = RGBColor(0x44, 0x44, 0x44)
            p.paragraph_format.space_after = Pt(30)
        else:
            run = p.add_run(t)
            run.font.size = Pt(11)
    doc.add_page_break()

    # ---------------- Cuerpo ----------------
    i = 0
    while i < len(cuerpo):
        t = cuerpo[i].strip()

        if not t:
            i += 1
            continue

        if t == "\\pagebreak":
            doc.add_page_break()
            i += 1
            continue

        if t == "[[TOC]]":
            campo_toc(doc)
            i += 1
            continue

        m = re.match(r"!\[(.*?)\]\((.*?)\)", t)
        if m:
            alt, ruta = m.group(1), m.group(2)
            absoluta = os.path.join(BASE, ruta)
            with Image.open(absoluta) as im:
                proporcion = im.width / float(im.height)
            ancho = 16.0 if proporcion >= 1.4 else 7.5
            imagen(doc, absoluta, ancho)
            pie = doc.add_paragraph()
            pie.alignment = WD_ALIGN_PARAGRAPH.CENTER
            pie.paragraph_format.space_after = Pt(12)
            run = pie.add_run(quitar_marca(alt))
            run.italic = True
            run.font.size = Pt(9)
            run.font.color.rgb = RGBColor(0x33, 0x33, 0x33)
            i += 1
            continue

        if t.startswith("|"):
            filas = []
            while i < len(cuerpo) and cuerpo[i].strip().startswith("|"):
                fila = [c.strip() for c in cuerpo[i].strip().strip("|").split("|")]
                if not re.match(r"^[\s:\-|]+$", cuerpo[i].strip().strip("|")):
                    filas.append(fila)
                i += 1
            if not filas:
                continue
            tabla = doc.add_table(rows=len(filas), cols=len(filas[0]))
            tabla.style = "Table Grid"
            tabla.alignment = WD_TABLE_ALIGNMENT.CENTER
            for f, fila in enumerate(filas):
                for c, valor in enumerate(fila[: len(filas[0])]):
                    celda = tabla.cell(f, c)
                    celda.text = ""
                    parrafo = celda.paragraphs[0]
                    parrafo.paragraph_format.space_after = Pt(2)
                    parrafo.alignment = WD_ALIGN_PARAGRAPH.LEFT
                    agregar_runs(parrafo, valor, tam=9)
                    if f == 0:
                        sombrear_celda(celda)
                        for run in parrafo.runs:
                            run.bold = True
            doc.add_paragraph().paragraph_format.space_after = Pt(2)
            continue

        if t.startswith("### "):
            doc.add_heading(quitar_marca(t[4:]), level=2)
            i += 1
            continue

        if t.startswith("## "):
            h = doc.add_heading(quitar_marca(t[3:]), level=1)
            borde_inferior(h)
            i += 1
            continue

        if t.startswith("# "):
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            run = p.add_run(quitar_marca(t[2:]))
            run.bold = True
            run.font.size = Pt(18)
            run.font.color.rgb = AZUL
            p.paragraph_format.space_before = Pt(6)
            p.paragraph_format.space_after = Pt(10)
            i += 1
            continue

        if t.startswith("- "):
            p = doc.add_paragraph(style="List Bullet")
            agregar_runs(p, t[2:])
            p.paragraph_format.space_after = Pt(4)
            i += 1
            continue

        m = re.match(r"^\d+\.\s+(.*)$", t)
        if m:
            p = doc.add_paragraph(style="List Number")
            agregar_runs(p, m.group(1))
            p.paragraph_format.space_after = Pt(4)
            i += 1
            continue

        if t.startswith("> "):
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Cm(0.6)
            run = p.add_run(quitar_marca(t[2:]))
            run.italic = True
            run.font.size = Pt(10)
            i += 1
            continue

        p = doc.add_paragraph()
        agregar_runs(p, t)
        i += 1

    doc.save(OUT)
    print("DOCX generado:", OUT)
    print("Tama├▒o:", os.path.getsize(OUT), "bytes")


if __name__ == "__main__":
    sys.exit(main())
