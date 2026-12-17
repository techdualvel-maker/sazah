"""Renders the SAZAH silk artwork (and the geometric tile) from the six brand colours.

    python tools/render_silk.py            render everything into public/silk
    python tools/render_silk.py hero page  render only the named pieces

Nothing here runs in the browser. It only exists so the fabric can be re-rendered
at another size or crop without reaching for stock photography.
"""
import math, os, sys
import numpy as np
from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'silk')
IVORY, GOLD, MIDNIGHT = '#F4EBDD', '#C6A66B', '#29394D'
ROSE, BURGUNDY, CHARCOAL = '#D5AFB2', '#A65D60', '#292625'


def rgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float) / 255


def mix(a, b, t):
    a = rgb(a) if isinstance(a, str) else a
    b = rgb(b) if isinstance(b, str) else b
    return a * (1 - t) + b * t


# Shadow -> body -> sheen. Every stop is one brand colour or a blend of two.
RAMPS = {
    'blush': [(0, mix(ROSE, BURGUNDY, .62)), (.3, mix(ROSE, BURGUNDY, .16)), (.55, mix(ROSE, IVORY, .34)), (.8, mix(ROSE, IVORY, .78)), (1, mix(IVORY, '#FFFFFF', .45))],
    'soft': [(0, mix(ROSE, IVORY, .18)), (.4, mix(ROSE, IVORY, .5)), (.75, mix(ROSE, IVORY, .8)), (1, mix(IVORY, '#FFFFFF', .4))],
    'ivory': [(0, mix(mix(IVORY, GOLD, .5), ROSE, .5)), (.35, mix(mix(IVORY, GOLD, .16), ROSE, .16)), (.7, rgb(IVORY)), (1, mix(IVORY, '#FFFFFF', .7))],
    'gold': [(0, mix(GOLD, CHARCOAL, .62)), (.4, mix(GOLD, CHARCOAL, .12)), (.7, mix(GOLD, IVORY, .25)), (1, mix(GOLD, IVORY, .85))],
    'rose': [(0, mix(ROSE, BURGUNDY, .85)), (.4, mix(ROSE, BURGUNDY, .22)), (.7, mix(ROSE, IVORY, .22)), (1, mix(ROSE, IVORY, .85))],
    'burgundy': [(0, mix(BURGUNDY, CHARCOAL, .72)), (.4, mix(BURGUNDY, CHARCOAL, .18)), (.7, mix(BURGUNDY, ROSE, .22)), (1, mix(BURGUNDY, ROSE, .9))],
    'midnight': [(0, mix(MIDNIGHT, CHARCOAL, .8) * .7), (.45, rgb(MIDNIGHT)), (.75, mix(MIDNIGHT, ROSE, .2)), (1, mix(MIDNIGHT, ROSE, .62))],
    'charcoal': [(0, rgb(CHARCOAL) * .55), (.45, rgb(CHARCOAL)), (.75, mix(CHARCOAL, ROSE, .18)), (1, mix(CHARCOAL, ROSE, .55))],
}


def ramp(t, name):
    stops = RAMPS[name]
    xs = [s[0] for s in stops]
    return np.stack([np.interp(t, xs, [s[1][c] for s in stops]) for c in range(3)], -1)


def noise(shape, cells, rng):
    """Smooth value noise, about `cells` features across the long edge."""
    h, w = shape
    k = cells / max(h, w)
    gh, gw = max(4, int(h * k) + 4), max(4, int(w * k) + 4)
    im = Image.fromarray(rng.standard_normal((gh, gw)).astype('f'))
    big = im.resize((int(w * gw / (gw - 3)) + 2, int(h * gh / (gh - 3)) + 2), Image.BICUBIC)
    oy, ox = (big.height - h) // 2, (big.width - w) // 2
    return np.asarray(big, float)[oy:oy + h, ox:ox + w]


def blur(a, r):
    """Cheap large blur: down, up."""
    h, w = a.shape
    s = (max(2, int(w / r)), max(2, int(h / r)))
    return np.asarray(Image.fromarray(a.astype('f')).resize(s, Image.BOX).resize((w, h), Image.BICUBIC), float)


def segments(P=1.0):
    """One period of an eight-fold star pattern on the 4.8.8 tiling (Hankin's method)."""
    r, segs = P / 2, []
    pt = lambda k: (r * math.cos(k * math.pi / 4), r * math.sin(k * math.pi / 4))
    for k in range(8):
        segs.append((*pt(k), *pt(k + 3)))
    a = P / (1 + math.sqrt(2))
    c, s = math.cos(math.pi / 8), math.sin(math.pi / 8)
    t = (a / 2) / (c + s)
    for cx in (-r, r):
        for cy in (-r, r):
            for k in range(4):
                th = k * math.pi / 2 + math.pi / 4
                for sg in (1, -1):
                    x0, y0, x1, y1 = a / 2, 0, a / 2 - t * c, sg * t * s
                    R = lambda x, y: (cx + x * math.cos(th) - y * math.sin(th), cy + x * math.sin(th) + y * math.cos(th))
                    segs.append((*R(x0, y0), *R(x1, y1)))
    return segs


def line_distance(u, v):
    u, v = (u + .5) % 1 - .5, (v + .5) % 1 - .5
    d = np.full(u.shape, 9.0)
    for x0, y0, x1, y1 in segments():
        dx, dy = x1 - x0, y1 - y0
        t = np.clip(((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy), 0, 1)
        d = np.minimum(d, np.hypot(u - x0 - t * dx, v - y0 - t * dy))
    return d


def silk(w, h, name, seed, angle=62, folds=3.2, depth=1.0, warp=.55, contrast=1.0, lift=0.0, pattern=None, scale=None):
    """Return (plain, patterned) images. The pattern rides on the cloth, so it bends with each fold."""
    rng = np.random.default_rng(seed)
    S = scale or max(w, h)
    y, x = np.mgrid[0:h, 0:w] / S
    a = math.radians(angle)
    across, along = x * math.cos(a) + y * math.sin(a), -x * math.sin(a) + y * math.cos(a)
    n1, n2, n3 = noise((h, w), 2.2, rng), noise((h, w), 4.5, rng), noise((h, w), 3, rng)
    s = across + warp * (.16 * n1 + .035 * n2)

    f = 2 * math.pi * folds
    amp = .72 + .28 * np.tanh(n3)
    ph = s * f
    # Lopsided waves: a long soft face and a tighter return, the way heavy silk hangs.
    H = amp * np.sin(ph + .55 * np.sin(ph + .6))
    H += .42 * np.sin(ph * 2.13 + 2.2 * n2 * .5 + 3 * along) * (.5 + .5 * np.tanh(n1 + .3))
    H += .13 * np.sin(ph * 4.7 + 1.6 * n1 + 5 * along) * np.clip(n3 + .4, 0, 1.2)
    H *= depth * .034
    gy, gx = np.gradient(H, 1 / S)
    nz = 1 / np.sqrt(1 + gx ** 2 + gy ** 2)
    nx, ny = -gx * nz, -gy * nz

    L = np.array([-.52, -.48, .71]); L /= np.linalg.norm(L)
    V = np.array([0, 0, 1.0]); Hf = L + V; Hf /= np.linalg.norm(Hf)
    diff = nx * L[0] + ny * L[1] + nz * L[2]
    spec = np.clip(nx * Hf[0] + ny * Hf[1] + nz * Hf[2], 0, 1)
    occl = np.clip((H - blur(H, S / 26)) / (depth * .03), -1, 1)
    t = .47 + .44 * (diff - L[2]) + .3 * spec ** 26 - .06 + .17 * occl
    t = .5 + (t - .5) * contrast + lift
    weave = rng.standard_normal((h, w)) * .0045
    t = np.clip(t + weave, 0, 1)
    base = ramp(t, name)
    plain = Image.fromarray((np.clip(base, 0, 1) * 255).astype('uint8'))
    if not pattern:
        return plain, None

    per, width, strength = pattern['period'], pattern['width'], pattern['strength']
    # Displace by a softened slope, so the lattice bends with the cloth but never knots.
    sx, sy = blur(gx, S / 60), blur(gy, S / 60)
    u, v = (x + sx * .0075 + .006 * n1) / per, (y + sy * .0075 + .006 * n2) / per
    d = line_distance(u, v) * per * S
    line = np.clip(width - d + .5, 0, 1)
    glow = np.clip(1 - d / (width * 5), 0, 1) ** 2 * .16
    gold = ramp(np.clip(.5 + (t - .5) * .9 + .25 * spec ** 40, .3, 1), 'gold')
    k = (line * strength + glow * strength * .5)[..., None]
    out = base * (1 - k) + gold * k
    return plain, Image.fromarray((np.clip(out, 0, 1) * 255).astype('uint8'))


def save(im, name, q=80):
    p = os.path.join(OUT, name + '.webp')
    im.save(p, quality=q, method=6)
    print(f'{name:24s}{im.width}x{im.height}  {os.path.getsize(p) // 1024} KB')


def hero():
    p = dict(period=.098, width=1.15, strength=.95)
    a, b = silk(2200, 1375, 'blush', 11, angle=58, folds=2.5, depth=1.15, lift=.05, pattern=p)
    save(a, 'hero', 84); save(b, 'hero-gold', 72)
    p = dict(period=.15, width=1.1, strength=.95)
    a, b = silk(1000, 1700, 'blush', 23, angle=38, folds=2.4, depth=1.1, lift=.05, pattern=p)
    save(a, 'hero-tall'); save(b, 'hero-tall-gold')


def page():
    save(silk(1800, 1200, 'soft', 5, angle=50, folds=1.9, depth=.8, contrast=1.05, lift=.06)[0], 'page', 76)
    save(silk(900, 1500, 'soft', 8, angle=40, folds=1.7, depth=.8, contrast=1.05, lift=.06)[0], 'page-tall', 76)


def swatches():
    for i, n in enumerate(['ivory', 'gold', 'midnight', 'rose', 'burgundy', 'charcoal']):
        save(silk(960, 1200, n, 40 + i * 7, angle=[18, 66, 34, 52, 74, 26][i], folds=2.3 + .25 * (i % 3), depth=1.2)[0], 'swatch-' + n, 78)


def bands():
    p = dict(period=.085, width=1.0, strength=.8)
    save(silk(2000, 1200, 'midnight', 71, angle=64, folds=2.2, depth=1.1, contrast=.85, lift=-.05, pattern=p)[1], 'midnight-gold')
    save(silk(2000, 1000, 'burgundy', 83, angle=70, folds=2.4, depth=1.1, contrast=.9, lift=-.06)[0], 'burgundy-wide')


def intro():
    p = dict(period=.16, width=1.2, strength=.75)
    save(silk(960, 1200, 'burgundy', 97, angle=30, folds=2.0, depth=1.1, lift=-.02, pattern=p)[1], 'burgundy-gold')


def closer():
    """Three distances from the same cloth."""
    save(silk(1100, 1375, 'rose', 31, angle=48, folds=4.2, depth=1.0, pattern=dict(period=.05, width=.55, strength=.45))[1], 'closer-1')
    save(silk(1100, 1375, 'rose', 31, angle=48, folds=2.2, depth=1.1, pattern=dict(period=.15, width=1.3, strength=.85))[1], 'closer-2')
    save(silk(1100, 1375, 'rose', 31, angle=48, folds=1.1, depth=1.2, pattern=dict(period=.44, width=3.4, strength=1))[1], 'closer-3')


def tile():
    P = 160
    d = ''.join(f'M{(x0+.5)*P:.2f} {(y0+.5)*P:.2f}L{(x1+.5)*P:.2f} {(y1+.5)*P:.2f}' for x0, y0, x1, y1 in segments())
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{P}" height="{P}" viewBox="0 0 {P} {P}"><path d="{d}" fill="none" stroke="{GOLD}" stroke-width="1"/></svg>'
    open(os.path.join(OUT, 'pattern.svg'), 'w').write(svg)


JOBS = dict(hero=hero, page=page, swatches=swatches, bands=bands, intro=intro, closer=closer, tile=tile)
if __name__ == '__main__':
    for j in sys.argv[1:] or JOBS:
        JOBS[j]()
