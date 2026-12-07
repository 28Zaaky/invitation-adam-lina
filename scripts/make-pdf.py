"""
Fabrique public/invitation.pdf : le faire-part et la page « Il était une fois »,
au format A5, à partir des informations de src/config/wedding.ts.

Usage : npm run pdf   (nécessite Python, reportlab et fonttools[woff])
À relancer après toute modification des prénoms, de la date, des lieux ou de la photo.
"""
import os, re, io, datetime
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from reportlab.lib.pagesizes import A5
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont as RLFont
from reportlab.pdfgen import canvas

ROOT = os.path.join(os.path.dirname(__file__), "..")
CONFIG = open(os.path.join(ROOT, "src", "config", "wedding.ts"), encoding="utf-8").read()
OUT = os.path.join(ROOT, "public", "invitation.pdf")
TMP = os.path.join(ROOT, "node_modules", ".cache", "pdf-fonts")
os.makedirs(TMP, exist_ok=True)

# ── Lecture de la configuration ─────────────────────────────────────────
def field(pattern):
    m = re.search(pattern, CONFIG, re.S)
    if not m:
        raise SystemExit(f"Introuvable dans wedding.ts : {pattern}")
    return m.group(1)

P1 = field(r'const P1 = "([^"]+)"')
P2 = field(r'const P2 = "([^"]+)"')
NAMES = f"{P1} & {P2}"
DATE = datetime.date.fromisoformat(field(r'\bdate: "([^"]+)"'))
MOMENTS = [
    {k: field(rf'{block}: \{{.*?{k}: "([^"]+)"') for k in ("label", "place", "time")}
    for block in ("ceremony", "reception")
]
LEAD = field(r'lead: "([^"]+)"')
ONCE = field(r'childhood: \{.*?title: "([^"]+)"')
CONTINUES = field(r'continues: "([^"]+)"')
STORY = field(r'childhood: \{.*?text: "([^"]+)"')
PHOTO = field(r'childhood: \{\s*src: "([^"]+)"')

WEEKDAYS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"]
MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août",
          "septembre", "octobre", "novembre", "décembre"]
hhmm = lambda t: f"{int(t[:2])} h {t[3:]}"

# ── Couleurs (src/styles/index.css) ─────────────────────────────────────
def hexc(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))

PAPER, INK, MUTED = hexc("#fcf8ef"), hexc("#3a3628"), hexc("#6c6a52")
GOLD, GOLD_DEEP = hexc("#b99b5f"), hexc("#8f7440")
KHAKI, KHAKI_DEEP = hexc("#8d8f68"), hexc("#525639")

# ── Polices (celles du site, converties pour le PDF) ───────────────────
FS = os.path.join(ROOT, "node_modules", "@fontsource")
FSV = os.path.join(ROOT, "node_modules", "@fontsource-variable")

def font(name, path, wght=None):
    ttf = os.path.join(TMP, name + ".ttf")
    f = TTFont(path)
    if wght is not None:
        f = instantiateVariableFont(f, {"wght": wght})
    # chiffres alignés (« 12 h 00 », « 1er ») plutôt que les chiffres elzéviriens par défaut
    order = set(f.getGlyphOrder())
    for table in f["cmap"].tables:
        for d in "0123456789":
            g = table.cmap.get(ord(d))
            if g and g + ".lf" in order:
                table.cmap[ord(d)] = g + ".lf"
    f.flavor = None
    f.save(ttf)
    pdfmetrics.registerFont(RLFont(name, ttf))

font("Script", os.path.join(FS, "pinyon-script", "files", "pinyon-script-latin-400-normal.woff2"))
font("Display", os.path.join(FSV, "cormorant-garamond", "files", "cormorant-garamond-latin-wght-normal.woff2"), 500)
font("DisplayBold", os.path.join(FSV, "cormorant-garamond", "files", "cormorant-garamond-latin-wght-normal.woff2"), 600)
font("DisplayItalic", os.path.join(FSV, "cormorant-garamond", "files", "cormorant-garamond-latin-wght-italic.woff2"), 500)
font("BodyItalic", os.path.join(FSV, "eb-garamond", "files", "eb-garamond-latin-wght-italic.woff2"), 400)

W, H = A5
c = canvas.Canvas(OUT, pagesize=A5)
c.setTitle(f"{NAMES} · Invitation au mariage")
c.setAuthor(NAMES)

# ── Petits outils de dessin ─────────────────────────────────────────────
def text(s, y, fnt, size, color=INK, x=W / 2, spacing=0):
    c.setFillColorRGB(*color)
    if spacing:
        t = c.beginText()
        t.setFont(fnt, size)
        t.setCharSpace(spacing)
        width = pdfmetrics.stringWidth(s, fnt, size) + spacing * (len(s) - 1)
        t.setTextOrigin(x - width / 2, y)
        t.textOut(s)
        t.setCharSpace(0)
        c.drawText(t)
        return width
    c.setFont(fnt, size)
    c.drawCentredString(x, y, s)
    return pdfmetrics.stringWidth(s, fnt, size)

def wrap(s, fnt, size, width):
    lines, line = [], ""
    for w in s.split():
        test = f"{line} {w}".strip()
        if pdfmetrics.stringWidth(test, fnt, size) > width and line:
            lines.append(line)
            line = w
        else:
            line = test
    return lines + [line]

def divider(y, half=44, color=GOLD):
    c.setStrokeColorRGB(*color)
    c.setLineWidth(0.6)
    c.line(W / 2 - half, y, W / 2 - 6, y)
    c.line(W / 2 + 6, y, W / 2 + half, y)
    c.setFillColorRGB(*color)
    p = c.beginPath()
    p.moveTo(W / 2, y + 3); p.lineTo(W / 2 + 3, y); p.lineTo(W / 2, y - 3); p.lineTo(W / 2 - 3, y); p.close()
    c.drawPath(p, fill=1, stroke=0)

def corner(x, y, sx, sy):
    """Ornement d'angle : deux filets et une volute."""
    c.saveState()
    c.translate(x, y)
    c.scale(sx, sy)
    c.setStrokeColorRGB(*GOLD)
    c.setLineWidth(0.7)
    c.line(0, 0, 34, 0)
    c.line(0, 0, 0, 34)
    c.setFillColorRGB(*GOLD)
    p = c.beginPath()
    p.moveTo(9, 13); p.lineTo(13, 9); p.lineTo(9, 5); p.lineTo(5, 9); p.close()
    c.drawPath(p, stroke=0, fill=1)
    c.restoreState()

def frame():
    c.setFillColorRGB(*PAPER)
    c.rect(0, 0, W, H, stroke=0, fill=1)
    m = 22
    c.setStrokeColorRGB(*GOLD)
    c.setLineWidth(0.8)
    c.rect(m, m, W - 2 * m, H - 2 * m)
    c.setStrokeColorRGB(*KHAKI)
    c.setLineWidth(0.35)
    c.rect(m + 4, m + 4, W - 2 * m - 8, H - 2 * m - 8)
    k = m + 10
    corner(k, H - k, 1, -1)
    corner(W - k, H - k, -1, -1)
    corner(k, k, 1, 1)
    corner(W - k, k, -1, 1)

# ── Page 1 · le faire-part ──────────────────────────────────────────────
frame()
y = H - 128
divider(y + 22, 60, KHAKI)
y -= 26
size = 40
while pdfmetrics.stringWidth(NAMES, "Script", size) > W - 120:
    size -= 1
text(NAMES, y, "Script", size, KHAKI_DEEP)
y -= 30
text(LEAD, y, "DisplayItalic", 14, MUTED)

y -= 52
text(WEEKDAYS[DATE.weekday()].upper(), y, "DisplayBold", 9, MUTED, spacing=2.4)
y -= 50
day = str(DATE.day)
dw = text(day, y, "Display", 58, INK)
if DATE.day == 1:
    c.setFont("Display", 17)
    c.drawString(W / 2 + dw / 2 + 1, y + 28, "er")
for label, side in ((MONTHS[DATE.month - 1].upper(), -1), (str(DATE.year), 1)):
    cx = W / 2 + side * (dw / 2 + 58)
    lw = text(label, y + 16, "DisplayBold", 11, INK, x=cx, spacing=2.2)
    c.setStrokeColorRGB(*GOLD)
    c.setLineWidth(0.6)
    for dy in (31, 7):
        c.line(cx - lw / 2 - 4, y + dy, cx + lw / 2 + 4, y + dy)

y -= 40
divider(y)

y -= 40
col = (W - 120) / 2
c.setStrokeColorRGB(*GOLD)
c.setLineWidth(0.5)
c.line(W / 2, y + 12, W / 2, y - 78)
for i, m in enumerate(MOMENTS):
    cx = W / 2 + (i - 0.5) * col
    text(m["label"].upper(), y, "DisplayBold", 9.5, GOLD_DEEP, x=cx, spacing=2)
    lines = wrap(m["place"], "Display", 14, col - 24)
    for j, ln in enumerate(lines):  # centré dans une hauteur commune : les heures restent alignées
        text(ln, y - 32 + (len(lines) - 1) * 8 - j * 16, "Display", 14, INK, x=cx)
    text(hhmm(m["time"]), y - 66, "Display", 20, KHAKI_DEEP, x=cx)

y -= 128
text("Nous serions heureux de partager ce jour avec vous.", y, "BodyItalic", 11.5, MUTED)
c.showPage()

# ── Page 2 · il était une fois ──────────────────────────────────────────
frame()
y = H - 92
text(ONCE, y, "Script", 22, MUTED)
y -= 46
text(NAMES, y, "Script", size, KHAKI_DEEP)

# la photo part en JPEG : PDF léger, envoyable par message
from PIL import Image
buf = io.BytesIO()
Image.open(os.path.join(ROOT, "public", PHOTO)).convert("RGB").save(buf, "JPEG", quality=86)
buf.seek(0)
img = ImageReader(buf)
iw, ih = img.getSize()
pw = 218
ph = pw / 0.8
px, py = (W - pw) / 2, y - 30 - ph
c.saveState()
c.translate(W / 2, py + ph / 2)
c.rotate(1.2)
pad = 9
c.setFillColorRGB(0.85, 0.82, 0.74)
c.rect(-pw / 2 - pad + 2, -ph / 2 - pad - 3, pw + 2 * pad, ph + 2 * pad, stroke=0, fill=1)  # ombre
c.setFillColorRGB(1, 0.99, 0.96)
c.rect(-pw / 2 - pad, -ph / 2 - pad, pw + 2 * pad, ph + 2 * pad, stroke=0, fill=1)
# recadrage au format 4:5, comme sur le site
crop_h = min(ih, iw / 0.8)
p = c.beginPath()
p.rect(-pw / 2, -ph / 2, pw, ph)
c.clipPath(p, stroke=0, fill=0)
scale = ph / crop_h
c.drawImage(img, -iw * scale / 2, -ph / 2 - (ih - crop_h) * scale * 0.7, iw * scale, ih * scale)  # cadrage « 50% 30% »
c.restoreState()

y = py - 42
text(CONTINUES, y, "Script", 20, MUTED)
for i, ln in enumerate(wrap(STORY, "BodyItalic", 12.5, W - 110)):
    text(ln, y - 26 - i * 17, "BodyItalic", 12.5, INK)
c.showPage()
c.save()
print("PDF écrit :", os.path.normpath(OUT))
