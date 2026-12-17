"""Generate the public, single-column Letter resumes used by GitHub Pages."""
import json
from pathlib import Path
from xml.sax.saxutils import escape

from pypdf import PdfReader
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/resumes"
OUT.mkdir(exist_ok=True)
WIDTH = letter[0] - 80
ACCENT = "#106068"
INK = "#152533"
MUTED = "#354C59"
JOBS = json.loads((ROOT / "src/data/employment.json").read_text())
CONTACT = {
    "icynatural@proton.me": "mailto:icynatural@proton.me",
    "(469) 878-2466": "tel:+14698782466",
    "tech.icyclearer.com": "https://tech.icyclearer.com/",
    "github.com/icyNatural": "https://github.com/icyNatural",
}


def layout(profile, size):
    rows = []

    def add(text, pt=size, bold=False, color=INK, gap=0, date=None):
        style = ParagraphStyle("line", fontName="Helvetica-Bold" if bold else "Helvetica",
                               textColor=color, fontSize=pt, leading=pt * 1.19)
        para = Paragraph(text, style)
        _, height = para.wrap(WIDTH - (103 if date else 0), 792)
        if date and height > style.leading + .01:
            raise ValueError(text)
        rows.append((para, height, gap, date))

    def section(label):
        add(label.upper(), 10, True, ACCENT, 2)

    add("Chad Hamilton", 26, True)
    add(escape(profile["title"]), 14, True, ACCENT)
    links = [f'<link color="{ACCENT}" href="{url}">{name}</link>' for name, url in CONTACT.items()]
    add(" &nbsp; | &nbsp; ".join(["Wylie, TX"] + links), 10, gap=0.8)
    add(escape(profile["summary"]), gap=1.5)
    section("Technical skills")
    for label, skills in profile["skills"]:
        add(f"<b>{escape(label)}</b> &nbsp; {escape(skills)}", gap=.3)
    section("Independent projects")
    for name, stack, detail in profile["projects"]:
        add(f'<b>{escape(name)}</b> <font color="{MUTED}"> / {escape(stack)}</font>', gap=1)
        add(escape(detail))
    section("Work experience")
    for company, role, date, detail in JOBS:
        add(f"<b>{company}</b> / {role}", gap=1, date=date)
        add(detail)
    section("Education &amp; credentials")
    add("<b>Collin College</b> / Cybersecurity and Networking coursework. Dean's List, Fall 2024 and Spring 2025.", gap=.7)
    add("Cybersecurity Infrastructure Technician, Entry-Level Network Support Occupational Skills Award.", gap=.25)
    add("<b>Microsoft</b> / Azure Fundamentals (AZ-900) and Microsoft 365 Fundamentals (MS-900).", gap=.25)
    add("CompTIA A+ Core 1 passed (full A+ certification incomplete). Google Technical Support Fundamentals coursework.", gap=.25)
    return rows


def generate(profile):
    out = OUT / profile["filename"]
    # Fit actual wrapped lines, distributing spare space between entries.
    for size in (11, 10.75, 10.5, 10.25, 10, 9.75, 9.5):
        rows = layout(profile, size)
        unit = (724 - sum(r[1] for r in rows)) / sum(r[2] for r in rows)
        if unit >= 3.4:
            break
    else:
        raise ValueError(f"Revise content before publishing {out}")
    pdf = Canvas(str(out), pagesize=letter, invariant=True)
    pdf.setAuthor("Chad Hamilton")
    pdf.setTitle("Chad Hamilton | " + profile["title"])
    y = 758
    for para, height, gap, date in rows:
        y -= unit * gap + height
        para.drawOn(pdf, 40, y)
        if date:
            pdf.setFont("Helvetica", 10)
            pdf.setFillColor(MUTED)
            pdf.drawRightString(572, y + height - size, date)
    pdf.save()
    reader = PdfReader(out)
    page = reader.pages[0]
    text = " ".join(page.extract_text().split())
    urls = {a.get_object()["/A"]["/URI"] for a in page["/Annots"]}
    required = [profile["title"], profile["summary"], "Collin College", *CONTACT,
                *(job[0] for job in JOBS), *(x for row in profile["projects"] + profile["skills"] for x in row)]
    if len(reader.pages) != 1 or set(CONTACT.values()) != urls or any(x not in text for x in required):
        raise ValueError(f"Check extraction, pagination and links in {out}")
    print(f"PASS {out.name}: one page, {size} pt, four links")


if __name__ == "__main__":
    for profile in json.loads((ROOT / "src/data/resume-profiles.json").read_text()):
        generate(profile)
