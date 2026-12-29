"""Cut the pictures of wedding/gurleen-angad out of tools/out/ga-*.png (prompts/gurleen.json).

    tools/.venv/Scripts/python tools/ai-images/layers-gurleen.py [name ...]
"""
import os, subprocess, sys, tempfile
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from cut import STUDIO, clean, mask

ROOT = Path(__file__).resolve().parents[2]; SRC, TO = ROOT / 'tools/out', ROOT / 'wedding/gurleen-angad/img'
SCENE = {'scene-p': 1200, 'scene-w': 2400, 'fest-p': 1100, 'fest-w': 2200, 'arch-p': 1100, 'arch-w': 2200, 'satin': 1600}
THING = {'rose-top': 760, 'rose-bot': 700, 'toran': 1900, 'lotus': 760}
OUTFIT = {f'o{i}': 1000 for i in (1, 2, 3, 4)}


def enlarge(im, w, name):       # kept in tools/out, so a small change does not enlarge again
    keep = SRC / f'ga-{name}-big-{w}.png'
    if keep.exists() and keep.stat().st_mtime > (SRC / f'ga-{name}.png').stat().st_mtime: return Image.open(keep).convert('RGB')
    size = (w, round(im.height * w / im.width)); plain = im.resize(size, Image.LANCZOS)
    for _ in range(3):       # the tool sometimes gives a black picture, above all on battery
        with tempfile.TemporaryDirectory() as t:
            i, o = Path(t) / 'i.png', Path(t) / 'o.png'; im.save(i); e = STUDIO / 'realesrgan'
            subprocess.run([str(e / 'realesrgan-ncnn-vulkan.exe'), '-i', str(i), '-o', str(o), '-n', 'realesrgan-x4plus', '-t', '200'], cwd=e, check=True, capture_output=True)
            big = Image.open(o).convert('RGB').resize(size, Image.LANCZOS)
        g = lambda x: np.asarray(x.convert('L').resize((48, 48), Image.BOX), np.float32)
        if np.abs(g(big) - g(plain)).max() < 40: big = Image.blend(big, plain, .2); big.save(keep); return big
        print('bad enlargement, once more', flush=True)
    sys.exit('Real-ESRGAN gives broken pictures. Is the PC on battery?')


def chhatri():       # 14 equal panels from the two cleanest ones, the brooch from the middle
    K = 3; im = enlarge(Image.open(SRC / 'ga-chhatri.png').convert('RGB'), 1024 * K, 'chhatri'); a = np.asarray(im, np.float32) / 255; N, R = 2048, .925
    cx, cy = 516 * K, 467 * K; tips = [(303, 152), (470, 103), (631, 126)]       # pink panel, then crimson panel, clockwise
    ang = [np.arctan2(467 - y, x - 516) for x, y in tips]; rad = [np.hypot(x - 516, y - 467) * K for x, y in tips]
    y, x = np.mgrid[0:N, 0:N]; X, Y = (x + .5) / N * 2 - 1, 1 - (y + .5) / N * 2; r, th = np.hypot(X, Y), np.mod(np.arctan2(Y, X), 2 * np.pi); f = th / (2 * np.pi) * 14; k = np.floor(f).astype(int); f -= k; f = 1 - f; odd = k % 2 == 1
    A = np.where(odd, ang[0] + (ang[1] - ang[0]) * f, ang[1] + (ang[2] - ang[1]) * f); Q = np.where(odd, rad[0] + (rad[1] - rad[0]) * f, rad[1] + (rad[2] - rad[1]) * f) * r / R
    out = np.dstack([nd.map_coordinates(a[..., c], [cy - Q * np.sin(A), cx + Q * np.cos(A)], order=1, mode='nearest') for c in range(3)])
    b = 58 * K; s = rad[1] / R; m = np.clip((b - r * s) / (3 * K), 0, 1)[..., None]; mid = np.dstack([nd.map_coordinates(a[..., c], [cy + 1 * K - Y * s, cx + X * s], order=1) for c in range(3)])
    d = 1 - mid.min(2); gold = np.clip(((mid.max(2) - mid.min(2)) - .30) / .12, 0, 1) * (mid[..., 1] > mid[..., 2] * 1.12); disc = nd.binary_fill_holes(nd.binary_closing((gold > .5) & (r * s < b), iterations=8)); lab, n = nd.label(disc); disc = lab == lab[N // 2, N // 2] if n else disc
    m = m * nd.gaussian_filter(disc.astype(np.float32), 1.4)[..., None]; out = out * (1 - m) + mid * m
    ink = 1 - out.min(2); solid = nd.binary_fill_holes(nd.binary_closing(ink > .13, iterations=5) | (r < .8)); lab, n = nd.label(solid); solid = lab == lab[N // 2, N // 2]; al = nd.gaussian_filter(nd.binary_erosion(solid, iterations=1).astype(np.float32), 1.3) * (r < .998)
    o = Image.fromarray((np.dstack([out, al]).clip(0, 1) * 255).astype('uint8'), 'RGBA')
    for n, w in (('chhatri', 2048), ('chhatri-m', 1024), ('chhatri-s', 260)): o.resize((w, w), Image.LANCZOS).save(TO / f'{n}.webp', quality=86, method=6)
    print('chhatri', flush=True)


def scene(n):
    im = Image.open(SRC / f'ga-{n}.png').convert('RGB'); big = enlarge(im, SCENE[n], n)
    if n == 'scene-p':       # a phone is taller than the picture: more sky and more water, so the temple stays whole
        w, h = big.size; t, b = round(h * .24), round(h * .16); tall = Image.new('RGB', (w, h + 800)); tall.paste(big.crop((0, 0, w, t)).resize((w, t + 380), Image.BICUBIC), (0, 0)); tall.paste(big.crop((0, t, w, h - b)), (0, t + 380)); tall.paste(big.crop((0, h - b, w, h)).resize((w, b + 420), Image.BICUBIC), (0, h - b + 380)); big = tall
    if n == 'scene-w': w, h = big.size; t = h // 5; tall = Image.new('RGB', (w, h + 220)); tall.paste(big.crop((0, 0, w, t)).resize((w, t + 220), Image.BICUBIC), (0, 0)); tall.paste(big.crop((0, t, w, h)), (0, t + 220)); big = tall
    if n == 'satin': a = np.asarray(big, np.float32) / 255; l = a.mean(2); l = (l - l.min()) / (l.max() - l.min()); lo, hi = np.array([.86, .66, .71]), np.array([.985, .885, .91]); big = Image.fromarray(((lo + (hi - lo) * (l[..., None] * .75 + .25)) * 255).astype('uint8'))      # softer folds, so words stay easy to read
    big.save(TO / f'{n}.webp', quality=82, method=6); print(n, big.size, flush=True)


def thing(n):       # flowers and pearls on a plain colour: away from the backdrop colour, or found by the cutter
    im = Image.open(SRC / f'ga-{n}.png').convert('RGB'); w = im.width * 2; big = enlarge(im, w, n); a = np.asarray(big, np.float32); s = nd.gaussian_filter(a, (1, 1, 0))
    e = a[-40:, -40:] if n != 'toran' else a[-60:, w // 3:w * 2 // 3]; bg = np.median(e.reshape(-1, 3), 0); H, W = s.shape[:2]; gy, gx = np.mgrid[0:H, 0:W].astype(np.float32); gy /= H; gx /= W
    if n != 'lotus':       # the backdrop is a little darker in the corners: fit it
        F = lambda y, x: np.stack([np.ones_like(x), x, y, x * y, x * x, y * y], -1); q = s[::12, ::12].reshape(-1, 3); f = F(gy[::12, ::12], gx[::12, ::12]).reshape(-1, 6); ok = np.abs(q - bg).max(1) < 34
        for _ in range(4): c = np.linalg.lstsq(f[ok], q[ok], rcond=None)[0]; ok = np.abs(q - f @ c).max(1) < 9
        bg = (F(gy, gx) @ c).astype(np.float32)
    k = (s * bg).sum(2) / (bg * bg).sum(-1); rest = np.abs(s - k[..., None] * bg).max(2)       # a shadow is the backdrop made darker, everything else has its own colour
    m = np.maximum.reduce([np.clip((rest - 9) / 13, 0, 1), np.clip((k - 1.05) / .06, 0, 1), np.clip((.56 - k) / .08, 0, 1)]) if n != 'lotus' else np.clip((np.abs(s - bg).max(2) - 10) / 30, 0, 1)
    solid = nd.binary_closing(m > .5, iterations=2); lab, c = nd.label(~solid); size = nd.sum(~solid, lab, range(1, c + 1)); solid |= np.isin(lab, 1 + np.flatnonzero(np.asarray(size) < 260)); lab, c = nd.label(solid); size = nd.sum(solid, lab, range(1, c + 1)); solid = np.isin(lab, 1 + np.flatnonzero(np.asarray(size) > 420)); m = nd.gaussian_filter(nd.binary_erosion(solid, iterations=1).astype(np.float32), 1.1)
    if n != 'lotus':
        near = np.clip(k, 0, 1)[..., None] * bg; q = np.clip(m, .05, 1)[..., None]; col = np.clip((a - near * (1 - q)) / q, 0, 255); sh = nd.gaussian_filter(np.where(solid, .3, np.clip(1 - k - .02, 0, .5)), 3) * .8 * (1 - m); al = m + sh
        big = Image.fromarray(np.where(al[..., None] > .004, (col * m[..., None] + np.array([92, 28, 58]) * sh[..., None]) / np.maximum(al, .004)[..., None], 255).clip(0, 255).astype('uint8')); o = big.copy(); o.putalpha(Image.fromarray((al * 255).clip(0, 255).astype('uint8')))
    else: o = clean(big, m, bg)
    box = Image.fromarray((m > .3).astype('uint8') * 255).getbbox(); box = (max(0, box[0] - 14), max(0, box[1] - 6), min(w, box[2] + 34), min(big.height, box[3] + 30)); o = o.crop({'toran': box, 'rose-top': (0, 0, box[2], box[3])}.get(n, (0, box[1], box[2], big.height)))
    o.thumbnail((THING[n],) * 2, Image.LANCZOS); o.save(TO / f'{n}.webp', quality=86, method=6); print(n, o.size, flush=True)


def outfit(n):
    im = Image.open(SRC / f'ga-{n}.png').convert('RGB'); a = np.asarray(im, np.float32); bg = np.median(np.concatenate([a[:12].reshape(-1, 3), a[-12:].reshape(-1, 3)]), 0); m = mask(im); big = enlarge(im, im.width * 2, n); m = np.asarray(Image.fromarray((m * 255).astype('uint8')).resize(big.size, Image.LANCZOS), np.float32) / 255
    o = clean(big, m, bg).crop(Image.fromarray((m > .3).astype('uint8') * 255).getbbox()); o.thumbnail((OUTFIT[n],) * 2, Image.LANCZOS); o.save(TO / f'{n}.webp', quality=86, method=6); print(n, o.size, flush=True)


if __name__ == '__main__':
    for n in sys.argv[1:] or ['chhatri', *SCENE, *THING, *OUTFIT]: chhatri() if n == 'chhatri' else (scene if n in SCENE else thing if n in THING else outfit)(n)
