(() => {
const S = window.STORY, $ = (q, e = document) => e.querySelector(q), film = $('#film'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const at = (t, c = 'fade') => `class="in ${c}" style="--t:${t}s"`, img = (n, alt, w, h) => `<img src="img/${n}.webp" alt="${alt}" width="${w}" height="${h}" decoding="async">`;
const spot = (kind, l, t, s, d) => `<i class="${kind}" style="left:${l}%;top:${t}%;--s:${s};--t:${d}s"></i>`;
const brace = (t, c) => `<svg class="in brace ${c}" style="--t:${t}s" viewBox="0 0 100 14" aria-hidden="true"><path pathLength="1" d="M2 13C2 6 6 7 14 7H42C48 7 49 5 50 1C51 5 52 7 58 7H86C94 7 98 6 98 13"/></svg>`;
const hearts = '<i class="bghearts"></i>';
const flower = (x, y, r, k) => { let p = ''; for (const [n, q, c] of [[11, 1, k ? '#e8780c' : '#f2a516'], [9, .72, k ? '#f58d17' : '#fbbb2c'], [7, .44, k ? '#ffa733' : '#ffd257']]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + q * 3; p += `<circle cx="${(x + Math.cos(a) * r * q * .68).toFixed(1)}" cy="${(y + Math.sin(a) * r * q * .68).toFixed(1)}" r="${(r * .36 * (q + .35)).toFixed(1)}" fill="${c}"/>`; } return p + `<circle cx="${x}" cy="${y}" r="${r * .16}" fill="#c65d05"/>`; };
const garland = () => { let s = ''; for (let i = 0; i < 16; i++) { const u = i / 16; s += flower(+(u * 320 + 10).toFixed(1), +(16 + Math.sin(u * Math.PI) * 26).toFixed(1), 13, i % 2); } return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 62"><path d="M0 14Q160 74 320 14" fill="none" stroke="#2f6b2c" stroke-width="5"/>${s}${flower(330, 16, 13, 0)}${flower(-310 + 320, 16, 13, 0)}</svg>`)}")`; };
const scallop = () => { let s = ''; const N = 52, pt = []; let L = 0; for (let i = 0; i <= 2000; i++) { const a = i / 2000 * 6.28319, x = 48 + 40.5 * Math.cos(a), y = 70 + 62.5 * Math.sin(a); if (i) L += Math.hypot(x - pt[i - 1][0], y - pt[i - 1][1]); pt.push([x, y, L]); } let k = 0; for (const p of pt) if (k < N && p[2] >= L * k / N) { s += `<circle cx="${p[0].toFixed(2)}" cy="${p[1].toFixed(2)}" r="4.6"/>`; k++; } return `<svg class="scallop" viewBox="0 0 96 140" aria-hidden="true" fill="#fbeecb" stroke="#d9a94a" stroke-width=".35">${s}</svg>`; };
const P = S.parents, side = [0, 1, 0, 1, 0, 1];
const scenes = [
  ['one', 6.8, `<div class="stage">${scallop()}<div class="oval"><h1 ${at(.75)}>${P.title}</h1><div class="olds">${brace(1.15, 'b1')}${brace(1.15, 'b2')}${P.photos.map((n, i) => `<span class="in drop p${i}" style="--t:${1.3 + i * .38}s">${img(n, '', 200, 200)}</span>`).join('')}</div><h2 ${at(3)}>${P.then}</h2>${brace(3.6, 'b3')}<div class="in pop pair" style="--t:3.8s">${img(P.couple, 'The couple', 380, 297)}</div>${spot('heart', 17, 69, 3.6, 4.6)}${spot('heart', 83, 69, 3.6, 4.8)}</div></div><div class="in left man m1" style="--t:.25s">${img('dhol', 'A dhol player', 416, 802)}</div><div class="in right man m2" style="--t:.25s">${img('shehnai', 'A shehnai player', 425, 784)}</div>`],
  ['two', 9.7, `${hearts}<div class="stage"><h2 ${at(.35)}>Meet our bride</h2><p ${at(.85, 'fade name')}>${S.bride}</p><div class="in up bride" style="--t:0s">${img('bride', S.bride, 619, 1675)}</div><ul>${S.brideCards.map(([e, b, t], i) => `<li class="in pop c${i}" style="--t:${[1.45, 2.6, 3.6, 4.5, 5.6, 6.6][i]}s"><i>${e}</i>${b ? `<b>${b}</b>` : ''}<span>${t}</span></li>`).join('')}</ul>${spot('heart', 65, 31, 3, 1.7)}${spot('heart', 33, 50, 3, 3.9)}${spot('heart', 67, 66, 3, 5)}${spot('star', 37, 30, 4, 1.6)}${spot('star', 92, 27, 4, 2.3)}${spot('star', 62, 91, 4, 4.2)}</div>`],
  ['three', 9.1, `${hearts}<div class="stage"><h2 ${at(.4)}>Meet our groom</h2><p ${at(.9, 'fade name')}>${S.groom}</p><div class="in slide groom" style="--t:0s">${img('groom', S.groom, 413, 802)}</div><ul>${S.groomNotes.map((t, i) => `<li class="in fade n${i}" style="--t:${[1.8, 2.7, 3.9, 4.9, 6.1][i]}s"><span>${t.replace('\n', '<br>')}</span><svg viewBox="0 0 40 34" aria-hidden="true"><path d="${side[i] ? 'M4 31C5 20 14 27 19 18S24 12 29 7' : 'M36 31C35 20 26 27 21 18S16 12 11 7'}"/><path class="tip" d="${side[i] ? 'M35 1L33 12L24 5Z' : 'M5 1L7 12L16 5Z'}"/></svg></li>`).join('')}</ul>${spot('star', 8, 24, 4.5, 1.6)}${spot('star', 92, 28, 4, 2.4)}${spot('star', 7, 72, 4, 4)}</div>`],
  ['four', 4.6, `<div class="stage"><p ${at(.9, 'fade script')}>${S.found[0]}</p><h2 ${at(1.3, 'pop')}>${S.found[1]}</h2><div class="in up both" style="--t:0s">${img('duo2', 'The couple together', 601, 784)}</div>${spot('heart', 85, 34, 6, 2.2)}${spot('star', 90, 17, 5, 1.7)}${spot('star', 10, 35, 4, 2.1)}</div>`],
  ['five', 5.5, `<div class="in down garland" style="--t:.4s"></div><div class="stage"><p ${at(.95, 'fade script')}>${S.groom} &amp; ${S.bride}</p><h3 ${at(1.35)}>${S.end[0]}</h3><h2 ${at(1.75, 'pop')}>${S.end[1]}<i class="heart" style="--s:7;--t:2.2s"></i></h2><div class="in up both" style="--t:0s">${img('duo3', 'The couple', 745, 1494)}</div>${spot('heart', 13, 44, 5, 2.6)}${spot('heart', 88, 49, 4, 2.8)}${spot('star', 90, 38, 5, 2.4)}${spot('star', 10, 57, 4, 2.9)}</div><footer class="in fade" style="--t:3.2s"><button type="button" id="again">Watch again</button><p>Demo by KAIRO. The names and the story are made up. The people in the photos have no connection with this page. <button type="button" id="who">Photo credits</button></p></footer>`],
];
film.innerHTML = scenes.map(([n, , h]) => `<section class="scene ${n}" aria-hidden="true" inert>${h}</section>`).join('');
$('.garland').style.backgroundImage = garland();
const all = [...film.children], bars = $('#bars'); bars.innerHTML = scenes.map(() => '<i><b></b></i>').join('');
let now = -1, spent = 0, last = 0;
const show = (i) => {
  if (i === now) { all[i].classList.remove('on'); void all[i].offsetWidth; }
  all.forEach((s, j) => { s.classList.toggle('on', j === i); s.classList.toggle('under', j === now && j !== i); s.inert = j !== i; s.setAttribute('aria-hidden', j !== i); });
  now = i; spent = 0; document.body.dataset.scene = i; $('#next').hidden = i === all.length - 1; $('#prev').hidden = i === 0;
  [...bars.children].forEach((b, j) => { b.firstChild.style.transform = `scaleX(${j < i ? 1 : 0})`; });
};
const go = (d) => { const i = now + d; if (i >= 0 && i < all.length) show(i); };
const tick = (t) => { const d = Math.min(100, t - last) / 1000; last = t; if (!calm && !$('#credits').open) { spent += d; const len = scenes[now][1]; bars.children[now].firstChild.style.transform = `scaleX(${Math.min(1, spent / len)})`; if (spent >= len && now < all.length - 1) go(1); } requestAnimationFrame(tick); };
$('#next').onclick = () => go(1); $('#prev').onclick = () => go(-1); $('#again').onclick = () => show(0);
addEventListener('keydown', (e) => { if ($('#credits').open) return; if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
let x0 = null; addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true }); addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - x0; if (!$('#credits').open && Math.abs(d) > 50) go(d < 0 ? 1 : -1); }, { passive: true });

const dlg = $('#credits'); dlg.innerHTML = `<h2>Photo credits</h2><p>Photos from Wikimedia Commons, cropped and cut out. No one shown has any part in this demo.</p><ul>${S.credits.map(([w, by, l, u]) => `<li>${w}<br>Photo: ${by}, <a href="${u}" target="_blank" rel="noopener">${l}</a></li>`).join('')}</ul><p style="margin-top:12px">Song: "Anjaana Anjaani" title song, T-Series, played from its official YouTube video.</p><button type="button">Close</button>`;
$('#who').onclick = () => dlg.showModal(); $('button', dlg).onclick = () => dlg.close(); dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };

// ---------- song: the official YouTube video in a small visible player, or our own file if YouTube does not work
const b = $('#sound'), dock = $('#dock'); let tube = null, tubeOk = false, file = null, fade, was = false, on = false, touched = false, late;
const mark = (v) => { on = v; b.setAttribute('aria-pressed', v); };
const open = (v) => { document.documentElement.classList.toggle('playing', v); dock.inert = !v; };
const own = (v) => {
  file ||= Object.assign(new Audio(), { src: S.song, loop: true, volume: 0 }); clearInterval(fade);
  if (v) file.play().then(() => b.classList.add('played')).catch(() => { touched = false; mark(false); clearInterval(fade); });
  fade = setInterval(() => { const n = file.volume + (v ? .05 : -.12); file.volume = Math.max(0, Math.min(.7, n)); if (n >= .7 || n <= 0) { clearInterval(fade); if (!v) file.pause(); } }, 90);
};
const sound = (v) => { touched = true; mark(v); clearTimeout(late); if (tubeOk) { open(v); v ? tube.playVideo() : tube.pauseVideo(); } else if (v && S.youtube && !tube?.failed) late = setTimeout(() => { fail(); }, 3500); else own(v); };
const fail = () => { if (tube) tube.failed = true; else tube = { failed: true }; tubeOk = false; open(false); if (on && (!file || file.paused)) own(true); };
if (S.youtube) {
  window.onYouTubeIframeAPIReady = () => { if (tube?.failed) return; const t = new YT.Player('yt', { host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%', videoId: S.youtube, playerVars: { playsinline: 1, rel: 0, loop: 1, playlist: S.youtube }, events: {
    onReady: () => { if (tube?.failed) return; tube = t; tubeOk = true; if (on) sound(true); },
    onError: () => { tube = tube || t; fail(); },
    onStateChange: (e) => { if (e.data === 1) { b.classList.add('played'); touched = true; mark(true); } if (e.data === 2 && !document.hidden) mark(false); },
  } }); };
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = fail; document.head.append(s);
}
b.onclick = (e) => { e.stopPropagation(); sound(!on); };
for (const k of ['pointerup', 'keydown']) addEventListener(k, (e) => { if (!touched && !b.contains(e.target)) sound(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { was = on; if (on) tubeOk ? tube.pauseVideo() : file?.pause(); } else if (was) tubeOk ? tube.playVideo() : file?.play().catch(() => {}); });

const ready = Promise.all([document.fonts.ready, ...[...all[0].querySelectorAll('img')].map((i) => i.decode().catch(() => {}))]);
Promise.race([ready, new Promise((r) => setTimeout(r, 2500))]).then(() => { show(0); last = performance.now(); requestAnimationFrame(tick); });
window.film = { show };
})();
