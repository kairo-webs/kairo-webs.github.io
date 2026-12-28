import { createMusic } from './music.js';

const I = window.INVITE, Q = new URLSearchParams(location.search), $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, TAU = Math.PI * 2, f1 = (n) => n.toFixed(1);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, guest = (Q.get('to') || '').slice(0, 40).trim(), small = innerWidth <= 760;
const pic = (n) => `img/${n}${small ? '-s' : ''}.webp`, art = (n, c, alt = '') => `<img class="${c}" src="img/${n}.webp" alt="${alt}">`, mapUrl = (q) => `https://www.google.com/maps?q=${encodeURIComponent(q)}&z=12&output=embed`;

// ---------- words
$('#rise').innerHTML = `<img src="${pic('dawn')}" alt="">`;
$('#gate').innerHTML = `<img class="bg" src="${pic('gate')}" alt=""><div class="card0 arch" data-arch="open">${art('trishul', 'tr')}${art('bell', 'bl a')}${art('bell', 'bl b')}${guest ? `<p class="to">For ${esc(guest)}</p>` : ''}<h1>${esc(I.groom)}<i>weds</i>${esc(I.bride)}</h1><p class="dt">Date<b>${esc(I.day)}</b>${esc(I.month)}</p></div><button id="open" type="button">Tap to Enter</button>`;

const finial = '<svg viewBox="0 0 150 34" aria-hidden="true"><path d="M75 2C68 12 68 20 75 30C82 20 82 12 75 2ZM75 30C60 30 56 18 46 20C52 32 64 33 75 30ZM75 30C90 30 94 18 104 20C98 32 86 33 75 30ZM46 31H4M104 31H146" fill="none" stroke="#b67a1c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
$('#film').innerHTML = `
<section id="hero"><div id="names"><h1>${esc(I.groom)}<i>weds</i>${esc(I.bride)}</h1></div><img class="big" src="${pic('couple')}" alt="Lord Shiv and Goddess Parvati seated in the snow below a great peak, with Nandi at their feet"></section>
<section id="card"><div class="dome"><svg aria-hidden="true"></svg>${art('bell', 'bl a')}${art('bell', 'bl b')}<p class="hi om rv" lang="sa">॥ श्री गणेशाय नमः ॥</p>${art('ganesh', 'gn rv', 'Shri Ganesh')}<p class="hi shlok rv" lang="sa">वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।<br>निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥</p><p class="bless rv">With the blessings of</p><p class="rv">${I.blessings.map((b) => `<b>${esc(b)}</b>`).join('')}</p><p class="line rv">${esc(I.inviteLine)}</p><h3 class="rv">${esc(I.groom)}</h3><p class="f rv">${I.groomFamily.map(esc).join('<br>')}</p><p class="with rv">with</p><h3 class="rv">${esc(I.bride)}</h3><p class="f rv">${I.brideFamily.map(esc).join('<br>')}</p></div></section>
<section id="temple"><div class="scene"><img src="${pic('temple')}" loading="lazy" alt="A lamp-lit stone temple in the Himalaya with Nandi beside a lake"></div></section>
<section id="days"><div class="head"><h2 class="rv">Four days of celebration</h2><p class="rv">Keep these dates free. We are saving you a place.</p></div><div class="list"><svg id="thread" aria-hidden="true"></svg>${I.functions.map((f) => `<article class="fn arch" data-arch="plaque">${art('trishul', 'tr')}<h3>${esc(f.name)}</h3><b>${esc(f.date)}</b><p>${esc(f.place)}</p><p>${esc(f.time)} onwards</p>${art('etch', 'et')}</article>`).join('')}</div></section>
<section id="ling"><div class="tall"><img class="pic" src="${pic('ling')}" loading="lazy" alt="A shivling on a cliff above a waterfall, with a trishul and damru on the rock"><div class="naag">${art('cobra', '')}</div>${art('stone', 'stone')}</div><i class="mist" style="bottom:-20vh"></i></section>
<section id="meet"><h2 class="rv"><span>Meet the</span><span class="up">BRIDE &amp; GROOM</span></h2><div class="wreath arch" data-arch="wreath">${art('trishul', 'tr')}${'abcd'.split('').map((c) => art('lilac', 'li ' + c)).join('')}<p>${I.story.split(/\s+/).map((w) => `<span>${esc(w)}</span>`).join(' ')}</p></div></section>
<section id="hands"><div class="glow"></div>${art('hand-s', 'his')}${art('hand-p', 'her')}</section>
<section id="glimpse"><h2 class="rv">A little glimpse of our forever</h2>${I.small.map((p) => `<img src="${esc(p)}" loading="lazy" alt="">`).join('')}</section>
${I.photo ? `<section id="photo"><figure>${finial}<img src="${esc(I.photo)}" loading="lazy" alt="${esc(I.bride)} and ${esc(I.groom)}">${finial}</figure></section>` : ''}
<section id="place"><h2 class="rv">Looking forward to seeing you</h2><div class="two"><iframe title="Map" loading="lazy"></iframe><div class="side"><div class="adr"><h3></h3><p></p><a target="_blank" rel="noopener">Open in Maps</a></div>${I.functions.map((f, i) => `<button class="tab" type="button" data-i="${i}">${esc(f.name)}</button>`).join('')}</div></div></section>
<section id="step">${art('foot', 'foot', 'The bride’s foot with henna and a golden payal')}<div class="palm">${art('palm', '', 'His open palm with a flower garland')}<i></i></div></section>
<section id="reply"><div class="plate arch" data-arch="plate">${art('trishul', 'tr')}${art('bell', 'bl')}<h2>Please confirm your presence</h2><form id="form"><label>Your name<input id="fn" required maxlength="40" autocomplete="name" value="${esc(guest)}"></label><div class="pair"><label>Guests<select id="gn">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<option${n === 2 ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label>Coming for<select id="fnc"><option>All functions</option>${I.functions.map((f) => `<option>${esc(f.name)}</option>`).join('')}<option value="">Sorry, can't make it</option></select></label></div><button>Reply on WhatsApp</button></form><p style="margin-top:14px">Please reply by ${esc(I.replyBy)}. <a id="cal" target="_blank" rel="noopener">Add to calendar</a></p></div></section>
<section id="end"><h2 class="rv">The countdown has begun</h2><p class="rv">${esc(I.countdownLine)}</p><svg class="star rv" viewBox="0 0 560 40" aria-hidden="true"><path d="M0 20H250M310 20H560" stroke="#b67a1c" stroke-width="1.6"/><path d="M280 0C282 15 285 18 300 20C285 22 282 25 280 40C278 25 275 22 260 20C275 18 278 15 280 0Z" fill="#b67a1c"/></svg><div class="count rv" role="timer" aria-label="Time left">${['days', 'hours', 'minutes', 'seconds'].map((x, i) => `<div><b id="c${i}">0</b>${x}</div>`).join('')}</div><div class="scene"><img src="${pic('end')}" loading="lazy" alt="Shiv and Parvati seen from behind, looking at the lamp-lit temple"></div><footer><p class="hi" lang="hi">हर हर महादेव</p><p>${esc(I.hashtag)}<button class="link" id="replay" type="button">Open it again</button></p><small>A KAIRO demo invitation. The couple, families and dates are made up, and the pictures are illustrations.</small></footer></section>`;

// ---------- frames, drawn to the size of each box
const seg = (P, X, Y, sw, bulge) => { let o = ''; for (let k = 1; k < P.length; k++) { const r = f1(Math.hypot(X(P[k][0]) - X(P[k - 1][0]), Y(P[k][1]) - Y(P[k - 1][1])) * bulge); o += `A${r} ${r} 0 0 ${sw} ${f1(X(P[k][0]))} ${f1(Y(P[k][1]))}`; } return o; };
function archPath(w, h, i, kind) {
  const W = w - i * 2, m = W / 2, X = (u) => i + u * m, flip = (P) => P.map(([a, b]) => [2 - a, b]).reverse();
  if (kind === 'wreath' || kind === 'plate') {       // rounded lobes all the way round
    const H = h - i * 2, V = (v) => i + v * H, wr = kind === 'wreath', T = wr ? [[.16, .10], [.36, .05], [.62, .015], [1, 0]] : [[.17, .035], [.60, .075], [1, 0]], R = wr ? [[1.84, .10], [1.95, .24], [2, .42], [2, .58], [1.95, .76], [1.84, .90]] : [[1.83, .035], [2, .17], [2, .83], [1.83, .965]];
    const turn = ([a, b]) => [2 - a, 1 - b], half = [...T, ...flip(T).slice(1), ...R.slice(1, -1)], pts = [...half, ...half.map(turn), T[0]];
    return `M${f1(X(pts[0][0]))} ${f1(V(pts[0][1]))}` + seg(pts, X, V, 1, wr ? .62 : .9) + 'Z';
  }
  const s = Math.min(W * .40, h * .3), P = [[0, 1], [.13, .60], [.38, .33], [.70, .19]], p = (u, v, Y) => `${f1(X(u))} ${f1(Y(v))}`;
  const tip = (Y) => `C${p(.84, .16, Y)} ${p(.94, .12, Y)} ${p(1, 0, Y)}C${p(1.06, .12, Y)} ${p(1.16, .16, Y)} ${p(1.3, .19, Y)}`, back = (Y) => `C${p(1.16, .16, Y)} ${p(1.06, .12, Y)} ${p(1, 0, Y)}C${p(.94, .12, Y)} ${p(.84, .16, Y)} ${p(.7, .19, Y)}`;
  const up = (v) => i + v * s, dn = (v) => h - i - v * s, o = `M${p(0, 1, up)}` + seg(P, X, up, 1, .6) + tip(up) + seg(flip(P), X, up, 1, .6);
  return kind === 'open' ? o + `V${f1(h)}H${f1(X(0))}Z` : o + `L${p(2, 1, dn)}` + seg(P.map(([a, b]) => [2 - a, b]), X, dn, 1, .6) + back(dn) + seg([...P].reverse(), X, dn, 1, .6) + 'Z';
}
document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6d489"/><stop offset=".35" stop-color="#c98a22"/><stop offset=".6" stop-color="#ffe9b0"/><stop offset="1" stop-color="#b0741a"/></linearGradient><radialGradient id="cr" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#fffdf3"/><stop offset=".6" stop-color="#fdf0cd"/><stop offset="1" stop-color="#f7d998"/></radialGradient><radialGradient id="pw" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#fffefb"/><stop offset="1" stop-color="#fdf3e6"/></radialGradient></defs></svg>');
const SVG = 'http://www.w3.org/2000/svg', frames = $$('.arch').map((e) => { const s = document.createElementNS(SVG, 'svg'), k = e.dataset.arch; s.innerHTML = `<path fill="url(#${k === 'plaque' ? 'cr' : 'pw'})" stroke="url(#gd)" stroke-width="${k === 'plaque' ? 8 : 4.5}"/><path fill="none" stroke="url(#gd)" stroke-width="1.4"/>`; s.setAttribute('aria-hidden', 'true'); e.prepend(s); return { e, s, k, w: 0, h: 0 }; });
function drawFrames() {
  for (const f of frames) { const w = f.e.offsetWidth, h = f.e.offsetHeight; if (!w || (w === f.w && h === f.h)) continue; f.w = w; f.h = h; f.s.children[0].setAttribute('d', archPath(w, h, 4, f.k)); f.s.children[1].setAttribute('d', archPath(w, h, 14, f.k)); }
  // the golden arch: a ridge of peaks with the crescent above it
  const e = $('.dome'), s = $('.dome>svg'), w = e.offsetWidth, h = e.offsetHeight; if (s.w === w && s.h === h) return; s.w = w; s.h = h;
  const t = Math.min(w * .19, 170), sh = t * 1.62, c = w / 2, u = w * .21, q = (a, b) => `${f1(c + a * u)} ${f1(t * b)}`, pt = (x, y) => `${f1(x)} ${f1(y)}`;
  const ridge = [[-1, 1], [-.82, .9], [-.7, .95], [-.5, .6], [-.4, .68], [-.26, .44], [-.18, .5], [0, .2], [.16, .46], [.24, .41], [.42, .69], [.52, .62], [.72, .96], [.84, .91], [1, 1]].map(([a, b]) => 'L' + q(a, b)).join('');
  const line = `M3 ${h}V${f1(sh + 60)}C${pt(3, sh - 6)} ${pt(w * .05, sh * .92)} ${pt(w * .13, sh * .86)}C${pt(w * .22, sh * .8)} ${pt(w * .25, t * 1.08)} ${q(-1, 1)}${ridge}C${pt(w * .75, t * 1.08)} ${pt(w * .78, sh * .8)} ${pt(w * .87, sh * .86)}C${pt(w * .95, sh * .92)} ${pt(w - 3, sh - 6)} ${pt(w - 3, sh + 60)}V${h}`;
  const face = `M${q(0, .2)}L${q(-.1, .62)}L${q(-.02, .52)}L${q(.04, .86)}L${q(.1, .58)}L${q(.16, .46)}ZM${q(-.5, .6)}L${q(-.52, .92)}L${q(-.44, .8)}L${q(-.4, .68)}ZM${q(.42, .69)}L${q(.44, .98)}L${q(.52, .62)}ZM${q(-.26, .44)}L${q(-.3, .84)}L${q(-.2, .7)}L${q(-.18, .5)}Z`, r = t * .17;
  s.innerHTML = `<defs><linearGradient id="dm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f83dc" stop-opacity=".85"/><stop offset=".25" stop-color="#8a80d8" stop-opacity=".62"/><stop offset="1" stop-color="#8a80d8" stop-opacity=".25"/></linearGradient></defs><path d="${line}Z" fill="url(#dm)"/><path d="${face}" fill="#ffdf9a" opacity=".55"/><path d="${line}" fill="none" stroke="url(#gd)" stroke-width="4.5" stroke-linejoin="round"/><path d="M${pt(c - r * .85, -r * .9)}A${pt(r, r)} 0 1 0 ${pt(c + r * .85, -r * .9)}A${pt(r * .94, r * .94)} 0 0 1 ${pt(c - r * .85, -r * .9)}Z" fill="url(#gd)" transform="translate(0 ${f1(t * .06)})"/>`;
}

// ---------- soft mist and smoke, painted once and used everywhere
function paint(name, col, lo) {
  const W = 384, H = 240, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), d = g.createImageData(W, H), R = new Float32Array(4096).map(() => Math.random());
  const n = (x, y) => { const i = Math.floor(x), j = Math.floor(y); x -= i; y -= j; x = x * x * (3 - 2 * x); y = y * y * (3 - 2 * y); const v = (a, b) => R[((a & 63) + (b & 63) * 64)]; return mix(mix(v(i, j), v(i + 1, j), x), mix(v(i, j + 1), v(i + 1, j + 1), x), y); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, a = .5, q = 5; for (let k = 0; k < 5; k++) { s += a * n(x / W * q + k * 9, y / H * q * .7 + k * 5); a *= .5; q *= 2; } const e = ss(1, .15, Math.hypot(x / W * 2 - 1, y / H * 2 - 1)), i = (y * W + x) * 4, sh = 1 - lo * (1 - ss(.3, .7, s)); d.data[i] = col[0] * sh; d.data[i + 1] = col[1] * sh; d.data[i + 2] = col[2] * sh; d.data[i + 3] = 255 * cl(ss(.22, .72, s + e * .28) * e * 1.25); }
  g.putImageData(d, 0, 0); return new Promise((ok) => c.toBlob((b) => { document.documentElement.style.setProperty(name, `url(${URL.createObjectURL(b)})`); ok(); }));
}

// ---------- small page jobs
$('#cal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(`${I.bride} weds ${I.groom}`) + `&dates=${I.calendar.start}/${I.calendar.end}&location=` + encodeURIComponent(I.city);
const until = +new Date(I.countdownTo), tick = () => { const d = Math.max(0, until - Date.now()) / 1e3; [d / 86400, d / 3600 % 24, d / 60 % 60, d % 60].forEach((v, i) => { $('#c' + i).textContent = String(Math.floor(v)).padStart(2, '0'); }); }; tick(); setInterval(tick, 1000);
const music = createMusic(I.song), sound = (v) => { music.set(v); $('#sound').setAttribute('aria-pressed', v); $('#sound').textContent = v ? 'Music on' : 'Music off'; }; $('#sound').onclick = () => sound(!music.on);
let venue = Math.max(0, I.functions.findIndex((f) => f.name === 'Wedding')), mapOn = false;
function showVenue(i) { venue = i; const f = I.functions[i]; $('.adr h3').textContent = f.place; $('.adr p').textContent = `${f.name}, ${f.date}, ${f.time}`; $('.adr a').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(f.maps); $$('.tab').forEach((t) => t.setAttribute('aria-pressed', +t.dataset.i === i)); if (mapOn) $('#place iframe').src = mapUrl(f.maps); }
showVenue(venue); $$('.tab').forEach((t) => { t.onclick = () => showVenue(+t.dataset.i); });
$('#form').onsubmit = (e) => { e.preventDefault(); const n = $('#fn').value.trim(), g = +$('#gn').value, w = $('#fnc').value; if (!n) return; music.bell(.4, 1.5); window.open(`https://wa.me/${I.whatsapp}?text=` + encodeURIComponent(w ? `${n} here. We are coming to ${I.bride} and ${I.groom}'s wedding, ${g} ${g > 1 ? 'guests' : 'guest'}. ${w}.` : `${n} here. We cannot make it to ${I.bride} and ${I.groom}'s wedding, but we send all our love.`), '_blank', 'noopener'); };
history.scrollRestoration = 'manual'; $('#replay').onclick = () => location.reload();
const lenis = calm ? null : new window.Lenis({ lerp: .09, wheelMultiplier: .9 }); lenis?.stop();
$('#jump').onclick = () => { const y = $('#days').offsetTop + innerHeight * .1; lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo({ top: y, behavior: 'instant' }); };

// ---------- the opening: smoke, up through the sky, then the names climb out from behind the peak
let opened = false, it = -1, fast = 1, burst = 0; const RISE = [1.0, 6.2], NAMES = [5.6, 9.4];
function land() { it = 99; document.body.classList.remove('shut', 'intro', 'burst'); lenis?.start(); $('#gate')?.remove(); $('#rise')?.remove(); }
function open(quick) { if (opened) return; opened = true; if (quick || calm) { land(); if (!quick) sound(true); return; } it = 0; document.body.classList.add('burst', 'intro'); $('#gate').classList.add('gone'); music.bell(.8); burst = 1; setTimeout(() => sound(true), 900); }
$('#open').onclick = () => open(false); for (const e of ['wheel', 'touchmove', 'keydown']) addEventListener(e, () => { if (it > 1.5 && it < 90) fast = 3; }, { passive: true });

// ---------- sky colours: [section, how far into it, top, bottom, stars, clouds]
const KEYS = [['hero', 0, '#2446a6', '#8f9be0', 1, 0], ['hero', .30, '#3f5cb4', '#c6b2e4', .6, .1], ['card', .06, '#b3a6e6', '#cfc0ee', .1, .5], ['card', .8, '#9c8fdc', '#a99be0', .25, .2], ['temple', .5, '#9184d2', '#a99cdf', .3, .1], ['days', .15, '#9a8ddc', '#a898e2', .3, .35], ['days', .5, '#7565c4', '#8a78d2', .5, .3], ['days', .92, '#8a76ce', '#caa6dc', .3, .5], ['ling', .2, '#b79cde', '#f3cfae', .1, .2], ['ling', .85, '#d5c2ea', '#f8e2e0', 0, .5], ['meet', .4, '#f3dede', '#f6e2ea', 0, .6], ['hands', .5, '#eadcf4', '#efdcf2', 0, .6], ['glimpse', .5, '#d9c8f0', '#e9d3ee', 0, .6], ['place', .1, '#b0a9ea', '#c9b6ec', 0, .5], ['place', .8, '#d4b6e2', '#dcbde2', 0, .5], ['step', .5, '#b5a8ea', '#d8c3ee', 0, .7], ['reply', .5, '#d2bfe9', '#e6cbe6', 0, .6], ['end', .1, '#e6d2ee', '#f1dfee', 0, .5], ['end', .6, '#dccbec', '#b9a9dc', 0, .3]];
const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, css = (a, b, k) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], k))).join()})`;
const sky = KEYS.map(([id, at, a, b, st, c]) => ({ el: $('#' + id), at, a: rgb(a), b: rgb(b), st, c, y: 0 }));

// ---------- the thread between the functions
const thread = $('#thread'); let threadH = 0;
function drawThread() { const h = thread.clientHeight; if (h === threadH) return; threadH = h; let s = ''; for (let y = 120; y < h; y += 190) s += `<g transform="translate(20 ${y})"><circle r="7.5" fill="url(#rb)"/><circle cy="-13" r="3.4" fill="url(#gd)"/><circle cy="13" r="3.4" fill="url(#gd)"/></g>`; thread.innerHTML = `<defs><radialGradient id="rb" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#ffb08a"/><stop offset=".5" stop-color="#c2421f"/><stop offset="1" stop-color="#7a1d0c"/></radialGradient><clipPath id="tc"><rect x="-20" width="80" height="0"/></clipPath></defs><g clip-path="url(#tc)"><path d="M20 0V${h}" stroke="#ffe2a0" stroke-width="2"/>${s}</g>`; }

// ---------- measuring
const root = document.documentElement, el = { n: $('#names'), big: $('#hero .big'), rise: $('#rise img'), his: $('#hands .his'), her: $('#hands .her'), glow: $('#hands .glow'), small: $$('#glimpse img'), fns: $$('.fn'), naag: $('.naag img'), palm: $('.palm'), shade: $('.palm i'), r: [1, 1] };
let vw = 0, vh = 0, box = {}, rv = [], words = []; const secs = $$('#film>section'), top = (e) => { let y = 0; while (e) { y += e.offsetTop; e = e.offsetParent; } return y; };
function measure() {
  vw = innerWidth; vh = innerHeight; drawFrames(); drawThread(); for (const s of secs) box[s.id] = { t: s.offsetTop, h: s.offsetHeight }; for (const k of sky) k.y = k.el.offsetTop + k.el.offsetHeight * k.at;
  rv = $$('.rv').map((e) => ({ e, y: top(e), v: -1 })); words = $$('.wreath span').map((e) => ({ e, y: top(e), x: e.offsetLeft / Math.max(1, vw), v: -1 })); el.fns.forEach((e) => { e._t = top(e); });
  box.thread = top($('.list')) - vh * .03; box.naag = top($('.naag')); const g = $('#glimpse'); el.r = small ? [vw * .37, g.offsetHeight * .33] : [Math.min(vw * .36, 540), Math.min(vw * .27, g.offsetHeight * .36, 400)]; sizeCanvases();
}
const near = (id, m = .3) => Y + vh * (1 + m) > box[id].t && Y - vh * m < box[id].t + box[id].h, through = (id) => cl((Y + vh - box[id].t) / (box[id].h + vh));

// ---------- stars, falling flowers
const sc = $('#stars'), sg = sc.getContext('2d'), pc = $('#petals'), pg = pc.getContext('2d'), STAR = Array.from({ length: 190 }, () => [Math.random(), Math.random() * .85, Math.random(), Math.random() * TAU]), PN = calm ? 0 : small ? 9 : 16;
const FALL = Array.from({ length: PN }, (_, i) => ({ x: Math.random(), y: Math.random(), z: i % 7 === 0 ? 1 : Math.random() * .6, a: Math.random() * TAU, s: Math.random() * 2 - 1, k: i % 9, w: Math.random() * TAU })), POP = []; let sprites = [], D = 1;
function sizeCanvases() { D = Math.min(devicePixelRatio || 1, 1.5); for (const c of [sc, pc]) { const w = Math.round(vw * D), h = Math.round(c.clientHeight * D); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } } }
async function loadBits() { const im = await Promise.all([...Array(9).keys()].map((i) => { const m = new Image; m.src = `img/bit-${i}.webp`; return m.decode().then(() => m); })); sprites = im.map((m) => [0, 7].map((b) => { const c = document.createElement('canvas'), k = 150 / Math.max(m.width, m.height); c.width = m.width * k + 40; c.height = m.height * k + 40; const g = c.getContext('2d'); if (b) g.filter = `blur(${b}px)`; g.drawImage(m, 20, 20, m.width * k, m.height * k); return c; })); }
function drop(k, x, y, a, s, flip, al, blur) { const c = sprites[k]?.[blur ? 1 : 0]; if (!c) return; pg.globalAlpha = al; pg.setTransform(Math.cos(a) * s * flip * D, Math.sin(a) * s * flip * D, -Math.sin(a) * s * D, Math.cos(a) * s * D, x * D, y * D); pg.drawImage(c, -c.width / 2, -c.height / 2); }

// how far up each hand picture sits so that the fingers meet, in % of its height
const HAND = { his: -50, her: -50 };

// ---------- every frame
let Y = 0, last = 0, lastY = 0, T = 0;
function frame(now) {
  requestAnimationFrame(frame); if (document.hidden) return; const dt = Math.min(.05, (now - last) / 1e3 || .016); last = now; T += dt; lenis?.raf(now); Y = lenis ? lenis.scroll : scrollY; const mid = Y + vh * .5;
  // the opening
  if (it < 0) el.rise.style.transform = 'translate(-50%,0px)';
  else if (it < 90) { it += dt * fast; const r = ss(RISE[0], RISE[1], it), over = el.rise.offsetHeight - vh; el.rise.style.transform = `translate(-50%,${f1(mix(over * .06, over, r))}px)`; $('#rise').style.opacity = 1 - ss(RISE[1] - .9, RISE[1] + .1, it); if (it > 3.2) $('#gate')?.remove(); if (it > NAMES[1]) land(); }
  // names and mountain
  if (near('hero')) { const g = Math.max(0, it), up = ss(NAMES[0], NAMES[0] + 1.5, g), k = cl((g - NAMES[0] - .9) / 2.6), e = 1 - Math.pow(1 - k, 3), wob = k < 1 ? Math.sin(k * 11) * (1 - k) * 9 : 0; el.big.style.transform = `translateY(${f1((1 - up) * vh * .6)}px)`; el.n.style.transform = `translateY(${f1((1 - e) * vh * .62 + Y * .72)}px) rotate(${wob.toFixed(2)}deg)`; el.n.style.opacity = ss(0, .1, k) * ss(vh * .95, vh * .7, Y); }
  // the sky
  let i = 0; while (i < sky.length - 2 && mid > sky[i + 1].y) i++; const a = sky[i], b = sky[i + 1], k = cl((mid - a.y) / Math.max(1, b.y - a.y)); root.style.setProperty('--s0', css(a.a, b.a, k)); root.style.setProperty('--s1', css(a.b, b.b, k)); root.style.setProperty('--cl', mix(a.c, b.c, k).toFixed(3)); const st = mix(a.st, b.st, k);
  sg.setTransform(D, 0, 0, D, 0, 0); if (st > .02 || sc.on) { sg.clearRect(0, 0, vw, sc.height); sc.on = st > .02; if (sc.on) { sg.fillStyle = '#fff'; for (const s of STAR) { sg.globalAlpha = cl(st * (1 - s[1] * .8) * (.55 + .45 * Math.sin(T * (.6 + s[2] * 1.6) + s[3]))); const r = .6 + s[2] * s[2] * 1.7; sg.beginPath(); sg.arc(s[0] * vw, ((s[1] * vh * 1.3 - Y * .04 * (.3 + s[2])) % (vh * 1.1) + vh * 1.1) % (vh * 1.1), r, 0, TAU); sg.fill(); } } }
  // words come in with the scroll
  for (const r of rv) { const v = ss(r.y, r.y + vh * .22, Y + vh * .98); if (v === r.v) continue; r.v = v; r.e.style.opacity = v; r.e.style.transform = v < 1 ? `translateY(${f1((1 - v) * 34)}px)` : 'none'; }
  if (near('meet')) for (const w of words) { const v = .14 + .86 * ss(0, vh * .13, Y + vh * .80 - w.y - w.x * vh * .10); if (v !== w.v) { w.v = v; w.e.style.opacity = v.toFixed(3); } }
  // functions
  if (near('days')) { $('#tc rect')?.setAttribute('height', cl(Y + vh * .74 - box.thread, 0, threadH)); for (const e of el.fns) { const r = ss(e._t - vh * .02, e._t + vh * .42, Y + vh); e.style.opacity = cl(r * 1.25); e.style.transform = r < 1 ? `translateY(${f1((1 - r) * 90)}px) scale(${(.84 + r * .16).toFixed(4)})` : 'none'; } }
  // the cobra rises behind the stone
  if (near('ling')) { const r = ss(box.naag - vh * .80, box.naag - vh * .28, Y); el.naag.style.transform = `translateY(${f1((1 - r) * 104)}%) rotate(${(Math.sin(T * .9) * 1.1 * r).toFixed(2)}deg)`; }
  // two hands
  if (near('hands')) { const p = through('hands'), d = (1 - ss(.10, .47, p)) * vw * .42, g = ss(.42, .54, p); el.his.style.transform = `translate(${f1(-d)}px,${HAND.his}%)`; el.her.style.transform = `translate(${f1(d)}px,${HAND.her}%)`; el.glow.style.opacity = g; el.glow.style.transform = `rotate(${f1(T * 5)}deg) scale(${(.7 + g * .4).toFixed(3)})`; }
  // photos go round the words
  if (near('glimpse')) { const turn = (through('glimpse') - .5) * TAU * .62, n = el.small.length; el.small.forEach((e, j) => { const an = -Math.PI / 2 + (j / n) * TAU + turn; e.style.transform = `translate(${f1(Math.cos(an) * el.r[0])}px,${f1(Math.sin(an) * el.r[1])}px) rotate(${f1(Math.sin(an * 2 + j) * 14)}deg)`; }); }
  // his palm comes up to her step
  if (near('step')) { const r = ss(box.step.t + box.step.h * .30, box.step.t + box.step.h * .92, Y + vh); el.palm.style.transform = `translateY(${f1((1 - r) * vh * .42)}px)`; el.shade.style.opacity = ss(.8, 1, r); }
  if (!mapOn && near('place', 1.2)) { mapOn = true; $('#place iframe').src = mapUrl(I.functions[venue].maps); }
  // flowers
  const dy = Y - lastY; lastY = Y; pg.setTransform(1, 0, 0, 1, 0, 0); pg.clearRect(0, 0, pc.width, pc.height);
  for (const f of FALL) { f.y += dt * (.035 + f.z * .05) + cl(-dy / vh, -.2, .2) * (.10 + f.z * .5); f.a += dt * f.s * .7; if (f.y > 1.15) f.y -= 1.3; if (f.y < -.15) f.y += 1.3; const e = f.x < .5 ? f.x * .36 : 1 - (1 - f.x) * .36, big = f.z === 1; drop(f.k, (e + Math.sin(T * .5 + f.w) * .016) * vw, f.y * vh, f.a, (big ? .5 : .12 + f.z * .18) * (small ? .7 : 1), .35 + .65 * Math.abs(Math.cos(T * .7 + f.w)), big ? .7 : .92, big); }
  if (burst) { burst = 0; if (!calm) for (let j = 0; j < 40; j++) { const an = Math.random() * TAU, v = .25 + Math.random() * .8; POP.push({ x: .5 * vw, y: .42 * vh, vx: Math.cos(an) * v * vh * .8, vy: Math.sin(an) * v * vh * .7 - vh * .2, a: an, s: Math.random() * 4 - 2, k: j % 9, l: 1, z: .12 + Math.random() * .22 }); } }
  for (let j = POP.length; j--;) { const q = POP[j]; q.l -= dt * .3; if (q.l <= 0) { POP.splice(j, 1); continue; } q.vx *= 1 - dt * 1.2; q.vy = q.vy * (1 - dt * 1.2) + vh * .35 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.s * dt; drop(q.k, q.x, q.y, q.a, q.z, .4 + .6 * Math.abs(Math.cos(T * 2 + q.a)), cl(q.l * 2.5), false); }
}

await Promise.all([paint('--mist', [252, 236, 248], .06), paint('--smoke', [255, 252, 254], .1), document.fonts.load('80px Kalnia'), document.fonts.load('20px Alegreya'), document.fonts.load('80px "Pinyon Script"'), el.big.decode()].map((p) => p.catch(() => {})));
measure(); loadBits().catch((e) => console.warn('Flower pictures did not load', e));
let filmH = 0; new ResizeObserver(() => { const h = $('#film').offsetHeight; if (innerWidth !== vw || Math.abs(h - filmH) > 2) { filmH = h; measure(); } }).observe($('#film')); addEventListener('resize', () => { if (innerWidth !== vw || Math.abs(innerHeight - vh) > 120) measure(); });
if (Q.has('open')) open(true); requestAnimationFrame(frame); window.READY = true;
