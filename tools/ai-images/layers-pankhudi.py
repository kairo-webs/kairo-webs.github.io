"""Cut the pictures of Products/pankhudi out of tools/out/pk-*.png (prompts/pankhudi.json).

    tools/.venv/Scripts/python tools/ai-images/layers-pankhudi.py [rose bits-rose petals heart bloom stems-1 wrap hands ...]
"""
import importlib.util, json, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from cut import clean, grid, mask

HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[1]; SRC, TO = ROOT / 'tools/out', ROOT / 'Products/pankhudi/img'
spec = importlib.util.spec_from_file_location('aparna', HERE / 'layers-aparna.py'); ap = importlib.util.module_from_spec(spec); spec.loader.exec_module(ap); enlarge, solid = ap.enlarge, ap.solid
BUNCH = ['rose', 'peony', 'sun', 'lav', 'lily', 'tulip']; STEMS = {'stems-1': ['rose', 'peony', 'sun'], 'stems-2': ['lav', 'lily', 'tulip'], 'stems-3': ['euca', 'gyp', 'fern']}; PHOTO = {'market': 2000}
save = lambda o, n, q=88: (o.save(TO / f'{n}.webp', quality=q, method=5), print(n, o.size, flush=True))
back = lambda im: (lambda a: np.median(np.concatenate([a[:12].reshape(-1, 3), a[:, :12].reshape(-1, 3), a[:, -12:].reshape(-1, 3)]), 0))(np.asarray(im, np.float32))


def shape(im, fine=False, extra=True):       # the object's mask; fine: also keep thin twigs by their difference to the backdrop; extra: fill half see-through cloth (not on a dark backdrop: it takes the lit floor too)
    bg = back(im); m = mask(im)
    if extra: m = solid(im, m, bg)
    if fine: a = np.abs(np.asarray(im, np.float32) - bg).max(2); m = np.maximum(m * (a > 7), np.clip((a - 14) / 30, 0, 1))
    lab, n = nd.label(m > .35, np.ones((3, 3))); keep = np.zeros(n + 1, bool); size = nd.sum(m > .35, lab, range(n + 1)); keep[1:] = size[1:] > size[1:].max() * (.002 if fine else .01); return m * (nd.binary_dilation(keep[lab], iterations=3))


def lift(im, m, w):       # the masked part, enlarged, without the backdrop's colour at its edge
    bg = back(im)
    big = enlarge(im, w); M = np.asarray(Image.fromarray((m * 255).astype('uint8')).resize(big.size, Image.LANCZOS), np.float32) / 255
    return clean(big, M, bg).crop(Image.fromarray((M > .3).astype('uint8') * 255).getbbox())


def cutout(im, w, fine=False, extra=True): return lift(im, shape(im, fine, extra), w)


def three(im, fine):       # three stems whose leaves reach into each other's third of the picture
    m = shape(im, fine); lab, n = nd.label(m > .35, np.ones((3, 3))); size = nd.sum(m > .35, lab, range(1, n + 1)); x = np.array([c[1] for c in nd.center_of_mass(m > .35, lab, range(1, n + 1))]); big = sorted(np.argsort(size)[-3:], key=lambda i: x[i])
    return [m * nd.binary_dilation(np.isin(lab, [i + 1 for i in range(n) if min(big, key=lambda b: abs(x[b] - x[i])) == g]), iterations=3) for g in big]


def pad(o, ratio, h):       # in the middle of an empty picture of a fixed shape
    H = max(o.height, round(o.width / ratio)); c = Image.new('RGBA', (round(H * ratio), H)); c.paste(o, ((c.width - o.width) // 2, (H - o.height) // 2)); return c.resize((round(h * ratio), h), Image.LANCZOS)


def one(n):
    im = Image.open(SRC / f'pk-{n}.png').convert('RGB')
    if n in BUNCH: o = cutout(im, 1700, extra=n != 'lily'); save(pad(o, .89, 1300), f'b-{n}'); save(pad(o, .89, 760), f'b-{n}-s')
    elif n.startswith('bits-'): grid(im, str(TO / f'p-{n[5:]}')); print(n, flush=True)
    elif n == 'petals':
        w, h = im.width // 3, im.height // 4        # the picture has four rows; these nine stand with the base down
        for k, c in enumerate((0, 1, 2, 3, 6, 8, 9, 10, 11)): o = cutout(im.crop((c % 3 * w, c // 3 * h, c % 3 * w + w, c // 3 * h + h)), w * 2); o.thumbnail((560, 560), Image.LANCZOS); save(o, f'q-{k}')
    elif n in ('heart', 'bloom'): save(pad(cutout(im, 1400), 1, 1100), n)
    elif n in STEMS:
        w = im.width // 3; parts = three(im, n == 'stems-3') if n != 'stems-2' else None
        for k, s in enumerate(STEMS[n]): o = lift(im, parts[k], im.width * 2) if parts else cutout(im.crop((k * w, 0, k * w + w, im.height)), w * 2, fine=s == 'lav'); o.thumbnail((900, 1100), Image.LANCZOS); save(o, f'stem-{s}')
    elif n == 'wrap': o = cutout(im, 1500, extra=False); o.thumbnail((1000, 1000), Image.LANCZOS); save(o, 'wrap')
    else: save(enlarge(im, PHOTO.get(n, 1200)), n, 84)


if __name__ == '__main__':
    for n in sys.argv[1:] or [j['n'][3:] for j in json.loads((HERE / 'prompts/pankhudi.json').read_text(encoding='utf-8'))]: one(n)
