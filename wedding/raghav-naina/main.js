(() => {
const I = window.INVITE, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], TAU = Math.PI * 2;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const map = (q) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);

// ---------- drawn ornaments
const petals = (n, r, w, l) => Array.from({ length: n }, (_, i) => `<path transform="rotate(${i * 360 / n} 50 50)" d="M50 ${50 - r}c${w} ${-l * .35} ${w} ${-l * .75} 0 ${-l}c${-w} ${l * .25} ${-w} ${l * .65} 0 ${l}"/>`).join('');
const ORN = `<svg class="orn" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7">${petals(8, 8, 7, 15)}${petals(16, 24, 5, 13)}${petals(16, 36, 7, 12)}<circle cx="50" cy="50" r="6"/><circle cx="50" cy="50" r="24"/><circle cx="50" cy="50" r="2" fill="currentColor"/></svg>`;
const ICON = {
  camera: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="4"/><circle cx="16.8" cy="7.2" r=".7"/>',
  sun: '<circle cx="14.5" cy="8.5" r="3.6"/><path d="M14.5 1.8v1.4M21.2 8.5h-1.4M19.2 3.8l-1 1M9.8 3.8l1 1M19.2 13.2l-1-1"/><path d="M6.5 20.5h9a3.4 3.4 0 0 0 .3-6.8 5 5 0 0 0-9.4-.6 3.8 3.8 0 0 0 .1 7.4z"/>',
  key: '<path d="M5 21V8l7-5 7 5v13zM9.5 21v-6a2.5 2.5 0 0 1 5 0v6M9 10h.01M15 10h.01M3 21h18"/>',
  car: '<path d="M4 16v-3.4l2-5A2.4 2.4 0 0 1 8.2 6h7.6A2.4 2.4 0 0 1 18 7.600l2 5V16M3 12.600h18V18H3zM5.500 18v2M18.500 18v2"/><circle cx="7" cy="15.300" r="1"/><circle cx="17" cy="15.300" r="1"/>',
};
const N = 40, wave = (s, k = 1) => { let d = ''; for (let i = 0; i < N; i++) { const a = i / N * TAU, b = (i + 1) / N * TAU, m = (a + b) / 2, P = (t, r) => `${((.5 + Math.cos(t) * r) * s).toFixed(4)} ${((.5 + Math.sin(t) * r) * s).toFixed(4)}`; d += `${i ? '' : 'M' + P(a, .478 * k)}Q${P(m, .52 * k)} ${P(b, .478 * k)}`; } return d + 'Z'; };
const dots = (r, n, f) => Array.from({ length: n }, (_, i) => f(50 + Math.cos(i / n * TAU) * r, 50 + Math.sin(i / n * TAU) * r, i / n * 360)).join('');
const GEM = [
  '<circle cx="50" cy="50" r="35" fill="none" stroke="#e9f2ff" stroke-width="4.5"/><circle cx="50" cy="50" r="37.500" fill="none" stroke="#8aa5c4" stroke-width="1"/><path d="M39 1h22l6 7-17 14L33 8z" fill="#e6f4ff" stroke="#8fb4d6"/><path d="M33 8h34M39 1l5 7 6 14 6-14 5-7" fill="none" stroke="#8fb4d6"/>',
  `<circle cx="50" cy="50" r="34.500" fill="none" stroke="#7c3a1c" stroke-width="4"/>${dots(37.5, 30, (x, y) => `<circle cx="${x}" cy="${y}" r="2.400" fill="#c98a4b" stroke="#6b2f14" stroke-width=".5"/>`)}<circle cx="50" cy="96" r="6" fill="#fffaf0" stroke="#d8c8a6"/><path d="M50 86v5" stroke="#7c3a1c" stroke-width="2"/>`,
  `<circle cx="50" cy="50" r="38" fill="none" stroke="#fff3d2" stroke-width="10"/>${dots(38, 16, (x, y, a) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M-5 0h10" stroke="#c98a2c" stroke-width="2.500"/>`)}<circle cx="50" cy="50" r="33" fill="none" stroke="#c98a2c" stroke-width="1.500"/><circle cx="50" cy="50" r="43" fill="none" stroke="#c98a2c" stroke-width="1.500"/>`];
const show = (l) => `<div class="ph x">${l.map((s, i) => `<img src="${esc(s)}" alt=""${i ? '' : ' class="on"'} loading="lazy">`).join('')}</div>`;
const med = (k, m, rim, inner, ink, r1, r2, edge, tag) => `<${tag} class="med go"><span class="sh"></span><span class="rim" style="background:${rim}"></span><svg class="edge" viewBox="0 0 100 100" aria-hidden="true"><path d="${wave(100, .985)}" fill="none" stroke="${edge}" stroke-width=".5"/>${dots(43.500, N, (x, y) => `<circle cx="${x}" cy="${y}" r=".55" fill="${edge}"/>`)}</svg><span class="in" style="background:${inner};color:${ink};--r1:${r1};--r2:${r2}"><span class="gem">${show(m.photos)}<svg viewBox="0 0 100 100" aria-hidden="true">${GEM[k]}</svg></span><strong>${m.title}</strong><small>${esc(m.note)}</small>${ORN}</span></${tag.split(' ')[0]}>`;
const IKAT = "url(img/ikat.webp) 50% 0/560px", TOILE = "linear-gradient(#a5e0d6b8,#a5e0d6b8),url(img/toile.webp) 0 0/130%", ROSE = "url(img/roses.webp) 50% 30%/620px";

// ---------- the chain is drawn link by link along a hanging curve; the locket hangs from its lowest point
const chain = (() => {
  const W = 1000, dip = 120, n = 27, ink = '#0b4a93', halo = '#b9e8df', at = (t) => [t * W, 24 + dip * (1 - (2 * t - 1) ** 2)], out = [], ring = (a, b, c, from, to) => { const p = []; for (let i = 0; i <= 24; i++) { const q = from + (to - from) * i / 24, x = Math.cos(q) * 24, y = Math.sin(q) * 13; p.push(`${(a + x * Math.cos(c) - y * Math.sin(c)).toFixed(1)} ${(b + x * Math.sin(c) + y * Math.cos(c)).toFixed(1)}`); } const d = 'M' + p.join('L'); return `<path d="${d}" stroke="${halo}" stroke-width="13"/><path d="${d}" stroke="${ink}" stroke-width="8.500"/>`; };
  for (const side of [0, 1]) for (let i = 0; i < n / 2 - .5; i++) { const t = (i + .5) / n, k = side ? 1 - t : t, [x, y] = at(k), [x2, y2] = at(k + .001), c = Math.atan2(y2 - y, x2 - x) + (side ? -.38 : .38); out.push(ring(x, y, c, 0, TAU)); if (i) { const q = side ? 1 - (t - 1 / n) : t - 1 / n, [a, b] = at(q), [a2, b2] = at(q + .001), e = Math.atan2(b2 - b, a2 - a) + (side ? -.38 : .38); out.push(side ? ring(a, b, e, Math.PI * .75, Math.PI * 1.02) : ring(a, b, e, -.06, Math.PI * .25)); } }
  return `<svg class="chain go" viewBox="0 0 ${W} 170" fill="none" stroke-linecap="round" aria-hidden="true">${out.join('')}</svg>`;
})();
const LOCKET = `<svg viewBox="0 0 200 300" fill="none" stroke="#0b4a93" stroke-width="7" stroke-linecap="round" aria-hidden="true"><g fill="#0b4a93" stroke="none"><path d="M100-34c9 12 9 27 0 40-9-13-9-28 0-40zM96 4C82-2 76-14 77-27c13 5 20 16 19 31zM104 4c14-6 20-18 19-31-13 5-20 16-19 31zM92 14C76 16 64 9 58-3c14-3 27 4 34 17zM108 14c16 2 28-5 34-17-14-3-27 4-34 17z"/><path d="M100 236c7 9 7 17 0 26-7-9-7-17 0-26zM99 262c-8 12-8 26 1 40 9-14 9-28 1-40zM94 268c-12 2-20 10-22 22 12-1 20-9 22-22zM106 268c12 2 20 10 22 22-12-1-20-9-22-22z"/></g><path d="M88 22c-8 12-24 8-22-4 2-9 14-8 13 1M112 22c8 12 24 8 22-4-2-9-14-8-13 1"/><ellipse cx="100" cy="131" rx="70" ry="91"/>${Array.from({ length: 34 }, (_, i) => `<circle cx="${100 + Math.cos(i / 34 * TAU) * 61}" cy="${131 + Math.sin(i / 34 * TAU) * 82}" r="2.300" fill="#0b4a93" stroke="none"/>`).join('')}<path d="M44 196C22 208 0 196 4 176c3-15 25-13 22 2-1 7-9 8-12 4M156 196c22 12 44 0 40-20-3-15-25-13-22 2 1 7 9 8 12 4M56 208c-14 20-32 22-44 14M144 208c14 20 32 22 44 14"/><path stroke-width="4.500" d="M100 240c-14-18-46-20-44-4 2 15 30 14 44 4zM100 240c14-18 46-20 44-4-2 15-30 14-44 4zM92 244c-6 14-18 20-30 22M108 244c6 14 18 20 30 22"/></svg>`;

$('#page').innerHTML = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><clipPath id="scallop" clipPathUnits="objectBoundingBox"><path d="${wave(1)}"/></clipPath></svg>
<section id="sky"><div class="stars" id="s1"></div><h1 id="names" aria-label="${esc(I.first)} weds ${esc(I.second)}"><span>${esc(I.first)}</span><span><small>weds</small></span><span>${esc(I.second)}</span></h1>
 <div id="box"><div class="stars" id="s2" data-z="-.1"></div><svg id="string" aria-hidden="true"><path/></svg>
  <img class="p balloon" data-z="-.07" src="img/balloon.webp" alt=""><img class="p palace" data-z="-.03" src="img/palace.webp" alt=""><img class="p moon" data-z="-.12" src="img/moon.webp" alt="">
  <div class="ring" data-z=".04"><img src="img/ring.webp" alt="A diamond ring standing on the hills"><i class="fall"></i></div>
  <img class="p hills" src="img/hills.webp" alt=""><img class="p pair" src="img/pair.webp" alt="Radha and Krishna"><div class="side" data-z=".06"></div><div class="side flip" data-z=".06"></div>
  <img class="p leaf b" data-z=".05" src="img/leaves.webp" alt=""><img class="p leaf b flip" data-z=".05" src="img/leaves.webp" alt=""><img class="p pelmet" data-z=".03" src="img/pelmet.webp" alt=""><img class="p leaf" data-z=".09" src="img/leaves.webp" alt=""><img class="p leaf flip" data-z=".09" src="img/leaves.webp" alt="">
  <img class="p ganesh" src="img/ganesh.webp" alt="Ganesha"><img class="p ganesh flip" src="img/ganesh.webp" alt=""><img class="p om" src="img/om.webp" alt="Om"><div class="garland"></div></div></section>
<section id="card"><img class="p balloon" data-z="-.12" src="img/balloon.webp" alt=""><img class="p moon" data-z="-.16" src="img/moon.webp" alt=""><img class="p palace" data-z="-.1" src="img/palace.webp" alt="">
 <p class="mantra go" lang="sa">${esc(I.mantra)}</p><div class="emblem go"></div><p class="go">${I.blessing.map(esc).join('<br>')}</p><div class="rule"></div><p class="go">${esc(I.hosts)}</p><p class="big go">INVITE</p><p class="go">You to join us in the wedding celebrations of</p>
 <h2><span class="go" style="display:block">${esc(I.first)}</span><i class="go">&amp;</i><span class="go" style="display:block">${esc(I.second)}</span></h2><p class="from go">${I.parents.map(esc).join('<br>')}</p><p class="on go">On the following events</p>
 <div id="events">${I.events.map((e) => `<article class="go"><div class="oval"><img class="ph" src="${esc(e.photo)}" loading="lazy" alt=""><img class="o a" src="img/balloon-s.webp" loading="lazy" alt=""><img class="o b" src="img/palace-s.webp" loading="lazy" alt=""><img class="o c" src="img/moon-s.webp" loading="lazy" alt=""></div><h3>${esc(e.name)}</h3><p>${esc(e.when)}<br>${esc(e.place)}<br>${esc(e.time)}</p><a class="ln" href="${map(e.maps)}" target="_blank" rel="noopener">See the route</a></article>`).join('')}</div></section>
<section id="meet"><div class="half"></div><div class="half"></div>${med(0, I.route, TOILE, IKAT, '#ecd49a', '#dcb665', '#06305c', '#4fa99c', `a href="${map(I.route.maps)}" target="_blank" rel="noopener"`)}
 <div class="go">${ORN}</div><p class="kick go">Meet the</p><h2 class="go">Bride &amp;<br>Groom</h2><p class="txt go">${esc(I.meet)}</p>${chain}<div class="locket go">${show(I.couple)}${LOCKET}</div></section>
<section id="know">${med(1, I.rsvp, ROSE, TOILE, '#0b4a8a', '#0f7f86', '#d8f5ef', '#cfc4ff', 'button type="button" id="rsvp"')}
 <div class="go">${ORN}</div><h2 class="go">Things to<br>know</h2><p class="go">${esc(I.know)}</p><div id="things">${I.things.map((t) => `<article class="go"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[t.icon]}</svg><h3>${esc(t.name)}</h3><p>${esc(t.text)}</p></article>`).join('')}</div></section>
<section id="end">${med(2, I.insta, '#fffdf6', ROSE, '#fff', '#e8d6a4', '#4a3a86', '#d9b763', I.instagram ? `a href="https://www.instagram.com/${encodeURIComponent(I.instagram)}/" target="_blank" rel="noopener"` : 'button type="button" id="insta"')}
 <h2 class="go">The countdown begins</h2><div id="count" class="go" role="timer" aria-label="Time left">${['Days', 'Hours', 'Minutes', 'Seconds'].map((x) => `<div><b>00</b>${x}</div>`).join('')}</div><p class="go">until ${esc(I.first)} &amp; ${esc(I.second)} say yes</p>
 <footer><small>A KAIRO demo invitation. The couple, families, places and dates are made up. The photos show other people and are used under free licences: <a href="CREDITS.md">photo credits</a>.</small></footer></section>`;

// ---------- stars: the same sky every time, none behind the names
{ let seed = 20; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647, tall = innerWidth / innerHeight < .9;
  const fill = (box, n, H, skip) => { let h = ''; for (let i = 0; i < n; i++) { const row = i / n, x = r() * 100, y = (row + r() / n) * 100, q = r(), k = q < .1 ? 0 : q < .2 ? 1 : q < .38 ? 2 : q < .58 ? 3 : q < .8 ? 4 : 5; if (skip(x, y)) continue; const s = [8.500, 6, 2.600, 3, 1.700, 1.900][k] * (.75 + r() * .5) * (tall ? 2.200 : 1); h += `<i class="${k < 4 && r() < .6 ? 'tw' : ''}" style="left:${x.toFixed(1)}%;top:${y.toFixed(2)}%;width:${s.toFixed(1)}vw;rotate:${k > 3 || k === 2 ? (r() * 90 | 0) : 0}deg;animation-delay:${(-r() * 9).toFixed(1)}s;background-image:url(img/st${k}.webp)"></i>`; } box.innerHTML = h; };
  const sky = $('#sky'), a = innerHeight * .62; $('#s1').style.height = a + 'px'; fill($('#s1'), tall ? 34 : 46, 1, (x, y) => Math.abs(x - 50) < (tall ? 36 : 19) && y > 18 && y < 74); fill($('#s2'), tall ? 74 : 110, 1, () => false); }
$('.fall').style.cssText = 'left:47.6%;width:6.9%;top:37%;height:38%';

// ---------- parallax: every piece has its own depth; the string is tied to balloon and palace
const lenis = calm ? null : new window.Lenis({ lerp: .09 }), deep = $$('[data-z]').map((e) => ({ e, z: +e.dataset.z })), str = $('#string path'), box = $('#box'), bal = $('#sky .balloon'), pal = $('#sky .palace'); let vh = 0, sky = 0;
function measure() { vh = innerHeight; for (const d of deep) { const p = d.e.closest('section'); let y = 0, n = d.e; while (n && n !== p.offsetParent) { y += n.offsetTop; n = n.offsetParent; } d.top = y; d.h = Math.min(d.e.offsetHeight, d.e.matches('.side,.stars') ? vh * 2 : 1e6); d.big = d.e.matches('.side,.stars'); d.y = null; } sky = $('#sky').offsetHeight; }
function place(y, now) {
  for (const d of deep) { if (calm) continue; let v; if (d.big) { v = -(y - (d.top - vh)) * d.z; if (y > sky + vh) continue; } else { const c = d.top + d.h / 2 - y - vh / 2; if (c > vh * 1.8 || c < -vh * 1.8) continue; v = c * d.z; } const float = d.e === bal || d.e.matches('#card>.balloon') ? Math.sin(now / 1700) * vh * .008 : 0; v = Math.round((v + float) * 10) / 10; if (v !== d.y) { d.y = v; d.e.style.transform = `translate3d(0,${v}px,0)`; } }
  if (y < sky) { const b = deep.find((d) => d.e === bal)?.y || 0, p = deep.find((d) => d.e === pal)?.y || 0, x1 = bal.offsetLeft + bal.offsetWidth * .6, y1 = bal.offsetTop + bal.offsetHeight * .84 + b, x2 = pal.offsetLeft + pal.offsetWidth * .21, y2 = pal.offsetTop + pal.offsetHeight * .03 + p; str.setAttribute('d', `M${x1.toFixed(1)} ${y1.toFixed(1)}C${(x1 + (x2 - x1) * 1.1).toFixed(1)} ${(y1 + (y2 - y1) * .02).toFixed(1)} ${(x1 + (x2 - x1) * .2).toFixed(1)} ${(y1 + (y2 - y1) * .8).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`); }
}
function frame(now) { requestAnimationFrame(frame); lenis?.raf(now); place(scrollY, now); }
new ResizeObserver(measure).observe($('#page')); addEventListener('resize', measure); addEventListener('load', measure);

// ---------- text rises as it is reached; pictures in the medallions and the locket change by themselves
const eye = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { e.target.classList.add('in'); eye.unobserve(e.target); } }, { rootMargin: '0px 0px -8% 0px' }); $$('.go').forEach((e) => eye.observe(e));
const turning = new Set(), near = new IntersectionObserver((l) => l.forEach((e) => turning[e.isIntersecting ? 'add' : 'delete'](e.target))); $$('.ph.x').forEach((e) => near.observe(e));
setInterval(() => { for (const p of turning) { const l = [...p.children], i = l.findIndex((m) => m.classList.contains('on')), n = l[(i + 1) % l.length]; if (!n.complete || !n.naturalWidth) { n.loading = 'eager'; continue; } l[i].classList.remove('on'); n.classList.add('on'); } }, 1900);

const end = +new Date(I.start), cells = $$('#count b'), tick = () => { const d = Math.max(0, end - Date.now()) / 1e3; [d / 86400, d / 3600 % 24, d / 60 % 60, d % 60].forEach((v, i) => { cells[i].textContent = String(Math.floor(v)).padStart(2, '0'); }); }; tick(); setInterval(tick, 1000);

// ---------- reply, Instagram, song
const dlg = $('#reply'), open = (h) => { dlg.innerHTML = h; dlg.showModal(); lenis?.stop(); }; dlg.onclose = () => lenis?.start(); dlg.onclick = (e) => { if (e.target === dlg || e.target.closest('.no')) dlg.close(); };
$('#rsvp').onclick = () => { open(`<h2>Will you join us?</h2><form><label>Your name<input id="fn" required maxlength="40" autocomplete="name"></label><label>Guests<select id="gn">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<option${n === 2 ? ' selected' : ''}>${n}</option>`).join('')}</select></label><button class="ok">Reply on WhatsApp</button></form><button class="no" type="button">Close</button>`); $('form', dlg).onsubmit = (e) => { e.preventDefault(); const n = $('#fn').value.trim(), g = +$('#gn').value; if (!n) return; window.open(`https://wa.me/${I.whatsapp}?text=` + encodeURIComponent(`Namaste! ${n} here. We are coming to ${I.first} and ${I.second}'s wedding, ${g} ${g > 1 ? 'guests' : 'guest'}.`), '_blank', 'noopener'); dlg.close(); }; };
if ($('#insta')) $('#insta').onclick = () => open('<h2>Follow the action</h2><p>This is a demo. On a real invitation this opens the couple’s Instagram page.</p><button class="ok no" type="button">Close</button>');
if (I.song) {
  const b = $('#sound'), song = Object.assign(new Audio(), { src: I.song, loop: true, volume: 0, preload: 'none' }); let fade, was, touched = false; b.hidden = false;
  const sound = (on) => { touched = true; b.setAttribute('aria-pressed', on); clearInterval(fade); if (on) song.play().catch(() => { touched = false; b.setAttribute('aria-pressed', false); }); fade = setInterval(() => { const v = song.volume + (on ? .04 : -.12); song.volume = Math.max(0, Math.min(.7, v)); if (v >= .7 || v <= 0) { clearInterval(fade); if (!on) song.pause(); } }, 90); };
  b.onclick = () => sound(b.getAttribute('aria-pressed') !== 'true'); for (const k of ['pointerup', 'keydown']) addEventListener(k, (e) => { if (!touched && !e.target.closest?.('#sound')) sound(true); });       // browsers allow a song only after the first touch
  document.addEventListener('visibilitychange', () => { if (document.hidden) { was = !song.paused; song.pause(); } else if (was) song.play().catch(() => {}); });
}
measure(); requestAnimationFrame(frame);
})();
