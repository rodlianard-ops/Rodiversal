// Photo Pop, the parts that need a page to draw on: how big an edit is, how much of its letters is hidden, and the moving
// pictures of the four looks. The editor and the One Hit Creator both use them.
import { render, GFX } from './draw.js';
import { compose, THEMES } from './pop.js';

/** How big an edit is, in 1080 wide units. */
const scratch = document.createElement('canvas').getContext('2d');
export function popSize(i, w, h) { scratch.setTransform(1, 0, 0, 1, 0, 0); scratch.save(); const r = GFX[i.kind].draw(scratch, i, i.d * .6, i.d, w, h, null, null); scratch.restore(); return r; }
/** How much of the letters of an edit the subject covers: the most hidden letter, and all of them together. me draws the subject in the same place. */
export function popHidden(i, K, W, H, me) {
  const k = 270 / Math.min(W, H), w = Math.round(W * k), h = Math.round(H * k), u = Math.min(W, H) / 1080, G = GFX[i.kind], mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.scale(k, k); return x; }, x = mk(), y = mk(), z = u * (G.full ? 1 : i.k);
  x.translate(G.full ? W / 2 : i.x * W, G.full ? H / 2 : i.y * H); x.scale(z, z); G.draw(x, i, 1.6, 9, W / u, H / u, null, { ...K, paths: [], ghost: () => {}, field: 1 }); me(y); const a = x.getImageData(0, 0, w, h).data, b = y.getImageData(0, 0, w, h).data, n = w * h, seen = new Uint8Array(n), q = new Int32Array(n), out = []; let all = 0, hid = 0;
  for (let s = 0; s < n; s++) { if (seen[s] || a[s * 4 + 3] < 200) continue; let from = 0, to = 0, c = 0, m = 0; q[to++] = s; seen[s] = 1; while (from < to) { const p = q[from++], X = p % w; c++; if (b[p * 4 + 3] > 128) m++; for (const r of [X ? p - 1 : -1, X < w - 1 ? p + 1 : -1, p - w, p + w]) if (r >= 0 && r < n && !seen[r] && a[r * 4 + 3] >= 200) { seen[r] = 1; q[to++] = r; } } if (c > 30) { out.push([c, m / c]); all += c; hid += m; } }
  if (!all) return null; const big = Math.max(...out.map(r => r[0])); return { most: Math.max(...out.filter(r => r[0] > big * .2).map(r => r[1])), all: hid / all };
}
/** The box around a shape, and where its top is. All from 0 to 1. */
export function popShape(m) {
  const w = 90, h = 160, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(m, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, is = (X, Y) => d[(Y * w + X) * 4 + 3] > 130; let l = w, t = h, r = -1, b = -1; for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) if (is(X, Y)) { l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y); } if (r < 0) return {};
  let hl = w, hr = -1; for (let Y = t; Y < Math.min(h, t + Math.max(4, (b - t) / 8)); Y++) for (let X = 0; X < w; X++) if (is(X, Y)) { hl = Math.min(hl, X); hr = Math.max(hr, X); } return { box: [l / w, t / h, (r + 1) / w, (b + 1) / h], top: [(hl + hr + 1) / 2 / w, t / h, (hr - hl + 1) / w] };
}
/** A drawn person in a drawn room, for the small pictures when there is no photo yet. */
let stand = null; export function standIn() {
  if (stand) return stand; const W = 720, H = 1280, mk = f => { const c = document.createElement('canvas'); c.width = W; c.height = H; f(c.getContext('2d')); return { img: c, w: W, h: H }; }, plate = mk(c => { const G = c.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#8fb3ad'); G.addColorStop(1, '#5f8580'); c.fillStyle = G; c.fillRect(0, 0, W, H); c.fillStyle = '#fdf3dc'; c.fillRect(470, 250, 170, 220); c.fillStyle = '#e59a5f'; c.beginPath(); c.arc(555, 390, 46, 0, 7); c.fill(); c.fillStyle = '#4d6f6a'; c.fillRect(0, 980, W, 300); c.fillStyle = '#3f8c5c'; for (let i = 0; i < 7; i++) { c.save(); c.translate(105, 760); c.rotate(-1.2 + i * .4); c.beginPath(); c.ellipse(0, -110, 26, 110, 0, 0, 7); c.fill(); c.restore(); } c.fillStyle = '#c9704a'; c.beginPath(); c.roundRect(50, 750, 110, 130, 16); c.fill(); }),
    cut = mk(c => { c.fillStyle = '#e8644b'; c.beginPath(); c.roundRect(150, 770, 420, 620, 170); c.fill(); c.fillStyle = '#d6a07a'; c.fillRect(312, 690, 96, 130); c.fillStyle = '#efbd97'; c.beginPath(); c.ellipse(360, 590, 118, 146, 0, 0, 7); c.fill(); c.fillStyle = '#3a2a26'; c.beginPath(); c.ellipse(360, 505, 134, 100, 0, Math.PI, 0); c.fill(); c.beginPath(); c.ellipse(262, 560, 34, 86, .15, 0, 7); c.fill(); c.beginPath(); c.ellipse(458, 560, 34, 86, -.15, 0, 7); c.fill(); c.fillStyle = '#2d2220'; for (const x of [318, 402]) { c.beginPath(); c.arc(x, 595, 11, 0, 7); c.fill(); } c.strokeStyle = '#2d2220'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(360, 632, 40, .35, 2.8); c.stroke(); });
  const l = []; for (let i = 0; i <= 20; i++) { const a = Math.PI + i / 20 * Math.PI; l.push([(360 + Math.cos(a) * 140) / W, (560 + Math.sin(a) * 160) / H]); } l.push([500 / W, 700 / H], [420 / W, 770 / H], [540 / W, 840 / H], [570 / W, 960 / H], [570 / W, 1], [150 / W, 1], [150 / W, 960 / H], [180 / W, 840 / H], [300 / W, 770 / H], [220 / W, 700 / H]); return stand = { plate, cut, face: [.5, .462, .2], q: { v: 1, ok: true, pad: [0, 0, 0, 0], box: [150 / W, 405 / H, 570 / W, 1], top: [.5, 405 / H, .3], path: [l] } };
}

/** The letters the edits are made of. */
export const popFonts = () => Promise.all(['500 40px Inter', '700 40px Inter', '800 40px Inter', '400 40px "Archivo Black"', 'italic 700 40px "Playfair Display"', '400 40px "Instrument Serif"', '400 40px "Luckiest Guy"', '400 40px "Permanent Marker"', '600 40px Poppins', '800 40px Poppins', '700 40px "JetBrains Mono"'].map(f => document.fonts.load(f, 'Aa').catch(() => {})));
const apart = new Map();
/** A photo that was cut out: its subject, and what was behind it. */
export function layersFor(a) {
  const k = a.id + a.pop.v; if (!apart.has(k)) apart.set(k, Promise.all(['cut.webp', 'plate.jpg'].map(async n => { const i = new Image(); i.src = `/media/${a.id}/${n}?v=${a.pop.v}`; await i.decode(); return { img: i, w: i.naturalWidth, h: i.naturalHeight }; })).then(([cut, plate]) => ({ id: a.id, cut, plate, q: a.pop })).catch(e => { apart.delete(k); throw e; })); return apart.get(k);
}
/** What each look shows of itself. */
const SHOW = {
  night: [{ seconds: 2.7, camera: 'in', edits: [{ kind: 'popword', text: 'GLOW', at: .05 }, { kind: 'poptrace', text: 'light', at: .5 }] }, { seconds: 2.5, camera: 'close', edits: [{ kind: 'popdim', at: 0 }, { kind: 'popicon', text: 'bulb', at: .1 }, { kind: 'popcard', text: 'NIGHT GLOW\nCalm and strong\n80', at: .5 }] }],
  cover: [{ seconds: 3, camera: 'in', edits: [{ kind: 'popcover', text: 'COVER\nNo. 01 \u00B7 THE PHOTO ISSUE\nBIG WORDS | They stand behind you\nSMALL ONES | They stand in front\nYour photo', at: 0 }] }, { seconds: 2.3, camera: 'right', edits: [{ kind: 'popfield', text: 'paper', at: 0 }, { kind: 'poplabel', text: 'Like a\nmagazine', at: .25 }] }],
  color: [{ seconds: 2.7, camera: 'in', edits: [{ kind: 'popfield', text: 'rays', at: 0 }, { kind: 'popword', text: 'COLOR', at: .25 }, { kind: 'poptrace', text: 'sticker', at: .7 }] }, { seconds: 2.5, camera: 'left', edits: [{ kind: 'popfield', text: 'rings', at: 0 }, { kind: 'popclones', at: .15 }, { kind: 'popcard', text: 'Color world\nOne, two, done\n\nsmile', at: .5 }] }],
  play: [{ seconds: 2.7, camera: 'in', edits: [{ kind: 'popfield', text: 'dots', at: 0 }, { kind: 'popword', text: 'PLAY!', at: .15 }, { kind: 'poptrace', text: 'scribble', at: .7 }] }, { seconds: 2.5, camera: 'right', edits: [{ kind: 'poptrace', text: 'sticker', at: .1 }, { kind: 'popstamps', text: 'So fun', at: .4 }] }],
};
/** One look on this photo, as something that moves: paint(canvas, seconds) draws a moment of it. */
export function preview(look, S, colors = []) {
  const W = 1080, H = 1350, id = S.id || 'stand', a = { id, kind: 'image', w: S.cut.w, h: S.cut.h, pop: S.q }; let n = 0; const r = compose({ look, main: colors[0] || '', second: colors[1] || '', beats: SHOW[look].map(b => ({ photo: 0, frame: 'auto', say: '', ...b })) }, { A: { [id]: a }, photos: [id], size: [W, H], draw: GFX, faces: S.face ? { [id]: S.face } : {}, uid: () => 'v' + look + n++, caps: false, measure: i => popSize(i, W, H), hide: (i, K) => popHidden(i, K, W, H, x => x.drawImage(S.cut.img, K.P[1], K.P[2], S.cut.w * K.P[0], S.cut.h * K.P[0])) });
  const p = { id: 'view-' + look + id, ratio: '4:5', fit: 'cover', clips: r.clips, items: r.items, words: {}, hook: { text: '' }, subs: { on: 0 }, look: { layout: 'full', grade: 'none', zoom: 'none', trans: 'none' } };
  return { secs: r.seconds, rest: 1.95, paint(c, t) { const k = c.width / W, x = c.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); render(x, W, H, p, Math.min(t, r.seconds - .02), kind => kind === 'clip' ? S.cut : null, { px: k, rev: look, layers: () => S }); } };
}
export const POPLOOKS = Object.keys(THEMES);
