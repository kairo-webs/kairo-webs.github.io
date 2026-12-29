"""Turn a picture of clouds, water or trees into a see-through strip that joins two page sections.

    tools/.venv/Scripts/python tools/ai-images/seam.py in.png out.webp black|white dark light [width] [keep] [under] [lo,hi]

black or white is the empty background of the picture. dark and light are hex colours for its shadows and highlights (the section
colour is usually dark); keep (0 to 1, default .35) is how much of the real colour stays. The part under the join melts into the section
colour; under (default 90) is its least height in pixels of the picture, more for water; lo,hi (default .2,.62) are the brightness where
a picture on black starts and is solid, lower for dark clouds. Prints --cut, the height of the join in the strip, for the page's stylesheet.
"""
import sys
import cv2
import numpy as np
from PIL import Image

rgb = lambda s: np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def main():
    src, to, bg, dark, light = sys.argv[1:6]; W = int(sys.argv[6]) if len(sys.argv) > 6 else 1920; keep = float(sys.argv[7]) if len(sys.argv) > 7 else .35; under = int(sys.argv[8]) if len(sys.argv) > 8 else 90; lo, hi = map(float, sys.argv[9].split(',')) if len(sys.argv) > 9 else (.2, .62)
    im = np.asarray(Image.open(src).convert('RGB'), np.float32) / 255; lum = im @ np.array([.3, .59, .11], np.float32)
    a = step(lo, hi, im.max(2)) if bg == 'black' else step(.06, .32, 1 - im.min(2))
    # everything well under the outline is solid, so dark water or bright gaps between branches do not turn into holes
    body = np.maximum.accumulate(cv2.GaussianBlur((a > .5).astype(np.float32), (0, 0), 9), 0); hard = a; a = np.maximum(a, step(.75, .97, cv2.GaussianBlur(body, (0, 0), 22)))
    top = int(np.argmax(a.max(1) > .5)); solid = np.array([np.argmax(c > .97) if (c > .97).any() else len(c) for c in a.T]); line = int(np.percentile(solid, 99)) + 4
    up = max(0, top - 6); bottom = min(len(a), line + max(line - up, under)); a, im, hard = a[up:bottom], im[up:bottom], hard[up:bottom]; cut = (line - up) / len(a)
    b = 0 if bg == 'black' else 1; k = np.maximum(a, .3)[..., None]; k = np.where(a[..., None] > hard[..., None] + .02, 1, k); im = np.clip((im - b * (1 - k)) / k, 0, 1)      # take the background out of half see-through edges
    edge = 1 - step(.6, 1, a)[..., None]; im = im + ((cv2.erode if b else cv2.dilate)(im, np.ones((9, 9))) - im) * edge
    lum = im @ np.array([.3, .59, .11], np.float32)
    p, q = np.percentile(lum[a > .9], (3, 97)); t = np.clip((lum - p) / (q - p), 0, 1)[..., None]; D, L = rgb(dark), rgb(light)
    out = (D + (L - D) * t) * (1 - keep) + im * keep; y = np.linspace(0, 1, len(a))[:, None, None]
    out = out + (D - out) * step(cut, cut + (1 - cut) * .75, y); a = a * (1 - step(cut + (1 - cut) * .7, 1, y[..., 0]))
    H = round(len(a) * W / a.shape[1]); pic = np.dstack([np.clip(out, 0, 1), a]); pic = (pic * 255).round().astype(np.uint8)
    Image.fromarray(pic).resize((W, H), Image.LANCZOS).save(to, quality=84, method=6)
    print(f'{to} {W}x{H}, --cut:{cut:.3f}, height is {H / W * 100:.1f}% of the width')


if __name__ == '__main__': main()
