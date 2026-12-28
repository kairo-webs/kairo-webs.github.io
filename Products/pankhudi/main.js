import { SHOP, FL, STEMS, WRAP, MAX, OCC, rs, wa } from './data.js';
import { TAU, $, $$, cl, ss, mix, out, calm, rnd, load, bits, fit, stamp, wipe } from './art.js';
import { createStage } from './stage.js';
const Q = new URLSearchParams(location.search), body = document.body, small = () => innerWidth < 800;

// ---------- words that come from data.js
$('#prices ul').innerHTML = FL.map((f) => `<li style="--w:${f.wash}"><img src="img/p-${f.id}-2.webp" alt="" loading="lazy"><h3>${f.label}<small>${f.word}</small></h3><p>${f.made}</p><p class="feel">${f.feel}</p><b>${rs(f.price)}</b><a href="#order" data-what="${f.label}" aria-label="Order ${f.label}">Order</a></li>`).join('');
$('#occasions .cards').innerHTML = OCC.map((o) => `<article><img src="img/${o.id}.webp" loading="lazy" alt=""><h3>${o.name}</h3><p>${o.text}</p><a href="${wa(`Hello ${SHOP.name}, I would like to know more about: ${o.name}.`)}" target="_blank" rel="noopener">${o.from}<svg viewBox="0 0 44 12" aria-hidden="true"><path d="M0 6h42M37 1l5 5-5 5"/></svg></a></article>`).join('');
const what = $('#form select'); what.innerHTML = [...FL.map((f) => `<option value="${f.label}">${f.label}, ${rs(f.price)}</option>`), '<option value="Florist\'s choice">You choose for me</option>'].join('');
document.addEventListener('click', (e) => { const a = e.target.closest('[data-what]'); if (a) what.value = a.dataset.what; });
const day = $('#form [name=day]'), now = new Date(); if (now.getHours() >= 14) now.setDate(now.getDate() + 1); day.min = day.value = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
$('#form').onsubmit = (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); open(wa(`Hello ${SHOP.name}, this is ${d.name}. Please send ${d.what} on ${d.day} to ${d.area}.${d.card ? ` Card: "${d.card}"` : ''}`), '_blank', 'noopener'); };

// ---------- first screen
const nav = $('#nav'), stage = createStage($('#top'), (f) => { nav.style.setProperty('--ink', f.ink); $('meta[name=theme-color]').content = f.dark ? f.b : f.a; });

// ---------- six bouquets come together. x, y: middle in % of the screen, s: height in % of its height; [wide screen, phone]
const SET = { sun: [[13, 63, 52], [18, 62, 33]], peony: [[30, 73, 56], [28, 84, 34]], lav: [[48.5, 55, 56], [51, 57, 36]], rose: [[50, 78, 64], [53, 80, 40]], lily: [[69, 73, 55], [80, 84, 34]], tulip: [[86, 62, 54], [84, 62, 33]] };
const TURN = ['rose', 'peony', 'sun', 'lav', 'lily', 'tulip'], FROM = { rose: [0, 40], peony: [-26, 14], sun: [-40, 0], lav: [0, -44], lily: [30, 14], tulip: [42, 0] }, Z = { lav: 1, sun: 2, tulip: 2, lily: 3, peony: 3, rose: 4 };
const six = $('#six'), sc = $('canvas', six), sg = sc.getContext('2d'), bunch = $('.bunch', six), B = TURN.map((id, i) => { const e = document.createElement('img'); e.src = `img/b-${id}-s.webp`; e.alt = FL.find((f) => f.id === id).word; e.loading = 'lazy'; e.style.zIndex = Z[id]; bunch.append(e); const o = { id, e, i, art: [], was: -1, P: Array.from({ length: 15 }, (_, k) => ({ a: rnd(TAU), r: rnd(.5, 1.35), s: rnd(.022, .05), w: rnd(TAU), spin: rnd(-.5, .5), k })) }; return o; });
let sixReady = 0; const sixLoad = () => { if (sixReady) return; sixReady = 1; for (const b of B) bits(b.id).then((a) => { b.art = a; }); };
function drawSix(q, T) {
  const { w, h, d } = fit(sc), ph = w < 800; wipe(sg);
  for (const b of B) {
    const t = calm ? 1 : cl((q - .02 - b.i * .085) / .15), e = out(t), [x, y, s] = SET[b.id][ph ? 1 : 0], X = x + FROM[b.id][0] * (1 - e), Y = y + FROM[b.id][1] * (1 - e);
    if (t !== b.was) { b.was = t; b.e.style.cssText = `z-index:${Z[b.id]};height:${s}%;left:${x}%;top:${y}%;opacity:${cl(t * 2)};transform:translate3d(calc(-50% + ${(X - x).toFixed(2)}vw),calc(-50% + ${(Y - y).toFixed(2)}svh),0) scale(${mix(.8, 1, e).toFixed(3)}) rotate(${((1 - e) * FROM[b.id][0] * .4).toFixed(1)}deg);filter:${t < 1 && t > 0 && !ph ? `blur(${((1 - e) * 14).toFixed(1)}px)` : 'none'}`; }
    const g = cl((q - .1 - b.i * .085) / .3); if (g <= 0 || !b.art.length) continue; const r0 = s / 100 * h * .5, k = out(g);
    for (const f of b.P) { const r = r0 * f.r * k * (ph ? 1 : 1.25), fall = (T * 14 + f.w * 90) % (h * .5) * (1 - k * .75); stamp(sg, d, b.art[f.k % b.art.length][f.k % 6 ? 's' : 'm'], X / 100 * w + Math.cos(f.a) * r * 1.1 + Math.sin(T * .6 + f.w) * 9, Y / 100 * h + Math.sin(f.a) * r - r0 * .25 * k + fall * .12, f.s * h * (ph ? .75 : 1), f.w + T * f.spin, cl(g * 3), .4 + .6 * Math.abs(Math.cos(T * .6 + f.w))); }
  }
  const a = calm ? 1 - ss(.7, .8, q) : ss(.42, .54, q) * (1 - ss(.70, .78, q)), c = ss(.79, .9, q);
  for (const [e, v] of [[$('.t1', six), a], [$('.t2', six), c]]) { e.style.opacity = v; e.style.filter = v > 0 && v < 1 && !ph ? `blur(${((1 - v) * 10).toFixed(1)}px)` : 'none'; e.style.transform = `translate(-50%,${((1 - v) * 18).toFixed(1)}px)`; }
}

// ---------- the rose opens with the scroll: each later stage grows from behind the one before
const bloom = $('#bloom'), bc = $('canvas', bloom), bg = bc.getContext('2d'), rose = $('.rose', bloom), glow = $('.glow', bloom), SIZE = [.20, .36, .62, 1], R = [1, 2, 3, 4].map((n, i) => { const e = document.createElement('img'); e.src = `img/bloom-${n}.webp`; e.alt = i === 3 ? 'A red rose, fully open' : ''; e.loading = 'lazy'; e.style.zIndex = 5 - i; rose.append(e); return e; }), li = $$('li', bloom), ln = $$('h2>span', bloom), DUST = Array.from({ length: 26 }, (_, k) => ({ a: k / 26 * TAU + rnd(-.2, .2), r: rnd(.75, 1.7), s: rnd(.035, .1), w: rnd(TAU), spin: rnd(-1, 1), k, z: k % 5 === 0 ? 'l' : k % 3 ? 's' : 'm' }));
let red = []; const at = [[0, .001], [.14, .34], [.36, .56], [.58, .80]];
function drawBloom(q, T) {
  const { w, h, d } = fit(bc), ph = w < 800; if (calm) q = 1; let vis = SIZE[0];
  R.forEach((e, i) => { const g = i ? ss(at[i][0], at[i][1], q) : 1, gone = i < 3 ? ss(mix(at[i + 1][0], at[i + 1][1], .45), at[i + 1][1], q) : 0, grow = i < 3 ? ss(at[i + 1][0], at[i + 1][1], q) : 0, s = mix(i ? SIZE[i - 1] * .92 : SIZE[0], SIZE[i], g) * (1 + grow * .16) * (i === 3 ? 1 + ss(.8, 1, q) * .08 : 1); if (g > 0) vis = Math.max(vis, s * (1 - gone)); e.style.opacity = i && g <= 0 ? 0 : 1 - gone; e.style.transform = `scale(${s.toFixed(4)}) rotate(${((q - 1) * 70 + i * 12).toFixed(2)}deg)`; });
  glow.style.transform = `scale(${(.35 + vis * .9).toFixed(3)})`; wipe(bg); const k = ss(.62, .95, q), cx = rose.offsetLeft + rose.offsetWidth / 2, cy = rose.offsetTop + rose.offsetHeight / 2, r = rose.offsetWidth / 2;
  if (k > 0 && red.length) for (const f of DUST) stamp(bg, d, red[f.k % red.length][f.z], cx + Math.cos(f.a + k * .3) * r * mix(.4, f.r, k) * (ph ? 1 : 1.25), cy + Math.sin(f.a + k * .3) * r * mix(.4, f.r, k) + Math.sin(T * .7 + f.w) * 8, f.s * r * 2, f.w + T * f.spin * .4, cl(k * 2.5) * (f.z === 'l' ? .85 : 1), .5 + .5 * Math.abs(Math.cos(T * .5 + f.w)));
  ln.forEach((e, i) => { const v = ss(.03 + i * .06, .14 + i * .06, q); e.style.opacity = v; e.style.transform = `translateY(${((1 - v) * 40).toFixed(1)}px)`; });
  li.forEach((e, i) => { const v = ss(at[i + 1][0] + .06, at[i + 1][1], q); e.style.opacity = v; e.style.transform = `translateY(${((1 - v) * 24).toFixed(1)}px)`; });
}

// ---------- make your own
const vase = $('.vase'), stemsBox = $('.stems'), list = $('.list'), mine = [];
list.innerHTML = STEMS.map((s) => `<button type="button" data-id="${s.id}"><img src="img/stem-${s.id}.webp" alt="" loading="lazy"><span><b>${s.name}</b><i>${s.says}</i></span><em>${rs(s.price)}</em></button>`).join('');
const SPOT = [[0, .02], [-15, .0], [15, .0], [-7, .13], [8, .13], [-25, -.05], [25, -.05], [0, .23], [-16, .16], [17, .16], [-32, -.13], [32, -.13], [-9, .29], [10, .29], [0, -.12]];       // angle, how much taller
function place() { mine.forEach((m, k) => { const [a, t] = SPOT[k], g = ['euca', 'gyp', 'fern'].includes(m.s.id); m.e.style.zIndex = Math.round(50 - t * 100) - (g ? 40 : 0); m.e.style.transform = `translateX(-50%) rotate(${a}deg) scale(${(1 + t * .55 + (g ? .06 : 0)).toFixed(3)})`; }); }
function tally() {
  const n = {}; mine.forEach((m) => { n[m.s.id] = (n[m.s.id] || 0) + 1; }); const rows = STEMS.filter((s) => n[s.id]), sum = rows.reduce((a, s) => a + s.price * n[s.id], 0) + (rows.length ? WRAP : 0), full = mine.length >= MAX;
  $('.sum ul').innerHTML = rows.map((s) => `<li><span>${n[s.id]} × ${s.name}</span><span>${rs(s.price * n[s.id])}</span></li>`).join('') + (rows.length ? `<li><span>Paper and bow</span><span>${rs(WRAP)}</span></li>` : '<li class="no">Nothing yet. Three stems already make a small bunch.</li>');
  $('.tot b').textContent = rs(sum); const a = $('.sum .btn'); a.classList.toggle('dim', !rows.length); a.setAttribute('aria-disabled', !rows.length); if (rows.length) a.href = wa(`Hello ${SHOP.name}, please make this bouquet: ${rows.map((s) => `${n[s.id]} ${s.name}`).join(', ')}, with paper and bow. Total ${rs(sum)}.`); else a.removeAttribute('href');
  $('.empty').hidden = !!rows.length; $('#again').hidden = !rows.length; $('#build .lead').textContent = full ? `That is ${MAX} stems, a full bunch. Tap one to swap it.` : 'Tap a flower to add it. Tap it in the bunch to take it out.'; $$('button', list).forEach((b) => { b.disabled = full; b.classList.toggle('has', !!n[b.dataset.id]); });
}
function take(m) { mine.splice(mine.indexOf(m), 1); m.e.style.opacity = 0; m.e.style.transform += ' translateY(-30%)'; m.e.disabled = true; setTimeout(() => m.e.remove(), 450); place(); tally(); }
function give(id, now) { if (mine.length >= MAX) return; const s = STEMS.find((x) => x.id === id), e = document.createElement('button'); e.type = 'button'; e.className = 'stem'; e.setAttribute('aria-label', `Take out ${s.name}`); e.innerHTML = `<img src="img/stem-${id}.webp" alt="">`; const m = { s, e }; e.onclick = () => take(m); if (!now) { e.style.transform = 'translateX(-50%) translateY(-60%) rotate(20deg) scale(.8)'; e.style.opacity = 0; } stemsBox.append(e); mine.push(m); if (!now) e.getBoundingClientRect(); e.style.opacity = 1; place(); tally(); }
list.onclick = (e) => { const b = e.target.closest('button'); if (b && !b.disabled) give(b.dataset.id); }; $('#again').onclick = () => { [...mine].forEach(take); };
['peony', 'rose', 'euca', 'tulip', 'gyp'].forEach((id) => give(id, 1));

// ---------- photos open as they come up
const frames = $$('#shop figure,#occasions article'), rise = $$('#prices h2,#prices li,#build h2,#shop .txt,#occasions h2,#order h2,#order dl,#form');

// ---------- the opening: loose petals circle a small flower, gather into a huge one, and we fly into it
const lay = $('#load'), lc = $('canvas', lay), lg = lc.getContext('2d'), mk = $('.mark', lay); mk.innerHTML = [...SHOP.name].map((c, k) => `<span style="--k:${k}">${c}</span>`).join('');
let petals = [], heart = null, lt = 0, opened = false, ringed = [];
const RING = [[7, .10, .30], [9, .20, .40], [12, .34, .52], [15, .52, .66], [19, .74, .84]];
function petal(im, x, y, a, len, al) { const k = len / im.height, c = Math.cos(a) * k, s = Math.sin(a) * k; lg.globalAlpha = al; lg.setTransform(c, s, -s, c, x, y); lg.drawImage(im, -im.width / 2, -im.height); }
function drawLoad(t) {
  const { w, h, d } = fit(lc, 1.25), u = Math.min(w, h) * d, x = w * d / 2, y = h * d * .47; wipe(lg);
  const gather = ss(.95, 1.75, t), zoom = Math.pow(ss(1.65, 2.75, t), 1.6), big = 1 + zoom * 5.2 * Math.max(1, w / h * .75), burst = ss(.75, 1.15, t);
  for (let r = RING.length - 1; r >= 0; r--) { const [n, off, len] = RING[r], g = ss(.9 + (4 - r) * .07, 1.5 + (4 - r) * .07, t); if (g <= 0) continue; for (let i = 0; i < n; i++) { const a = i / n * TAU + r * .9 + (1 - g) * 1.6 + t * .12; petal(petals[(i * 2 + r) % petals.length], x + Math.sin(a) * off * u * .42 * g * big, y - Math.cos(a) * off * u * .42 * g * big, a, len * u * .52 * g * big, cl(g * 3)); } }
  const hs = u * .2 * mix(.6, 1, out(t / .8)) * (1 + zoom * 5.2 * Math.max(1, w / h * .75)) * mix(1, 1.15, gather); lg.globalAlpha = cl(t * 4); lg.setTransform(1, 0, 0, 1, x, y); lg.rotate(t * .5); if (heart) lg.drawImage(heart, -hs / 2, -hs / 2, hs, hs);
  if (burst < 1 || gather < 1) for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * 1.5, r = u * mix(.17, .24, out(t / .7)) * (1 + burst * 1.7), f = .45 + .55 * Math.abs(Math.sin(i * 1.7 + t * 2)), im = petals[i % petals.length], L = u * .13 * (1 + burst * .5), k = L / im.height; lg.globalAlpha = cl(t * 3 - i * .05) * (1 - ss(1.2, 1.6, t)); lg.setTransform(Math.cos(a + 1.1) * k * f, Math.sin(a + 1.1) * k * f, -Math.sin(a + 1.1 + i) * k, Math.cos(a + 1.1 + i) * k, x + Math.cos(a) * r, y + Math.sin(a) * r); lg.drawImage(im, -im.width / 2, -im.height / 2); }
  mk.style.opacity = 1 - ss(1.75, 2.05, t); lay.style.opacity = 1 - ss(2.5, 3.05, t); lay.style.background = t > 2.45 ? 'transparent' : '';
}
function enter() { if (opened) return; opened = true; body.classList.remove('shut'); lenis?.start(); stage.start(); }

// ---------- one loop for everything
history.scrollRestoration = 'manual';
const lenis = calm ? null : new window.Lenis({ lerp: .1, wheelMultiplier: .95 }); lenis?.stop();
$$('a[href^="#"]').forEach((a) => { a.addEventListener('click', (e) => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); lenis ? lenis.scrollTo(t, { offset: t.id === 'top' ? 0 : -20, duration: 1.4 }) : t.scrollIntoView(); }); });
let vh = 1, box = [], fr = [], up = [], hold = Q.has('p'), last = 0, T = 0, loading = false;
const y0 = (e) => { let y = 0; while (e) { y += e.offsetTop; e = e.offsetParent; } return y; };
function measure() { vh = innerHeight; stage.size(); box = [six, bloom].map((e) => [e.offsetTop, e.offsetHeight - vh]); fr = frames.map((e) => ({ e, y: y0(e), v: -1 })); up = rise.map((e) => ({ e, y: y0(e), v: -1 })); }
function frame(n) {
  requestAnimationFrame(frame); if (document.hidden) { last = n; return; } const dt = Math.min(.05, (n - last) / 1e3 || .016); last = n; T += calm ? 0 : dt; lenis?.raf(n); const y = lenis && !lenis.isStopped ? lenis.scroll : scrollY;
  if (loading) { lt += dt; drawLoad(lt); if (lt > 2.45) enter(); if (lt > 3.1) { loading = false; lay.remove(); } }
  stage.frame(dt, y, hold);
  const run = (i) => y + vh * 1.05 > box[i][0] && y < box[i][0] + box[i][1] + vh; if (y + vh * 2.2 > box[0][0] && opened) sixLoad();
  if (run(0)) drawSix(cl((y - box[0][0]) / box[0][1]), T); if (run(1)) { if (!red.length) bits('rose').then((a) => { red = a; }); drawBloom(cl((y - box[1][0]) / box[1][1]), T); }
  nav.classList.toggle('past', y > vh * .85); nav.classList.toggle('red', y > box[1][0] - 40 && y < box[1][0] + box[1][1] + vh - 60);
  if (calm) return;
  for (const f of fr) { const v = ss(f.y, f.y + vh * .5, y + vh); if (v !== f.v) { f.v = v; f.e.style.setProperty('--open', v.toFixed(3)); } }
  for (const r of up) { const v = ss(r.y, r.y + vh * .2, y + vh * .97); if (v !== r.v) { r.v = v; r.e.style.opacity = v; r.e.style.transform = v < 1 ? `translateY(${((1 - v) * 32).toFixed(1)}px)` : 'none'; } }
}
tally(); measure(); new ResizeObserver(measure).observe(body); addEventListener('resize', measure);
const quick = calm || Q.has('open') || Q.has('p'), late = new Promise((r) => setTimeout(r, 6000));
if (quick) { lay.remove(); body.classList.remove('shut'); opened = true; const s = +(Q.get('s') || 0); await Promise.race([stage.jump(s), late]); if (hold) { await stage.at(+Q.get('p'), +Q.get('to')); } lenis?.start(); }
else { const all = Promise.all([load('img/heart.webp').then((i) => { heart = i; }), Promise.all([...Array(9).keys()].map((k) => load(`img/q-${k}.webp`))).then((l) => { petals = l.filter(Boolean); }), document.fonts.load('40px Cormorant'), stage.ready()]); await Promise.race([all, late]); if (petals.length) loading = true; else { lay.remove(); enter(); } }
measure(); requestAnimationFrame(frame); window.READY = true;
