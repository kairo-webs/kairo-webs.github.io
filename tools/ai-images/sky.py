"""Cut the sky out of a real landscape photo, so a page can put a word or a moon behind the hills.

    tools/.venv/Scripts/python tools/ai-images/sky.py in.jpg site/img/name [width] [crop: left,top,right,bottom from 0 to 1] [line: y at the left,y at the right]

With a line, everything above it counts as sky except things that stand on it (boats on a lake). Use it for water and flat horizons.
Saves name.webp (the photo) and name-cut.webp (the same photo and size, with a see-through sky). Prints how high the hill line is.
"""
import sys
import cv2
import numpy as np
from PIL import Image
from depth import depth, guided


def main():
    src, to = sys.argv[1:3]; W = int(sys.argv[3]) if len(sys.argv) > 3 else 2560; im = Image.open(src).convert('RGB')
    if len(sys.argv) > 4: a, b, c, d = map(float, sys.argv[4].split(',')); im = im.crop((round(a * im.width), round(b * im.height), round(c * im.width), round(d * im.height)))
    im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS); w, h = 1280, round(1280 * im.height / im.width)
    rgb = np.asarray(im.resize((w, h), Image.LANCZOS)); far = cv2.resize(depth(im), (w, h), interpolation=cv2.INTER_CUBIC)
    m = np.full((h, w), cv2.GC_PR_FGD, np.uint8); m[far < .05] = cv2.GC_PR_BGD; m[far < .012] = cv2.GC_BGD; m[far > .12] = cv2.GC_FGD; m[int(h * .75):] = cv2.GC_FGD
    cv2.grabCut(rgb[:, :, ::-1].copy(), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 3, cv2.GC_INIT_WITH_MASK)
    land = np.isin(m, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - land)                  # the sky is only what touches the top edge
    sky = np.isin(lab, [i for i in range(1, n) if st[i, 1] == 0 and st[i, 4] > w * h * .002]).astype(np.uint8)
    if len(sys.argv) > 5:
        l, r = map(float, sys.argv[5].split(',')); y = np.linspace(l, r, w)[None] * h; Y = np.arange(h)[:, None]; near = (cv2.GaussianBlur(far, (0, 0), 1) > .1) & (Y > y - h * .05)
        base = (Y >= y).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(((land > 0) & near | (base > 0)).astype(np.uint8)); sky = 1 - (lab == lab[-1, w // 2]).astype(np.uint8); land = 1 - sky
    big = cv2.resize(1 - sky.astype(np.float32), im.size, interpolation=cv2.INTER_LINEAR); g = np.asarray(im, np.float32).mean(2) / 255
    a = np.clip((guided(g, big, 5, 1e-4) - .25) / .55, 0, 1); im.save(to + '.webp', quality=84, method=5)
    Image.fromarray(np.dstack([np.asarray(im), (a * 255).round().astype(np.uint8)])).save(to + '-cut.webp', quality=84, method=5, exact=False)
    line = [int(np.argmax(c)) / h if c.any() else 1 for c in land.T[::w // 12]]; print('saved', to, im.size, 'hill line, left to right:', [round(x, 2) for x in line])


if __name__ == '__main__': main()
