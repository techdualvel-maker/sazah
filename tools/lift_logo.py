"""Lifts the official SAZAH logo off its photographed silk, without touching the artwork.

    python tools/lift_logo.py

Reads  brand-source/sazah-logo-original.png  (never written to)
Writes src/assets/brand/sazah-logo.webp      (transparent, lossless)

Every pixel inside the artwork keeps its exact supplied colour. Only the one or two
pixels along each edge, where the logo was blended with the silk, become translucent.
"""
import os
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from scipy.interpolate import CubicSpline, PchipInterpolator

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
src = cv2.imread(os.path.join(ROOT, 'brand-source', 'sazah-logo-original.png'))
im = src.astype(float)

# Gold is saturated, ink is dark. The soft brown shadow on the silk is neither.
val, low = im.max(-1), im.min(-1)
sat = (val - low) / np.maximum(val, 1)
blue, green, red = im[..., 0], im[..., 1], im[..., 2]
gold = (sat > .47) & (red >= green) & (green > blue) & (red > 60)
solid = gold | (val < 105) | ((sat > .55) & (low < 110))
frame = np.zeros_like(solid)
frame[176:806, 150:1372] = True
solid &= frame
gold &= frame


def largest(mask, least):
    label, n = ndi.label(mask)
    size = ndi.sum(mask, label, range(1, n + 1))
    return np.isin(label, 1 + np.flatnonzero(size > least))


solid = largest(solid, 25)
H, W = solid.shape
yy, xx = np.mgrid[0:H, 0:W]
traced = np.zeros_like(solid)


def steady(t, v, degree, least=1.5):
    """Fit a smooth edge, dropping samples where a glint or shadow hides the true outline."""
    good = np.isfinite(v)
    for _ in range(40):
        c = np.polynomial.Chebyshev.fit(t[good], v[good], degree)
        e = np.abs(v - c(t))
        new = np.isfinite(v) & (e < max(least, 2.2 * np.median(e[good])))
        if (new == good).all():
            break
        good = new
    return c


# Where the gold flashes to white it matches the silk, so colour cannot find its edge.
# The crescent: trace its outer and inner edges by angle, and fill between them.
yellow = gold & (green > .3 * red) & (sat > .6)
cx, cy = 430, 455
r = np.hypot(xx - cx, yy - cy)
th = np.degrees(np.arctan2(-(yy - cy), xx - cx)) % 360
moon = largest(yellow & ~((yy > 735)), 400) & (th > 60) & (th < 285) & (r > 175)
deg = np.arange(62, 283, .5)
outer, inner = np.full(deg.size, np.nan), np.full(deg.size, np.nan)
for i, t in enumerate(deg):
    rr = r[moon & (np.abs(th - t) < .4)]
    if rr.size > 3:
        outer[i], inner[i] = rr.max(), rr.min()
# The upper flash is as pale as the silk; these rim points were measured on a 6x enlargement.
rim = np.array([(241.3, 319.7), (258.3, 300), (285, 277.5), (301.7, 261.7), (320, 248.5), (340, 236.2), (360, 226.3),
                (380, 218), (400, 210.8), (420, 204.5), (440, 199.7)])
rim_t = np.degrees(np.arctan2(cy - rim[:, 1], rim[:, 0] - cx)) % 360
order = np.argsort(rim_t)
flashed = (deg > rim_t.min()) & (deg < rim_t.max())
outer[flashed] = CubicSpline(rim_t[order], np.hypot(rim[:, 0] - cx, rim[:, 1] - cy)[order])(deg[flashed])
fo, fi = steady(deg, outer, 14), steady(deg, inner, 14)
arm = (th > 66) & (th < 278)
traced |= arm & (r <= fo(th) + .4) & (r >= fi(th) - .4)
solid &= ~(arm & (r < fi(th) - .4) & (r > fi(th) - 40) & (val > 105) & (low > 30))  # shadow inside the arm
solid &= ~(arm & (r > fo(th) + .4) & (r < fo(th) + 30) & (val > 105) & (yy < 735))  # and outside it

# The crossbar of the H crosses both dark strokes and two flashes, so its outline was
# measured on the same enlargement: (x, y) offsets in sixths of a pixel from (1080, 445).
bar_top = [(52, 508), (100, 390), (160, 300), (240, 225), (300, 186), (360, 154), (420, 128), (500, 98), (582, 80), (680, 70),
           (740, 69), (850, 74), (930, 85), (1010, 104), (1090, 135), (1165, 170), (1250, 226), (1330, 300), (1400, 380), (1460, 470), (1503, 555)]
bar_bot = [(52, 508), (90, 455), (160, 385), (230, 335), (300, 297), (380, 265), (470, 240), (555, 225), (640, 217), (730, 215),
           (850, 225), (975, 245), (1060, 265), (1140, 290), (1230, 335), (1310, 385), (1390, 445), (1460, 512), (1503, 555)]
edge = lambda pts: PchipInterpolator(*(np.array(pts, float) / 6 + (1080, 445)).T)
span = (xx > 1089) & (xx < 1330)
bx = np.clip(xx, 1089, 1330)
top, bot = edge(bar_top)(bx), edge(bar_bot)(bx)
bar = span & (yy >= top - .3) & (yy <= bot + .3)
traced |= bar
solid &= ~(span & (yy > bot + .3) & (yy < bot + 24) & (val > 105) & (green > .45 * red))  # its shadow

if os.environ.get('CHECK'):
    for nme, t, v, f in (('outer', deg, outer, fo), ('inner', deg, inner, fi)):
        e = np.abs(v - f(t)); print(nme, 'fit: median', round(np.nanmedian(e), 2), 'px; 90%', round(np.nanpercentile(e, 90), 2))

solid &= ~((xx > 1040) & (xx < 1110) & (yy > 682) & (yy < 700) & (val > 120) & (sat < .62))
added = traced & ~solid
solid |= traced

# Fine highlights fully enclosed by the artwork belong to it, as does the VEL's bright centre.
holes, n = ndi.label(~solid)
hsize = ndi.sum(~solid, holes, range(1, n + 1))
tiny = np.isin(holes, 1 + np.flatnonzero(hsize < 120))
vel = np.zeros_like(solid)
vel[625:690, 1040:1160] = True
for k in np.unique(holes[vel & ~solid]):
    if k and hsize[k - 1] < 2500:
        tiny |= holes == k
solid |= tiny

# Edge pixels: how far each sits between the silk just outside and the artwork just inside.
near = ndi.binary_dilation(solid, iterations=3)
core = ndi.binary_erosion(solid, iterations=1)
core |= solid & ~ndi.binary_dilation(core, iterations=2)  # keep hairlines
silk = cv2.inpaint(src, near.astype('uint8'), 5, cv2.INPAINT_TELEA).astype(float)
idx = ndi.distance_transform_edt(~core, return_distances=False, return_indices=True)
ink = im[idx[0], idx[1]]
d = ink - silk
alpha = np.clip(((im - silk) * d).sum(-1) / np.maximum((d * d).sum(-1), 1), 0, 1)
alpha[core] = 1
alpha[~near] = 0
# On traced edges the silk and the glint are the same colour, so use the outline itself.
soft = ndi.gaussian_filter(solid.astype(float), .7)
flash = ndi.binary_dilation(largest(added, 40), iterations=3) & (np.linalg.norm(d, axis=-1) < 110)
alpha = np.where(flash, soft, alpha)
alpha = np.where(alpha < .12, 0, alpha)
alpha[core] = 1
keep = alpha > .97
alpha[keep] = 1
colour = np.where((keep | flash)[..., None], im, ink)

out = np.dstack([colour, alpha * 255]).round().astype('uint8')
ys, xs = np.nonzero(alpha)
pad = 6
box = np.s_[ys.min() - pad:ys.max() + pad, xs.min() - pad:xs.max() + pad]
rgba = cv2.cvtColor(out[box], cv2.COLOR_BGRA2RGBA)
Image.fromarray(rgba).save(os.path.join(ROOT, 'src', 'assets', 'brand', 'sazah-logo.webp'), lossless=True, quality=100, method=6, exact=True)

a = alpha[..., None]
back = colour * a + silk * (1 - a)
err = np.abs(back - im).max(-1)
print('size', out[box].shape, '| solid pixels changed:', int((np.abs(colour - im).max(-1)[alpha == 1] > 0).sum()), 'of', int((alpha == 1).sum()))
print('edge pixels', int(((alpha > 0) & (alpha < 1)).sum()), '| mean edge difference', round(err[(alpha > 0) & (alpha < 1)].mean(), 2), 'of 255')
