"""Cuts the supplied round logo out along its gold ring, leaving the corners transparent.

    pip install pillow
    python3 tools/cut_roundel.py
"""
from PIL import Image, ImageDraw

SOURCE = 'brand-source/sazah-roundel-original.png'
OUT = 'src/assets/brand/sazah-roundel.webp'
X, Y, R = 615.3, 612.8, 611  # centre of the ring, and a radius just inside its outer edge
SIZE = 640

art = Image.open(SOURCE).convert('RGB').resize((SIZE, SIZE), Image.LANCZOS, box=(X - R, Y - R, X + R, Y + R))
mask = Image.new('L', (SIZE * 4, SIZE * 4), 0)
ImageDraw.Draw(mask).ellipse((2, 2, SIZE * 4 - 3, SIZE * 4 - 3), fill=255)
art.putalpha(mask.resize((SIZE, SIZE), Image.LANCZOS))
art.save(OUT, quality=88, method=6)
