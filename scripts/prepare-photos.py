"""
Prépare les photographies du prototype : recadrage, tonalité « tirage ancien »
et export WebP dans public/photos/.

Usage :
  py scripts/prepare-photos.py <dossier>            teinte + redimensionne toutes les images du dossier
  py scripts/prepare-photos.py <dossier> --archives recadrages propres aux photos de démonstration

Les fichiers gardent leur nom (extension .webp) et sont écrits dans public/photos/.
Les vraies photos des mariés n'ont pas besoin de passer par ce script :
il suffit de les déposer dans public/photos/ (voir README).
"""
import sys, os, glob
from PIL import Image, ImageOps, ImageFilter
import random

SRC = sys.argv[1]
ARCHIVES = "--archives" in sys.argv
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "photos")

# (gauche, haut, droite, bas) en fractions de l'image, miroir horizontal
CROPS = {
    "enfance": ((0.15, 0.12, 0.85, 0.78), False),
}

SHADOW = (41, 32, 24)      # encre chaude
MID = (150, 122, 90)
HIGHLIGHT = (244, 234, 214)  # papier albuminé

def tone(im):
    g = ImageOps.grayscale(im)
    g = ImageOps.autocontrast(g, cutoff=(0.6, 0.4))
    out = ImageOps.colorize(g, black=SHADOW, white=HIGHLIGHT, mid=MID)
    # grain argentique léger
    w, h = out.size
    noise = Image.effect_noise((w, h), 14).convert("L")
    noise = noise.filter(ImageFilter.GaussianBlur(0.6))
    out = Image.blend(out, Image.merge("RGB", (noise, noise, noise)), 0.05)
    return out

files = sorted(
    f for f in glob.glob(os.path.join(SRC, "*"))
    if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))
)
for path in files:
    name = os.path.splitext(os.path.basename(path))[0]
    im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    if ARCHIVES and name in CROPS:
        box, mirror = CROPS[name]
        w, h = im.size
        im = im.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)))
        if mirror:
            im = ImageOps.mirror(im)
    im = tone(im)
    im.thumbnail((1000, 1000), Image.LANCZOS)
    im.save(os.path.join(OUT, name + ".webp"), quality=80, method=6)
    print(name, im.size)
