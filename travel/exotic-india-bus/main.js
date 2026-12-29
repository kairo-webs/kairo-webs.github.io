(() => {
  const C = window.CFG, W = window.SCENES, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, rs = (n) => '₹' + n.toLocaleString('en-IN'), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t);
  const trip = (id) => C.trips.find((t) => t.id === id), left = (t) => new Date() >= new Date(t.start + 'T23:59:59+05:30');
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const go = (y) => scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }), day = (t) => t.dates.split(' – ');

  /* ---------- the ride: scrolling drives the bus through three tunnels ---------- */
  const NS = 'http://www.w3.org/2000/svg', ride = $('#ride'), bus = $('#bus'), led = $('#led'), stops = $$('.stop'), route = $('#route'), N = W.stops.length, GAP = 1.5;
  const scenes = W.stops.map((s, i) => {
    const far = el('div', { className: 'far' }, el('img', { src: s.src, alt: '', style: `object-position:${s.pos || '50% 50%'}` })), svg = document.createElementNS(NS, 'svg'), text = document.createElementNS(NS, 'text'), hole = el('div', { className: 'hole' });
    text.textContent = s.word; text.setAttribute('fill', s.ink); text.low = s.low; svg.append(text); const box = el('div', { className: 'scene' }, far, el('div', { className: 'tone', style: `background:${s.tone}` }), svg); if (s.road) box.append(el('img', { className: 'road', src: W.road, alt: '', style: `filter:${s.road}` }));
    const bits = s.bits.map((b) => { const im = el('img', { src: `img/bit-${b.n}.webp`, alt: '' }); return Object.assign(b, { im }); }), air = el('div', { className: 'bits' }, ...bits.map((b) => b.im));
    if (i) $('#scenes').append(hole); $('#scenes').append(box); box.append(air); return { s, far, text, box, hole, bits };
  });
  Object.entries(W.bus.vars).forEach(([k, v]) => bus.style.setProperty(k, v)); Object.assign(led.style, W.bus.led); [['.l', 0], ['.r', 1]].forEach(([c, k]) => Object.assign($('.lamp' + c).style, W.bus.lamps[k]));
  W.stops.forEach((s, i) => { const b = el('button', { type: 'button' }, el('span', { textContent: s.name })); b.setAttribute('aria-label', s.name); b.onclick = () => go(ride.offsetTop + i * GAP * innerHeight); route.append(b); });
  for (const a of stops) { const t = trip(a.dataset.stop); if (!t) continue; $('.when', a).textContent = left(t) ? 'Ask for the next date' : t.dates; $('.cost', a).replaceChildren(t.from ? 'From ' : '', el('b', { textContent: rs(t.rates[0][1]) }), ' per person'); }
  ride.style.height = `calc(100svh + ${(N - 1) * GAP * 100}vh)`;
  let vw, vh, tall;
  function size() {
    vw = innerWidth; vh = $('.stick').clientHeight; tall = vw < 821;
    for (const { text } of scenes) { text.style.fontSize = '100px'; const wide = vw / 100 * (tall ? 94 : 92), fs = Math.min(wide / text.getComputedTextLength() * 100, vh * .62), up = clamp(vh * (tall ? .24 : .4) * (text.low || 1) / (fs * .7), .5, tall ? 2.3 : 1.7); text.style.fontSize = fs + 'px'; text.setAttribute('transform', `translate(${vw / 2} ${vh * (tall ? .335 : .465)}) scale(1 ${up})`); }
  }
  let pos = 0, at = -1, live = true;
  function draw(time) {
    const k = Math.min(Math.floor(pos), N - 2), f = clamp((pos - k - .34) / .66), t = ease(f), dark = Math.sin(Math.PI * clamp(f * 1.25)) ;
    scenes.forEach((c, i) => {
      const on = i === k || (i === k + 1 && f > 0); c.box.style.visibility = on ? 'visible' : 'hidden'; c.hole.style.visibility = i === k + 1 && f > 0 && f < 1 ? 'visible' : 'hidden'; if (!on) return;
      const d = pos - i; c.far.style.transform = `scale(${(1.1 + d * .24).toFixed(4)})`;
      if (i === k + 1 && f < 1) {        // the far end of the tunnel grows into the next place
        const arch = (g) => { const x = vw * .5 * (1 - g), y = vh * .44 * (1 - g), b = vh * .4 * (1 - g), r = Math.max(0, (vw / 2 - x) * (1 - g * .7)); return `inset(${y}px ${x}px ${b}px ${x}px round ${r}px ${r}px 0 0)`; };
        c.box.style.clipPath = arch(t * t); c.hole.style.clipPath = arch(clamp(t * 1.9)); } else c.box.style.clipPath = 'none';
      for (const b of c.bits) { const z = clamp((d + b.z + .55) / 1.35, 0, 1.2), r = (.1 + z * z * 1.05) * Math.max(vw, vh * .8) * .72, sway = calm ? 0 : Math.sin(time / 1300 + b.z * 9) * 9, sc = b.s * (.16 + z * z * .95) * (tall ? .62 : 1), blur = z > .82 ? (z - .82) * 26 : 0; b.im.style.transform = `translate(-50%,-50%) translate(${Math.cos(b.a) * r}px,${Math.sin(b.a) * r * .72 + sway}px) rotate(${b.r + d * 60}deg) scale(${sc})`; b.im.style.filter = blur > .5 ? `blur(${blur.toFixed(1)}px)` : 'none'; b.im.style.opacity = clamp(z * 7) * clamp((1.2 - z) * 6); }
    });
    const moving = f > 0 && f < 1, jolt = calm ? 0 : Math.sin(time / 46) * (moving ? 1.3 : .35); bus.style.transform = `translateX(-50%) translateY(${jolt}px) scale(${1 + dark * .045})`; $('img', bus).style.filter = `brightness(${1 - dark * .5 - (k === 0 ? (1 - t) * .08 : 0)})`; bus.style.setProperty('--glow', k === 0 ? Math.max(1 - t, dark, .25) : Math.max(.25, dark));
    const n = Math.round(pos - .06); if (n !== at) { at = clamp(n, 0, N - 1); stops.forEach((s, i) => s.classList.toggle('on', i === at)); [...route.children].forEach((b, i) => b.setAttribute('aria-current', i === at)); board(at); }
  }
  let lines = [], turn = 0;      // like a real bus: the board shows the place, then the date
  const light = () => { const w = lines[turn++ % lines.length]; led.textContent = w; led.style.fontSize = Math.min(7.6, 66 / w.length) + 'cqw'; led.classList.remove('flip'); void led.offsetWidth; led.classList.add('flip'); };
  function board(i) { const s = W.stops[i], t = trip(s.id); lines = !t ? s.led : left(t) ? [s.name.toUpperCase()] : [s.name.toUpperCase(), day(t)[0].toUpperCase()]; turn = 0; light(); }
  if (!calm) setInterval(() => { if (live && lines.length > 1) light(); }, 2600);
  const read = () => { pos = clamp((scrollY - ride.offsetTop) / (innerHeight * GAP), 0, N - 1); };
  let shown = 0; const loop = (time) => { if (live) { const aim = pos; shown = calm ? aim : shown + (aim - shown) * .14; if (Math.abs(aim - shown) < .0005) shown = aim; const keep = pos; pos = shown; draw(time); pos = keep; } requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { live = e.isIntersecting; }).observe(ride); size(); read(); shown = pos; document.fonts.load('800 100px Anek').then(size); addEventListener('resize', () => { size(); read(); }); requestAnimationFrame(loop);

  /* ---------- compare ---------- */
  for (const t of C.trips) {
    const x = W.compare[t.id], gone = left(t), row = (a, b, c = '') => el('div', { className: c }, el('small', { textContent: a }), el('strong', { textContent: b })), b = el('a', { className: 'btn', href: '#book', textContent: gone ? 'Ask for the next date' : `Book ${t.name}` }); b.addEventListener('click', () => choose(t.id));
    $('#cols').append(el('article', { className: 'col' }, el('figure', {}, el('img', { src: x.src, alt: x.alt, loading: 'lazy' }), el('b', { textContent: t.name.toUpperCase() })), row('Dates', gone ? 'Next date on WhatsApp' : t.dates), row(t.from ? 'From' : 'Triple sharing', rs(t.rates[0][1]), 'big'), row('For', x.who), row('You see and do', x.what), row('Included', x.inc), el('div', { className: 'go' }, b)));
  }

  /* ---------- the real trip ---------- */
  const film = $('#film'), M = W.moments; let whole, stopped = false;
  async function jump(s) {        // some servers cannot send a video from the middle: then the page loads all of it first
    stopped = false; if (film.readyState < 1) { film.preload = 'auto'; await new Promise((ok) => film.addEventListener('loadedmetadata', ok, { once: true })); }
    if (!film.seekable.length || film.seekable.end(film.seekable.length - 1) < s) { whole ??= fetch(film.currentSrc).then((r) => r.blob()).then((b) => { film.src = URL.createObjectURL(b); return new Promise((ok) => film.addEventListener('loadedmetadata', ok, { once: true })); }); await whole; }
    film.currentTime = s; film.play().catch(() => {});
  }
  const chips = M.map(([s, name], i) => { const b = el('button', { type: 'button', textContent: name }); b.onclick = () => jump(s + .05); $(i < M.length / 2 ? '#m1' : '#m2').append(b); return b; });
  film.ontimeupdate = () => { let n = 0; M.forEach(([s], i) => { if (film.currentTime >= s) n = i; }); chips.forEach((c, i) => c.classList.toggle('on', i === n)); }; film.onplay = film.onpause = () => { $('#play').textContent = film.paused ? 'Play' : 'Pause'; }; if (calm) $('#play').textContent = 'Play';
  $('#play').onclick = () => { stopped = !film.paused; film.paused ? film.play() : film.pause(); }; $('#sound').onclick = () => { film.muted = !film.muted; $('#sound').textContent = film.muted ? 'Sound on' : 'Sound off'; };
  if (!calm) new IntersectionObserver(([e]) => { if (e.isIntersecting && !stopped) film.play().catch(() => {}); else if (!e.isIntersecting && !film.paused) film.pause(); }, { threshold: .35 }).observe(film);

  /* ---------- booking ---------- */
  const form = $('#form'), F = form.elements, room = $('#room'), picked = new Set(); let people = 2;
  const radio = (name, value, title, sub, on) => el('label', {}, el('input', { type: 'radio', name, value, checked: on }), title, el('small', { textContent: sub }));
  C.trips.forEach((t, i) => $('#pick').append(radio('trip', t.id, t.name, left(t) ? 'Next date' : t.dates, !i))); $('#pick').append(radio('trip', 'own', 'My own plan', 'Any place, any date'));
  const LAYOUT = ['AB.C', 'AB.C', 'AB.C', 'AB.C', 'ABCD']; LAYOUT.forEach((row, r) => [...row].forEach((c, i) => { if (c === '.') return $('#seats').append(el('span')); const id = r + 1 + c, win = i === 0 || i === 3, b = el('button', { type: 'button', textContent: id }); b.setAttribute('aria-label', `Seat ${id}${win ? ', window' : ''}`); b.setAttribute('aria-pressed', 'false'); b.onclick = () => { picked.has(id) ? picked.delete(id) : picked.add(id); b.setAttribute('aria-pressed', picked.has(id)); $('#err').textContent = ''; ticket(); }; $('#seats').append(b); }));
  function choose(id) { F.trip.value = id; rooms(); }
  function rooms() { const t = trip(F.trip.value), many = t && t.rates.length > 1; $('#roomBox').hidden = !many; room.replaceChildren(...(many ? t.rates.map(([n, r], i) => radio('room', i, n, rs(r) + ' each', !i)) : [])); $('#cabin').hidden = !t; $('#people').hidden = !!t; ticket(); }
  const rate = (t) => t.rates[t.rates.length > 1 ? +F.room.value : 0], list = () => [...picked].sort().join(', ');
  function ticket() {
    const t = trip(F.trip.value), n = t ? picked.size : people, gone = t && left(t), set = (id, v) => { $(id).textContent = v; }; $('#count').textContent = people;
    set('#tLed', t ? t.name.toUpperCase() : 'YOUR PLAN'); set('#tName', F.name.value.trim() || 'Your name'); set('#tOut', t && !gone ? day(t)[0] + ', night' : 'To be decided'); set('#tBack', t && !gone ? day(t)[1] : 'To be decided'); set('#tSeats', t ? list() || 'Tap a seat' : `${people} ${people > 1 ? 'people' : 'person'}`); set('#tRoom', t && t.rates.length > 1 ? rate(t)[0] : 'As per plan');
    set('#tHow', !t || gone ? 'Price' : t.from ? 'Starting from' : 'Total'); set('#tSum', !t || gone ? 'On WhatsApp' : rs(rate(t)[1] * Math.max(n, 1)));
  }
  form.addEventListener('change', (e) => (e.target.name === 'trip' ? rooms() : ticket())); form.addEventListener('input', (e) => { if (e.target.name === 'name') ticket(); $('#err').textContent = ''; }); $$('[data-n]').forEach((b) => (b.onclick = () => { people = clamp(people + +b.dataset.n, 1, 40); ticket(); })); $$('[data-book]').forEach((a) => a.addEventListener('click', () => choose(a.dataset.book)));
  form.onsubmit = (e) => {
    e.preventDefault(); const t = trip(F.trip.value), name = F.name.value.trim(), phone = F.phone.value.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, ''), area = F.area.value.trim(), stop = (msg, field) => { $('#err').textContent = msg; if (field) field.focus(); };
    if (t && !picked.size) return stop('Tap at least one seat first.'); if (!name) return stop('Please write your name.', F.name); if (!/^[6-9]\d{9}$/.test(phone)) return stop('Please write a 10 digit mobile number.', F.phone);
    const m = ['Hi Exotic India Travel Planner, new booking request:', `Trip: ${t ? t.title : 'My own plan'}`]; if (t) m.push(`Dates: ${left(t) ? 'please share the next date' : t.dates}`, `Seats: ${picked.size} (${list()})`); else m.push(`People: ${people}`); if (t && t.rates.length > 1) m.push(`Room: ${rate(t)[0]}`); if (t && !left(t)) m.push(`Price: ${t.from ? 'from ' : ''}${rs(rate(t)[1] * picked.size)}`); m.push(`Name: ${name}`, `Mobile: ${phone}`); if (area) m.push(`Boarding: ${area}`); m.push('Please confirm.');
    window.open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(m.join('\n'))}`, '_blank', 'noopener');
  };
  rooms();

  /* ---------- instagram: this list comes from config.js now, later from a small backend ---------- */
  const reel = $('#reel'); for (const [code, kind, , date, title] of C.posts) reel.append(el('a', { href: `https://www.instagram.com/${kind === 'reel' ? 'reel' : 'p'}/${code}/`, target: '_blank', rel: 'noopener' }, el('img', { src: `../exotic-india/img/posts/${code}.webp`, alt: '', loading: 'lazy', className: W.square.includes(code) ? 'fit' : '' }), el('b', { textContent: title }), el('small', { textContent: `${kind === 'reel' ? 'Reel' : 'Post'}, ${date}` })));
  const slide = (d) => reel.scrollBy({ left: d * reel.clientWidth * .7, behavior: calm ? 'auto' : 'smooth' }); $('#prev').onclick = () => slide(-1); $('#next').onclick = () => slide(1);
  $('#credits').append(...W.credits.map(([name, by, lic, url]) => el('p', {}, el('a', { href: url, target: '_blank', rel: 'noopener', textContent: name }), ` ${by}, ${lic}, cropped and coloured`)));
  const top = $('.top'), bar = () => top.classList.toggle('solid', scrollY > ride.offsetHeight - 90); addEventListener('scroll', () => { read(); bar(); }, { passive: true }); bar();
})();
