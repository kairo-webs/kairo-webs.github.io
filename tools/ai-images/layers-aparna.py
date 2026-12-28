"""Cut the pictures of wedding/aparna-shivansh out of tools/out/ap-*.png (prompts/aparna.json).

    tools/.venv/Scripts/python tools/ai-images/layers-aparna.py [name ...]
"""
import os, subprocess, sys, tempfile
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage as nd
from cut import STUDIO, clean, grid, mask

ROOT = Path(__file__).resolve().parents[2]; SRC, TO = ROOT / 'tools/out', ROOT / 'wedding/aparna-shivansh/img'
WIDE = {'gate': 2400, 'temple': 2400, 'end': 2400, 'couple': 2200, 'ling': 2200, 'dawn': 1800}
THING = {'hand-s': 1500, 'hand-p': 1500, 'foot': 1700, 'palm': 1500, 'cobra': 700, 'trishul': 620, 'bell': 420, 'lilac': 620}
PHOTO = {'photo': 1800, 'm1': 480, 'm2': 480, 'm3': 480, 'm4': 480, 'm5': 480}
INK = {'ganesh': 520, 'etch': 900}       # dark lines on white: white becomes clear


def enlarge(im, w):
    size = (w, round(im.height * w / im.width)); plain = im.resize(size, Image.LANCZOS)
    for _ in range(3):       # the tool sometimes gives a black picture, above all on battery
        with tempfile.TemporaryDirectory() as t:
            i, o = Path(t) / 'i.png', Path(t) / 'o.png'; im.save(i); e = STUDIO / 'realesrgan'
            subprocess.run([str(e / 'realesrgan-ncnn-vulkan.exe'), '-i', str(i), '-o', str(o), '-n', 'realesrgan-x4plus', '-t', '200'], cwd=e, check=True, capture_output=True)
            big = Image.open(o).convert('RGB').resize(size, Image.LANCZOS)
        g = lambda x: np.asarray(x.convert('L').resize((48, 48), Image.BOX), np.float32)
        if np.abs(g(big) - g(plain)).max() < 40: return Image.blend(big, plain, .25)
        print('bad enlargement, once more', flush=True)
    sys.exit('Real-ESRGAN gives broken pictures. Is the PC on battery?')


def sky(im):       # the plain blue above the mountains: near the colour of the sky at the left and right edge of the same row
    a = np.asarray(im, np.float32); h, w = a.shape[:2]; top = int(h * .34); ref = np.median(np.concatenate([a[:, :50], a[:, -50:]], 1), 1); ref[top:] = ref[top - 1]
    b = nd.gaussian_filter(a, (.8, .8, 0)); near = (np.abs(b - nd.gaussian_filter1d(ref, 6, 0)[:, None]).max(2) < 30) | (b[..., 2] - b[..., 0] > 78); near[int(h * .5):] = False
    lab, _ = nd.label(near); return nd.binary_fill_holes(lab == lab[4, w // 2])


def solid(im, m, bg, join=2):       # cloth and flowers that the cutter left half see-through: more colourful or brighter than the backdrop (shadows are neither)
    a = nd.gaussian_filter(np.asarray(im, np.float32), (.7, .7, 0)); more = np.maximum(a.max(2) - a.min(2) - (bg.max() - bg.min()) - 14, (a.min(2) - bg.min() - 12) * 1.2)
    c = np.clip(more / 26, 0, 1); keep = nd.binary_closing(c > .5, iterations=join); lab, _ = nd.label(keep | (m > .5)); ids = np.unique(lab[m > .8]); q = np.isin(lab, ids[ids > 0])
    return np.maximum(m, np.minimum(nd.gaussian_filter(nd.binary_erosion(nd.binary_fill_holes(q & keep), iterations=1).astype(np.float32), .9) * 1.15, 1))


def scene(n):
    im = Image.open(SRC / f'ap-{n}.png').convert('RGB'); big = enlarge(im, WIDE[n])
    if n == 'couple':      # the sky goes, so the names can stand behind the mountain
        a = nd.gaussian_filter(1 - nd.binary_dilation(sky(im), iterations=2).astype(np.float32), 1.1)
        big.putalpha(Image.fromarray((a * 255).astype('uint8')).resize(big.size, Image.LANCZOS))
    big.save(TO / f'{n}.webp', quality=84, method=6); w, h = big.size; k = min(w, round(h * (.8 if n == 'end' else .66))); x = round((w - k) * {'gate': .09, 'end': .66}.get(n, .5)); s = big.crop((x, 0, x + k, h)); s.thumbnail((1200, 1700), Image.LANCZOS); s.save(TO / f'{n}-s.webp', quality=82, method=6); print(n, big.size, s.size, flush=True)


def stone():       # the shivling alone, laid over the cobra so that it rises behind the stone; same size as ling.webp
    big = Image.open(TO / 'ling.webp').convert('RGB'); w, h = big.size; box = [round(v) for v in (w * .38, h * .085, w * .64, h * .36)]; im = big.crop(box); a = nd.gaussian_filter(np.asarray(im, np.float32), (2, 2, 0))
    grey = nd.binary_opening(a.max(2) - a.min(2) < 34, iterations=3); lab, _ = nd.label(grey); q = nd.binary_fill_holes(nd.binary_closing(np.pad(lab == lab[im.height // 2, int(im.width * .30)], 40), iterations=16))[40:-40, 40:-40]
    im.putalpha(Image.fromarray((nd.gaussian_filter(nd.binary_erosion(q, iterations=2).astype(np.float32), 1.4) * 255).astype('uint8'))); im.save(TO / 'stone.webp', quality=88, method=6); print('stone', im.size, flush=True)


def thing(n):
    im = Image.open(SRC / f'ap-{n}.png').convert('RGB'); a = np.asarray(im, np.float32); bg = np.median(np.concatenate([a[:12].reshape(-1, 3), a[-12:].reshape(-1, 3)]), 0); m = mask(im)
    if n in ('hand-s', 'hand-p', 'palm'): m = solid(im, m, bg)
    if n == 'palm': y, x = im.height * 58 // 100, im.width // 2; m[y:, :x] = solid(im.crop((0, y, x, im.height)), m[y:, :x] * (m[y:, :x] > .5), bg, 5)      # the white flowers
    big = enlarge(im, im.width * 2); m = np.asarray(Image.fromarray((m * 255).astype('uint8')).resize(big.size, Image.LANCZOS), np.float32) / 255; o = clean(big, m, bg); o = o.crop(Image.fromarray((m > .3).astype('uint8') * 255).getbbox()); o = ImageOps.mirror(o) if n == 'foot' else o; o.thumbnail((THING[n], THING[n]), Image.LANCZOS); o.save(TO / f'{n}.webp', quality=88, method=6); print(n, o.size, flush=True)


def photo(n):
    im = Image.open(SRC / f'ap-{n}.png').convert('RGB'); w = PHOTO[n]; (enlarge(im, w) if w > im.width else im.resize((w, w), Image.LANCZOS)).save(TO / f'{n}.webp', quality=84, method=6); print(n, flush=True)


def ink(n):
    im = Image.open(SRC / f'ap-{n}.png').convert('RGB'); a = np.asarray(enlarge(im, im.width * 2), np.float32); m = np.clip((244 - a.min(2)) / 120, 0, 1); o = clean(Image.fromarray(a.astype('uint8')), m, np.array([255., 255., 255.])); o = o.crop(Image.fromarray((m > .3).astype('uint8') * 255).getbbox()); o.thumbnail((INK[n], INK[n]), Image.LANCZOS); o.save(TO / f'{n}.webp', quality=90, method=6); print(n, o.size, flush=True)


if __name__ == '__main__':
    for n in sys.argv[1:] or [*WIDE, *THING, *PHOTO, *INK, 'bits']:
        if n == 'bits': grid(Image.open(SRC / 'ap-bits.png').convert('RGB'), str(TO / 'bit'))
        elif n == 'stone': stone()
        elif n in WIDE: scene(n); n == 'ling' and stone()
        elif n in PHOTO: photo(n)
        elif n in INK: ink(n)
        else: thing(n)
