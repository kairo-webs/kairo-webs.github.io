"""Make the pictures of wedding/reyansh-myra: photo stickers with a white edge, round heads, the two musicians and the creased papers.

    tools/.venv/Scripts/python tools/ai-images/layers-reyansh.py <folder with the photos named in wedding/reyansh-myra/CREDITS.md> [sticker heads band paper]
"""
import os, sys
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from cut import mask

ROOT = Path(__file__).resolve().parents[2]; TO = ROOT / 'wedding/reyansh-myra/img'
# photo: part used (left, top, right, bottom in pixels), polygon that keeps only the couple, width on the page, runs off the bottom
STICK = {'duo1': ((60, 90, 440, 400), [(103, 400), (112, 320), (130, 245), (190, 200), (190, 90), (440, 90), (440, 400)], 380, True),
         'duo2': ((0, 0, 585, 815), [(0, 0), (432, 0), (432, 190), (442, 215), (438, 262), (455, 298), (478, 315), (548, 325), (585, 340), (585, 815), (0, 815)], 585, True),
         'duo3': ((250, 40, 1010, 1468), [(380, 0), (380, 330), (345, 430), (302, 440), (296, 560), (298, 640), (325, 720), (345, 790), (343, 920), (362, 940), (365, 1200), (348, 1400), (352, 1468), (848, 1468), (848, 1400), (835, 960), (880, 930), (910, 850), (925, 800), (945, 700), (950, 600), (940, 500), (930, 400), (860, 250), (860, 0)], 760, True),
         'bride': ((560, 20, 1560, 2881), None, 560, False), 'groom': ((60, 60, 525, 878), None, 465, True)}
FILL = {'groom': [(395, 320), (424, 322), (440, 380), (454, 420), (462, 460), (469, 500), (470, 545), (440, 572), (385, 585), (375, 480)]}       # a dark sleeve in front of a dark wall, which the cut-out misses
HEAD = {'mahesh': (300, 35, 200), 'soni': (110, 10, 190), 'javed': (216, 170, 470), 'shabana': (235, 130, 640)}       # left, top, side


def sticker(src, n):
    box, poly, w, runs = STICK[n]; full = Image.open(src / f'{n}.jpg').convert('RGB')
    if poly:       # only the couple: the neighbours are left out before the cut-out is made
        p = Image.new('L', full.size); ImageDraw.Draw(p).polygon(poly, fill=255); keep = np.asarray(p) > 0
    im = full.crop(box); m = mask(im)
    if poly: m = m * nd.gaussian_filter(keep[box[1]:box[3], box[0]:box[2]].astype(np.float32), 1)
    if n in FILL: p = Image.new('L', full.size); ImageDraw.Draw(p).polygon(FILL[n], fill=255); m = np.maximum(m, nd.gaussian_filter(np.asarray(p.crop(box), np.float32) / 255, 1))
    lab, c = nd.label(m > .5); size = np.asarray(nd.sum(m > .5, lab, range(1, c + 1))); solid = np.isin(lab, 1 + np.flatnonzero(size > size.max() * .05)); m = m * nd.binary_dilation(solid, iterations=3)
    k = w / im.width if w < im.width else 1
    if k < 1: size = (round(im.width * k), round(im.height * k)); m = np.asarray(Image.fromarray((m * 255).astype('uint8')).resize(size, Image.LANCZOS), np.float32) / 255; im = im.resize(size, Image.LANCZOS)
    e = max(5, round(.0145 * max(im.size))); pad = e * 4; P = ((pad, 0 if runs else pad), (pad, pad)); a = np.pad(np.asarray(im, np.float32), P + ((0, 0),), mode='edge'); al = np.pad(m, P); al = np.clip((al - .35) / .5, 0, 1)
    tall = np.pad(al, ((0, pad), (0, 0)), mode='edge') if runs else al
    edge = np.clip((e + .7 - nd.distance_transform_edt(~nd.binary_fill_holes(nd.binary_closing(tall > .5, iterations=e // 2)))) / 1.4, 0, 1)
    sh = nd.shift(nd.gaussian_filter(edge, e * .8), (e * .7, e * .3), order=1) * .42; edge, sh = edge[:al.shape[0]], sh[:al.shape[0]]
    t = edge + sh * (1 - edge); col = (a * al[..., None] + 255 * (1 - al[..., None])) * edge[..., None] / np.maximum(t, .004)[..., None]
    o = Image.fromarray(np.dstack([col, t * 255]).clip(0, 255).astype('uint8'), 'RGBA'); o = o.crop(Image.fromarray((np.asarray(o)[..., 3] > 4).astype('uint8') * 255).getbbox()); o.save(TO / f'{n}.webp', quality=90, method=6); print(n, o.size)


def head(src, n):
    x, y, s = HEAD[n]; im = Image.open(src / f'{n}.jpg').convert('RGB'); s = min(s, im.width - x, im.height - y); im.crop((x, y, x + s, y + s)).resize((min(s, 260),) * 2, Image.LANCZOS).save(TO / f'{n}.webp', quality=88); print(n, s)


def band():
    im = Image.open(ROOT / 'tools/out/fv-band.png').convert('RGB'); a = np.asarray(im, np.float32); pale = (a.min(2) > 205) & (a.max(2) - a.min(2) < 14); lab, _ = nd.label(pale); solid = lab != lab[2, 2]
    solid = nd.binary_opening(solid, iterations=2); al = nd.gaussian_filter(nd.binary_erosion(solid, iterations=1).astype(np.float32), .8)
    lab, c = nd.label(solid); two = sorted(range(1, c + 1), key=lambda i: -(lab == i).sum())[:2]
    for i in two:
        q = nd.binary_dilation(lab == i, iterations=3); s = nd.find_objects(q.astype(int))[0]; o = Image.fromarray(np.dstack([a, al * q * 255]).astype('uint8'), 'RGBA').crop((s[1].start, s[0].start, s[1].stop, s[0].stop)); n = 'dhol' if s[1].start < 400 else 'shehnai'; o.save(TO / f'{n}.webp', quality=90, method=6); print(n, o.size)


def paper():
    rng = np.random.default_rng(5); N = 700; y, x = np.mgrid[0:N, 0:N] / N; h = np.zeros((N, N))
    for i in range(46):       # flat pieces meeting in sharp folds
        t = rng.uniform(0, np.pi); d = x * np.cos(t) + y * np.sin(t) - rng.uniform(-.3, 1.3); reach = nd.gaussian_filter(rng.random((N, N)), 90); reach = np.clip((reach - reach.mean()) / reach.std(), 0, 1.5); h += np.where(d > 0, d, 0) * reach * rng.uniform(-1, 1)
    g = nd.gaussian_filter(h, 1.2); l = nd.sobel(g, 0) * .7 + nd.sobel(g, 1); l = np.tanh((l - l.mean()) / l.std() * .7); l += rng.normal(0, .05, l.shape)
    l = np.asarray(Image.fromarray(l.astype(np.float32)).resize((1400, 1400), Image.BICUBIC))
    for n, c, k in (('peach', (244, 203, 178), 13), ('sky', (172, 207, 233), 15), ('navy', (27, 72, 124), 12), ('green', (20, 84, 58), 10)): Image.fromarray((np.array(c, np.float32) + l[..., None] * k).clip(0, 255).astype('uint8')).save(TO / f'p-{n}.webp', quality=82, method=6)
    c = nd.gaussian_filter(rng.random((900, 900)), 26, mode='wrap'); c = (c - c.mean()) / c.std(); Image.fromarray((np.array((253, 244, 222), np.float32) + (c * 3.2 + rng.normal(0, 1.6, c.shape))[..., None] * np.array([1, 1.2, 1.9])).clip(0, 255).astype('uint8')).save(TO / 'p-cream.webp', quality=80); print('papers')


if __name__ == '__main__':
    src = Path(sys.argv[1]); do = sys.argv[2:] or ['sticker', 'heads', 'band', 'paper']; TO.mkdir(parents=True, exist_ok=True)
    if 'sticker' in do: [sticker(src, n) for n in STICK]
    for n in do:
        if n in STICK: sticker(src, n)
    if 'heads' in do: [head(src, n) for n in HEAD]
    if 'band' in do: band()
    if 'paper' in do: paper()
