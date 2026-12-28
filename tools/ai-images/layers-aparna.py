"""Cut the pictures of wedding/aparna-shivansh out of tools/out/ap-*.png (prompts/aparna.json).

    tools/.venv/Scripts/python tools/ai-images/layers-aparna.py [name ...]
"""
import os, subprocess, sys, tempfile
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from cut import STUDIO, clean, grid, mask
from depth import depth, guided

ROOT = Path(__file__).resolve().parents[2]; SRC, TO = ROOT / 'tools/out', ROOT / 'wedding/aparna-shivansh/img'
WIDE = {'gate': 2400, 'temple': 2400, 'end': 2400, 'couple': 2200, 'ling': 2200, 'dawn': 1800}
THING = {'hand-s': 1500, 'hand-p': 1500, 'foot': 1700, 'palm': 1500, 'cobra': 700, 'trishul': 620, 'bell': 420, 'lilac': 620}
PHOTO = {'photo': 1800, 'm1': 480, 'm2': 480, 'm3': 480, 'm4': 480, 'm5': 480}
INK = {'ganesh': 520, 'etch': 900}       # dark lines on white: white becomes clear


def enlarge(im, w):
    with tempfile.TemporaryDirectory() as t:
        i, o = Path(t) / 'i.png', Path(t) / 'o.png'; im.save(i); e = STUDIO / 'realesrgan'
        subprocess.run([str(e / 'realesrgan-ncnn-vulkan.exe'), '-i', str(i), '-o', str(o), '-n', 'realesrgan-x4plus', '-t', '200'], cwd=e, check=True, capture_output=True)
        size = (w, round(im.height * w / im.width)); return Image.blend(Image.open(o).convert('RGB').resize(size, Image.LANCZOS), im.resize(size, Image.LANCZOS), .25)


def scene(n):
    im = Image.open(SRC / f'ap-{n}.png').convert('RGB'); big = enlarge(im, WIDE[n])
    if n == 'couple':      # the sky goes, so the names can stand behind the mountain
        w, h = im.size; d = guided(np.asarray(im, np.float32).mean(2) / 255, np.asarray(Image.fromarray((depth(im) * 255).astype('uint8')).resize((w, h), Image.LANCZOS), np.float32) / 255, 4, 1e-4)
        lab, _ = nd.label(d < .045); sky = nd.binary_fill_holes(lab == lab[4, w // 2]); a = nd.gaussian_filter(1 - nd.binary_dilation(sky, iterations=2).astype(np.float32), 1.1)
        big.putalpha(Image.fromarray((a * 255).astype('uint8')).resize(big.size, Image.LANCZOS))
    big.save(TO / f'{n}.webp', quality=84, method=6); w, h = big.size; k = min(w, round(h * .66)); s = big.crop(((w - k) // 2, 0, (w + k) // 2, h)); s.thumbnail((1200, 1700), Image.LANCZOS); s.save(TO / f'{n}-s.webp', quality=82, method=6); print(n, big.size, s.size, flush=True)


def thing(n):
    im = Image.open(SRC / f'ap-{n}.png').convert('RGB'); a = np.asarray(im, np.float32); bg = np.median(np.concatenate([a[:12].reshape(-1, 3), a[-12:].reshape(-1, 3)]), 0); m = mask(im)
    big = enlarge(im, im.width * 2); m = np.asarray(Image.fromarray((m * 255).astype('uint8')).resize(big.size, Image.LANCZOS), np.float32) / 255; o = clean(big, m, bg); o = o.crop(Image.fromarray((m > .3).astype('uint8') * 255).getbbox()); o.thumbnail((THING[n], THING[n]), Image.LANCZOS); o.save(TO / f'{n}.webp', quality=88, method=6); print(n, o.size, flush=True)


def photo(n):
    im = Image.open(SRC / f'ap-{n}.png').convert('RGB'); w = PHOTO[n]; (enlarge(im, w) if w > im.width else im.resize((w, w), Image.LANCZOS)).save(TO / f'{n}.webp', quality=84, method=6); print(n, flush=True)


def ink(n):
    im = Image.open(SRC / f'ap-{n}.png').convert('RGB'); a = np.asarray(enlarge(im, im.width * 2), np.float32); m = np.clip((244 - a.min(2)) / 120, 0, 1); o = clean(Image.fromarray(a.astype('uint8')), m, np.array([255., 255., 255.])); o = o.crop(Image.fromarray((m > .3).astype('uint8') * 255).getbbox()); o.thumbnail((INK[n], INK[n]), Image.LANCZOS); o.save(TO / f'{n}.webp', quality=90, method=6); print(n, o.size, flush=True)


if __name__ == '__main__':
    for n in sys.argv[1:] or [*WIDE, *THING, *PHOTO, *INK, 'bits']:
        if n == 'bits': grid(Image.open(SRC / 'ap-bits.png').convert('RGB'), str(TO / 'bit'))
        elif n in WIDE: scene(n)
        elif n in PHOTO: photo(n)
        elif n in INK: ink(n)
        else: thing(n)
