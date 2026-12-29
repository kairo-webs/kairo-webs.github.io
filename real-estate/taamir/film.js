/* The film: one scroll-driven camera flight. Pictures are drawn by WebGL, with depth, so near things move more than far ones.
   scenes: img, then the camera [x, y, zoom] at the start and end (x, y = the point of the picture in the middle of the screen).
   go: how a scene changes into the next one, and how many screens of scrolling that takes. `rect` = the part of this picture that the next one shows.
   deep: near things move more than far ones. Off for scenes that must lie exactly on each other, and for rooms, where straight lines would bend. */
const SCENES = [
  { img: 'sky', deep: .04, from: [.5, .5, 1.02], to: [.5, .47, 1.16], hold: .5, go: ['clouds', 1.3] },
  { img: 'city', deep: .04, from: [.5, .46, 1.02], to: [.5, .55, 1.5], hold: .5, go: ['dive', .9] },
  { img: 'site', deep: .04, from: [.5, .5, 1.02], to: [.5, .53, 1.1], hold: 1.1, go: ['pour', 1] },
  { img: 'slab', deep: .04, from: [.5, .53, 1.08], to: [.5, .5, 1.2], hold: 2, go: ['wall', .9] },
  { img: 'wall', deep: .04, from: [.5, .5, 1.02], to: [.5, .4, 1.25], hold: .3, go: ['dive', .9] },
  { img: 'frame', deep: .04, from: [.52, .5, 1.02], to: [.5, .46, 1.18], hold: 1.3, go: ['dive', .9] },
  { img: 'rise', from: [.53, .42, 1.12], to: [.53, .47, 1.04], hold: .5, go: ['build', 1.5] },
  { img: 'tower', from: [.53, .47, 1.04], to: [.53, .5, 1.02], hold: 1.1, go: ['match', 1.6], rect: [.43125, .5556, .25, .25] },
  { img: 'near', from: [.5, .5, 1], to: [.5, .5, 1], hold: .5, go: ['match', 1.1], rect: [.385, .46, .3, .3] },
  { img: 'door', from: [.5, .5, 1], to: [.5, .5, 1], hold: .02, go: ['match', 1.2], rect: [.31, .2, .17, .17] },
  { img: 'shell', from: [.5, .5, 1], to: [.52, .5, 1.08], hold: 1.2, go: ['plaster', 1.4] },
  { img: 'finish', from: [.52, .5, 1.08], to: [.5, .5, 1.05], hold: .7, go: ['settle', 1.4] },
  { img: 'home', from: [.5, .5, 1.05], to: [.5, .5, 1], hold: 1.5 },
];
const TYPES = { none: 0, clouds: 1, dive: 2, pour: 3, wall: 4, build: 5, match: 6, plaster: 7, settle: 8 };
let at = 0; for (const s of SCENES) { s.at = at; at += s.hold; s.out = at; at += s.go ? s.go[1] : 0; }
export const LENGTH = at, timeOf = (img) => { const s = SCENES.find((x) => x.img === img); return [s.at, s.out]; };

const VERT = `#version 300 es
in vec2 p; out vec2 st; void main(){ st = p * vec2(.5, -.5) + .5; gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float; in vec2 st; out vec4 o;
uniform sampler2D A, B, Ad, Bd; uniform vec4 ra, rb, rect; uniform float t, time, blurA, aspect, da, db; uniform int kind;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
/* near things get a little more zoom than far ones: look up the depth where the point came from */
vec2 deep(sampler2D D, vec4 r, float k){ vec2 q = st - .5, u = r.xy + st * r.zw; for (int i = 0; i < 3; i++) u = r.xy + (.5 + q * (1. - k * (texture(D, u).r - .35))) * r.zw; return u; }
vec3 pic(sampler2D S, vec2 u, float b){ if (b < .01) return texture(S, u).rgb; vec3 c = vec3(0); float r = b * .0016; for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996, l = sqrt(float(i) + .5) * r; c += textureLod(S, u + vec2(cos(a), sin(a) * 1.78) * l, max(0., log2(b * 1.5))).rgb; } return c / 12.; }
vec3 rush(sampler2D S, vec2 u, vec4 r, float k){ vec3 c = vec3(0); vec2 m = r.xy + r.zw * .5; float j = h(gl_FragCoord.xy * .37); for (int i = 0; i < 10; i++) c += texture(S, mix(u, m, k * (float(i) + j) / 10.)).rgb; return c / 10.; }
float ease(float a, float b, float x){ return smoothstep(a, b, x); }
void main(){
  vec2 ua = deep(Ad, ra, da * (1. + 2.5 * t)), ub = deep(Bd, rb, db); vec2 q = vec2(st.x * aspect, st.y); vec3 c;
  if (kind == 0) c = pic(A, ua, blurA);
  else if (kind == 1) { /* the clouds drift apart from the middle and thin out */
    vec2 d = (st - vec2(.5, .52)) * vec2(aspect, 1.); float f = fbm(q * 2.6 + vec2(0, time * .03)), open = ease(0., 1., t); vec2 push = normalize(d + 1e-4) * open * .22 * (.5 + f);
    vec3 a = pic(A, ua - push * vec2(1. / aspect, 1.) * ra.zw, 0.), b = pic(B, ub, 0.); float l = dot(a, vec3(.3, .6, .1));
    float m = ease(-.16, .2, open * 1.62 - length(d) * .7 - f * .75 - l * .16 + .1); c = mix(a, b, m); c += vec3(1., .72, .5) * .22 * m * (1. - m) * 4. * (1. - open);
  }
  else if (kind == 2) { /* rushing forward into the next place */
    float m = ease(.36, .64, t); c = mix(rush(A, ua, ra, .34 * t * t), rush(B, ub, rb, .3 * (1. - t) * (1. - t)), m);
  }
  else if (kind == 3) { /* wet concrete runs over the earth towards the camera */
    float line = mix(.5, 1.14, t * t * (3. - 2. * t)) + (fbm(vec2(q.x * 3., 2.)) - .5) * .16 * (.3 + t), m = ease(.012, -.012, st.y - line); m = max(m * ease(.42, .5, st.y), ease(.55, 1., t));
    c = mix(pic(A, ua, 0.), pic(B, ub, 0.), m); float lip = exp(-pow((st.y - line) * 60., 2.)); c = mix(c, c * .55, lip * .7 * ease(0., .15, t) * (1. - t));
  }
  else if (kind == 4) { /* the wall comes up course by course */
    float rows = 7., y = 1. - t * 1.12, row = floor(st.y * rows * 1.6), late = h(vec2(floor(q.x * 3.2 + mod(row, 2.) * .5), row)) * .11, m = ease(-.004, .004, st.y - y - late + .02);
    m = max(m, ease(.72, 1., t)); vec3 b = pic(B, ub + vec2(0, (1. - t) * .10), 3. * (1. - t)); c = mix(pic(A, ua, blurA), b, m); c *= 1. - .35 * exp(-pow((st.y - y - late + .03) * 40., 2.)) * (1. - ease(.6, .9, t));
  }
  else if (kind == 5) { /* the tower is finished from the ground up */
    float y = 1.05 - t * 1.25, on = ease(.38, .41, ub.x) * ease(.69, .66, ub.x), soft = mix(.3, .03, on), m = ease(-soft, soft, ub.y - y + (fbm(ub * vec2(46., 60.)) - .5) * .13 * on); m = max(m, ease(.85, 1., t)); c = mix(pic(A, ua, 0.), pic(B, ub, 0.), m); c += vec3(1., .66, .3) * .16 * m * (1. - m) * 4. * on;
  }
  else if (kind == 6) { /* the next picture lies exactly on a part of this one */
    vec2 v = (ua - rect.xy) / rect.zw, e = min(v, 1. - v); float f = mix(.22, .02, ease(.5, .95, t)); float m = ease(0., f, min(e.x, e.y)) * ease(.3, .72, t); if (t > .985) m = 1.;
    c = mix(pic(A, ua, 0.), pic(B, clamp(v, 0., 1.), 0.), m);
  }
  else if (kind == 7) { /* plaster and wood spread over the bare concrete */
    float d = length((st - vec2(.86, .42)) * vec2(aspect, 1.)) / max(aspect, 1.), m = ease(-.05, .06, t * 1.45 - d - fbm(q * 5.) * .42 + .06); vec3 a = pic(A, ua, 0.), b = pic(B, ub, 0.);
    c = mix(a, b, m); c *= 1. - .06 * m * (1. - m) * 4.;
  }
  else { /* furniture settles in from the floor, back to front */
    float m = ease(0., .16, t * 1.3 - (1. - texture(Bd, ub).r) * .55 - fbm(q * 3.) * .5 + .06); vec2 drop = vec2(0, .03 * (1. - m)); c = mix(pic(A, ua, 0.), pic(B, ub + drop, 2. * (1. - m)), m);
  }
  float low = ease(.52, 1., st.y); c *= 1. - low * .5; c *= 1. - ease(.22, 0., st.y) * .28; c += (h(gl_FragCoord.xy + time) - .5) * .018; o = vec4(c, 1.);
}`;

export function film(canvas, calm) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog) || 'The film could not start'); return null; }
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p');
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = new Proxy({}, { get: (o, k) => o[k] ??= gl.getUniformLocation(prog, k) }); ['A', 'B', 'Ad', 'Bd'].forEach((k, i) => gl.uniform1i(U[k], i));
  const ready = new Map(); let W = 1, H = 1, drawn = null;

  const texture = (bmp, mips) => {
    const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp); bmp.close?.();
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); return x;
  };
  const get = (url) => fetch(url).then((r) => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.blob(); }).then((b) => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }));
  let turn = Promise.resolve(); const inTurn = (fn) => (turn = turn.then(() => new Promise((ok) => requestAnimationFrame(() => { fn(); ok(); }))));      // one picture per screen refresh, so scrolling never waits
  /* only the scenes round the current one stay in the graphics memory */
  function load(i) {
    if (!SCENES[i] || ready.has(i)) return; const e = { ok: false }; ready.set(i, e);
    Promise.all([get(`img/${SCENES[i].img}.webp`), get(`img/${SCENES[i].img}-d.webp`)]).then(([p, d]) => { const live = () => ready.get(i) === e; inTurn(() => { live() ? e.pic = texture(p, true) : p.close(); }); inTurn(() => { if (live() && e.pic) { e.depth = texture(d, false); e.ok = true; drawn = null; } else { d.close(); if (e.pic) gl.deleteTexture(e.pic); } }); }).catch((x) => { console.warn(x); setTimeout(() => ready.get(i) === e && ready.delete(i), 3000); });
  }
  function keep(i) { for (const k of [i, i + 1, i - 1, i + 2]) load(k); for (const [k, e] of ready) if (k < i - 2 || k > i + 3) { ready.delete(k); if (e.ok) { gl.deleteTexture(e.pic); gl.deleteTexture(e.depth); } } }

  const view = ([x, y, z]) => {        // the part of a 16:9 picture that fills the screen, never outside it
    const a = W / H / (16 / 9); let w = Math.min(1, a) / z, h = Math.min(1, 1 / a) / z; return [Math.min(1 - w, Math.max(0, x - w / 2)), Math.min(1 - h, Math.max(0, y - h / 2)), w, h];
  };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const camera = (i, pos) => { const s = SCENES[i], before = SCENES[i - 1]?.go, a = before && before[0] !== 'match' ? s.at - before[1] : s.at, b = s.go && s.go[0] !== 'match' ? s.out + s.go[1] : s.out; return mix(s.from, s.to, calm ? .5 : Math.min(1, Math.max(0, (pos - a) / Math.max(.01, b - a)))); };

  return {
    size() { const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / (r.width * r.height))); W = canvas.width = Math.round(r.width * d); H = canvas.height = Math.round(r.height * d); gl.viewport(0, 0, W, H); drawn = null; },
    canvas,
    draw(pos, time) {
      const i = Math.max(0, SCENES.findLastIndex((s) => pos >= s.at)), s = SCENES[i]; keep(i); const a = ready.get(i), b = ready.get(i + 1); if (!a?.ok) return false;
      const live = s.go?.[0] === 'clouds', key = `${pos.toFixed(4)}|${b?.ok}|${live ? time.toFixed(2) : ''}`; if (key === drawn) return true; drawn = key;
      const t = s.go && b?.ok ? Math.min(1, Math.max(0, (pos - s.out) / s.go[1])) : 0; let kind = t > 0 ? s.go[0] : 'none', ca = camera(i, pos), cb = b?.ok ? camera(i + 1, pos) : ca;
      if (calm && kind !== 'none') kind = 'dive';
      if (kind === 'match') { const [x, y, w] = s.rect, z0 = s.to[2], z1 = 1 / w, e = t * t * (3 - 2 * t), z = z0 * (z1 / z0) ** e, k = (1 / z0 - 1 / z) / (1 / z0 - 1 / z1); ca = [s.to[0] + (x + w / 2 - s.to[0]) * k, s.to[1] + (y + w / 2 - s.to[1]) * k, z]; }
      [a.pic, (b?.ok ? b : a).pic, a.depth, (b?.ok ? b : a).depth].forEach((x, k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, x); });
      const soft = s.img === 'slab' ? Math.min(1, Math.max(0, (pos - s.at - .1) / .6)) * 9 : 0;
      gl.uniform4fv(U.ra, view(ca)); gl.uniform4fv(U.rb, view(cb)); gl.uniform4fv(U.rect, s.rect || [0, 0, 1, 1]); gl.uniform1f(U.t, t); gl.uniform1f(U.time, calm ? 0 : time); gl.uniform1f(U.blurA, soft); gl.uniform1f(U.da, s.deep || 0); gl.uniform1f(U.db, SCENES[i + 1]?.deep || 0); gl.uniform1f(U.aspect, W / H); gl.uniform1i(U.kind, TYPES[kind]);
      gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
    },
  };
}
