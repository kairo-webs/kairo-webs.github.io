// One photo of an open rose, drawn as a bud that opens. In a bud the outer petals stand up, so from above
// they look narrow: the outer rings are pressed towards the edge and twisted, and let go as p goes from 0 to 1.
import { load } from './art.js';
const VS = `#version 300 es
in vec2 q;out vec2 v;void main(){v=q;gl_Position=vec4(q,0.,1.);}`, FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D t;uniform float p;
void main(){float c=1.-p,r=length(v),a=atan(v.y,v.x),R=mix(.34,1.,p)*(1.+c*p*.16*sin(a*3.+1.)+c*.035*sin(a*5.+c*3.)),e=r/R,s=r+(1.-R)*pow(e,3.4);
a+=c*1.15*e*e;if(s>=1.){o=vec4(0.);return;}vec4 k=texture(t,vec2(cos(a),-sin(a))*s*.5+.5);float d=1.-c*(.62*smoothstep(.45,1.,e)-.10*(1.-smoothstep(.1,.55,e)));o=vec4(k.rgb*d,k.a);}`;
export async function createRose(box, src, alt) {
  const im = await load(src); if (!im) return null; const c = document.createElement('canvas'), g = c.getContext('webgl2', { premultipliedAlpha: true, antialias: false }); im.alt = alt;
  if (!g) { box.append(im); return (p) => { im.style.transform = `scale(${.34 + p * .66})`; }; }
  c.setAttribute('role', 'img'); c.setAttribute('aria-label', alt); box.append(c);
  let loc, was = -1; const make = () => {
    const pr = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const h = g.createShader(k); g.shaderSource(h, s); g.compileShader(h); g.attachShader(pr, h); } g.linkProgram(pr); g.useProgram(pr); loc = g.getUniformLocation(pr, 'p');
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const q = g.getAttribLocation(pr, 'q'); g.enableVertexAttribArray(q); g.vertexAttribPointer(q, 2, g.FLOAT, false, 0, 0);
    g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); for (const w of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, w, g.CLAMP_TO_EDGE);
    const x = g.getExtension('EXT_texture_filter_anisotropic'); if (x) g.texParameterf(g.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8); was = -1;
  };
  make(); c.addEventListener('webglcontextlost', (e) => e.preventDefault()); c.addEventListener('webglcontextrestored', make);
  return (p) => { const n = Math.min(im.width, Math.round(box.offsetWidth * Math.min(devicePixelRatio || 1, 2))); if (c.width !== n) { c.width = c.height = n; was = -1; } if (Math.abs(p - was) < 5e-4 || g.isContextLost()) return; was = p; g.viewport(0, 0, n, n); g.uniform1f(loc, p); g.drawArrays(g.TRIANGLES, 0, 3); };
}
