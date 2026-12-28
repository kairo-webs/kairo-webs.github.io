"""Cut the pictures of Products/pankhudi out of tools/out/pk-*.png (prompts/pankhudi.json).

    tools/.venv/Scripts/python tools/ai-images/layers-pankhudi.py [rose bits-rose petals heart bloom-1 stems-1 wrap hands ...]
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


def cutout(im, w, fine=False, extra=True):       # the object alone, enlarged; fine: also keep thin twigs by their difference to the backdrop
    bg = back(im); m = mask(im)
    if extra: m = solid(im, m, bg)
    if fine: a = np.abs(np.asarray(im, np.float32) - bg).max(2); m = np.maximum(m * (a > 7), np.clip((a - 14) / 30, 0, 1))
    lab, n = nd.label(m > .35); keep = np.zeros(n + 1, bool); size = nd.sum(m > .35, lab, range(n + 1)); keep[1:] = size[1:] > size[1:].max() * (.002 if fine else .01); m = m * (nd.binary_dilation(keep[lab], iterations=3))
    big = enlarge(im, w); M = np.asarray(Image.fromarray((m * 255).astype('uint8')).resize(big.size, Image.LANCZOS), np.float32) / 255
    return clean(big, M, bg).crop(Image.fromarray((M > .3).astype('uint8') * 255).getbbox())


def pad(o, ratio, h):       # in the middle of an empty picture of a fixed shape
    H = max(o.height, round(o.width / ratio)); c = Image.new('RGBA', (round(H * ratio), H)); c.paste(o, ((c.width - o.width) // 2, (H - o.height) // 2)); return c.resize((round(h * ratio), h), Image.LANCZOS)


def one(n):
    im = Image.open(SRC / f'pk-{n}.png').convert('RGB')
    if n in BUNCH: o = cutout(im, 1700); save(pad(o, .89, 1300), f'b-{n}'); save(pad(o, .89, 760), f'b-{n}-s')
    elif n.startswith('bits-'): grid(im, str(TO / f'p-{n[5:]}')); print(n, flush=True)
    elif n == 'petals':
        for k in range(9): w, h = im.width // 3, im.height // 3; c = im.crop((k % 3 * w, k // 3 * h, k % 3 * w + w, k // 3 * h + h)); o = cutout(c, w * 2); o.thumbnail((560, 560), Image.LANCZOS); save(o, f'q-{k}')
    elif n == 'heart' or n.startswith('bloom'): save(pad(cutout(im, 1300), 1, 1000 if n[-1] in 't4' else 720), n)
    elif n in STEMS:
        w = im.width // 3
        for k, s in enumerate(STEMS[n]): o = cutout(im.crop((k * w, 0, k * w + w, im.height)), w * 2, fine=n == 'stems-3' or s == 'lav'); o.thumbnail((900, 1100), Image.LANCZOS); save(o, f'stem-{s}')
    elif n == 'wrap': o = cutout(im, 1500); o.thumbnail((1000, 1000), Image.LANCZOS); save(o, 'wrap')
    else: save(enlarge(im, PHOTO.get(n, 1200)), n, 84)


if __name__ == '__main__':
    for n in sys.argv[1:] or [j['n'][3:] for j in json.loads((HERE / 'prompts/pankhudi.json').read_text(encoding='utf-8'))]: one(n)
