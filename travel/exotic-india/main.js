(() => {
  const C = window.CFG, P = window.PHOTOS, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, rs = (n) => '₹' + n.toLocaleString('en-IN'), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const trip = (id) => C.trips.find((t) => t.id === id), left = (t) => new Date() >= new Date(t.start + 'T23:59:59+05:30');
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

  /* ---------- hero: the name of the place rises from behind the hills ---------- */
  const NS = 'http://www.w3.org/2000/svg', slides = $$('.slide'), tabs = $('#tabs'), TURN = 7000; let now = 0, clock = 0, spent = 0, last = 0;
  slides.forEach((s, i) => {
    const h = P.hero[s.dataset.trip], back = el('img', { alt: i ? '' : h.alt, className: 'back' }), front = el('img', { alt: '', className: 'front' }), svg = document.createElementNS(NS, 'svg'), g = document.createElementNS(NS, 'g'), t = document.createElementNS(NS, 'text');
    s._load = () => { if (!back.src) { back.src = h.src; front.src = h.cut; } }; g.setAttribute('class', 'rise'); t.textContent = trip(s.dataset.trip).name.toUpperCase(); svg.setAttribute('aria-hidden', 'true'); g.append(t); svg.append(g); s.append(back, svg, front); s._ = { h, back, front, t, g };
    const tr = trip(s.dataset.trip), b = el('button', { type: 'button' }, el('b', { textContent: tr.name }), el('span', { textContent: left(tr) ? 'Ask for next date' : tr.dates }), el('span', { className: 'p', textContent: (tr.from ? 'from ' : '') + rs(tr.rates[0][1]) }), el('i'));
    b.onclick = () => show(i); tabs.append(b);
  });
  function place() {
    const W = innerWidth, H = $('.hero').clientHeight, tall = W / H < .8;
    for (const s of slides) {
      const { h, back, front, t, g } = s._, v = tall && h.phone ? { ...h, ...h.phone } : h, r = h.w / h.h, k = 1.04, ph = Math.max(H * (v.fit || 1), W / r) * k, pw = ph * r, x = clamp(W / 2 - pw * v.x, W - pw, 0), y = Math.min(0, Math.max(v.free ? -1e9 : H - ph, H * (v.at || .5) - ph * v.y));
      for (const i of [back, front]) Object.assign(i.style, { width: pw + 'px', height: ph + 'px', left: x + 'px', top: y + 'px' });
      t.style.fontSize = '100px'; const size = Math.min(W * (tall ? .95 : .9) / t.getComputedTextLength() * 100, H * .56); t.style.fontSize = size + 'px';
      const tallen = tall ? 1.9 : 1, base = y + ph * v.ridge + size * tallen * (v.sink ?? .1);      // on a phone the letters are drawn taller
      t.setAttribute('transform', `translate(${W / 2} ${base}) scale(1 ${tallen})`); g.style.setProperty('--drop', size * tallen * .62 + 'px');
    }
  }
  function show(i) { now = i; spent = 0; slides[i]._load(); slides.forEach((s, k) => s.classList.toggle('on', k === i)); [...tabs.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); const n = slides[(i + 1) % slides.length]; clearTimeout(clock); clock = setTimeout(() => n._load(), 1500); }
  tabs.style.setProperty('--turn', TURN + 'ms'); place(); show(0); addEventListener('resize', place); document.fonts.load('700 100px Teko').then(place);
  let seen = true; new IntersectionObserver(([e]) => { seen = e.isIntersecting; tabs.classList.toggle('hold', !seen); }).observe($('.hero'));
  if (!calm) setInterval(() => { const t = performance.now(), d = t - last; last = t; if (seen && !document.hidden && d < 1000 && (spent += d) >= TURN) show((now + 1) % slides.length); }, 200);
  if (!calm && matchMedia('(hover:hover)').matches) $('.hero').addEventListener('pointermove', (e) => { const x = e.clientX / innerWidth - .5, { back, front } = slides[now]._; back.style.transform = `translateX(${x * -6}px)`; front.style.transform = `translateX(${x * -16}px)`; });

  /* ---------- trips ---------- */
  if (C.trips.every(left)) $('#tripsTitle').textContent = 'Where we go';
  for (const box of $$('[data-pics]')) for (const p of P.trips[box.dataset.pics]) { const f = el('figure', {}, el('img', { src: p.src, alt: p.alt, loading: 'lazy', style: p.pos ? `object-position:${p.pos}` : '' })); if (p.label) f.append(el('figcaption', { textContent: p.label })); box.append(f); }
  for (const a of $$('.trip')) { const t = trip(a.dataset.trip); if (!left(t)) continue; a.classList.add('left'); $('.stone', a).hidden = true; $$('dl div', a).filter((d) => /Leaves|Back/.test(d.textContent)).forEach((d) => d.remove()); $('.buy', a).prepend(el('p', { className: 'gone', textContent: 'This batch has left. Ask us for the next date.' })); $('.buy .btn', a).textContent = 'Ask for the next date'; }

  /* ---------- one trip, start to finish ---------- */
  const day = $('#day'), cards = $('#dayCards'), list = $('#dayList'), sky = $('.day-sky'), D = P.day, N = D.length;
  D.forEach((d, i) => { cards.append(el('img', { src: d.src, alt: d.text, loading: 'lazy' })); const b = el('button', { type: 'button', textContent: d.text }); b.onclick = () => scrollTo({ top: day.offsetTop + i * innerHeight * .6, behavior: 'smooth' }); list.append(el('li', {}, b)); });
  day.style.height = `calc(100svh + ${(N - 1) * 60}vh)`; const pics = [...cards.children], rows = [...list.children], rgb = D.map((d) => d.sky.match(/\w\w/g).map((h) => parseInt(h, 16)));
  let lastPos = -1;
  function walk() {
    if (calm) return; const pos = clamp((scrollY - day.offsetTop) / (innerHeight * .6), 0, N - 1); if (pos === lastPos) return; lastPos = pos;
    pics.forEach((p, i) => { const d = i - pos, under = clamp(-d, 0, 3); p.style.transform = d > 0 ? `translateY(${Math.min(d, 1) * 130}vh) rotate(${Math.min(d, 1) * (i % 2 ? 9 : -9)}deg)` : `translateY(${under * -2.2}%) scale(${1 - under * .05}) rotate(${under * (i % 2 ? 2.4 : -2.4)}deg)`; p.style.visibility = d >= 1 || d < -3 ? 'hidden' : 'visible'; });
    const a = Math.floor(pos), f = pos - a, A = rgb[a], B = rgb[Math.min(a + 1, N - 1)]; sky.style.background = `rgb(${A.map((v, k) => Math.round(v + (B[k] - v) * f))})`; const on = Math.floor(pos + .3); rows.forEach((r, i) => r.classList.toggle('on', i === on));
  }

  /* ---------- nature between the sections: every layer climbs over the section above ---------- */
  const seams = $$('.seam').map((s) => ({ s, img: $$('img', s), was: -1 }));
  function climb() {
    for (const o of seams) {
      const y = o.s.getBoundingClientRect().top; if (!calm && o.s.classList.contains('night')) o.s.style.visibility = y > 0 ? '' : 'hidden'; let q = calm ? 1 : clamp((innerHeight - y) / (innerHeight * .85)); if (o.s.classList.contains('mist')) q = calm ? 0 : q * q;      // late, so the trip buttons stay readable
      if (q === o.was) continue; o.was = q;
      for (const i of o.img) i.style.setProperty('--y', (1 - q * i.dataset.up).toFixed(4)); o.s.style.setProperty('--y', (1 - q).toFixed(4));
    }
  }

  /* ---------- each place on the full screen: its nature, then clouds roll up and its town comes out of them ---------- */
  const views = $$('.view').map((v) => {
    const V = P.views[v.dataset.view], stick = el('div', { className: 'view-stick' }), shots = V.map((p, i) => { const im = el('img', { src: p.src, alt: p.alt, loading: 'lazy', decoding: 'async', style: `object-position:${p.pos || '50% 50%'};--phone:${p.phone || p.pos || '50% 50%'}` }), box = el('div', { className: 'shot' }, im), cap = el('p', { className: 'cap' }, el('b', { textContent: p.title }), el('span', { textContent: p.text })); stick.append(box); return { box, im, cap, i }; });
    const fog = el('div', { className: 'fog' }, ...[0, 1, 2].map(() => el('img', { src: 'img/fog.webp', alt: '', loading: 'lazy', decoding: 'async' }))); fog.setAttribute('aria-hidden', 'true'); stick.append(fog, ...shots.map((o) => o.cap)); v.append(stick); return { v, shots, fog, puffs: [...fog.children], was: -1 };
  });
  function look() {
    if (calm) return;
    for (const o of views) {
      const H = innerHeight, y = o.v.getBoundingClientRect().top, run = o.v.offsetHeight - H; if (y > H * 1.1 || y < -run - H * 1.1) continue; const q = clamp(-y / run), n = o.shots.length - 1, slow = clamp((H - y) / (run + 2 * H)); if (slow === o.was) continue; o.was = slow;
      const t = clamp((q - .3) / .42), e = t * t * (3 - 2 * t), line = 118 - e * 150, edge = line + Math.max(0, innerWidth * 41.6 / H - 46) * .24;      // line: how far up the clouds are, in % of the screen; edge: where the town starts, hidden behind them
      o.shots.forEach(({ box, im, cap, i }) => { im.style.transform = `translate3d(0,${((slow - .5) * -5).toFixed(2)}%,0)`; const on = i ? clamp((t - .72) / .28) : clamp((y < H * .5 ? 1 : 0) - clamp(t / .25)); cap.style.opacity = on; cap.style.transform = `translateY(${((1 - on) * 24).toFixed(1)}px)`; if (i === n) { const m = `linear-gradient(to bottom,transparent ${edge.toFixed(2)}%,#000 ${(edge + 26).toFixed(2)}%)`; box.style.maskImage = m; box.style.webkitMaskImage = m; box.style.visibility = t > 0 ? 'visible' : 'hidden'; } });
      o.fog.style.visibility = t > 0 && t < 1 ? 'visible' : 'hidden'; o.puffs.forEach((p, k) => { p.style.transform = `translate3d(0,${((line + 4 + [0, 9, 17][k] - e * [0, 6, 14][k]) / 100 * H).toFixed(1)}px,0) scaleX(${k % 2 ? -1 : 1})`; p.style.opacity = clamp(t * 8) * clamp((1 - t) * 5) * [.95, .8, .6][k]; });
    }
  }

  // made ready one by one after the page has loaded, so the first scroll does not stop for them
  const ready = async () => { for (const i of $$('.seam img,.view img')) { i.loading = 'eager'; await i.decode().catch(() => {}); } };
  document.readyState === 'complete' ? ready() : addEventListener('load', ready);

  /* ---------- posts ---------- */
  const wall = $('#wall'), more = $('#more'), box = $('#box'), GROUPS = [['all', 'All'], ['rishikesh', 'Rishikesh'], ['mussoorie', 'Mussoorie'], ['nainital', 'Nainital'], ['party', 'Parties and events']]; let group = 'all', all = false;
  function draw() {
    const L = C.posts.filter((p) => group === 'all' || p[2] === group), cut = !all && group === 'all' ? L.slice(0, 12) : L;
    wall.replaceChildren(...cut.map((p) => { const [w, h] = P.posts[p[0]]; const b = el('button', { type: 'button', className: 'post' }, el('img', { src: `img/posts/${p[0]}.webp`, alt: '', width: w, height: h, loading: 'lazy' }), el('span', {}, el('b', { textContent: p[4] }), el('small', { textContent: `${p[1] === 'reel' ? 'Reel' : 'Post'}, ${p[3]}` }))); b.onclick = () => open(p); return b; })); more.hidden = cut.length === L.length;
  }
  function open([code, kind, g, date, title, text]) {
    $('#boxImg').src = `img/posts/${code}.webp`; $('#boxDate').textContent = `${kind === 'reel' ? 'Reel' : 'Post'}, ${date} 2026`; $('#boxTitle').textContent = title; $('#boxText').textContent = text; const l = $('#boxLink'); l.href = `https://www.instagram.com/${kind === 'reel' ? 'reel' : 'p'}/${code}/`; l.textContent = kind === 'reel' ? 'Play on Instagram' : 'See on Instagram'; $('#boxBook').onclick = () => { box.close(); choose(g === 'party' ? 'rishikesh' : g); }; box.showModal();
  }
  for (const [id, name] of GROUPS) { const b = el('button', { type: 'button', textContent: name }); b.setAttribute('aria-pressed', id === group); b.onclick = () => { group = id; [...b.parentNode.children].forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); }; $('#filters').append(b); }
  more.onclick = () => { all = true; draw(); }; $('.x', box).onclick = () => box.close(); box.onclick = (e) => { if (e.target === box) box.close(); }; draw();

  /* ---------- booking ---------- */
  const form = $('#form'), room = $('#room'); let seats = 1;
  const radio = (name, value, title, sub, on) => el('label', {}, el('input', { type: 'radio', name, value, checked: on }), title, el('small', { textContent: sub }));
  C.trips.forEach((t, i) => $('#pick').append(radio('trip', t.id, t.name, left(t) ? 'Next date' : t.dates, !i))); $('#pick').append(radio('trip', 'own', 'My own plan', 'Any place, any date'));
  function choose(id) { form.elements.trip.value = id; rooms(); }
  function rooms() { const t = trip(form.elements.trip.value); $('#roomBox').hidden = !t || t.rates.length < 2; room.replaceChildren(...(t && t.rates.length > 1 ? t.rates.map(([n, r], i) => radio('room', i, n, rs(r) + ' each', !i)) : [])); sum(); }
  const rate = (t) => t.rates[t.rates.length > 1 ? +form.elements.room.value : 0];
  function sum() { const t = trip(form.elements.trip.value), o = $('#total'); $('#seats').textContent = seats; if (!t) o.replaceChildren('Price on WhatsApp'); else if (left(t)) o.replaceChildren('Next batch', el('small', { textContent: 'Date and price on WhatsApp' })); else o.replaceChildren(el('small', { textContent: `${t.from ? 'Starting from, ' : ''}${seats} ${seats > 1 ? 'seats' : 'seat'}` }), rs(rate(t)[1] * seats)); }
  form.addEventListener('change', (e) => (e.target.name === 'trip' ? rooms() : sum())); $$('[data-n]').forEach((b) => (b.onclick = () => { seats = clamp(seats + +b.dataset.n, 1, 20); sum(); })); $$('[data-book]').forEach((a) => a.addEventListener('click', () => choose(a.dataset.book)));
  form.onsubmit = (e) => {
    e.preventDefault(); const t = trip(form.elements.trip.value), name = form.elements.name.value.trim(); let m = `Hi Exotic India Travel Planner, I am ${name}. `;
    if (!t) m += `I want a customised trip for ${seats} ${seats > 1 ? 'people' : 'person'}. Please share details.`; else if (left(t)) m += `Please share the next date for ${t.name}. Seats: ${seats}.`; else m += `I want to book: ${t.title}, ${t.dates}. Seats: ${seats}.${t.rates.length > 1 ? ` Room: ${rate(t)[0]}.` : ''} Price ${t.from ? 'from ' : ''}${rs(rate(t)[1] * seats)}. Please confirm.`;
    window.open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(m)}`, '_blank', 'noopener');
  };
  rooms();

  $('#credits').append(...P.credits.map(([name, by, lic, url]) => el('p', {}, el('a', { href: url, target: '_blank', rel: 'noopener', textContent: name }), `${by}, ${lic}, cropped`)));
  const io = new IntersectionObserver((L) => L.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.head,.trip-text,.pics,.buy,form,.book-text,.faq-grid').forEach((e) => { e.classList.add('in'); io.observe(e); });
  const top = $('#top'), tick = () => { top.classList.toggle('solid', scrollY > innerHeight * .75); walk(); climb(); look(); };
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', () => { lastPos = -1; views.forEach((o) => { o.was = -1; }); tick(); }); tick();
})();
