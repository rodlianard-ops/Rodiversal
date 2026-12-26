// Color looks and see-through clips, worked out on the graphics card. Same result in the preview and the saved video.
const VS = `#version 300 es
in vec2 p;out vec2 v;void main(){v=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}`;
const LOOK = `#version 300 es
precision highp float;precision highp sampler3D;in vec2 v;out vec4 o;uniform sampler2D t;uniform sampler3D l;uniform float k;
void main(){vec4 c=texture(t,v);o=vec4(mix(c.rgb,texture(l,c.rgb*(32./33.)+.5/33.).rgb,k),1.);}`;
// m 0: the see-through part is the lower half. m 1: take out one color, and its shine on the edges.
const KEY = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D t;uniform int m;uniform vec3 q;uniform float k;
vec2 cc(vec3 c){return vec2(-.169*c.r-.331*c.g+.5*c.b,.5*c.r-.419*c.g-.081*c.b);}
void main(){if(m==0){float y=clamp(v.y*.5,.0,.499);vec3 c=texture(t,vec2(v.x,y)).rgb;float a=texture(t,vec2(v.x,y+.5)).r;a=clamp((a-.02)/.96,0.,1.);o=vec4(c*a,a);return;}
vec3 c=texture(t,v).rgb;float d=distance(cc(c),cc(q));float a=smoothstep(k,k+.09,d);if(q.g>q.b)c.g=min(c.g,max(c.r,c.b)*1.02);else c.b=min(c.b,max(c.r,c.g)*1.02);o=vec4(c*a,a);}`;
function program(fs) {
  const c = document.createElement('canvas'), g = c.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); if (!g) return null;
  const sh = (k, s) => { const x = g.createShader(k); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS) && !g.isContextLost()) throw Error(g.getShaderInfoLog(x)); return x; }, p = g.createProgram();
  g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, fs)); g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  const tex = (n, k) => { g.activeTexture(g.TEXTURE0 + n); const t = g.createTexture(); g.bindTexture(k, t); for (const w of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T, g.TEXTURE_WRAP_R]) g.texParameteri(k, w, g.CLAMP_TO_EDGE); g.texParameteri(k, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(k, g.TEXTURE_MAG_FILTER, g.LINEAR); return t; };
  const u = n => g.getUniformLocation(p, n); g.uniform1i(u('t'), 0); return { c, g, u, tex, pic: tex(0, g.TEXTURE_2D) };
}
const made = {}, get = (n, fs) => { let m = made[n]; if (m === undefined || m?.g.isContextLost()) { try { m = made[n] = program(fs); } catch (e) { console.error(e); m = made[n] = null; } } return m; };
function run(m, f, w, h) { const { g, c } = m; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } g.viewport(0, 0, w, h); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, m.pic); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, f.img); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); return { img: c, w, h }; }

const looks = new Map();
export const looksReady = id => looks.get(id) instanceof Float32Array;
/** Fetch a color look once. */
export function loadLook(id) {
  const k = looks.get(id); if (k) return Promise.resolve(k); const p = fetch(`/media/${id}/look.bin`).then(r => { if (!r.ok) throw Error('That color look is missing its file.'); return r.arrayBuffer(); }).then(b => { const s = new Float32Array(b), d = new Float32Array(33 ** 3 * 4); for (let i = 0; i < 33 ** 3; i++) { d[i * 4] = s[i * 3]; d[i * 4 + 1] = s[i * 3 + 1]; d[i * 4 + 2] = s[i * 3 + 2]; d[i * 4 + 3] = 1; } looks.set(id, d); return d; });
  looks.set(id, p); p.catch(() => looks.delete(id)); return p;
}
/** The picture with a color look on it, or as it was while the look is still loading. */
export function look(f, id, amount = 1, most = 0) {
  const d = looks.get(id); if (!(d instanceof Float32Array)) return f; const m = get('look', LOOK); if (!m) return f; const g = m.g;
  if (m.id !== id) { g.activeTexture(g.TEXTURE1); if (!m.cube) { m.cube = m.tex(1, g.TEXTURE_3D); g.uniform1i(m.u('l'), 1); } g.bindTexture(g.TEXTURE_3D, m.cube); g.texImage3D(g.TEXTURE_3D, 0, g.RGBA16F, 33, 33, 33, 0, g.RGBA, g.FLOAT, d); m.id = id; }
  g.uniform1f(m.u('k'), amount); const z = most ? Math.min(1, most / Math.max(f.w, f.h)) : 1; return run(m, f, Math.max(1, Math.round(f.w * z)), Math.max(1, Math.round(f.h * z)));
}
/** A see-through version of this picture. mix: 'matte' or 'green'. */
export function clear(f, mix, color = '#00d000', amount = .5) {
  const m = get('key', KEY); if (!m) return mix === 'matte' ? null : f; const g = m.g, q = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16) / 255);
  g.uniform1i(m.u('m'), mix === 'matte' ? 0 : 1); g.uniform3f(m.u('q'), ...q.map(v => v || 0)); g.uniform1f(m.u('k'), .04 + amount * .28); return run(m, f, f.w, mix === 'matte' ? Math.floor(f.h / 2) : f.h);
}
