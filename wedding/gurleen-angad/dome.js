// The chhatri: one embroidered picture on a real 3D dome, drawn with plain WebGL.
const RINGS = 36, SIDES = 192, HIGH = .46, PANELS = 14;
const VS = `attribute vec3 p;attribute vec3 n;uniform vec4 at;uniform vec2 turn;uniform vec2 px;varying vec2 uv;varying float lit;varying float z;
vec3 go(vec3 v){float c=cos(turn.x),s=sin(turn.x);v=vec3(v.x*c-v.y*s,v.x*s+v.y*c,v.z);c=cos(turn.y);s=sin(turn.y);return vec3(v.x,v.y*c+v.z*s,v.z*c-v.y*s);}
void main(){uv=p.xy*.5+.5;vec3 q=go(p),m=normalize(go(n));lit=dot(m,normalize(vec3(-.35,.62,.72)));z=q.z;float F=3.4,w=(F-q.z)/F;vec2 s=(q.xy*at.z+at.xy*w)/px;gl_Position=vec4(s,-q.z*.25*w,w);}`;
const FS = `precision mediump float;uniform sampler2D t;uniform float a;varying vec2 uv;varying float lit;varying float z;
void main(){vec4 c=texture2D(t,uv);if(c.a<.03)discard;float l=gl_FrontFacing?mix(.62,1.12,clamp(lit*.5+.5,0.,1.)):.34;vec3 k=gl_FrontFacing?c.rgb:mix(c.rgb,vec3(.55,.08,.2)*c.a,.6);gl_FragColor=vec4(min(k*l,vec3(c.a)),c.a)*a;}`;

export function makeDome(canvas, image) {
  const g = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!g) return null;
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o)); return o; };
  const pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); g.useProgram(pr);
  // cloth hangs a little between the ribs, more towards the edge
  const H = (r, a) => HIGH * (1 - Math.pow(r, 1.9)) - .035 * r * r * Math.abs(Math.sin(a * PANELS / 2)), P = (r, a) => [r * Math.cos(a), r * Math.sin(a), H(r, a)];
  const v = [], ix = [];
  for (let i = 0; i <= RINGS; i++) for (let j = 0; j <= SIDES; j++) {
    const r = Math.max(.0005, i / RINGS), a = j / SIDES * Math.PI * 2, e = .004, p = P(r, a), q = P(r + e, a), s = P(r, a + e), u = q.map((x, k) => x - p[k]), w = s.map((x, k) => x - p[k]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; v.push(...p, ...n.map((x) => x / l));
    if (i < RINGS && j < SIDES) { const k = i * (SIDES + 1) + j, d = k + SIDES + 1; ix.push(k, d, d + 1, k, d + 1, k + 1); }
  }
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), g.STATIC_DRAW);
  ['p', 'n'].forEach((k, i) => { const l = g.getAttribLocation(pr, k); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 3, g.FLOAT, false, 24, i * 12); });
  g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, image); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
  const af = g.getExtension('EXT_texture_filter_anisotropic'); if (af) g.texParameterf(g.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.enable(g.DEPTH_TEST); g.enable(g.CULL_FACE); const U = Object.fromEntries(['at', 'turn', 'px', 'a'].map((k) => [k, g.getUniformLocation(pr, k)]));
  return {
    // x, y = centre in CSS pixels, r = radius in pixels, spin and tilt in radians (tilt 0 = seen from above)
    draw(x, y, r, spin, tilt, alpha = 1) {
      const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio || 1, 2), W = Math.round(w * d), K = Math.round(h * d); if (canvas.width !== W || canvas.height !== K) { canvas.width = W; canvas.height = K; }
      g.viewport(0, 0, W, K); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.uniform4f(U.at, x - w / 2, h / 2 - y, r, 0); g.uniform2f(U.turn, spin, tilt); g.uniform2f(U.px, w / 2, h / 2); g.uniform1f(U.a, alpha);
      g.cullFace(g.FRONT); g.drawElements(g.TRIANGLES, ix.length, g.UNSIGNED_SHORT, 0); g.cullFace(g.BACK); g.drawElements(g.TRIANGLES, ix.length, g.UNSIGNED_SHORT, 0);
    },
    end() { g.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
