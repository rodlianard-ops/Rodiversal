// Finds the person and the face in a picture. Runs on this computer with MediaPipe (Apache 2.0, see the mp folder).
let seg = null, det = null, loading = null;
export const ready = () => !!seg;
export function load() {
  return loading ||= (async () => {
    const { ImageSegmenter, FaceDetector } = await import('./mp/vision_bundle.mjs'), set = { wasmLoaderPath: '/mp/vision_wasm_internal.js', wasmBinaryPath: '/mp/vision_wasm_internal.wasm' }, o = m => ({ baseOptions: { modelAssetPath: `/mp/${m}.tflite`, delegate: 'CPU' }, runningMode: 'IMAGE' });
    det = await FaceDetector.createFromOptions(set, { ...o('face'), minDetectionConfidence: .5 }); seg = await ImageSegmenter.createFromOptions(set, { ...o('person'), outputConfidenceMasks: true, outputCategoryMask: false });
  })().catch(e => { loading = null; throw e; });
}
const mk = () => document.createElement('canvas'), small = mk(), sx = small.getContext('2d', { willReadFrequently: true });
function shrink(f, most) { const k = most / Math.max(f.w, f.h), w = Math.max(8, Math.round(f.w * k)), h = Math.max(8, Math.round(f.h * k)); if (small.width !== w || small.height !== h) { small.width = w; small.height = h; } sx.drawImage(f.img, 0, 0, w, h); return [w, h]; }
const keep = new Map();
/** The average around every point, in one run over the picture. */
function mean(a, w, h, r) {
  const b = new Float32Array(a.length), c = new Float32Array(a.length), n = 2 * r + 1; for (let y = 0; y < h; y++) { const o = y * w; let s = a[o] * (r + 1); for (let x = 1; x <= r; x++) s += a[o + Math.min(w - 1, x)]; for (let x = 0; x < w; x++) { b[o + x] = s / n; s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } }
  const s = new Float32Array(w); for (let x = 0; x < w; x++) { s[x] = b[x] * (r + 1); for (let y = 1; y <= r; y++) s[x] += b[Math.min(h - 1, y) * w + x]; } for (let y = 0; y < h; y++) { const p = Math.min(h - 1, y + r + 1) * w, q = Math.max(0, y - r) * w, o = y * w; for (let x = 0; x < w; x++) { c[o + x] = s[x] / n; s[x] += b[p + x] - b[q + x]; } } return c;
}
const eye = mk(), ex = eye.getContext('2d', { willReadFrequently: true }), rough = mk(), rx = rough.getContext('2d', { willReadFrequently: true });
/** The same shape, bigger, with its edge bent to the real edges in the picture (a guided filter). For pauses and for saving, because it takes a moment. */
function sharpen(f, m, out) {
  const z = Math.min(1, 560 / Math.max(f.w, f.h)), w = Math.round(f.w * z), h = Math.round(f.h * z), n = w * h; for (const c of [eye, rough]) if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } ex.drawImage(f.img, 0, 0, w, h); rx.clearRect(0, 0, w, h); rx.imageSmoothingQuality = 'high'; rx.drawImage(m, 0, 0, w, h);
  const e = ex.getImageData(0, 0, w, h).data, a = rx.getImageData(0, 0, w, h), I = new Float32Array(n), p = new Float32Array(n), Ip = new Float32Array(n), II = new Float32Array(n), r = 7; for (let i = 0; i < n; i++) { const v = (e[i * 4] * .299 + e[i * 4 + 1] * .587 + e[i * 4 + 2] * .114) / 255, q = a.data[i * 4 + 3] / 255; I[i] = v; p[i] = q; Ip[i] = v * q; II[i] = v * v; }
  const mi = mean(I, w, h, r), mp = mean(p, w, h, r), A = mean(Ip, w, h, r), B = mean(II, w, h, r); for (let i = 0; i < n; i++) { const k = (A[i] - mi[i] * mp[i]) / (B[i] - mi[i] * mi[i] + 4e-4); A[i] = k; B[i] = mp[i] - k * mi[i]; } const ma = mean(A, w, h, r), mb = mean(B, w, h, r);
  for (let i = 0; i < n; i++) { let v = Math.min(1, Math.max(0, (ma[i] * I[i] + mb[i] - .24) / .56)); if (mp[i] > .985) v = 1; else if (mp[i] < .015) v = 0; a.data[i * 4 + 3] = v * v * (3 - 2 * v) * 255; } if (out.width !== w || out.height !== h) { out.width = w; out.height = h; } out.getContext('2d').putImageData(a, 0, 0); return out;
}
/** A see-through picture of where the person is. key: whose picture, t: its time, so the same moment is only studied once. fine: with a sharp edge. */
export function person(f, key, t, fine) { const c = coarse(f, key, t); if (!c || !fine) return c; const k = keep.get(key); if (k.ft === t && k.fc) return k.fc; k.fc = sharpen(f, c, k.fc || mk()); k.ft = t; return k.fc; }
function coarse(f, key, t) {
  if (!seg) return null; let k = keep.get(key); if (k && k.t === t && k.ok) return k.c; if (!k) { if (keep.size > 8) keep.delete(keep.keys().next().value); keep.set(key, k = { c: mk() }); }
  const [w, h] = shrink(f, 256), r = seg.segment(small), m = r.confidenceMasks.at(-1), a = m.getAsFloat32Array(), n = a.length, mw = m.width, mh = m.height, soft = k.a?.length === n && Math.abs(t - k.t) < .12 && t !== k.t;
  if (soft) for (let i = 0; i < n; i++) a[i] = a[i] * .7 + k.a[i] * .3; k.a = Float32Array.from(a); r.close?.();
  const c = k.c; if (c.width !== mw || c.height !== mh) { c.width = mw; c.height = mh; } const x = c.getContext('2d'), d = x.createImageData(mw, mh); for (let i = 0; i < n; i++) { const v = Math.min(1, Math.max(0, (a[i] - .3) / .45)); d.data[i * 4 + 3] = v * v * (3 - 2 * v) * 255; } x.putImageData(d, 0, 0); k.t = t; k.ok = true; return c;
}
/** The biggest face as [middle x, middle y, height], all 0 to 1. */
export function face(f) {
  if (!det) return null; const [w, h] = shrink(f, 384), b = det.detect(small).detections.map(d => ({ b: d.boundingBox, s: d.categories[0]?.score || 0 })).sort((p, q) => q.b.height * q.s - p.b.height * p.s)[0]; return b ? [(b.b.originX + b.b.width / 2) / w, (b.b.originY + b.b.height / 2) / h, b.b.height / h] : null;
}
/** Turn jumpy face positions into a calm camera: it stays put until the face has really moved, then glides. */
export function calm(raw) {
  const l = raw.filter(r => r[1] != null); if (!l.length) return []; const med = (i, k) => { const v = l.slice(Math.max(0, i - 2), i + 3).map(r => r[k]).sort((a, b) => a - b); return v[v.length >> 1]; }, s = l.map((r, i) => [r[0], med(i, 1), med(i, 2), med(i, 3)]);
  let [, x, y] = s[0]; const held = s.map(([t, a, b, h]) => { if (Math.abs(a - x) > h * .3) x = a; if (Math.abs(b - y) > h * .35) y = b; return [t, x, y, h]; });
  return held.map((r, i) => { let sx = 0, sy = 0, sw = 0; for (let j = Math.max(0, i - 6); j <= Math.min(held.length - 1, i + 6); j++) { const d = held[j][0] - r[0], w = Math.exp(-d * d * 4); sx += held[j][1] * w; sy += held[j][2] * w; sw += w; } return [r[0], sx / sw, sy / sw, r[3]].map(v => +v.toFixed(3)); });
}
