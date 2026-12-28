// Small helpers and the petal pictures, shared by all moving parts.
export const TAU = Math.PI * 2, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t, out = (t) => 1 - Math.pow(1 - cl(t), 3);
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let seed = 11; export const rnd = (a = 1, b) => { seed = seed * 16807 % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
export const load = (src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });

// each cut-out is kept sharp (s), a little soft (m) and very soft (l), so near things blur like in a camera
const soft = (im, px, blur) => { const k = px / Math.max(im.width, im.height), p = blur * 3, c = document.createElement('canvas'); c.width = im.width * k + p * 2; c.height = im.height * k + p * 2; const g = c.getContext('2d'); if (blur) g.filter = `blur(${blur}px)`; g.drawImage(im, p, p, im.width * k, im.height * k); return c; };
const kept = {};
export const bits = (id) => kept[id] ||= Promise.all([...Array(9).keys()].map((k) => load(`img/p-${id}-${k}.webp`))).then((l) => l.filter(Boolean).map((im) => ({ s: soft(im, 200, 0), m: soft(im, 150, 4), l: soft(im, 260, 12) })));

export function fit(c, lim = 1.5) { const d = Math.min(devicePixelRatio || 1, lim), w = c.clientWidth, h = c.clientHeight, W = Math.round(w * d), H = Math.round(h * d); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } return { w, h, d }; }
export function stamp(g, d, im, x, y, px, rot, al = 1, flip = 1) { const k = px / Math.max(im.width, im.height) * d, c = Math.cos(rot) * k, s = Math.sin(rot) * k; g.globalAlpha = al; g.setTransform(c * flip, s * flip, -s, c, x * d, y * d); g.drawImage(im, -im.width / 2, -im.height / 2); }
export const wipe = (g) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, g.canvas.width, g.canvas.height); };
