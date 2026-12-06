"""Génère les textures du projet (papier, cuir, grain du fond) dans src/assets/textures/."""
import os, random
from PIL import Image, ImageFilter, ImageChops, ImageDraw

OUT = os.path.join(os.path.dirname(__file__), "..", "src", "assets", "textures")
random.seed(7)

def noise(size, blur, amount=255):
    n = Image.effect_noise(size, amount).convert("L")
    return n.filter(ImageFilter.GaussianBlur(blur)) if blur else n

def tileable(img):
    """Rend une texture raccordable en mélangeant avec sa version décalée."""
    w, h = img.size
    off = ImageChops.offset(img, w // 2, h // 2)
    mask = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(mask)
    for i in range(w // 2):
        v = int(255 * (i / (w / 2)))
        d.rectangle([i, i, w - 1 - i, h - 1 - i], outline=v)
    return Image.composite(img, off, mask)

def layered(size, octaves):
    base = Image.new("L", size, 128)
    for blur, weight in octaves:
        base = Image.blend(base, noise(size, blur), weight)
    return base

# --- Papier (512 raccordable) ---------------------------------------------
S = (512, 512)
lum = layered(S, [(40, 0.55), (12, 0.35), (3, 0.25), (0.6, 0.18)])
lum = lum.point(lambda v: 128 + (v - 128) * 1.6)
fibers = Image.new("L", S, 0)
d = ImageDraw.Draw(fibers)
for _ in range(260):
    x, y = random.uniform(0, S[0]), random.uniform(0, S[1])
    length = random.uniform(6, 26)
    dx, dy = random.uniform(-1, 1) * length, random.uniform(-1, 1) * length
    d.line([x, y, x + dx, y + dy], fill=random.randint(30, 70), width=1)
fibers = fibers.filter(ImageFilter.GaussianBlur(0.5))
lum = ImageChops.subtract(lum, fibers.point(lambda v: v * 0.35))
lum = tileable(lum)
# lumière neutre autour de 128 → servi en "multiply"/"soft-light" via CSS
paper = Image.merge("RGB", (lum, lum.point(lambda v: v * 0.97), lum.point(lambda v: v * 0.9)))
paper.save(os.path.join(OUT, "paper.webp"), quality=78, method=6)

# --- Cuir (512 raccordable) -----------------------------------------------
grain = layered(S, [(18, 0.5), (4, 0.4), (1.2, 0.5)])
cells = Image.new("L", S, 128)
d = ImageDraw.Draw(cells)
for _ in range(1600):
    x, y = random.uniform(0, S[0]), random.uniform(0, S[1])
    r = random.uniform(2, 7)
    d.ellipse([x - r, y - r, x + r, y + r], fill=random.randint(100, 160))
cells = cells.filter(ImageFilter.GaussianBlur(1.4))
leather = Image.blend(grain, cells, 0.5).point(lambda v: 128 + (v - 128) * 1.8)
leather = tileable(leather)
leather.save(os.path.join(OUT, "leather.webp"), quality=78, method=6)

# --- Grain du fond (256, raccordable) -------------------------------------
# GRAIN : force du grain sur le bureau (1 = brut, 0 = lisse).
GRAIN = 0.3
g = tileable(noise((256, 256), 0.4))
g.point(lambda v: round(128 + (v - 128) * 0.9 * GRAIN)).save(os.path.join(OUT, "grain.webp"), quality=80, method=6)
print("ok")
