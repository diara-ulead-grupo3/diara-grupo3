"""Genera el informe de dos páginas y sus diagramas adjuntos a partir de los archivos del proyecto."""
from pathlib import Path
from html import unescape
from urllib.parse import urljoin
import re

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle, Image
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "output" / "pdf"
OUTPUT.mkdir(parents=True, exist_ok=True)
FONT_DIR = Path("C:/Windows/Fonts")
if (FONT_DIR / "segoeui.ttf").exists():
    pdfmetrics.registerFont(TTFont("Informe", str(FONT_DIR / "segoeui.ttf")))
    pdfmetrics.registerFont(TTFont("InformeBold", str(FONT_DIR / "segoeuib.ttf")))
    pdfmetrics.registerFontFamily("Informe", normal="Informe", bold="InformeBold", italic="Informe", boldItalic="InformeBold")
    NORMAL, BOLD = "Informe", "InformeBold"
else:
    NORMAL, BOLD = "Helvetica", "Helvetica-Bold"

INK, ACCENT = colors.HexColor("#202b33"), colors.HexColor("#384a99")
styles = {
    "p": ParagraphStyle("Body", fontName=NORMAL, fontSize=9.5, leading=13, spaceAfter=6, textColor=INK),
    "h1": ParagraphStyle("Title", fontName=BOLD, fontSize=20, leading=23, spaceAfter=8, textColor=ACCENT),
    "h2": ParagraphStyle("Heading", fontName=BOLD, fontSize=11, leading=14, spaceBefore=9, spaceAfter=5, textColor=ACCENT, keepWithNext=True),
    "meta": ParagraphStyle("Source", fontName=NORMAL, fontSize=8, leading=10.5, spaceAfter=6, textColor=INK),
    "cell": ParagraphStyle("Cell", fontName=NORMAL, fontSize=8.2, leading=11, textColor=INK),
}
BASE = "https://github.com/diara-ulead-grupo3/diara-grupo3/blob/galeria-usabilidad/documentacion/"


def text_markup(text):
    text = text.replace("<strong>", "<b>").replace("</strong>", "</b>")
    text = re.sub(r'<a href="([^"]+)"', lambda m: '<a color="#384a99" href="' + urljoin(BASE, m[1]) + '"', text)
    text = re.sub(r"<br\s*/?>", "<br/>", text)
    return text


def footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor("#dcdfe2"))
    canvas.line(19 * mm, 15 * mm, 191 * mm, 15 * mm)
    canvas.setFont(NORMAL, 8)
    canvas.setFillColor(INK)
    canvas.drawString(19 * mm, 11 * mm, "dIAra · Grupo 3 · Prueba: 9-dic-2026 · Sin segunda evaluación con usuarios")
    canvas.drawRightString(191 * mm, 11 * mm, f"{doc.page} / 2")
    canvas.restoreState()


def generar_informe():
    html = (ROOT / "documentacion/informe-fase-iii.html").read_text(encoding="utf-8")
    pages = re.findall(r'<article class="pagina">(.*?)</article>', html, flags=re.S)
    assert len(pages) == 2
    story = []
    for page_index, page in enumerate(pages):
        if page_index:
            story.append(PageBreak())
        for match in re.finditer(r'<(h1|h2|p|table)(\s[^>]*)?>(.*?)</\1>', page, flags=re.S):
            tag, attrs, content = match[1], match[2] or "", match[3]
            if tag == "table":
                rows = []
                for row in re.findall(r"<tr>(.*?)</tr>", content, flags=re.S):
                    cells = re.findall(r"<(?:th|td)>(.*?)</(?:th|td)>", row, flags=re.S)
                    rows.append([Paragraph(text_markup(c), styles["cell"]) for c in cells])
                table = Table(rows, colWidths=[45 * mm, 36 * mm, 91 * mm], hAlign="LEFT", repeatRows=1)
                table.setStyle(TableStyle([
                    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#eef0f8")),
                    ("VALIGN", (0, 0), (-1, -1), "TOP"),
                    ("LEFTPADDING", (0, 0), (-1, -1), 6),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                    ("TOPPADDING", (0, 0), (-1, -1), 5),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                    ("LINEBELOW", (0, 0), (-1, -1), 0.4, colors.HexColor("#dcdfe2")),
                ]))
                story.extend([table, Spacer(1, 5)])
            else:
                style = styles["meta" if 'class="meta"' in attrs else tag]
                story.append(Paragraph(text_markup(content), style))
    destination = OUTPUT / "informe-fase-iii.pdf"
    doc = SimpleDocTemplate(str(destination), pagesize=A4, leftMargin=19 * mm, rightMargin=19 * mm,
                            topMargin=17 * mm, bottomMargin=21 * mm,
                            title="dIAra Fase III - Informe de integración", author="Grupo 3 - Consolidación Walter Bowyer")
    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    count = len(PdfReader(destination).pages)
    if count != 2:
        raise ValueError(f"El informe debe tener dos páginas; se generaron {count}")
    print(f"Informe: {count} páginas")


def generar_anexos():
    story = []
    for i, (name, title) in enumerate([("antes", "Flujo anterior de dIAra"), ("despues", "Flujo automatizado propuesto")]):
        if i:
            story.append(PageBreak())
        story.append(Paragraph(title, styles["h2"]))
        story.append(Paragraph("Diagrama de Luis Rodríguez, corte del 28-nov-2026. Las cifras y horarios corresponden a ese corte; la validación y costo actualizados están en el informe del 29-nov.", styles["meta"]))
        img = Image(str(ROOT / f"documentacion/diagramas/{name}.png"))
        ratio = min(172 * mm / img.imageWidth, 240 * mm / img.imageHeight)
        img.drawWidth, img.drawHeight = img.imageWidth * ratio, img.imageHeight * ratio
        story.append(img)
    destination = OUTPUT / "anexos-flujo-diara.pdf"
    SimpleDocTemplate(str(destination), pagesize=A4, leftMargin=19 * mm, rightMargin=19 * mm,
                      topMargin=12 * mm, bottomMargin=12 * mm,
                      title="dIAra - Diagramas de flujo", author="Luis Rodríguez - Grupo 3").build(story)
    count = len(PdfReader(destination).pages)
    if count != 2:
        raise ValueError(f"Los anexos deben tener dos páginas; se generaron {count}")
    print(f"Anexos: {count} páginas")


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--solo-informe", action="store_true", help="Conserva los anexos históricos sin regenerarlos")
    args = parser.parse_args()
    generar_informe()
    if not args.solo_informe:
        generar_anexos()
