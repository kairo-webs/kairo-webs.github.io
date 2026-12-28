"""Three repairs for wedding/aparna-shivansh, run once before layers-aparna.py on the first tries in tools/out/old/.

    tools/.venv/Scripts/python tools/ai-images/fix/aparna.py

hand-s: the hand gets the blue of the arm, and beads cover a cross-shaped charm. end: the tail of the tiger skin becomes rock. hand-p: a fifth finger under the thumb goes.
"""
import cv2
import numpy as np

a = cv2.imread('tools/out/old/ap-hand-s-1.png'); h, w = a.shape[:2]; yy, xx = np.mgrid[:h, :w]; b = a.copy(); src, r = (568, 435), 12.5
hsv = cv2.cvtColor(a, cv2.COLOR_BGR2HSV); gold = ((hsv[..., 0] > 10) & (hsv[..., 0] < 32) & (hsv[..., 1] > 120) & (np.hypot(xx - 571, yy - 409) < 21)).astype(np.uint8)
b[cv2.dilate(gold, np.ones((5, 5))) > 0] = np.median(a[395:425, 505:520].reshape(-1, 3), 0) * .8
for cx, cy in ((576, 404), (571, 420)):
    k = np.clip(r - np.hypot(xx - cx, yy - cy), 0, 1.5)[..., None] / 1.5; b = (b * (1 - k) + np.roll(a, (cy - src[1], cx - src[0]), (0, 1)) * k).astype(np.uint8)
L = cv2.cvtColor(b, cv2.COLOR_BGR2LAB).astype(np.float32); ref = (159, 139, 92); lum, A, B = L[..., 0], L[..., 1] - 128, L[..., 2] - 128
m = np.clip((np.maximum(A, 0) + np.maximum(B, 0) - 7) / 10, 0, 1) * (xx > 585); m = np.where((xx < 668) & ~((B > 9) & (B > A * .9)), 0, m)
m = np.clip(cv2.GaussianBlur(m.astype(np.float32), (0, 0), .9) * 1.2, 0, 1); new = L.copy(); new[..., 0] = np.clip(lum + (ref[0] - np.median(lum[m > .8])) * .45, 0, 255)
for i in (1, 2): new[..., i] = 128 + (ref[i] - 128) * .88 + (L[..., i] - 128) * .2
o = L * (1 - m[..., None]) + new * m[..., None]; cv2.imwrite('tools/out/ap-hand-s.png', cv2.cvtColor(np.clip(o, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR))

a = cv2.imread('tools/out/old/ap-end-1.png'); h, w = a.shape[:2]
P = np.array([(478, 334), (520, 342), (580, 349), (655, 354), (640, 380), (585, 425), (510, 452), (420, 482), (330, 487), (230, 487), (182, 470), (178, 400), (205, 382), (300, 372), (400, 362), (455, 346)], float) / 2 + (60, 780)
m = np.zeros((h, w), np.float32); cv2.fillPoly(m, [np.round(P * 8).astype(np.int32)], 1, cv2.LINE_AA, 3); m = cv2.dilate(m, np.ones((3, 3)))
f = np.clip(cv2.GaussianBlur(m, (0, 0), 2) * 1.6, 0, 1); f[:950] = 0; f = np.maximum(f, cv2.GaussianBlur(m, (0, 0), .8))
s = np.roll(a, -205, 1); red = (s[..., 2].astype(int) - s[..., 0] > 40) & (yy[:h, :w] > 940 if yy.shape == (h, w) else np.mgrid[:h, :w][0] > 940); s = cv2.inpaint(s, cv2.dilate((red & (m > 0)).astype(np.uint8), np.ones((7, 7))), 5, cv2.INPAINT_TELEA)
o = a * (1 - f[..., None]) + s * f[..., None]; fog = np.clip((np.arange(h) - h * .93) / (h * .07), 0, 1)[:, None, None] ** 1.3 * .5
cv2.imwrite('tools/out/ap-end.png', (o * (1 - fog) + np.array([238, 214, 226.]) * fog).astype(np.uint8))

a = cv2.imread('tools/out/old/ap-hand-p-1.png'); h, w = a.shape[:2]
P = np.array([(340.5, 439), (347, 440.8), (354, 441.2), (361, 438.8), (367, 437), (372, 434.4), (380, 430), (388, 440), (372, 484), (340, 486), (325.5, 482), (329.5, 464), (334.5, 450), (339, 440.6)])
m = np.zeros((h, w), np.float32); cv2.fillPoly(m, [np.round(P * 8).astype(np.int32)], 1, cv2.LINE_AA, 3); m = cv2.GaussianBlur(m, (0, 0), .5)[..., None]
cv2.imwrite('tools/out/ap-hand-p.png', (a * (1 - m) + np.median(a[440:480, 390:430].reshape(-1, 3), 0) * m).round().astype(np.uint8))
