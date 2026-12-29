import { film, LENGTH, timeOf } from './film.js';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const box = $('.film'), top = $('#top'), hero = $('#hero'), says = $$('.say'), SPEED = .62;      // screens of real scrolling for one unit of film
box.style.setProperty('--len', LENGTH * SPEED + 1);

const LABELS = { sky: 'Dawn', site: 'Ground', slab: 'Material', frame: 'Structure', tower: 'Landmark', near: 'Façade', shell: 'Shell', finish: 'Finish', home: 'Home' }, stops = Object.keys(LABELS).map((k) => timeOf(k)[0]);
$('#rail').innerHTML = Object.values(LABELS).map((l) => `<li><span>${l}</span></li>`).join(''); const dots = $$('.rail li');
/* a text is on screen from a little before its scene until a little after */
const span = { near: [-.45, .5], slab: [.45, .1], tower: [-.25, .25], finish: [-.5, .45] };
const times = says.map((e) => { const k = e.dataset.scene, [a, b] = timeOf(k), [x, y] = span[k] || [-.35, .35]; return [a + x, k === 'home' ? Infinity : b + y]; });

const view = film($('#view'), calm), force = new URLSearchParams(location.search).get('p');     // ?p=7.5 holds the film at that moment
const block = $('#block'), ctx = block.getContext('2d'), N = 48, [slabIn, slabOut] = timeOf('slab'), frames = []; let shown = -1, asked = false;
const askFrames = async () => { if (asked) return; asked = true; for (let i = 0; i < N; i++) { const im = new Image(); im.src = `img/block/${String(i).padStart(2, '0')}.webp`; await im.decode().catch(() => {}); frames[i] = im; shown = -1; dirty = true; } };      // one after the other
/* the first drawing of a text's soft shadow takes Chrome a third of a second: do it, unseen, while the page opens */
let warm = true; setTimeout(() => { warm = false; dirty = true; }, 900);
let pos = 0, dirty = true, H = 1, vh = 1;

function size() { vh = innerHeight; H = box.offsetHeight - vh; view?.size(); dirty = true; }
function drawBlock() {
  if (pos > slabIn - 3) askFrames(); const t = (pos - slabIn - .1) / (slabOut - slabIn + .55); if (t <= 0 || t >= 1) { block.style.visibility = 'hidden'; return; }
  const i = Math.round(clamp(t) * (N - 1)), im = frames[i]; if (!im?.complete || !im.naturalWidth) return;
  if (i !== shown) { ctx.clearRect(0, 0, 760, 760); ctx.drawImage(im, 0, 0, 760, 760); shown = i; }
  const up = 1 - (1 - clamp(t / .38)) ** 3, end = clamp((t - .74) / .26) ** 2, wide = innerWidth > 860;
  block.style.visibility = 'visible'; block.style.transform = `translate(-50%,-50%) translate(${wide ? -13 * (1 - end) : 0}vw, ${(1 - up) * 85 - (wide ? 0 : 21) + end * 62}vh) scale(${.62 + up * .38 + end * .7})`;
}
function words() {
  const h = clamp(pos / 1.25); hero.style.transform = `translateY(${h * h * 60}vh)`; hero.style.opacity = 1 - clamp((h - .55) / .4); hero.style.visibility = h < 1 ? 'visible' : 'hidden';
  says.forEach((e, i) => {
    const [a, b] = times[i], last = b === Infinity, t = last ? Math.min(.5, (pos - a) / 1.6) : (pos - a) / (b - a), on = t > 0 && t < 1; e.style.visibility = on || warm ? 'visible' : 'hidden'; if (!on) { e.style.opacity = .004; return; }
    const k = (t - .5) * 2; e.style.opacity = clamp((1 - Math.abs(k)) * 3.2); e.style.transform = calm ? 'none' : `translateY(${(.16 * k + .3 * k ** 5) * 100}vh)`;      // comes in from above, rests, leaves downwards
  });
  const now = stops.findLastIndex((s) => pos >= s - .5); dots.forEach((d, i) => d.classList.toggle('now', i === now));
}
let last = 0;
function tick(ms) {
  requestAnimationFrame(tick); const y = scrollY, want = force ? +force : clamp(y / H) * LENGTH, dt = Math.min(.1, (ms - last) / 1000); last = ms; top.classList.toggle('on', y > vh * .25); if (y > H + vh * 1.1 && !dirty) return;
  const next = calm || force || Math.abs(want - pos) < .0008 ? want : pos + (want - pos) * (1 - Math.exp(-dt * 7)); if (next !== pos) { pos = next; dirty = true; }
  if (view?.draw(pos, ms / 1000)) { view.canvas.classList.add('on'); } if (dirty) { dirty = false; drawBlock(); words(); }
}
addEventListener('resize', size); size(); requestAnimationFrame(tick);

const nav = $('#nav'), menu = $('#menu'), set = (on) => { nav.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Close' : 'Menu'; };
menu.addEventListener('click', () => set(!nav.classList.contains('open'))); nav.addEventListener('click', () => set(false)); addEventListener('keydown', (e) => e.key === 'Escape' && set(false));
$('#form').addEventListener('submit', (e) => { e.preventDefault(); $('#sent').textContent = 'Thank you. This is a demo, so nothing was sent.'; });
