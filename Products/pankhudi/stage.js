// The first screen: six bouquets. One change takes DUR seconds and runs from p = 0 to 1:
// petals always circle the bouquet. In a change the same petals turn faster and close round it, the new colour opens behind them,
// then the old petals burst outwards and the new ones let go and circle the new bouquet.
import { FL, rs } from './data.js';
import { TAU, $, cl, ss, mix, out, calm, rnd, petals, fit, stamp, wipe } from './art.js';
const N = FL.length, DUR = calm ? .5 : 2.9, STAY = 6.5, two = (n) => String(n).padStart(2, '0');

export function createStage(root, ui) {
  const add = (sel, cls, html) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; $(sel, root).append(e); return e; };
  const W = FL.map((f, i) => {
    const css = `--a:${f.a};--b:${f.b};--w:${f.wash};--ink:${f.ink}`;
    const wash = add('.skies', 'wash', ''), sky = add('.skies', 'sky', ''); wash.style.cssText = sky.style.cssText = css;
    const word = add('.words', 'word', [...f.word].map((c, k) => `<i style="--k:${k}">${c}</i>`).join('')); word.style.cssText = css; word.style.setProperty('--n', f.word.length);
    const thing = add('.things', 'thing', `<img src="img/b-${f.id}.webp" alt="" draggable="false"${i > 1 ? ' loading="lazy"' : ''}>`);
    const copy = add('.copy', 'one', `<p class="tag"><span>${two(i + 1)}</span>${f.label}</p><h${i ? 2 : 1}>${f.head.map((l, k) => `<span class="ln"><span style="--k:${k}">${k === f.head.length - 1 ? `<i>${l}</i>` : l}</span></span>`).join('')}</h${i ? 2 : 1}><p class="say">${f.line}</p><a class="go" href="#order" data-what="${f.label}">Send this one <b>${rs(f.price)}</b><svg viewBox="0 0 44 12" aria-hidden="true"><path d="M0 6h42M37 1l5 5-5 5"/></svg></a><dl><dt>Inside</dt><dd>${f.made}</dd><dt>Says</dt><dd>${f.feel}</dd></dl>`); copy.style.cssText = css;
    const dot = document.createElement('button'); dot.setAttribute('aria-label', f.word); dot.onclick = () => go(i); $('.dots', root).append(dot);
    return { f, wash, sky, word, thing, copy, dot, art: [] };
  });
  const need = (i) => { const w = W[(i + N) % N]; if (w.busy) return w.busy; w.thing.firstChild.loading = 'eager'; return w.busy = Promise.all([petals(w.f.id).then((a) => { w.art = a; }), w.thing.firstChild.decode().catch(() => {})]); };

  // the circling petals. q: place on the way up, a: which of three streams, c and e: place inside the closed ball of petals, more: only seen in a change
  const RING = Array.from({ length: 210 }, (_, k) => { const near = k % 15 === 7 && k < 90, more = k >= 90; return { k, near, more, q: ((k * 7 % 90) + rnd()) / 90, a: (k % 3) / 3 * TAU + rnd(-.42, .42), j: near ? rnd(.16, .34) : rnd(-.05, .07), size: near ? rnd(.17, .25) : more ? rnd(.09, .17) : rnd(.05, .115), c: Math.sqrt(rnd()), e: rnd(-1, 1), z: near ? 'l' : k % 6 === 2 ? 'm' : 's', w: rnd(TAU), spin: rnd(-.5, .5), v: k % 3 ? 2 : 3 }; });
  const back = $('#back', root), front = $('#front', root), gb = back.getContext('2d'), gf = front.getContext('2d'), rays = $('.rays', root);
  let w = 1, h = 1, d = 1, phone = false, cx = 0, cy = 0, u = 1;
  function size() { ({ w, h, d } = fit(back)); fit(front); phone = w < 800; const r = W[0].thing; cx = r.offsetLeft + r.offsetWidth / 2; cy = r.offsetTop + r.offsetHeight / 2; u = r.offsetHeight; }

  let A = 0, B = 0, p = 1, dir = 1, wait = -1, idle = 0, born = 0, live = false, T = 0, seen = true, px = 0, py = 0, tx = 0, ty = 0;
  function mark() {
    W.forEach((x, i) => { x.dot.setAttribute('aria-current', i === B); x.copy.inert = i !== B; });
    $('.no b', root).textContent = two(B + 1); root.style.setProperty('--ink', W[B].f.ink); ui(W[B].f);
  }
  function go(i, by = 0) {
    i = (i + N) % N; idle = 0; if (!live) return; if (p < 1) { wait = i; return; } if (i === B) return;
    dir = by || (i > B ? 1 : -1); A = B; B = i; p = 0; need(B); W[A].copy.classList.add('off'); W[A].copy.classList.remove('on'); W[A].word.classList.remove('on');
  }

  // grip 0: a calm spiral round the bouquet, 1: a closed ball in front of it. burst: thrown past the camera
  function circle(art, al, grip, burst, turn) {
    if (al <= .01 || !art.length) return; const thin = phone ? .86 : 1;
    for (const q of RING) {
      if (q.more && grip < .01 && !burst) continue;
      const f = (q.q + T * .016) % 1, a = q.a + f * TAU * 1.4 + T * .36 + turn * q.v, z = Math.sin(a), c = Math.cos(a), away = burst * burst * Math.max(w, h) * mix(.55, 1.1, q.c);
      const r = mix(mix(.33, .6, ss(0, .7, f)) + q.j, q.c * .6, grip) * u * thin, X = cx + c * (r + away) - tx * (q.near ? 34 : 10 + z * 10), Y = cy + mix(.5 - f * 1.06, q.e * .5, grip) * u + z * r * .2 + q.e * away * .8 - ty * (q.near ? 26 : 8);
      const px = q.size * u * (1 + z * .28) * (1 + grip * .5) * (1 + burst * 1.1); if (X < -px || X > w + px || Y < -px || Y > h + px) continue;
      const text = phone ? cl((h * .64 - Y) / (h * .05)) : cl((Math.abs(X - w * .14) - w * .115) / 40 + cl((Math.abs(Y - h * .5) - h * .27) / 40)) * cl((Math.abs(X - w * .89) - w * .09) / 40 + cl((Math.abs(Y - h * .52) - h * .13) / 40));       // keep the writing clear
      const open = Math.max(grip, cl(burst * 6)), seen = al * mix(cl(f * 8) * cl((1 - f) * 6) * text, 1, open) * (q.more ? cl(open * 2.5 - q.w / TAU * .8) : 1); if (seen <= .01) continue;
      stamp(z > -grip * 1.3 ? gf : gb, d, art[q.k % art.length][q.z], X, Y, px, q.w + T * q.spin + turn * (q.k % 2 ? 1 : -1), seen, .3 + .7 * Math.abs(Math.cos(T * .55 + q.w + turn)));
    }
  }
  // the next bouquet and its petals are shown once, too faint to see, so the graphics card has them before the change starts
  const next = () => W[(B + dir + N) % N];
  function heat() { const L = next().art, n = L.length * 3; if (!n || T < 1) return; if (next().warm === undefined) next().warm = 0; const k = next().warm; if (k < n) { stamp(gf, d, L[k / 3 | 0]['sml'[k % 3]], 40, 40, 60, 0, .004); next().warm++; } }
  function draw() {
    wipe(gb); wipe(gf); const a = W[A], b = W[B], still = p >= 1, one = calm ? 1 : cl(born / 1.6);
    const arrive = still ? out(one) : out((p - .46) / .44), leave = still ? 1 : ss(.1, .46, p);
    W.forEach((x, i) => {
      const cur = i === B, old = i === A && !still; x.sky.style.display = cur || old ? '' : 'none'; x.wash.style.display = cur && !still ? '' : 'none'; const soon = still && x === next() && x.art.length; x.thing.style.visibility = cur || old || soon ? '' : 'hidden'; if (soon) x.thing.style.opacity = .004; const early = soon && T < 6; if (early) x.sky.style.display = x.wash.style.display = '';
      if (cur && !still) { x.sky.style.clipPath = calm ? 'none' : `circle(${(ss(.34, .66, p) * 82).toFixed(1)}% at 50% 48%)`; x.wash.style.clipPath = `circle(${(ss(.24, .54, p) * 82).toFixed(1)}% at 50% 48%)`; x.sky.style.zIndex = 3; x.wash.style.zIndex = 2; } else { x.sky.style.clipPath = 'none'; x.sky.style.zIndex = old ? 1 : 2; }
      if (early) { x.sky.style.zIndex = x.wash.style.zIndex = 0; x.sky.style.clipPath = x.wash.style.clipPath = `circle(${(20 + T * 6).toFixed(1)}% at 50% 48%)`; }
      if (cur || old) { const bob = calm ? 0 : Math.sin(T * .8) * 7, s = cur ? mix(.8, 1, arrive) : 1 - leave * .16, X = 0, Y = bob;
        x.thing.style.transform = `translate3d(${(X + tx * 10).toFixed(1)}px,${(Y + ty * 7).toFixed(1)}px,0) perspective(1200px) rotateY(${(tx * 9).toFixed(2)}deg) rotateX(${(-ty * 5).toFixed(2)}deg) rotate(${(cur ? (1 - arrive) * -14 * dir : leave * 16 * dir).toFixed(2)}deg) scale(${s.toFixed(4)})`; x.thing.style.opacity = cur ? Math.max(.004, cl(still ? arrive * 1.7 : (p - .46) * 9)) : 1 - ss(.34, .46, p); }
    });
    rays.style.opacity = b.f.dark && !still && !calm ? ss(.4, .55, p) * (1 - ss(.72, 1, p)) * .5 : 0;
    const turn = still || calm ? 0 : dir * TAU * ss(0, 1, p);
    if (still) heat(); if (still) circle(b.art, cl(one * 3), 1 - out(one), 0, 0);
    else if (calm) circle(b.art, p, 0, 0, 0);
    else { circle(b.art, ss(.3, .44, p), 1 - ss(.52, 1, p), 0, turn); circle(a.art, 1 - ss(.78, .94, p), ss(0, .36, p), ss(.44, .94, p), turn); }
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
    jump(i) { B = A = i; p = 1; born = 9; W.forEach((x) => { x.copy.className = 'one'; x.word.classList.remove('on'); }); need(i + 1); return need(i).then(() => { live = true; show(); }); }, at(v, i) { A = B; B = i; p = v; dir = 1; return Promise.all([need(A), need(B)]); },
    frame(dt, y, held) {
      seen = y < h * 1.02; if (!seen) return; T += calm ? 0 : dt; tx += (px - tx) * .05; ty += (py - ty) * .05; if (live) born += dt;
      if (p < 1 && !held) { const was = p; p = Math.min(1, p + dt / DUR); if (was < .6 && p >= .6) { show(); } if (p >= 1) { W[A].copy.classList.remove('off'); A = B; need(B + dir); if (wait >= 0) { const n = wait; wait = -1; go(n); } } }
      else if (live && !calm && !held && y < h * .4 && !document.hidden) { idle += dt; if (idle > STAY && !$(':focus-visible', root)) go(B + 1, 1); }
      draw();
    },
  };
}
