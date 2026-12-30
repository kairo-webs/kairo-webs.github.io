"""Make the pictures of wedding/raghav-naina from tools/out/rn-*.png (prompts/raghav.json) and draw its cloths, paper and stars.

    tools/.venv/Scripts/python tools/ai-images/layers-raghav.py [name ...]
"""
import os, subprocess, sys, tempfile
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
from cut import STUDIO, mask

ROOT = Path(__file__).resolve().parents[2]; SRC, TO = ROOT / 'tools/out', ROOT / 'wedding/raghav-naina/img'
# name: longest side on the page, and which edges the piece runs off (l, r, t, b)
THING = {'balloon': (1100, ''), 'palace': (1400, ''), 'ring': (1700, ''), 'moon': (620, ''), 'ganesh': (1000, ''), 'hills': (2560, 'lrb'), 'pelmet': (1500, 't'), 'leaves': (1100, ''), 'curtain': (2000, 'ltb'), 'garland': (1100, 'lr')}
PART = {'pelmet': (.13, 1), 'curtain': (.03, .955), 'toile': (0, .955)}       # without the rod, the hem and the painted signature
CLOTH = {'toile': 2000, 'roses': 720, 'lilies': 1600}
rng = np.random.default_rng(7)


def enlarge(im, k, name):       # kept in tools/out, so a small change does not enlarge again
    keep = SRC / f'rn-{name}-big.png'
    if keep.exists() and keep.stat().st_mtime > (SRC / f'rn-{name}.png').stat().st_mtime: return Image.open(keep).convert('RGB')
    size = (im.width * k, im.height * k); plain = im.resize(size, Image.LANCZOS)
    for _ in range(3):       # the tool sometimes gives a black picture, above all on battery
        with tempfile.TemporaryDirectory() as t:
            i, o = Path(t) / 'i.png', Path(t) / 'o.png'; im.save(i); e = STUDIO / 'realesrgan'
            subprocess.run([str(e / 'realesrgan-ncnn-vulkan.exe'), '-i', str(i), '-o', str(o), '-n', 'realesrgan-x4plus', '-t', '200'], cwd=e, check=True, capture_output=True)
            big = Image.open(o).convert('RGB').resize(size, Image.LANCZOS)
        g = lambda x: np.asarray(x.convert('L').resize((48, 48), Image.BOX), np.float32)
        if np.abs(g(big) - g(plain)).max() < 40: big = Image.blend(big, plain, .25); big.save(keep); return big
        print('bad enlargement, once more', flush=True)
    sys.exit('Real-ESRGAN gives broken pictures. Is the PC on battery?')


def thing(n):
    """Everything was painted on royal blue: what is not that blue, lighter or darker, belongs to the piece. The shadow is made new."""
    px, runs = THING[n]; big = enlarge(Image.open(SRC / f'rn-{n}.png').convert('RGB'), 2, n); y0, y1 = PART.get(n, (0, 1)); big = big.crop((0, round(y0 * big.height), big.width, round(y1 * big.height))); a = np.asarray(big, np.float32); s = nd.gaussian_filter(a, (1.2, 1.2, 0)); H, W = s.shape[:2]
    edge = np.concatenate([s[:30].reshape(-1, 3), s[-30:].reshape(-1, 3), s[:, :30].reshape(-1, 3), s[:, -30:].reshape(-1, 3)]); blue = edge[(edge[:, 2] > edge[:, 0] + 60) & (edge[:, 2] > edge[:, 1] + 35)]; bg = np.median(blue, 0)
    k = (s * bg).sum(2) / (bg * bg).sum(); rest = np.abs(s - k[..., None] * bg).max(2); m = np.clip((rest - 17) / 20, 0, 1)
    solid = nd.binary_closing(m > .5, iterations=3); lab, c = nd.label(~solid); size = np.asarray(nd.sum(~solid, lab, range(1, c + 1))); solid |= np.isin(lab, 1 + np.flatnonzero(size < 900))
    lab, c = nd.label(solid); size = np.asarray(nd.sum(solid, lab, range(1, c + 1))); solid = np.isin(lab, 1 + np.flatnonzero(size > max(size.max() * .02, 1500)))
    al = nd.gaussian_filter(nd.binary_erosion(solid, iterations=2, border_value=1).astype(np.float32), 1.1)
    # the colour of the edge comes from inside the piece, so no blue line stays
    core = nd.binary_erosion(solid, iterations=5, border_value=1); i = nd.distance_transform_edt(~core, return_distances=False, return_indices=True); col = np.where(core[..., None], a, a[i[0], i[1]])
    pad = 90; P = [(0 if 't' in runs else pad, 0 if 'b' in runs else pad), (0 if 'l' in runs else pad, 0 if 'r' in runs else pad)]
    col = np.pad(col, P + [(0, 0)], mode='edge'); al = np.pad(al, P)
    far = nd.shift(nd.gaussian_filter(al, 26, mode='nearest'), (26, 12), order=1, mode='nearest'); tight = nd.shift(nd.gaussian_filter(al, 7, mode='nearest'), (7, 4), order=1, mode='nearest'); sh = np.clip(far * .5 + tight * .3, 0, .72) * (1 - al); t = al + sh
    out = np.dstack([(col * al[..., None] + np.array([2, 14, 44]) * sh[..., None]) / np.maximum(t, .004)[..., None], t * 255]).clip(0, 255).astype('uint8'); o = Image.fromarray(out, 'RGBA')
    c = 14; o = o.crop((c * ('l' in runs), c * ('t' in runs), o.width - c * ('r' in runs), o.height - c * ('b' in runs))); t = np.asarray(o)[..., 3] / 255       # the rows at the very edge have no colour behind them
    box = list(Image.fromarray((t > .02).astype('uint8') * 255).getbbox())
    if n == 'garland': box[0], box[2] = 0, o.width
    o = o.crop(box); o.thumbnail((px, px), Image.LANCZOS)
    if n == 'garland': m = Image.new('RGBA', (o.width * 2, o.height)); m.paste(o, (0, 0)); m.paste(o.transpose(Image.FLIP_LEFT_RIGHT), (o.width, 0)); o = m       # joins itself without a line
    if n == 'curtain': o = o.resize((480, round(o.height * 480 / o.width)), Image.LANCZOS); m = Image.new('RGBA', (480, o.height * 2)); m.paste(o, (0, 0)); m.paste(o.transpose(Image.FLIP_TOP_BOTTOM), (0, o.height)); o = m
    o.save(TO / f'{n}.webp', quality=86, method=6); print(n, o.size, flush=True)
    if n in ('balloon', 'palace', 'moon'): o.thumbnail((300, 300), Image.LANCZOS); o.save(TO / f'{n}-s.webp', quality=86, method=6)


def cloth(n):
    big = enlarge(Image.open(SRC / f'rn-{n}.png').convert('RGB'), 2, n); y0, y1 = PART.get(n, (0, 1)); big = big.crop((0, round(y0 * big.height), big.width, round(y1 * big.height))); big.thumbnail((CLOTH[n],) * 2, Image.LANCZOS)
    if n == 'toile': v = np.asarray(big, np.float32); q = v.shape[0] // 5; k = np.linspace(0, 1, q)[:, None, None]; top = v[:q] * k + v[-q:] * (1 - k); v = np.concatenate([top, v[q:-q]]); v = 255 - (255 - v) * np.array([1.12, .82, .95]) * .8; big = Image.fromarray(v.clip(0, 255).astype('uint8'))       # softer, and it repeats downwards
    if n == 'roses': v = np.asarray(big, np.float32); v = 255 * (v / 255) ** 1.15 * np.array([.52, .47, .8]) + np.array([14, 8, 40]); v = np.where(v > 120, 120 + (v - 120) * .45, v); big = Image.fromarray(v.clip(0, 255).astype('uint8'))       # darker, so white words stay easy to read
    if n == 'roses': w = big.width; m = Image.new('RGB', (2 * w, 2 * w)); f = big.transpose(Image.FLIP_LEFT_RIGHT); m.paste(big, (0, 0)); m.paste(f, (w, 0)); m.paste(big.transpose(Image.FLIP_TOP_BOTTOM), (0, w)); m.paste(f.transpose(Image.FLIP_TOP_BOTTOM), (w, w)); big = m       # joins itself without a line
    big.save(TO / f'{n}.webp', quality=82, method=6); print(n, big.size, flush=True)


def noise(h, w, size, seed):       # soft clouds that repeat without a line
    r = np.random.default_rng(seed).standard_normal((h, w)); fy, fx = np.fft.fftfreq(h)[:, None] * h, np.fft.fftfreq(w)[None] * w
    q = np.real(np.fft.ifft2(np.fft.fft2(r) * np.exp(-(fy ** 2 / (2 * (h / size[0]) ** 2) + fx ** 2 / (2 * (w / size[1]) ** 2))))); return (q - q.mean()) / q.std()


def paper():       # deep blue handmade paper
    N = 1024; v = noise(N, N, (240, 240), 1) * .5 + noise(N, N, (60, 60), 2) * .32 + noise(N, N, (7, 26), 3) * .22 + noise(N, N, (3, 3), 4) * .16
    c = np.array([6, 82, 158]) + v[..., None] * np.array([5, 13, 17]); Image.fromarray(c.clip(0, 255).astype('uint8')).save(TO / 'paper.webp', quality=84, method=6); print('paper', flush=True)


def ikat():       # the woven blue cloth: an ogee lattice, a row of stars, turrets, scallops; every thread slips a little, as in real ikat
    K = 3; W, H = 256, 1024; im = Image.new('L', (W * K // 2, H * K), 0); d = ImageDraw.Draw(im); S = lambda p: [(x * K, y * K) for x, y in p]; line = lambda p, w, c=255: d.line(S(p), fill=c, width=round(w * K), joint='curve')
    y = np.arange(0, 321, 2); x = 64 + 50 * np.cos(y / 160 * 2 * np.pi)
    line(list(zip(x, y + 20)), 11); line(list(zip(128 - x, y + 20)), 5, 170)
    for cy in (100, 180, 260, 340, 20):
        for q in (0, 128):
            d.polygon(S([(q, cy - 34), (q + 17, cy), (q, cy + 34), (q - 17, cy)]), fill=255); d.polygon(S([(q, cy - 15), (q + 7, cy), (q, cy + 15), (q - 7, cy)]), fill=0)
        for s in (-1, 1): d.ellipse([(64 + s * 22 - 6) * K, (cy + 32) * K, (64 + s * 22 + 6) * K, (cy + 48) * K], fill=210)
    jag = lambda y0, a, w, n, c=255: line([(i * 128 / n / 2, y0 + (a if i % 2 else 0) + (a * .7 if i % 4 == 2 else 0)) for i in range(2 * n + 1)], w, c)
    jag(408, 16, 9, 4); jag(432, 14, 4, 4, 150)
    for q in (0, 128):       # stars in a row
        d.polygon(S([(q, 478), (q + 13, 515), (q + 46, 528), (q + 13, 541), (q, 578), (q - 13, 541), (q - 46, 528), (q - 13, 515)]), fill=255); d.ellipse([(q - 8) * K, 520 * K, (q + 8) * K, 536 * K], fill=0)
    d.polygon(S([(64, 506), (72, 528), (64, 550), (56, 528)]), fill=220); jag(612, 20, 9, 3)
    for q in (0, 128):       # turrets
        d.polygon(S([(q - 40, 760), (q - 40, 716), (q - 27, 716), (q - 27, 700), (q - 15, 700), (q - 15, 680), (q, 650), (q + 15, 680), (q + 15, 700), (q + 27, 700), (q + 27, 716), (q + 40, 716), (q + 40, 760)]), fill=255); d.polygon(S([(q - 12, 760), (q - 12, 726), (q, 708), (q + 12, 726), (q + 12, 760)]), fill=0)
    d.polygon(S([(64, 690), (76, 726), (64, 760), (52, 726)]), fill=200); d.rectangle([0, 764 * K, 128 * K, 772 * K], fill=255)
    for q in range(0, 129, 32): d.ellipse([(q - 4) * K, 790 * K, (q + 4) * K, 802 * K], fill=200)
    for q in (0, 128): d.polygon(S([(q, 826), (q + 20, 872), (q, 918), (q - 20, 872)]), fill=255); d.polygon(S([(q, 850), (q + 9, 872), (q, 894), (q - 9, 872)]), fill=0)
    jag(850, 26, 7, 2, 230); jag(890, 26, 7, 2, 230); jag(946, 18, 10, 4); jag(972, 12, 4, 4, 150)
    half = np.asarray(im.resize((W // 2, H), Image.LANCZOS), np.float32) / 255; a = np.concatenate([half, half[:, ::-1]], 1); a = np.tile(a, (1, 4)); w = a.shape[1]
    slip = np.repeat(np.random.default_rng(3).normal(0, 3.4, w // 2), 2) + nd.gaussian_filter1d(np.random.default_rng(4).normal(0, 20, w), 9, mode='wrap'); a = np.stack([np.roll(a[:, x], int(round(slip[x]))) for x in range(w)], 1)
    a = nd.gaussian_filter(a, (2.4, .55), mode='wrap') * (.8 + .1 * noise(H, w, (90, 90), 5)); weave = 1 + .05 * noise(H, w, (14, 1.2), 6) + .035 * noise(H, w, (1.2, 12), 7); big = noise(H, w, (260, 260), 8)[..., None]
    c = np.array([4, 52, 104]) + big * np.array([1, 4, 7]) + a[..., None] * np.array([5, 44, 82]); Image.fromarray((c * weave[..., None]).clip(0, 255).astype('uint8')).save(TO / 'ikat.webp', quality=82, method=6); print('ikat', flush=True)


def stars():       # folded gold paper stars and scraps of gold leaf
    N = 256; K = 3; leaf = noise(N, N, (10, 10), 11) * 13 + noise(N, N, (2.5, 2.5), 12) * 11
    def star(pts, inner, long=1., small=.62):
        im = Image.new('L', (N * K, N * K), 0); mk = im.copy(); d, e = ImageDraw.Draw(im), ImageDraw.Draw(mk); c = N * K / 2; R = N * K * .44
        for i in range(pts):
            t = i / pts * 2 * np.pi - np.pi / 2; r = R * (long if i % 2 == 0 else small); h = np.pi / pts; tip = (c + np.cos(t) * r, c + np.sin(t) * r)
            for s, v in ((-1, 215), (1, 150)): q = (c + np.cos(t + s * h) * R * inner, c + np.sin(t + s * h) * R * inner); d.polygon([(c, c), tip, q], fill=v); e.polygon([(c, c), tip, q], fill=255)
        return im, mk
    def scrap(seed):
        r = np.random.default_rng(seed); im = Image.new('L', (N * K, N * K), 0); d = ImageDraw.Draw(im); t = np.sort(r.uniform(0, 2 * np.pi, 9)); q = r.uniform(.16, .4, 9) * N * K; p = [(N * K / 2 + np.cos(x) * y, N * K / 2 + np.sin(x) * y) for x, y in zip(t, q)]; d.polygon(p, fill=190); mk = Image.new('L', im.size, 0); ImageDraw.Draw(mk).polygon(p, fill=255); return im, mk
    for i, (im, mk) in enumerate([star(8, .17), star(8, .2, 1, .5), star(5, .42, 1, 1), star(4, .15, 1, 1), scrap(4), scrap(9)]):
        v = np.asarray(im.resize((N, N), Image.LANCZOS), np.float32) / 255; m = np.asarray(mk.resize((N, N), Image.LANCZOS), np.float32) / 255; g = v[..., None] ** .8 * np.array([255, 220, 138]) + 14 + leaf[..., None] * np.array([1, .95, .7]); sh = np.clip(nd.shift(nd.gaussian_filter(m, 5), (6, 3), order=1), 0, 1) * .55 * (1 - m); t = m + sh
        o = np.dstack([(g * m[..., None] + np.array([2, 14, 44]) * sh[..., None]) / np.maximum(t, .004)[..., None], t * 255]).clip(0, 255).astype('uint8'); Image.fromarray(o, 'RGBA').resize((160, 160), Image.LANCZOS).save(TO / f'st{i}.webp', quality=88, method=6)
    print('stars', flush=True)


def shadowed(col, al):       # the same soft shadow as in thing()
    al = np.pad(al, 60); col = np.pad(col, ((60, 60), (60, 60), (0, 0)), mode='edge'); sh = np.clip(nd.shift(nd.gaussian_filter(al, 14), (14, 7), order=1) * .5 + nd.shift(nd.gaussian_filter(al, 4), (4, 2), order=1) * .3, 0, .7) * (1 - al); t = al + sh
    o = Image.fromarray(np.dstack([(col * al[..., None] + np.array([30, 22, 40]) * sh[..., None]) / np.maximum(t, .004)[..., None], t * 255]).clip(0, 255).astype('uint8'), 'RGBA'); return o.crop(Image.fromarray((t > .02).astype('uint8') * 255).getbbox())


def pair():       # Radha and Krishna, cut out of an old print, with a paper edge like the other pieces
    im = Image.open(SRC / 'rn-photos/hill.jpg').convert('RGB').crop((330, 690, 1450, 2090)); m = mask(im); solid = nd.binary_fill_holes(m > .5); lab, c = nd.label(solid); solid = lab == 1 + int(np.argmax(nd.sum(solid, lab, range(1, c + 1))))
    solid = nd.binary_opening(solid, iterations=4); a = np.pad(255 * (np.asarray(im, np.float32) / 255) ** .8, ((20, 20), (20, 20), (0, 0)), mode='edge'); solid = np.pad(solid, 20); inner = nd.gaussian_filter(solid.astype(np.float32), 1.2)[..., None]; rim = nd.gaussian_filter(nd.binary_dilation(solid, iterations=9).astype(np.float32), 1.6)
    o = shadowed(a * inner + np.array([248, 240, 226]) * (1 - inner), rim); o.thumbnail((900, 900), Image.LANCZOS); o.save(TO / 'pair.webp', quality=86, method=6); print('pair', o.size, flush=True)


def om():       # mother of pearl with a gold edge
    f = ImageFont.truetype('C:/Windows/Fonts/Nirmala.ttc', 620) if Path('C:/Windows/Fonts/Nirmala.ttc').exists() else ImageFont.truetype('C:/Windows/Fonts/Nirmala.ttf', 620); im = Image.new('L', (900, 900)); ImageDraw.Draw(im).text((450, 450), 'ॐ', font=f, fill=255, anchor='mm'); box = im.getbbox(); im = im.crop((box[0] - 40, box[1] - 40, box[2] + 40, box[3] + 40)); g = np.asarray(im, np.float32) / 255; H, W = g.shape
    fat = nd.binary_dilation(g > .5, iterations=7); rim = nd.gaussian_filter(nd.binary_dilation(g > .5, iterations=17).astype(np.float32), 1.4); d = nd.distance_transform_edt(fat); y, x = np.mgrid[0:H, 0:W]; w = x / W * 5 + y / H * 4 + noise(H, W, (60, 60), 21) * .8
    pearl = np.dstack([225 + 26 * np.sin(w), 226 + 20 * np.sin(w + 2), 236 + 18 * np.sin(w + 4)]); ly, lx = np.gradient(nd.gaussian_filter(np.minimum(d, 26), 3)); pearl = pearl + ((-ly - lx) * 46)[..., None]; gold = np.array([222, 178, 92]) + (noise(H, W, (5, 5), 22) * 14)[..., None]; k = nd.gaussian_filter(fat.astype(np.float32), 1.1)[..., None]
    o = shadowed(pearl * k + gold * (1 - k), rim); o.thumbnail((620, 620), Image.LANCZOS); o.save(TO / 'om.webp', quality=88, method=6); print('om', o.size, flush=True)


def emblem():       # the painted Ganesha as a fine line drawing; only its shape is used, the page gives the colour
    im = Image.open(SRC / 'rn-ganesh.png').convert('RGB').resize((1536, 1920), Image.LANCZOS); a = np.asarray(im, np.float32); s = nd.gaussian_filter(a, (1.5, 1.5, 0)); blue = (s[..., 2] > s[..., 0] + 60) & (s[..., 2] > s[..., 1] + 45)
    body = nd.binary_fill_holes(~blue); lab, c = nd.label(body); body = lab == 1 + int(np.argmax(nd.sum(body, lab, range(1, c + 1)))); inside = nd.binary_erosion(body, iterations=30)       # without the white paper edge
    g = a[..., 0] * .2 + a[..., 1] * .5 + a[..., 2] * .3; d = nd.gaussian_filter(g, 2.6) - nd.gaussian_filter(g, 9); al = np.clip((-d - 5) / 9, 0, 1) * inside; solid = al > .5; lab, c = nd.label(solid); size = np.asarray(nd.sum(solid, lab, range(1, c + 1))); al = al * nd.binary_dilation(np.isin(lab, 1 + np.flatnonzero(size > 420)), iterations=3); al = nd.gaussian_filter(al, .8)
    o = Image.fromarray(np.dstack([np.zeros((*al.shape, 3)), al * 255]).astype('uint8'), 'RGBA'); b = Image.fromarray((al > .3).astype('uint8') * 255).getbbox(); s = max(b[2] - b[0], b[3] - b[1]); c = Image.new('RGBA', (s, s)); p = o.crop(b); c.paste(p, ((s - p.width) // 2, (s - p.height) // 2)); c.resize((720, 720), Image.LANCZOS).save(TO / 'emblem.webp', quality=90, method=6); print('emblem', flush=True)


# name: middle (x, y) and height of the crop, as parts of the picture
CROP = {'e1': (.44, .5, 1), 'e2': (.52, .47, .74), 'e3': (.47, .5, 1), 'e4': (.56, .56, .66), 'e5': (.5, .5, 1), 'e6': (.47, .57, .84), 'l1': (.52, .5, 1), 'l3': (.48, .69, .62), 'l4': (.56, .55, .9),
        'r1': (.4, .33, .5), 'r2': (.42, .5, .7), 'r3': (.5, .5, 1), 'r4': (.42, .42, .56), 'k1': (.5, .5, .62), 'k2': (.55, .53, .36), 'k3': (.52, .58, .4), 'k4': (.5, .32, .48), 'i1': (.27, .5, 1), 'i2': (.42, .55, .9), 'i3': (.45, .36, .6), 'i4': (.53, .5, .95)}


def photos():
    for n, (x, y, h) in CROP.items():
        im = Image.open(SRC / f'rn-photos/{n}.jpg').convert('RGB'); H = h * im.height; W = H * {'e': .64, 'l': .76}.get(n[0], 1)
        if W > im.width: H *= im.width / W; W = im.width
        l, t = min(max(0, x * im.width - W / 2), im.width - W), min(max(0, y * im.height - H / 2), im.height - H); im = im.crop((round(l), round(t), round(l + W), round(t + H))); im.thumbnail((760, 760) if n[0] in 'el' else (360, 360), Image.LANCZOS); im.save(TO / f'{n}.webp', quality=84, method=6)
    print('photos', flush=True)


if __name__ == '__main__':
    TO.mkdir(parents=True, exist_ok=True); own = {'paper': paper, 'ikat': ikat, 'stars': stars, 'pair': pair, 'om': om, 'photos': photos, 'emblem': emblem}
    for n in sys.argv[1:] or [*own, *THING, *CLOTH]: own[n]() if n in own else thing(n) if n in THING else cloth(n)
