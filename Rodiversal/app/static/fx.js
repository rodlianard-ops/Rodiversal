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
/** A see-through picture of where the person is. key: whose picture, t: its time, so the same moment is only studied once. */
export function person(f, key, t) {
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
