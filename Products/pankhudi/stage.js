// The first screen: six bouquets. One change takes DUR seconds and runs from p = 0 to 1:
// petals storm in, the new colour opens as a circle, a ribbon draws itself, the new bouquet arrives inside the ribbon.
import { FL, rs } from './data.js';
import { TAU, $, cl, ss, mix, out, calm, rnd, bits, fit, stamp, wipe } from './art.js';
const N = FL.length, DUR = calm ? .5 : 2.5, STAY = 6.5, two = (n) => String(n).padStart(2, '0');
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

export function createStage(root, ui) {
  const add = (sel, cls, html) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; $(sel, root).append(e); return e; };
  const W = FL.map((f, i) => {
    const css = `--a:${f.a};--b:${f.b};--w:${f.wash};--ink:${f.ink}`;
    const wash = add('.skies', 'wash', ''), sky = add('.skies', 'sky', ''); wash.style.cssText = sky.style.cssText = css;
    const word = add('.words', 'word', [...f.word].map((c, k) => `<i style="--k:${k}">${c}</i>`).join('')); word.style.cssText = css; word.style.setProperty('--n', f.word.length);
    const thing = add('.things', 'thing', `<img src="img/b-${f.id}.webp" alt="" draggable="false"${i > 1 ? ' loading="lazy"' : ''}>`);
    const copy = add('.copy', 'one', `<p class="tag"><span>${two(i + 1)}</span>${f.label}</p><h${i ? 2 : 1}>${f.head.map((l, k) => `<span class="ln"><span style="--k:${k}">${k === f.head.length - 1 ? `<i>${l}</i>` : l}</span></span>`).join('')}</h${i ? 2 : 1}><p class="say">${f.line}</p><a class="go" href="#order" data-what="${f.label}">Send this one <b>${rs(f.price)}</b><svg viewBox="0 0 44 12" aria-hidden="true"><path d="M0 6h42M37 1l5 5-5 5"/></svg></a><dl><dt>Inside</dt><dd>${f.made}</dd><dt>Says</dt><dd>${f.feel}</dd></dl>`); copy.style.cssText = css;
    const dot = document.createElement('button'); dot.setAttribute('aria-label', f.word); dot.onclick = () => go(i); $('.dots', root).append(dot);
    return { f, wash, sky, word, thing, copy, dot, art: [], rib: f.rib.map(hex) };
  });
  const need = (i) => { const w = W[(i + N) % N]; if (w.busy) return w.busy; w.thing.firstChild.loading = 'eager'; return w.busy = Promise.all([bits(w.f.id).then((a) => { w.art = a; }), w.thing.firstChild.decode().catch(() => {})]); };

  // pieces that hang in the air round a bouquet
  const FLOAT = W.map(() => Array.from({ length: 24 }, (_, k) => { const big = k % 6 === 0, a = k / 24 * TAU + rnd(-.2, .2); return { a, r: big ? rnd(1.05, 1.3) : rnd(.72, 1.15), size: big ? rnd(.13, .2) : rnd(.035, .075), z: big ? 'l' : k % 4 === 1 ? 'm' : 's', front: big || k % 3 === 0, w: rnd(TAU), spin: rnd(-.2, .2), par: big ? 40 : rnd(6, 22), k }; }));
  const STORM = Array.from({ length: 130 }, (_, k) => { const big = k % 6 === 0; return { y: rnd(-.12, 1.12), o: rnd(), size: big ? rnd(.22, .42) : rnd(.05, .15), z: big ? 'l' : k % 2 ? 'm' : 's', w: rnd(.02, .12), ph: rnd(TAU), spin: rnd(-6, 6), k }; });
  const back = $('#back', root), front = $('#front', root), gb = back.getContext('2d'), gf = front.getContext('2d'), rays = $('.rays', root);
  let w = 1, h = 1, d = 1, phone = false, cx = 0, cy = 0, u = 1;
  function size() { ({ w, h, d } = fit(back)); fit(front); phone = w < 800; const r = W[0].thing; cx = r.offsetLeft + r.offsetWidth / 2; cy = r.offsetTop + r.offsetHeight / 2; u = Math.min(h, w * (phone ? 1.35 : .62)); }

  let A = 0, B = 0, p = 1, dir = 1, wait = -1, idle = 0, born = 0, live = false, T = 0, seen = true, px = 0, py = 0, tx = 0, ty = 0;
  function mark() {
    W.forEach((x, i) => { x.dot.setAttribute('aria-current', i === B); x.copy.inert = i !== B; });
    $('.no b', root).textContent = two(B + 1); root.style.setProperty('--ink', W[B].f.ink); ui(W[B].f);
  }
  function go(i, by = 0) {
    i = (i + N) % N; idle = 0; if (!live) return; if (p < 1) { wait = i; return; } if (i === B) return;
    dir = by || (i > B ? 1 : -1); A = B; B = i; p = 0; need(B); need(B + dir); W[A].copy.classList.add('off'); W[A].copy.classList.remove('on'); W[A].word.classList.remove('on');
  }

  // a satin ribbon that runs round the bouquet; the half behind it is painted on the back canvas
  function ribbon(rib, y, rx, ry, wide, from, to, turn, al) {
    if (al <= .01 || to - from < .01) return; const n = Math.ceil((to - from) * 260), P = [];
    for (let i = 0; i <= n; i++) { const q = from + (to - from) * i / n, a = q * TAU + turn, end = Math.min(1, Math.min(q - from, to - q) * 9), tw = Math.sin(a * 1 + turn * .6 + .5), hw = wide * (.16 + .84 * Math.abs(tw)) * Math.sqrt(end) / 2; P.push([cx + Math.cos(a) * rx, y + Math.sin(a) * ry + Math.cos(a * 2 + turn) * ry * .22 + (q - .5) * ry * .9, hw, Math.sin(a), tw]); }
    for (const g of [gb, gf]) { g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = al; }
    for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1], g = a[3] > 0 ? gf : gb, k = cl(.5 + a[4] * .55), sh = Math.pow(cl(1 - Math.abs(a[4] - .55) * 3), 2) * 38; g.fillStyle = g.strokeStyle = `rgb(${rib[0].map((v, j) => Math.min(255, mix(rib[1][j], v, k) + sh) | 0).join()})`; g.lineWidth = .7; g.beginPath(); g.moveTo(a[0], a[1] - a[2]); g.lineTo(b[0], b[1] - b[2]); g.lineTo(b[0], b[1] + b[2]); g.lineTo(a[0], a[1] + a[2]); g.closePath(); g.fill(); g.stroke(); }
  }
  function around(x, i, show, push) {
    if (show <= .01 || !x.art.length) return;
    for (const q of FLOAT[i]) {
      const a = q.a + Math.sin(T * .12 + q.w) * .09, r = q.r * mix(.35, 1, show) * u * .6 * (1 + push * .9), X = cx + Math.cos(a) * r * (phone ? .8 : 1.3) - tx * q.par - push * dir * w * .5, Y = cy + Math.sin(a) * r * (phone ? .92 : .86) - ty * q.par + Math.sin(T * .7 + q.w) * 8;
      const text = phone ? cl((h * .64 - Y) / (h * .05)) : q.z === 'l' ? 1 : cl((Math.abs(X - w * .14) - w * .11) / 40 + cl((Math.abs(Y - h * .5) - h * .24) / 40)) * cl((Math.abs(X - w * .89) - w * .09) / 40 + cl((Math.abs(Y - h * .52) - h * .12) / 40));       // keep the writing clear
      stamp(q.front ? gf : gb, d, x.art[q.k % x.art.length][q.z], X, Y, q.size * u, q.w + T * q.spin, cl(show * 1.6 - .3) * text * (1 - push), Math.cos(T * .5 + q.w) * .35 + .65);
    }
  }
  function draw() {
    wipe(gb); wipe(gf); const a = W[A], b = W[B], still = p >= 1, one = calm ? 1 : cl(born / 1.6);
    const arrive = still ? out(one) : out((p - .5) / .34), leave = still ? 1 : ss(.02, .38, p);
    W.forEach((x, i) => {
      const cur = i === B, old = i === A && !still; x.sky.style.display = cur || old ? '' : 'none'; x.wash.style.display = cur && !still ? '' : 'none'; x.thing.style.visibility = cur || old ? '' : 'hidden';
      if (cur && !still) { const ox = dir > 0 ? 100 : 0; x.sky.style.clipPath = calm ? 'none' : `circle(${(ss(.2, .56, p) * 150).toFixed(1)}% at ${ox}% 48%)`; x.wash.style.clipPath = `circle(${(ss(.08, .42, p) * 150).toFixed(1)}% at ${ox}% 52%)`; x.sky.style.zIndex = 3; x.wash.style.zIndex = 2; } else { x.sky.style.clipPath = 'none'; x.sky.style.zIndex = old ? 1 : 2; }
      if (cur || old) { const bob = calm ? 0 : Math.sin(T * .8) * 7, s = cur ? mix(.74, 1, arrive) : 1 - leave * .08, X = cur ? 0 : -leave * w * .16 * dir, Y = cur ? (1 - arrive) * h * .07 + bob : bob;
        x.thing.style.transform = `translate3d(${(X + tx * 10).toFixed(1)}px,${(Y + ty * 7).toFixed(1)}px,0) perspective(1200px) rotateY(${(tx * 9).toFixed(2)}deg) rotateX(${(-ty * 5).toFixed(2)}deg) rotate(${(cur ? (1 - arrive) * 7 * dir : -leave * 9 * dir).toFixed(2)}deg) scale(${s.toFixed(4)})`; x.thing.style.opacity = cur ? cl(arrive * 1.7) : cl(1.25 - leave * 1.6); }
    });
    rays.style.opacity = b.f.dark && !still && !calm ? ss(.4, .55, p) * (1 - ss(.72, 1, p)) * .5 : 0;
    if (!still) around(a, A, 1, leave); around(b, B, still ? out(one) : ss(.56, .95, p), 0);
    // ribbons: a quiet one stays low round the stems, a big one sweeps over the flowers while the bouquet arrives
    const rx = phone ? w * .47 : u * .5, low = cy + u * .13, k = still ? 1 : p;
    if (!still) ribbon(a.rib, low, rx, u * .055, u * .036, 0 + leave * .72, .72, .35 + T * .1, 1);
    ribbon(b.rib, low, rx, u * .055, u * .036, 0, .72 * (still ? out(one) : ss(.36, .62, k)), .35 + T * .1, 1);
    const q = still ? cl((born - .2) / 1.6) : cl((p - .5) / .5); if (q > 0 && q < 1 && !calm) ribbon(b.rib, cy - u * .16, rx * .96, u * .1, u * .06, cl(q * 2.1 - 1), cl(q * 2), 2.4 + q * 2.6, 1 - ss(.86, 1, q));
    if (!still && !calm) for (const s of STORM) {
      const first = s.k % 13 < 6, q = (p * 1.75 - (first ? 0 : .22) - s.o * .42) / .62; if (q < 0 || q > 1) continue; const L = (first ? a : b).art; if (!L.length) continue;
      const X = mix(w * 1.2, -w * .22, q), y = s.y * h + Math.sin(q * 5 + s.ph) * s.w * h; stamp(gf, d, L[s.k % L.length][s.z], dir > 0 ? X : w - X, y, s.size * u, s.ph + q * s.spin, cl(q * 8) * cl((1 - q) * 8), .5 + .5 * Math.abs(Math.cos(q * 5 + s.ph)));
    }
  }
  function show() { W[B].copy.classList.remove('off'); W[B].copy.classList.add('on'); W[B].word.classList.add('on'); mark(); }

  // swipe or drag, arrows, keys
  let x0 = null, y0 = 0; root.addEventListener('pointerdown', (e) => { if (e.target.closest('a,button')) return; x0 = e.clientX; y0 = e.clientY; });
  addEventListener('pointerup', (e) => { if (x0 === null) return; const dx = e.clientX - x0; if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(e.clientY - y0) * 1.2) go(B - Math.sign(dx), -Math.sign(dx)); x0 = null; }); addEventListener('pointercancel', () => { x0 = null; });
  root.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { px = e.clientX / w * 2 - 1; py = e.clientY / h * 2 - 1; } });
  $('#next', root).onclick = () => go(B + 1, 1); $('#prev', root).onclick = () => go(B - 1, -1);
  root.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(B + 1, 1); if (e.key === 'ArrowLeft') go(B - 1, -1); });
 
  return {
    size, ready: () => Promise.all([need(0), need(1)]), go,
    start() { live = true; born = 0; seen = true; show(); need(N - 1); },
    jump(i) { B = A = i; p = 1; born = 9; W.forEach((x) => { x.copy.className = 'one'; x.word.classList.remove('on'); }); return need(i).then(() => { live = true; show(); }); }, at(v, i) { A = B; B = i; p = v; dir = 1; return Promise.all([need(A), need(B)]); },
    frame(dt, y, held) {
      seen = y < h * 1.02; if (!seen) return; T += calm ? 0 : dt; tx += (px - tx) * .05; ty += (py - ty) * .05; if (live) born += dt;
      if (p < 1 && !held) { const was = p; p = Math.min(1, p + dt / DUR); if (was < .56 && p >= .56) { show(); } if (p >= 1) { W[A].copy.classList.remove('off'); A = B; if (wait >= 0) { const n = wait; wait = -1; go(n); } } }
      else if (live && !calm && !held && y < h * .4 && !document.hidden) { idle += dt; if (idle > STAY && !$(':focus-visible', root)) go(B + 1, 1); }
      draw();
    },
  };
}
