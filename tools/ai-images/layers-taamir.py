"""Pictures for real-estate/taamir from tools/out/tw-*.png: enlarged, with a depth map for each film scene.

    tools/.venv/Scripts/python tools/ai-images/layers-taamir.py [name ...]

Also packs the turning stone block (tools/out/taamir/block/*.png, from real-estate/taamir/blender/block.py) with the name "block".
"""
import os, subprocess, sys, tempfile
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from cut import STUDIO
from depth import depth, guided
from make import OUT, ROOT

TO = ROOT / 'real-estate/taamir/img'; FILM = dict(sky='sky', city='city', site='site', slab='slab', wall='wall', frame='frame', rise='rise', tower='a-jaali', near='near', door='door', shell='shell', finish='finish', home='home')
STILL = {'work-twist': ('b-twist', 1600), 'work-arch': ('c-arch', 1600), 'work-villa': ('villa', 1024), 'work-office': ('office', 1280), 'night': ('night', 2048)}


def bigger(im, W):
    H = round(im.height * W / im.width)
    with tempfile.TemporaryDirectory() as t:
        i, o = Path(t) / 'i.png', Path(t) / 'o.png'; im.save(i); e = STUDIO / 'realesrgan'
        subprocess.run([str(e / 'realesrgan-ncnn-vulkan.exe'), '-i', str(i), '-o', str(o), '-n', 'realesrgan-x4plus', '-t', '200'], cwd=e, check=True, capture_output=True); big = Image.open(o).convert('RGB').resize((W, H), Image.LANCZOS)
    return Image.blend(big, im.resize((W, H), Image.LANCZOS), .25)


def main():
    TO.mkdir(parents=True, exist_ok=True); only = set(sys.argv[1:]); want = lambda n: n in only if only else True
    for n, s in FILM.items():
        f = OUT / f'tw-{s}.png'
        if not want(n) or not f.exists() or (not only and (TO / f'{n}-d.webp').exists()): continue
        im = Image.open(f).convert('RGB'); big = bigger(im, 2304); big.save(TO / f'{n}.webp', quality=82, method=6)
        if n == 'sky': big.resize((960, 540), Image.LANCZOS).save(TO / 'sky-s.webp', quality=70, method=6)
        g = np.asarray(im.resize((960, 540), Image.LANCZOS), np.float32).mean(2) / 255; d = guided(g, cv2.resize(depth(im), (960, 540), interpolation=cv2.INTER_CUBIC), 5, 1e-4)
        d = cv2.GaussianBlur(cv2.dilate(np.clip(d, 0, 1).astype(np.float32), np.ones((7, 7))), (0, 0), 2); Image.fromarray((d * 255).round().astype('uint8')).convert('RGB').save(TO / f'{n}-d.webp', quality=88, method=6); print('scene', n, flush=True)
    for n, (s, w) in STILL.items():
        f = OUT / f'tw-{s}.png'
        if want(n) and f.exists() and (only or not (TO / f'{n}.webp').exists()): bigger(Image.open(f).convert('RGB'), w).save(TO / f'{n}.webp', quality=82, method=6); print('still', n, flush=True)
    b = sorted((OUT / 'taamir/block').glob('*.png'))
    if want('block') and b:
        (TO / 'block').mkdir(exist_ok=True)
        honey = [min(255, round(v * k)) for k in (.97, 1.06, .84, 1) for v in range(256)]      # the same yellow as the stone wall
        for i, f in enumerate(b): Image.open(f).convert('RGBA').point(honey).save(TO / f'block/{i:02}.webp', quality=80, method=6)
        print('block', len(b))


if __name__ == '__main__': main()
