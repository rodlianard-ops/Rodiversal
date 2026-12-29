// Everything that ends up in the picture is drawn here. The preview and the saved video use the same code.
import * as gl from './gl.js';
import { install, dress, through } from './effects.js';
import { POPS, stage, known, ground, popCut, holding } from './pop.js';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = x => 1 - (1 - x) ** 3;
const back = x => { x = clamp(x); return 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; };
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const RATIOS = { '9:16': [1080, 1920], '4:5': [1080, 1350], '1:1': [1080, 1080], '16:9': [1920, 1080] };

// ---------- text styles ----------
const SH = { c: 'rgba(0,0,0,.55)', b: 18, y: 4 };
export const HOOKS = {
  bold: { n: 'Bold caps', f: 'Montserrat', w: 900, s: 74, up: 1, c: '#fff', hi: { c: '#ffd23f' }, sh: SH, ls: -1.5, lh: 1.02 },
  impact: { n: 'Impact', f: 'Anton', w: 400, s: 104, up: 1, c: '#fff', hi: { c: '#ffe100' }, st: [10, '#000'], lh: 1.12 },
  redbox: { n: 'Red box', f: 'Montserrat', w: 900, s: 72, up: 1, c: '#fff', hi: { c: '#ffe45c' }, box: ['#e3121b', 20, 6], lh: 1.32 },
  boxed: { n: 'White label', f: 'Inter', w: 800, s: 64, c: '#111', hi: { c: '#e3121b' }, box: ['#fff', 20, 10], lh: 1.36 },
  editorial: { n: 'Editorial', f: 'Playfair Display', w: 700, s: 84, c: '#fff', hi: { c: '#ffe98a', it: 1, k: 1.18 }, sh: SH, lh: 1.08 },
  cream: { n: 'Cream serif', f: 'Playfair Display', w: 700, s: 80, up: 1, c: '#fff3d6', hi: { c: '#fff', it: 1 }, sh: SH, lh: 1.1 },
  clean: { n: 'Clean', f: 'Inter', w: 800, s: 70, c: '#fff', hi: { c: '#3ee07f' }, sh: SH, ls: -1.5, lh: 1.12 },
  marker: { n: 'Highlighter', f: 'Inter', w: 800, s: 72, c: '#fff', hi: { c: '#111', bg: '#ffe23d' }, sh: SH, ls: -1.5, lh: 1.2 },
  stack: { n: 'Ranked', f: 'Anton', w: 400, s: 104, up: 1, c: '#fff', hi: { c: '#111', bg: '#fff' }, sh: SH, lh: 1.26 },
  slant: { n: 'Slanted', f: 'Montserrat', w: 800, it: 1, s: 76, up: 1, c: '#fff', hi: { c: '#ff8a1f' }, st: [9, '#1a1a1a'], lh: 1.08 },
  story: { n: 'Story time', f: 'Inter', w: 700, s: 50, c: '#fff', hi: { c: '#fff', k: 1.1 }, sh: { c: 'rgba(0,0,0,.7)', b: 12, y: 2 }, lh: 1.25 },
  pill: { n: 'Dark pill', f: 'Poppins', w: 800, s: 58, c: '#fff', hi: { c: '#ffb03a' }, box: ['#161616', 28, 44], lh: 1.52 },
  seriflabel: { n: 'Serif label', f: 'Playfair Display', w: 700, s: 62, c: '#1b1b1b', hi: { c: '#1b1b1b', it: 1 }, box: ['#fbfaf5', 24, 8], lh: 1.42 },
  brush: { n: 'Marker pen', f: 'Permanent Marker', w: 400, s: 84, c: '#fff', hi: { c: '#ffd23f' }, sh: SH, lh: 1.14 },
  retro: { n: 'Retro', f: 'Bebas Neue', w: 400, s: 122, up: 1, c: '#fff6e0', hi: { c: '#ffcf4a' }, off: [[8, 8, '#e8452c'], [15, 15, '#2a5d8f']], lh: .98 },
  outline: { n: 'Outline', f: 'Archivo Black', w: 400, s: 80, up: 1, c: null, line: [5, '#fff'], hi: { c: '#fff' }, sh: SH, lh: 1.08 },
  news: { n: 'Headline bar', f: 'Oswald', w: 700, s: 70, up: 1, c: '#fff', hi: { c: '#ffe45c' }, box: ['#12459c', 24, 0], lh: 1.46 },
  mono: { n: 'Typewriter', f: 'JetBrains Mono', w: 700, s: 52, c: '#f4f4f4', hi: { c: '#ffb03a' }, box: ['#1d1d1d', 20, 8], lh: 1.5 },
};
export const SUBS = {
  plain: { n: 'Plain', f: 'Inter', w: 700, s: 54, c: '#fff', sh: { c: 'rgba(0,0,0,.6)', b: 12, y: 2 }, lh: 1.25 },
  pop: { n: 'Pop', f: 'Montserrat', w: 900, s: 76, up: 1, c: '#fff', act: { c: '#ffd23f', k: 1.08 }, st: [11, '#000'], lh: 1.1, pop: 1 },
  boxword: { n: 'Box on word', f: 'Montserrat', w: 800, s: 64, c: '#fff', act: { c: '#fff', bg: '#e3121b' }, st: [8, '#000'], lh: 1.25 },
  dark: { n: 'Dark box', f: 'Inter', w: 700, s: 50, c: '#fff', box: ['rgba(0,0,0,.72)', 20, 12], lh: 1.45 },
  white: { n: 'White box', f: 'Inter', w: 700, s: 50, c: '#111', box: ['#fff', 20, 12], lh: 1.45 },
  fade: { n: 'Sing-along', f: 'Poppins', w: 800, s: 62, c: '#fff', later: .4, sh: SH, lh: 1.2 },
  giant: { n: 'Giant word', f: 'Anton', w: 400, s: 150, up: 1, c: '#fff', st: [13, '#000'], lh: 1.05, pop: 1 },
  serif: { n: 'Serif italic', f: 'Playfair Display', w: 700, it: 1, s: 66, c: '#fff', sh: SH, lh: 1.15 },
  film: { n: 'Film yellow', f: 'Inter', w: 700, s: 46, c: '#ffe45c', sh: { c: '#000', b: 8, y: 2 }, lh: 1.25 },
  green: { n: 'Green word', f: 'Inter', w: 800, s: 62, c: '#fff', act: { c: '#3ee07f' }, sh: SH, lh: 1.2 },
  neon: { n: 'Neon', f: 'Poppins', w: 800, s: 64, c: '#fff', act: { c: '#8df3ff', k: 1.06 }, sh: { c: '#00b7ff', b: 30, y: 0 }, lh: 1.22 },
  marks: { n: 'Highlighter', f: 'Inter', w: 800, s: 62, c: '#fff', act: { c: '#111', bg: '#ffe23d' }, st: [7, '#000'], lh: 1.28 },
  hand: { n: 'Marker pen', f: 'Permanent Marker', w: 400, s: 70, c: '#fff', act: { c: '#ffd23f' }, st: [8, '#000'], lh: 1.2 },
  label: { n: 'Green label', f: 'Instrument Serif', w: 400, s: 66, c: '#f3ede0', later: .45, hi: { c: '#ecca7c' }, box: ['#1f4031', 18, 4], lh: 1.24 },
  glow: { n: 'White and slanted', f: 'Inter', w: 800, s: 50, c: '#fff', hi: { c: '#7dbbff', it: 1, f: 'Playfair Display', w: 700, k: 1.16 }, sh: { c: 'rgba(0,0,0,.75)', b: 14, y: 2 }, lh: 1.25 },
  soft: { n: 'Grey label', f: 'Inter', w: 800, s: 54, c: '#fff', hi: { c: '#ffd98a' }, box: ['rgba(62,62,68,.86)', 20, 18], lh: 1.36 },
  tall: { n: 'Tall caps', f: 'Bebas Neue', w: 400, s: 98, up: 1, c: '#fff', act: { c: '#ff8a5c' }, sh: SH, lh: 1.05, pop: 1 },
};
const font = (st, size, hi) => `${(st.it || hi?.it) ? 'italic ' : ''}${hi?.w || st.w} ${size * (hi?.k || 1)}px "${hi?.f || st.f}", ${/Serif|Playfair/.test(hi?.f || st.f) ? '"Playfair Display", serif' : 'Arial, sans-serif'}`;

// Break text into measured lines. *stars* mark highlighted words.
function lines(ctx, text, st, size, maxW) {
  let hi = false; const out = [];
  for (const para of String(text).split('\n')) {
    let line = { ws: [], w: 0 }; out.push(line);
    for (let raw of para.split(/\s+/).filter(Boolean)) {
      const parts = raw.split('*'); let h = hi || (parts.length > 1 && parts[0] === '');
      if ((parts.length - 1) % 2) hi = !hi;
      let t = parts.join(''); if (!t) continue; if (st.up) t = t.toLocaleUpperCase();
      ctx.font = font(st, size, h && st.hi); ctx.letterSpacing = (st.ls || 0) * size / 74 + 'px';
      const w = ctx.measureText(t).width, sp = size * (st.st || st.act?.bg ? .38 : .27);
      if (line.ws.length && line.w + sp + w > maxW) { line = { ws: [], w: 0 }; out.push(line); }
      line.ws.push({ t, h, w, x: line.w + (line.ws.length ? sp : 0) }); line.w += (line.ws.length > 1 ? sp : 0) + w;
    }
  }
  return out.filter(l => l.ws.length);
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }

// Draw styled text centred on cx,cy. Returns its box.
export function rich(ctx, text, st, o) {
  let size = st.s * (o.k || 1), ls = lines(ctx, text, st, size, o.maxW);
  for (let i = 0; i < 12 && ls.some(l => l.w > o.maxW * 1.01); i++) { size *= .9; ls = lines(ctx, text, st, size, o.maxW); }
  const lh = size * st.lh, H = lh * ls.length, W = Math.max(0, ...ls.map(l => l.w)), top = o.cy - (o.top ? 0 : H / 2);
  const z = size / st.s, al = o.align || 'center'; let n = 0;
  const ga = ctx.globalAlpha; ctx.save(); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.lineJoin = 'round'; ctx.letterSpacing = (st.ls || 0) * size / 74 + 'px';
  const pos = []; const cap = size * (['Anton', 'Bebas Neue', 'Oswald'].includes(st.f) ? .4 : .355);
  ls.forEach((l, i) => { const x0 = al === 'left' ? o.cx : o.cx - l.w / 2, mid = top + lh * (i + .5); pos.push({ l, x0, mid }); });
  if (st.box) for (const { l, x0, mid } of pos) {
    const v = l.ws.reduce((a, w, j) => Math.max(a, o.show ? o.show(n + j) : 1), 0); n += l.ws.length; if (v <= 0) continue;
    ctx.globalAlpha = ga * (o.a ?? 1) * clamp(v); ctx.fillStyle = o.box || st.box[0]; const p = st.box[1] * z;
    rr(ctx, x0 - p, mid - lh / 2 - .6, l.w + p * 2, lh + 1.2, st.box[2] * z); ctx.fill();
  }
  n = 0;
  for (const { l, x0, mid } of pos) for (const w of l.ws) {
    const i = n++, v = o.show ? o.show(i) : 1; if (v <= 0) continue;
    const act = o.active === i && st.act, hs = w.h ? st.hi : null, col = act?.c || (hs ? (o.hi || hs.c) : st.c), bg = act?.bg ? (o.hi || act.bg) : (hs?.bg ? (o.hi || hs.bg) : null);
    ctx.save(); ctx.globalAlpha = ga * (o.a ?? 1) * clamp(v) * (st.later && o.active != null && i > o.active ? st.later : 1);
    ctx.translate(x0 + w.x + w.w / 2, mid); const k = (act?.k ? 1 + Math.min(act.k - 1, l.ws.length > 1 ? size * .12 / w.w : 1) : 1) * (o.rise ? .7 + .3 * back(v) : 1); /* a long word grows less, so the space beside it stays */ ctx.scale(k, k);
    if (o.rise) ctx.translate(0, (1 - clamp(v)) * size * .5);
    if (bg) { ctx.fillStyle = bg; rr(ctx, -w.w / 2 - size * .13, -size * .58, w.w + size * .26, size * 1.16, size * .1); ctx.fill(); }
    ctx.font = font(st, size, hs); const x = -w.w / 2, y = cap * (hs?.k || 1);
    const on = /^#[0-9a-f]{6}$/i.test(o.hi || '') ? ink(o.hi) : null, fillc = bg && hs?.bg && !act ? on || hs.c : (act && st.act.bg ? on || st.act.c : (act && o.hi ? o.hi : col));
    for (const [dx, dy, c] of [...(st.off || [])].reverse()) { ctx.fillStyle = c; ctx.fillText(w.t, x + dx * z, y + dy * z); }
    if (st.sh && !bg) { ctx.shadowColor = st.sh.c; ctx.shadowBlur = st.sh.b * z * (o.px || 1); ctx.shadowOffsetY = st.sh.y * z * (o.px || 1); }
    if (st.st && !bg) { ctx.strokeStyle = st.st[1]; ctx.lineWidth = st.st[0] * z * 2; ctx.strokeText(w.t, x, y); }
    if (st.line && !hs) { ctx.strokeStyle = st.line[1]; ctx.lineWidth = st.line[0] * z; ctx.strokeText(w.t, x, y); }
    if (fillc) { ctx.fillStyle = fillc; ctx.fillText(w.t, x, y); }
    ctx.restore();
  }
  ctx.restore();
  const p = st.box ? st.box[1] * z : 0;
  return { x: (al === 'left' ? o.cx : o.cx - W / 2) - p, y: top, w: W + p * 2, h: H, n, size };
}

// ---------- motion graphics (drawn around 0,0 in 1080-wide units; t = seconds since start, d = length) ----------
const T = (f, w, s, c, x = {}) => ({ f, w, s, c, lh: 1.15, ...x });
const M9 = 'Montserrat';
const L = s => String(s || '').split('\n');
const ink = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) > 150 ? '#141414' : '#ffffff'; };
const CLEAR = new WeakMap();
/** Whether a picture has see-through parts, such as a logo. Those get no black card behind them. */
const clear = m => { if (!(m instanceof HTMLImageElement || m instanceof ImageBitmap)) return m instanceof HTMLCanvasElement || m instanceof OffscreenCanvas; if (!CLEAR.has(m)) { let k = false; try { const c = new OffscreenCanvas(24, 24).getContext('2d'); c.drawImage(m, 0, 0, 24, 24); const d = c.getImageData(0, 0, 24, 24).data; for (let i = 3; i < d.length && !k; i += 4) k = d[i] < 200; } catch {} CLEAR.set(m, k); } return CLEAR.get(m); };
/** A dark color for words is lifted, so it can be read on a video. */
const lift = c => { const n = parseInt(c.slice(1), 16), v = [n >> 16, (n >> 8) & 255, n & 255]; return v[0] * .3 + v[1] * .59 + v[2] * .11 < 95 ? '#' + v.map(x => Math.round(x + (255 - x) * .55).toString(16).padStart(2, '0')).join('') : c; };
export const GFX = {
  big: { n: 'Big text', d: 4, text: 'TODAY ONLY\n$150\nUNTIL FRIDAY', draw(c, g, t) {
    let [a, b, z] = L(g.text); if (!b) { b = a; a = ''; } const v = back(t / .3), S = (s, k) => T(M9, 900, s, k, { up: 1, st: [Math.round(s * .09), '#000'], ls: -1.2, lh: 1.05 }); c.scale(v, v);
    const dk = parseInt(g.color.slice(1), 16), m = rich(c, b, { ...S(150, g.color), ...((dk >> 16) * .3 + ((dk >> 8) & 255) * .59 + (dk & 255) * .11 < 95 ? { st: [12, '#fff'] } : {}) }, { cx: 0, cy: 0, maxW: 960 }), y = m.size * .5; if (a) rich(c, a, S(66, '#fff'), { cx: 0, cy: -y - 42, maxW: 940 }); if (z) rich(c, z, S(56, '#fff'), { cx: 0, cy: y + 38, maxW: 940, a: clamp(t * 4 - .8) }); return [Math.max(m.w, 500), y * 2 + 170]; } },
  card: { n: 'Feature card', d: 3, text: 'FREE CHECK\nDone the same day', draw(c, g, t) {
    const [a, b] = L(g.text), A = T(M9, 900, 44, '#fff'), B = T('Inter', 500, 30, '#b9bdc6'), wd = (s, f) => s ? Math.max(0, ...lines(c, s, f, f.s, 640).map(l => l.w)) : 0, w = Math.min(860, Math.max(wd(a, A), wd(b, B)) + 190), v = back(t / .3); c.scale(v, v);
    c.fillStyle = 'rgba(22,24,29,.94)'; rr(c, -w / 2, -72, w, 144, 34); c.fill(); c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 2; c.stroke(); c.fillStyle = g.color; rr(c, -w / 2 + 26, -48, 96, 96, 20); c.fill(); c.fillStyle = ink(g.color); c.beginPath(); c.moveTo(-w / 2 + 60, -22); c.lineTo(-w / 2 + 96, 0); c.lineTo(-w / 2 + 60, 22); c.fill();
    rich(c, a, A, { cx: -w / 2 + 146, cy: b ? -20 : 0, maxW: 660, align: 'left' }); if (b) rich(c, b, B, { cx: -w / 2 + 146, cy: 27, maxW: 660, align: 'left' }); return [w, 144]; } },
  song: { n: 'Song card', d: 6, text: 'Song name\nArtist', draw(c, g, t, d, W, H, pic) {
    const [a, b] = L(g.text), v = easeOut(clamp(t / .4)), S = 310; c.globalAlpha *= v; c.translate(0, (1 - v) * 40); c.save(); c.translate(-S / 2, -S / 2 - 55); c.fillStyle = '#1c1d22'; c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 24; rr(c, 0, 0, S, S, 42); c.fill(); c.shadowColor = 'transparent'; c.clip();
    if (pic) cover(c, pic, 0, 0, S, S); else { c.fillStyle = g.color; c.beginPath(); c.arc(118, 218, 32, 0, 7); c.arc(214, 196, 32, 0, 7); c.fill(); c.fillRect(134, 92, 16, 128); c.fillRect(230, 70, 16, 128); c.beginPath(); c.moveTo(134, 92); c.lineTo(246, 66); c.lineTo(246, 106); c.lineTo(134, 132); c.fill(); } c.restore();
    rich(c, a, T('Inter', 800, 42, '#fff', { sh: SH }), { cx: 0, cy: S / 2 - 8, maxW: 900 }); if (b) rich(c, b, T('Inter', 500, 27, '#e4e4e7', { sh: SH }), { cx: 0, cy: S / 2 + 36, maxW: 900 }); return [Math.max(S, 420), S + 120]; } },
  list: { n: 'Checklist', d: 5, text: 'WHAT YOU GET\nFree inspection\nPhotos of every issue\nPrice in writing\nNo pressure', draw(c, g, t) {
    const [h, ...it] = L(g.text), two = it.length > 4, rows = two ? Math.ceil(it.length / 2) : it.length, H = 130 + rows * 104, y0 = -H / 2;
    rich(c, h, HOOKS.bold, { cx: 0, cy: y0 + 45, maxW: 960, a: clamp(t * 4), hi: g.color });
    it.forEach((s, i) => { const z0 = cue(g, i, .35 + i * .28), v = back((t - z0) / .3), x = two ? (i % 2 ? 20 : -470) : -400, y = y0 + 165 + (two ? i >> 1 : i) * 104; if (t < z0) return;
      c.save(); c.translate(x + (1 - v) * -60, y); c.globalAlpha *= clamp(v); c.fillStyle = g.color; rr(c, 0, -28, 56, 56, 14); c.fill();
      c.strokeStyle = ink(g.color); c.lineWidth = 8; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(14, 1); c.lineTo(24, 12); c.lineTo(42, -11); c.stroke();
      rich(c, s, T('Inter', 800, two ? 40 : 52, '#fff', { sh: SH }), { cx: 78, cy: 0, maxW: two ? 370 : 800, align: 'left' }); c.restore(); });
    return [980, H]; } },
  count: { n: 'Number count-up', d: 3, text: '48\nHOURS', draw(c, g, t) {
    const [a, ...b] = L(g.text), m = a.match(/^(.*?)([\d,.]+)(.*)$/); let s = a;
    if (m) { const v = parseFloat(m[2].replace(/,/g, '')), dp = (m[2].split('.')[1] || '').length; s = m[1] + (v * easeOut(clamp(t / 1.1))).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp }) + m[3]; }
    rich(c, s, T('Archivo Black', 400, 230, g.color, { sh: SH, lh: 1 }), { cx: 0, cy: -40, maxW: 980 }); rich(c, b.join(' ') || ' ', T(M9, 900, 66, '#fff', { up: 1, sh: SH }), { cx: 0, cy: 110, maxW: 960, a: clamp(t * 3 - .6) }); return [800, 330]; } },
  price: { n: 'Price tag', d: 4, text: 'TODAY ONLY\n$150\nwas $220', draw(c, g, t) {
    const [a, b, w] = L(g.text), v = back(t / .4); c.scale(v, v); c.rotate(-.04); c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -318, -162, 650, 340, 36); c.fill(); c.fillStyle = '#fff'; rr(c, -330, -175, 650, 340, 36); c.fill(); c.fillStyle = g.color;
    c.beginPath(); c.roundRect(-330, -175, 650, 92, [36, 36, 0, 0]); c.fill(); rich(c, a, T(M9, 900, 46, ink(g.color)), { cx: 0, cy: -128, maxW: 600 }); rich(c, b || '', T('Archivo Black', 400, 142, '#161616'), { cx: 0, cy: w ? 8 : 38, maxW: 590 });
    if (w) { const r = rich(c, w, T('Inter', 700, 44, '#777'), { cx: 0, cy: 118, maxW: 560 }); c.fillStyle = g.color; c.fillRect(r.x - 8, 116, (r.w + 16) * ease((t - .5) / .3), 7); } return [660, 350]; } },
  lower: { n: 'Name bar', d: 4, text: 'Your name\nWhat you do', draw(c, g, t, d) {
    const [a, b] = L(g.text), v = easeOut(clamp(t / .4)) * (1 - ease((t - d + .3) / .3)); c.save(); c.beginPath(); c.rect(-420, -90, 840 * v, 180); c.clip(); c.fillStyle = '#fff'; c.fillRect(-420, -84, 760, 100); c.fillStyle = g.color; c.fillRect(-420, 16, 600, 66);
    rich(c, a, T(M9, 900, 58, '#141414'), { cx: -392, cy: -34, maxW: 700, align: 'left' }); rich(c, b || '', T('Inter', 700, 38, ink(g.color)), { cx: -392, cy: 49, maxW: 550, align: 'left' }); c.restore(); return [840, 180]; } },
  versus: { n: 'This or that', d: 5, text: 'Repair\nReplace', draw(c, g, t) {
    const [a, b] = L(g.text), v = back(t / .4), o = (1 - v) * 500; [[a, -248 - o, g.color, ink(g.color)], [b, 248 + o, '#fff', '#141414']].forEach(([s, x, bg, k]) => { c.fillStyle = bg; rr(c, x - 226, -130, 452, 260, 30); c.fill(); rich(c, s || '', T(M9, 900, 62, k, { up: 1 }), { cx: x, cy: 0, maxW: 400 }); });
    const q = back((t - .35) / .3); if (t > .35) { c.scale(q, q); c.fillStyle = '#141414'; c.beginPath(); c.arc(0, 0, 58, 0, 7); c.fill(); rich(c, 'OR', T('Archivo Black', 400, 44, '#fff'), { cx: 0, cy: 0, maxW: 200 }); } return [950, 270]; } },
  rank: { n: 'Ranking', d: 7, text: 'S: Best one\nA: Great\nB: Okay\nC: Skip it', draw(c, g, t) {
    const it = L(g.text), H = it.length * 118, col = ['#f4574b', '#f9a03f', '#f7d44c', '#7bc96f', '#62a8e5', '#b18ae0']; it.forEach((s, i) => { const m = s.match(/^(.{1,2}):\s*(.*)$/) || [0, String(i + 1), s], v = easeOut(clamp((t - cue(g, i, i * .4)) / .35)); if (v <= 0) return; const y = -H / 2 + i * 118; c.save(); c.globalAlpha *= v; c.translate((1 - v) * -120, 0);
      c.fillStyle = 'rgba(20,20,20,.86)'; rr(c, -430, y, 860, 108, 16); c.fill(); c.fillStyle = col[i % 6]; c.beginPath(); c.roundRect(-430, y, 120, 108, [16, 0, 0, 16]); c.fill(); rich(c, m[1], T('Archivo Black', 400, 58, '#141414'), { cx: -370, cy: y + 54, maxW: 110 }); rich(c, m[2], T('Inter', 800, 48, '#fff'), { cx: -284, cy: y + 54, maxW: 690, align: 'left' }); c.restore(); }); return [870, H]; } },
  chat: { n: 'Text messages', d: 6, text: 'Is my roof done for?\n> Send me a photo\n> I can check it today', draw(c, g, t) {
    const it = L(g.text), st = T('Inter', 500, 46, '#111', { lh: 1.28 }); let y = 0; const hs = it.map(s => { const r = lines(c, s.replace(/^>\s*/, ''), st, 46, 600); return { h: r.length * 59 + 44, w: Math.max(...r.map(l => l.w), 20) + 68 }; }), H = hs.reduce((a, b) => a + b.h + 18, 0);
    it.forEach((s, i) => { const me = s.startsWith('>'), { h, w } = hs[i], a = t - i * .8, v = back(a / .3); if (a > 0) { c.save(); c.translate(me ? 440 : -440, y - H / 2 + h); c.scale(clamp(v, 0, 1.1), clamp(v, 0, 1.1)); c.fillStyle = me ? g.color : '#ececee'; rr(c, me ? -w : 0, -h, w, h, 40); c.fill(); rich(c, s.replace(/^>\s*/, ''), { ...st, c: me ? ink(g.color) : '#111' }, { cx: me ? -w + 34 : 34, cy: -h / 2, maxW: 600, align: 'left' }); c.restore(); } y += h + 18; }); return [900, H]; } },
  notify: { n: 'Phone alert', d: 4, text: 'New message\nHi! Can you come look at my roof?', draw(c, g, t) {
    const [a, ...b] = L(g.text), v = back(t / .45); c.translate(0, (1 - v) * -260); c.fillStyle = 'rgba(245,245,247,.95)'; rr(c, -460, -95, 920, 190, 48); c.fill(); c.fillStyle = g.color; rr(c, -430, -58, 116, 116, 28); c.fill(); c.fillStyle = ink(g.color); c.beginPath(); c.roundRect(-405, -30, 66, 48, 14); c.fill(); c.beginPath(); c.moveTo(-392, 10); c.lineTo(-392, 36); c.lineTo(-366, 14); c.fill();
    rich(c, a, T('Inter', 800, 42, '#111'), { cx: -288, cy: -36, maxW: 700, align: 'left' }); rich(c, b.join(' '), T('Inter', 500, 38, '#333'), { cx: -288, cy: 28, maxW: 720, align: 'left' }); return [920, 190]; } },
  search: { n: 'Search bar', d: 4, text: 'how to know if my roof needs replacing', draw(c, g, t) {
    const s = g.text.slice(0, Math.floor(t * 18)), v = back(t / .3); c.scale(v, v); c.fillStyle = '#fff'; rr(c, -470, -58, 940, 116, 58); c.fill(); c.strokeStyle = g.color; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(-405, -5, 20, 0, 7); c.moveTo(-390, 10); c.lineTo(-376, 25); c.stroke();
    const r = rich(c, s || ' ', T('Inter', 500, 42, '#222'), { cx: -345, cy: 0, maxW: 1e4, align: 'left', k: Math.min(1, 760 / Math.max(1, g.text.length * 21)) }); if (t * 2 % 1 < .5) { c.fillStyle = '#222'; c.fillRect(r.x + r.w + 6, -26, 4, 52); } return [940, 116]; } },
  quote: { n: 'Quote', d: 5, text: 'Write the words here\nWho said it', draw(c, g, t) {
    const a = L(g.text), by = a.length > 1 ? a.pop() : '', v = clamp(t * 3); c.globalAlpha *= v; c.fillStyle = g.color; rich(c, '\u201c', T('Playfair Display', 700, 300, g.color), { cx: 0, cy: -170, maxW: 500 }); const r = rich(c, a.join('\n'), T('Playfair Display', 700, 70, '#fff', { it: 1, sh: SH }), { cx: 0, cy: 0, maxW: 860, show: i => clamp((t - i * .09) * 5) }); rich(c, by, T('Inter', 700, 40, '#fff', { sh: SH }), { cx: 0, cy: r.h / 2 + 55, maxW: 800, a: clamp(t * 2 - 1.2) }); return [880, r.h + 260]; } },
  stamp: { n: 'Stamp', d: 2.5, text: 'APPROVED', draw(c, g, t) {
    const v = clamp(t / .16), k = 2.4 - 1.4 * easeOut(v); c.globalAlpha *= v; c.rotate(-.16); c.scale(k, k); const s = T('Archivo Black', 400, 108, g.color, { up: 1, ls: 2 }), r = rich(c, g.text, s, { cx: 0, cy: 0, maxW: 820 }); c.strokeStyle = g.color; c.lineWidth = 13; rr(c, r.x - 38, r.y - 18, r.w + 76, r.h + 36, 20); c.stroke(); return [r.w + 90, r.h + 110]; } },
  arrow: { n: 'Arrow', d: 3, text: 'LOOK HERE', draw(c, g, t) {
    const v = ease(t / .5); c.lineCap = c.lineJoin = 'round'; const go = (col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); const P = u => [(1 - u) ** 2 * -170 + 2 * u * (1 - u) * 130 + u * u * 110, (1 - u) ** 2 * -60 + 2 * u * (1 - u) * -90 + u * u * 190]; for (let i = 0; i <= 30 * v; i++) c.lineTo(...P(i / 30)); if (v >= 1) { c.moveTo(40, 130); c.lineTo(110, 194); c.lineTo(164, 114); } c.stroke(); }; go('rgba(0,0,0,.35)', 34); go(g.color, 22); rich(c, g.text, T('Permanent Marker', 400, 74, '#fff', { sh: SH }), { cx: -60, cy: -140, maxW: 760, a: clamp(t * 4) }); return [560, 420]; } },
  circle: { n: 'Circle it', d: 3, text: '', draw(c, g, t) {
    const v = ease(t / .6); c.strokeStyle = g.color; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 70 * v; i++) { const a = -2.2 + i / 70 * 7, r = 1 + i / 70 * .09; c.lineTo(Math.cos(a) * 230 * r, Math.sin(a) * 165 * r); } c.stroke(); return [520, 380]; } },
  label: { n: 'Label (Before / After)', d: 3, text: 'BEFORE', draw(c, g, t) {
    const v = g.still ? 1 : back(t / .3), s = T(M9, 900, 66, ink(g.color), { up: 1 }); c.scale(v, v); const ls = lines(c, g.text, s, 66, 900), w = Math.max(...ls.map(l => l.w), 60) + 80, h = ls.length * 76 + 44; c.fillStyle = g.color; rr(c, -w / 2, -h / 2, w, h, 18); c.fill(); rich(c, g.text, s, { cx: 0, cy: 0, maxW: 900 }); return [w, h]; } },
  emoji: { n: 'Emoji', d: 2.5, text: '\u{1F525}', draw(c, g, t) {
    const v = back(t / .3), w = Math.sin(t * 5) * .07 * clamp(t * 2 - .6); c.rotate(w); c.scale(v, v); c.font = '220px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '0px'; const s = L(g.text)[0] || '\u{1F525}', m = Math.max(200, c.measureText(s).width); c.fillStyle = '#000'; c.fillText(s, 0, 12); return [m, 260]; } },
  review: { n: 'Star review', d: 5, text: 'They fixed our roof in one day.\nCustomer name', draw(c, g, t) {
    const a = L(g.text), by = a.length > 1 ? a.pop() : '', q = T('Inter', 700, 46, '#1b1b1f', { lh: 1.25 }), n = lines(c, a.join(' '), q, 46, 740).length, H = 190 + n * 58 + (by ? 60 : 0), v = easeOut(clamp(t / .4)); c.globalAlpha *= v; c.translate(0, (1 - v) * 70); c.fillStyle = 'rgba(0,0,0,.28)'; rr(c, -432, -H / 2 + 14, 880, H, 44); c.fill(); c.fillStyle = '#fff'; rr(c, -440, -H / 2, 880, H, 44); c.fill();
    for (let i = 0; i < 5; i++) { const k = back((t - .25 - i * .11) / .25); if (t < .25 + i * .11) continue; c.save(); c.translate(-160 + i * 80, -H / 2 + 80); c.scale(k, k); c.fillStyle = g.color; c.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 15 : 35, u = -Math.PI / 2 + j * Math.PI / 5; c.lineTo(Math.cos(u) * r, Math.sin(u) * r); } c.closePath(); c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = g.color; c.stroke(); c.fill(); c.restore(); }
    rich(c, a.join(' '), q, { cx: 0, cy: -H / 2 + 140 + n * 29, maxW: 740 }); if (by) rich(c, by, T('Inter', 500, 36, '#66666f'), { cx: 0, cy: H / 2 - 58, maxW: 740 }); return [880, H]; } },
  follow: { n: 'Follow button', d: 3.5, text: '@yourpage\nFollow\nFollowing', draw(c, g, t) {
    const [a, b, z] = L(g.text), on = t > 1.5, v = back(t / .35), p = t > 1.3 && t < 1.6 ? .92 : 1; c.scale(v, v); c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -402, -72, 820, 160, 80); c.fill(); c.fillStyle = '#fff'; rr(c, -410, -84, 820, 160, 80); c.fill(); c.fillStyle = g.color; c.beginPath(); c.arc(-330, -4, 58, 0, 7); c.fill(); rich(c, (a || '').replace('@', '').slice(0, 1).toUpperCase() || 'R', T('Archivo Black', 400, 62, ink(g.color)), { cx: -330, cy: -4, maxW: 110 }); rich(c, a || '', T('Inter', 800, 44, '#1b1b1f'), { cx: -250, cy: -4, maxW: 330, align: 'left' });
    c.save(); c.translate(248, -4); c.scale(p, p); c.fillStyle = on ? '#e7e7ec' : g.color; rr(c, -136, -48, 272, 96, 48); c.fill(); rich(c, on ? z || 'Following' : b || 'Follow', T('Inter', 800, 40, on ? '#333' : ink(g.color)), { cx: 0, cy: 0, maxW: 250 }); c.restore();
    if (t > .8 && t < 2.1) { const u = ease((t - .8) / .5); c.save(); c.translate(360 - 80 * u, 150 - 120 * u); c.fillStyle = '#111'; c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); [[0, 0], [0, 62], [16, 48], [27, 74], [40, 68], [29, 43], [50, 42]].forEach(q => c.lineTo(...q)); c.closePath(); c.stroke(); c.fill(); c.restore(); } return [820, 170]; } },
  timer: { n: 'Countdown', d: 3, text: '3', draw(c, g, t, d) {
    const n = Math.max(1, Math.min(60, parseInt(g.text) || 3)), s = d / n, i = Math.min(n - 1, Math.floor(t / s)), u = (t - i * s) / s, k = 1.35 - .35 * easeOut(clamp(u * 4)); c.lineWidth = 20; c.lineCap = 'round'; c.fillStyle = 'rgba(15,15,20,.55)'; c.beginPath(); c.arc(0, 0, 170, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.stroke(); c.strokeStyle = g.color; c.beginPath(); c.arc(0, 0, 170, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - u)); c.stroke(); c.scale(k, k); rich(c, String(n - i), T('Archivo Black', 400, 190, '#fff'), { cx: 0, cy: 0, maxW: 300 }); return [380, 380]; } },
  bars: { n: 'Bar chart', d: 5, text: 'ROOF LIFE IN YEARS\nShingles: 25\nMetal: 50\nTile: 60', draw(c, g, t) {
    const [h, ...r] = L(g.text), it = r.map(s => { const m = s.match(/^(.*?):\s*(.*?)([\d,.]+)(.*)$/); return m ? { n: m[1], a: m[2], v: parseFloat(m[3].replace(/,/g, '')) || 0, z: m[4], dp: (m[3].split('.')[1] || '').length } : null; }).filter(Boolean).slice(0, 6), top = Math.max(1, ...it.map(x => x.v)), H = 130 + it.length * 122, y0 = -H / 2; c.fillStyle = 'rgba(18,18,24,.82)'; rr(c, -470, y0 - 30, 940, H + 50, 40); c.fill(); rich(c, h, HOOKS.bold, { cx: 0, cy: y0 + 42, maxW: 860, k: .75, hi: g.color });
    it.forEach((x, i) => { const v = easeOut(clamp((t - cue(g, i, .3 + i * .2)) / .8)), y = y0 + 128 + i * 122; rich(c, x.n, T('Inter', 700, 36, '#fff'), { cx: -425, cy: y, maxW: 560, align: 'left' }); rich(c, x.a + (x.v * v).toLocaleString('en-US', { minimumFractionDigits: x.dp, maximumFractionDigits: x.dp }) + x.z, T('Archivo Black', 400, 40, g.color), { cx: 330, cy: y, maxW: 240 }); c.fillStyle = 'rgba(255,255,255,.16)'; rr(c, -425, y + 28, 850, 34, 17); c.fill(); c.fillStyle = g.color; rr(c, -425, y + 28, Math.max(34, 850 * v * x.v / top), 34, 17); c.fill(); }); return [940, H + 50]; } },
  place: { n: 'Location', d: 4, text: 'Richmond, VA\nServing the whole area', draw(c, g, t) {
    const [a, b] = L(g.text), v = back(t / .4), A = T(M9, 900, 58, '#fff', { sh: SH }), w = Math.min(760, Math.max(...lines(c, a || ' ', A, 58, 700).map(l => l.w), 220)), x = -(w + 120) / 2; c.save(); c.translate(x + 44, 40 - (1 - v) * 220); c.fillStyle = g.color; c.beginPath(); c.moveTo(0, 26); c.bezierCurveTo(-20, -14, -48, -30, -48, -66); c.arc(0, -66, 48, Math.PI, 0); c.bezierCurveTo(48, -30, 20, -14, 0, 26); c.fill(); c.fillStyle = ink(g.color); c.beginPath(); c.arc(0, -66, 19, 0, 7); c.fill(); c.restore(); rich(c, a || '', A, { cx: x + 120, cy: b ? -22 : 0, maxW: 700, align: 'left', a: clamp(t * 4 - .6) }); if (b) rich(c, b, T('Inter', 600, 36, '#fff', { sh: SH }), { cx: x + 120, cy: 36, maxW: 700, align: 'left', a: clamp(t * 4 - 1.4) }); return [w + 130, 170]; } },
  end: { n: 'End card', d: 4, full: 1, text: 'Your business\nFree roof check\nCall 555-0100', draw(c, g, t, d, W, H) {
    const [a, b, z] = L(g.text), v = easeOut(clamp(t / .45)), k = ink(g.color); c.fillStyle = g.color; if (g.see) { c.save(); c.globalAlpha *= g.see * v; c.fillRect(-W / 2 - 2, -H / 2 - 2, W + 4, H + 4); c.restore(); } else c.fillRect(-W / 2, -H / 2 + H * (1 - v), W, H + 2); if (t < .25) return [W, H];
    rich(c, a, T(M9, 900, 100, k, { lh: 1.02, ls: -2 }), { cx: 0, cy: -130, maxW: 900, show: i => clamp((t - .3 - i * .1) * 5), rise: 1 }); rich(c, b || '', T('Inter', 700, 54, k), { cx: 0, cy: 50, maxW: 880, a: clamp(t * 3 - 2) });
    const z0 = g.pop ? .65 : .9; if (z && t > z0) { const q = back((t - z0) / .3) * (g.pop && t > z0 + .4 ? 1 + .035 * Math.sin((t - z0 - .4) * 6) : 1), kp = g.pop || k; if (g.pop) { c.translate(0, 212); c.scale(q, q); c.translate(0, -212); } else c.scale(q, q); const w0 = lines(c, z, T(M9, 900, 58, ink(k)), 58, 1e4)[0].w, f = Math.max(.5, Math.min(1, 840 / w0)), s = T(M9, 900, 58 * f, ink(kp)), w = Math.min(960, w0 * f + 100); c.fillStyle = kp; rr(c, -w / 2, 150, w, 124, 62); c.fill(); rich(c, z, s, { cx: 0, cy: 212, maxW: 860 }); } return [W, H]; } },
};

/** Which moment line i of a graphic appears: when it is spoken, or one after another. */
const cue = (g, i, d) => g.at?.[i] ?? d;
const PIC = /\p{Extended_Pictographic}|\p{Regional_Indicator}/u;
Object.assign(GFX, {
  moving: { n: 'Moving words', d: 4, text: 'It soaks in and the shingles *bend again*', draw(c, g, t) {
    const n = g.text.split(/\s+/).length, r = rich(c, g.text, { ...HOOKS.bold, s: n > 8 ? 92 : 112, lh: 1.08 }, { cx: 0, cy: 0, maxW: 930, hi: g.color, show: i => clamp((t - i * .13) / .22), rise: 1 }); return [Math.max(r.w, 500), r.h + 20]; } },
  icons: { n: 'Icons with words', d: 5, text: '\u2600\uFE0F Sun\n\u{1F327}\uFE0F Rain\n\u{1F4A8} Wind', draw(c, g, t) {
    const it = L(g.text).filter(s => s.trim()).slice(0, 4), n = it.length, cols = n === 4 ? 2 : Math.max(1, n), w = { 1: 470, 2: 440, 3: 306 }[cols], h = cols === 3 ? 350 : 400, rows = Math.ceil(n / cols), G = 26, W = cols * w + (cols - 1) * G, H = rows * h + (rows - 1) * G;
    it.forEach((s, i) => { const a = t - cue(g, i, .1 + i * .35); if (a <= 0) return; const m = s.trim().match(/^(\S+)\s+(.+)$/), pic = m && PIC.test(m[1]) ? m[1] : PIC.test(s) && !m ? s.trim() : '\u2728', lab = m && PIC.test(m[1]) ? m[2] : PIC.test(s) && !m ? '' : s, v = back(a / .35), e = cols === 3 ? 128 : 164;
      c.save(); c.translate(-W / 2 + (i % cols) * (w + G) + w / 2, -H / 2 + Math.floor(i / cols) * (h + G) + h / 2); c.scale(v, v); c.fillStyle = 'rgba(0,0,0,.22)'; rr(c, -w / 2, -h / 2 + 12, w, h, 54); c.fill(); c.fillStyle = '#fffdf8'; rr(c, -w / 2, -h / 2, w, h, 54); c.fill(); c.fillStyle = g.color; c.globalAlpha *= .28; c.beginPath(); c.arc(0, -h * .13, e * .78, 0, 7); c.fill(); c.globalAlpha /= .28;
      c.save(); c.translate(0, -h * .13 + Math.sin(a * 2.4) * 5); c.font = `${e}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '0px'; c.fillStyle = '#222'; c.fillText(pic, 0, e * .06); c.restore(); if (lab) rich(c, lab, T('Poppins', 800, cols === 3 ? 42 : 52, '#1f1d2b', { lh: 1.08 }), { cx: 0, cy: h * .32, maxW: w - 44 }); c.restore(); }); return [W, H]; } },
  steps: { n: 'Steps', d: 6, text: 'Clean the roof\nSpray the oil\nIt soaks in\nShingles bend again', draw(c, g, t) {
    const it = L(g.text).filter(s => s.trim()).slice(0, 6), R = 148, H = it.length * R, y = i => -H / 2 + R * (i + .5), on = i => clamp((t - cue(g, i, .15 + i * .55)) / .35); c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = 'rgba(255,255,255,.35)'; for (let i = 1; i < it.length; i++) { const v = on(i); if (v > 0) { c.beginPath(); c.moveTo(-392, y(i - 1) + 46); c.lineTo(-392, y(i - 1) + 46 + (R - 92) * ease(v)); c.stroke(); } }
    it.forEach((s, i) => { const v = on(i); if (v <= 0) return; const k = back(v); c.save(); c.globalAlpha *= v; c.save(); c.translate((1 - easeOut(v)) * 90, 0); c.fillStyle = 'rgba(16,15,26,.62)'; rr(c, -322, y(i) - 58, 772, 116, 58); c.fill(); rich(c, s.replace(/^\d+[.)]\s*/, ''), T('Poppins', 800, 50, '#fff', { lh: 1.05 }), { cx: -280, cy: y(i), maxW: 690, align: 'left' }); c.restore(); c.translate(-392, y(i)); c.scale(k, k); c.fillStyle = g.color; c.beginPath(); c.arc(0, 0, 54, 0, 7); c.fill(); rich(c, String(i + 1), T('Archivo Black', 400, 56, ink(g.color)), { cx: 0, cy: 0, maxW: 100 }); c.restore(); }); return [900, H]; } },
  ring: { n: 'Percent ring', d: 4, text: '80%\nof leaks start around the edges', draw(c, g, t) {
    const [a, ...b] = L(g.text), v = clamp(parseFloat(a.replace(/[^\d.]/g, '')) || 0, 0, 100), q = easeOut(clamp(t / 1.2)), y = b.length ? -90 : 0; c.lineWidth = 58; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(0, y, 220, 0, 7); c.stroke(); if (v) { c.strokeStyle = g.color; c.beginPath(); c.arc(0, y, 220, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(.002, q * v / 100)); c.stroke(); }
    rich(c, Math.round(v * q) + '%', T('Archivo Black', 400, 128, '#fff', { sh: SH }), { cx: 0, cy: y, maxW: 360 }); if (b.length) rich(c, b.join(' '), T('Poppins', 800, 54, '#fff', { sh: SH, lh: 1.12 }), { cx: 0, cy: 245, maxW: 820, a: clamp(t * 2 - 1) }); return [b.length ? 820 : 500, b.length ? 760 : 520]; } },
});
install({ GFX, T, rich, lines, ink, cue }); Object.assign(GFX, POPS);
// ---------- moving backgrounds, for scenes without a photo or clip ----------
export const ARTS = { night: ['Midnight', '#151936', '#3c4bb5', '#7b429f', '#ffd23f'], ocean: ['Ocean', '#0b2440', '#1767a6', '#1f98a8', '#ffe45c'], forest: ['Forest', '#0e2a25', '#1e7658', '#48964c', '#ffd86b'], sunset: ['Sunset', '#35182f', '#b9433d', '#d07a28', '#ffe08a'], candy: ['Candy', '#351d4c', '#a83f86', '#6457d4', '#ffd98a'], coal: ['Charcoal', '#16171c', '#383d4c', '#565d74', '#ff9466'] };
export const PATS = { blobs: 'Soft shapes', waves: 'Waves', rings: 'Rings', rays: 'Rays', dots: 'Dots' };
let paper;
function artOf(cl, t, W, H) {
  const w = Math.round(W / 2), h = Math.round(H / 2), [b0, a, b] = cl.pal || ARTS.night.slice(1, 4), M = Math.max(w, h), m = Math.min(w, h); paper ||= mk(1, 1); if (paper.width !== w || paper.height !== h) { paper.width = w; paper.height = h; }
  const c = paper.getContext('2d'); c.globalAlpha = 1; let g = c.createLinearGradient(0, 0, w * .4, h); g.addColorStop(0, a); g.addColorStop(.55, b0); g.addColorStop(1, b0); c.fillStyle = g; c.fillRect(0, 0, w, h); const glow = (x, y, r, col, al) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, col + '00'); c.globalAlpha = al; c.fillStyle = q; c.fillRect(0, 0, w, h); c.globalAlpha = 1; };
  glow(w * (.85 + .1 * Math.sin(t * .5)), h * (.75 + .08 * Math.cos(t * .4)), M * .55, b, .75);
  if (cl.art === 'blobs') { for (let i = 0; i < 5; i++) { c.globalAlpha = .2; c.fillStyle = i % 2 ? a : b; c.beginPath(); const x = w * (.15 + .7 * rnd(i, 3)) + Math.sin(t * .5 + i * 2) * m * .1, y = h * (.08 + .84 * (i + .5) / 5) + Math.cos(t * .42 + i) * m * .09, r = m * (.2 + .2 * rnd(i, 7)); for (let k = 0; k <= 40; k++) { const q = k / 40 * Math.PI * 2, z = r * (1 + .13 * Math.sin(q * 3 + t * .9 + i)); c.lineTo(x + Math.cos(q) * z, y + Math.sin(q) * z); } c.fill(); } }
  else if (cl.art === 'waves') for (let i = 0; i < 4; i++) { c.globalAlpha = .24; c.fillStyle = i % 2 ? b : a; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 12) c.lineTo(x, h * (.6 + i * .1) + Math.sin(x / w * (4 + i) + t * (.7 + i * .15) + i * 2) * h * .035); c.lineTo(w, h); c.fill(); }
  else if (cl.art === 'rings') for (let i = 0; i < 7; i++) { const u = ((i / 7 + t * .06) % 1); c.globalAlpha = .3 * Math.sin(Math.PI * u); c.strokeStyle = i % 2 ? a : b; c.lineWidth = m * .045; c.beginPath(); c.arc(w * .5, h * .42, u * M * .72, 0, 7); c.stroke(); }
  else if (cl.art === 'rays') { c.save(); c.translate(w * .5, h * .42); c.rotate(t * .06); c.globalAlpha = .17; c.fillStyle = b; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, M, i * Math.PI / 6, i * Math.PI / 6 + Math.PI / 12); c.fill(); } c.restore(); }
  else if (cl.art === 'dots') { const s = m / 9; c.fillStyle = '#ffffff'; for (let y = s / 2; y < h; y += s) for (let x = s / 2; x < w; x += s) { const v = .5 + .5 * Math.sin((x + y) / m * 5 - t * 1.6); c.globalAlpha = .05 + .13 * v; c.beginPath(); c.arc(x, y, s * (.07 + .07 * v), 0, 7); c.fill(); } }
  c.globalAlpha = 1; return { img: paper, w, h };
}

// ---------- whole-video looks ----------
export const GRADES = { none: ['Natural', ''], punch: ['Punchy', 'contrast(1.1) saturate(1.22)'], film: ['Film', 'contrast(1.08) saturate(.82) sepia(.14)'], warm: ['Warm', 'sepia(.2) saturate(1.25)'], cool: ['Cool', 'hue-rotate(-8deg) saturate(.9) contrast(1.05) brightness(1.03)'], bw: ['Black and white', 'grayscale(1) contrast(1.15)'], fade: ['Faded', 'contrast(.86) brightness(1.08) saturate(.85)'], bright: ['Bright', 'brightness(1.12) contrast(1.04) saturate(1.08)'], gold: ['Golden hour', 'sepia(.28) saturate(1.45) brightness(1.05) contrast(1.04)'], moody: ['Moody', 'brightness(.9) contrast(1.2) saturate(.78)'], vivid: ['Vivid', 'saturate(1.5) contrast(1.08)'], pastel: ['Soft pastel', 'contrast(.88) brightness(1.12) saturate(1.05) sepia(.07)'] };
export const LAYOUTS = { full: 'Full screen', card: 'Card in the middle', split: 'Panel on top' };
export const ZOOMS = { none: 'None', punch: 'Punch in on cuts', slow: 'Slow push in' };
export const TRANS = { none: 'Straight cut', fade: 'Crossfade', wipe: 'Wipe', slide: 'Slide', whip: 'Whip', zoom: 'Zoom in', flash: 'Flash', dip: 'Dip to black', blur: 'Blur', circle: 'Circle opens', spin: 'Spin', glitch: 'Glitch', portal: 'Zoom portal', through: 'Zoom through' };
export const MOVES = { '': 'None', shake: 'Shake', pulse: 'Pulse', glitch: 'Glitch' };
export const BACKS = { '': 'Keep it', blur: 'Blur it', color: 'One color', picture: 'A picture' };
export const HANIM = { none: 'None', pop: 'Pop', words: 'Word by word', rise: 'Rise', type: 'Typing', fade: 'Fade in', slide: 'Slide in' };
/** The transition into one clip, and whether any clip needs the last picture of the one before it. */
const into = (p, g) => { const tr = g.c.tr || p.look.trans; return g.i > 0 && tr !== 'none' && (!g.contig || (g.c.tr && ['flash', 'zoom', 'whip', 'dip', 'blur', 'spin', 'glitch', 'portal', 'through'].includes(tr))) ? tr : 'none'; };
export const usesPerson = p => !!p.hook.behind || p.clips.some(c => c.bg) || p.clips.some(c => !(c.img && c.pop)) && (p.items || []).some(i => i.behind || GFX[i.kind]?.person || GFX[i.kind]?.pop && GFX[i.kind].full);
export const usesPrev = p => ['fade', 'wipe', 'slide', 'whip', 'blur', 'circle', 'portal', 'through'].some(k => p.look.trans === k || p.clips.some(c => c.tr === k));

const t = (n, note, sample, hook, subs, look, extra = {}) => ({ n, note, sample, hook, subs, look: { layout: 'full', grade: 'none', zoom: 'none', trans: 'none', bars: 0, grain: 0, vhs: 0, vig: 0, panel: '#101010', prog: 0, ...look }, ...extra });
export const TEMPLATES = {
  clean: t('Clean talk', 'Talking', 'I BUILT THIS IN *48 HOURS*', { style: 'bold', y: .17, k: 1, anim: 'none' }, { style: 'plain', mode: 'word', y: .69 }, {}),
  bigred: t('Big red', 'Talking', 'STOP DOING *THIS*', { style: 'redbox', y: .17, k: 1.1, anim: 'pop' }, { style: 'pop', mode: 'phrase', y: .7 }, { grade: 'punch', zoom: 'punch' }),
  editorial: t('Editorial', 'Talking', 'This is quietly *addictive*', { style: 'editorial', y: .17, k: 1.05, anim: 'words' }, { style: 'serif', mode: 'phrase', y: .72 }, { grade: 'fade', zoom: 'slow' }),
  motion: t('Motion heavy', 'Talking', '3 HABITS THAT CHANGED *EVERYTHING*', { style: 'impact', y: .18, k: 1, anim: 'words' }, { style: 'boxword', mode: 'phrase', y: .7 }, { grade: 'punch', zoom: 'punch', trans: 'flash', prog: 1 }),
  story: t('Story time', 'Talking', 'Story time: I almost quit', { style: 'story', y: .2, k: 1, anim: 'none' }, { style: 'plain', mode: 'line', y: .74 }, {}),
  podcast: t('Podcast card', 'Talking', 'THE ONE THING NOBODY TELLS YOU ABOUT *MONEY*', { style: 'clean', y: .17, k: .95, anim: 'none', color: '#3ee07f' }, { style: 'green', mode: 'phrase', y: .81 }, { layout: 'card', panel: '#0c0c0d' }),
  interview: t('Interview', 'Talking', 'What I wish I knew *before my first year*', { style: 'marker', y: .16, k: .95, anim: 'rise' }, { style: 'dark', mode: 'line', y: .78 }, { zoom: 'punch' }),
  labels: t('Label stack', 'Talking', 'Roofers in *2027*', { style: 'boxed', y: .62, k: 1, anim: 'pop' }, { style: 'white', mode: 'phrase', y: .78 }, {}),
  ranked: t('Ranked', 'List', 'ROOF REPAIRS *RANKED*', { style: 'stack', y: .15, k: 1.05, anim: 'pop' }, { style: 'pop', mode: 'phrase', y: .8 }, { grade: 'punch' }, { gfx: ['rank', 2.5, .5] }),
  versus: t('This or that', 'Compare', '*Repair* or replace?', { style: 'cream', y: .15, k: 1, anim: 'rise' }, { style: 'fade', mode: 'phrase', y: .8 }, {}, { gfx: ['versus', 2, .3] }),
  beforeafter: t('Before and after', 'Jobs', 'WATCH THIS *ROOF*', { style: 'slant', y: .16, k: 1, anim: 'pop' }, { style: 'dark', mode: 'line', y: .84 }, { grade: 'bright', trans: 'wipe', zoom: 'slow' }, { ba: 1 }),
  offer: t('Offer', 'Ad', 'FREE ROOF CHECK *THIS WEEK*', { style: 'outline', y: .13, k: .95, anim: 'pop' }, { style: 'pop', mode: 'phrase', y: .84 }, { layout: 'split', panel: '#0f5a43' }, { gfx: ['price', .6, .27, .72] }),
  slideshow: t('Photo slideshow', 'Photos', 'Our favorite jobs *this year*', { style: 'seriflabel', y: .14, k: 1, anim: 'rise' }, { style: 'white', mode: 'line', y: .84 }, { zoom: 'slow', trans: 'fade', grade: 'bright' }),
  cinema: t('Cinematic', 'Mood', 'The last house on the hill', { style: 'cream', y: .5, k: .9, anim: 'words' }, { style: 'film', mode: 'line', y: .82 }, { grade: 'film', bars: 1, vig: 1, grain: 1, zoom: 'slow', trans: 'dip' }),
  retro: t('Retro tape', 'Mood', 'BACK IN *THE DAY*', { style: 'retro', y: .2, k: 1, anim: 'type' }, { style: 'film', mode: 'line', y: .8 }, { grade: 'warm', vhs: 1, grain: 1 }),
  news: t('Headline', 'Talking', 'STORM SEASON *STARTS NOW*', { style: 'news', y: .66, k: 1, anim: 'rise' }, { style: 'dark', mode: 'line', y: .8 }, { trans: 'slide' }),
};

// ---------- timeline maths ----------
export const len = c => (c.out - c.in) / (c.speed || 1);
export function segs(p) {
  let s = 0, slot = {}, prev = null;
  return p.clips.map((c, i) => {
    const l = len(c), contig = prev && prev.asset === c.asset && Math.abs(prev.out - c.in) < .02 && (prev.speed || 1) === (c.speed || 1);
    const k = c.asset || 'x'; slot[k] = contig ? slot[k] : ((slot[k] ?? 1) + 1) % 2;
    const r = { c, i, s, e: s + l, slot: slot[k], contig }; s += l; prev = c; return r;
  });
}
export const total = p => p.clips.reduce((a, c) => a + len(c), 0);
export function words(p, sg = segs(p)) {   // every spoken word that is still in the edit, in video time
  const out = [];
  for (const g of sg) { const vo = g.c.vo, id = vo || g.c.asset, ws = p.words?.[id]; if (!ws) continue; const v = vo ? 1 : g.c.speed || 1, from = vo ? g.c.vin || 0 : g.c.in, to = vo ? from + g.e - g.s : g.c.out;   // narration has its own clock
    ws.forEach((w, i) => { const m = (w.a + w.b) / 2; if (m < from || m >= to) return; const q = out.at(-1); if (q && q.asset === id && q.i === i && q.b > g.s - .05) { q.b = Math.max(q.b, Math.min(g.e, g.s + (w.b - from) / v)); return; } out.push({ t: w.t, k: w.k, ...(w.y != null ? { x: w.x, y: w.y } : {}), ...(w.z ? { z: 1 } : {}), i, asset: id, clip: g.c.id, a: Math.max(g.s, g.s + (w.a - from) / v), b: Math.min(g.e, g.s + (w.b - from) / v) }); }); }
  return out;
}
/** Whole sentences, and long ones in pieces of about the same length, best cut behind a comma. */
function sentences(ws, most = 36) {
  const out = []; let s = [];
  const add = () => {
    if (!s.length) return; const size = l => l.reduce((a, w) => a + w.t.length + 1, -1), n = Math.ceil(size(s) / most); let rest = s;
    for (let k = n; k > 1; k--) { const want = size(rest) / k; let best = 1, low = 1e9, long = -1; for (let i = 1; i < rest.length; i++) { long += rest[i - 1].t.length + 1; const v = Math.abs(long - want) - (/[,:;]["”’')\]]*$/.test(rest[i - 1].t) ? 9 : 0) + (long > most + 4 ? 40 : 0); if (v < low) { low = v; best = i; } } out.push({ ws: rest.slice(0, best) }); rest = rest.slice(best); }
    out.push({ ws: rest }); s = [];
  };
  for (const w of ws) { const last = s.at(-1); if (last && (w.a - last.b > 1.1 || last.z || w.asset !== last.asset || w.y !== last.y || w.x !== last.x || /[.!?…]["”’')\]]*$/.test(last.t) && !/^[a-zñ]/.test(w.t))) add(); s.push(w); }
  add(); return out;
}
export function groups(ws, mode) {
  const [mw, mc] = { word: [1, 99], phrase: [3, 20], line: [8, 40], build: [7, 34] }[mode] || [3, 20], out = mode === 'say' ? sentences(ws) : []; let g = null;
  for (const w of mode === 'say' ? [] : ws) {
    const last = g?.ws.at(-1);
    if (!g || g.ws.length >= mw || g.ws.reduce((a, x) => a + x.t.length + 1, 0) + w.t.length > mc || w.a - last.b > .6 || last.z || w.asset !== last.asset || w.y !== last.y || w.x !== last.x || (/[.!?…]["”’')\]]*$/.test(last.t) && mode !== 'word')) out.push(g = { ws: [] });      // a sentence also ends when a quotation mark follows
    g.ws.push(w);
  }
  out.forEach((g, i) => { g.a = g.ws[0].a; const e = g.ws.at(-1).b, n = out[i + 1]?.ws[0].a ?? 1e9; g.b = g.ws.at(-1).z ? Math.min(n, e) : n - e < .6 ? n : e + .2; });
  return out;
}
let gc = { k: null };
function caption(p, t, rev) {
  if (!rev || gc.k !== rev) gc = { k: rev, g: groups(words(p.subs.tx && p.twords ? { ...p, words: p.twords } : p), p.subs.mode) };
  return gc.g.find(g => t >= g.a && t < g.b);
}

// ---------- picture ----------
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let tiny, noise;
function cover(ctx, f, x, y, w, h, z = 1, px = 0, py = 0) {
  const s = Math.max(w / f.w, h / f.h) * z, sw = w / s, sh = h / s; ctx.drawImage(f.img, (f.w - sw) * (.5 + px / 2), (f.h - sh) * (.5 + py / 2), sw, sh, x, y, w, h);
}
const aim = (f, r, z, at) => { const s = Math.max(r.w / f.w, r.h / f.h) * z, sw = r.w / s, sh = r.h / s, k = (v, all, see, where) => all - see > .5 ? clamp(2 * ((v * all - see * where) / (all - see) - .5), -1, 1) : 0; return [k(at[1], f.w, sw, .5), k(at[2], f.h, sh, .42)]; };
function place(ctx, f, r, clip, z, fit, bare) {
  ctx.save(); ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, r.r || 0); ctx.clip();
  if (clip.sk) { const x = r.x + r.w / 2, y = r.y + r.h / 2; ctx.translate(x + clip.sk[0] * r.w, y + clip.sk[1] * r.w); ctx.scale(1.07, 1.07); ctx.translate(-x, -y); }
  if (clip.rot || clip.flip) { ctx.translate(r.x + r.w / 2, r.y + r.h / 2); if (clip.flip) ctx.scale(-1, 1); ctx.rotate((clip.rot || 0) * Math.PI / 180); const [w, h] = (clip.rot || 0) % 180 ? [r.h, r.w] : [r.w, r.h]; r = { x: -w / 2, y: -h / 2, w, h }; }
  if (fit === 'blur' && Math.abs(f.w / f.h - r.w / r.h) > .08) {
    if (!bare) { tiny ||= mk(24, 24); const tc = tiny.getContext('2d'); cover(tc, f, 0, 0, 24, 24); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(tiny, 1, 1, 22, 22, r.x, r.y, r.w, r.h); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(r.x, r.y, r.w, r.h); }
    const s = Math.min(r.w / f.w, r.h / f.h) * z * (clip.zoom || 1); ctx.drawImage(f.img, r.x + (r.w - f.w * s) / 2 + (clip.px || 0) * r.w / 4, r.y + (r.h - f.h * s) / 2 + (clip.py || 0) * r.h / 4, f.w * s, f.h * s);
  } else { const k = z * (clip.zoom || 1), [px, py] = clip.at ? aim(f, r, k, clip.at) : [clip.px || 0, clip.py || 0]; cover(ctx, f, r.x, r.y, r.w, r.h, k, px, py); }
  ctx.restore();
}
const rnd = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
function slices(ctx, f, R, clip, z, fit, amt, seed) {
  place(ctx, f, R, clip, z, fit); for (let k = 0; k < 7; k++) { const y = rnd(seed, k) * R.h * .92, h = (.02 + rnd(seed, k + 20) * .09) * R.h; ctx.save(); ctx.beginPath(); ctx.rect(R.x, R.y + y, R.w, h); ctx.clip(); place(ctx, f, { ...R, x: R.x + (rnd(seed, k + 40) - .5) * amt * R.w, r: 0 }, clip, z, fit); ctx.restore(); }
}
const faceAt = (l, t) => { if (!l?.length) return null; const i = l.findIndex(r => r[0] >= t); if (i < 0) return l.at(-1); if (!i) return l[0]; const a = l[i - 1], b = l[i], k = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); return a.map((v, j) => v + (b[j] - v) * k); };
/** Where the camera is in this clip, this many seconds in. */
function pose(p, g, loc) {
  const c = g.c, n = { ...c }; if (c.mv) { const k = ease(loc / Math.max(.05, g.e - g.s)), to = (a, b) => a + (b - a) * k; n.zoom = to(c.zoom || 1, c.z2 || 1); n.px = to(c.px || 0, c.px2 || 0); n.py = to(c.py || 0, c.py2 || 0); }
  if (c.follow) { const f = faceAt(p.faces?.[c.asset], c.in + loc * (c.speed || 1)); if (f) n.at = f; }
  if (c.fx === 'shake') n.sk = [Math.sin(loc * 37) * .011 + Math.sin(loc * 23) * .008, Math.sin(loc * 41 + 1) * .011 + Math.cos(loc * 29) * .008]; else if (c.fx === 'pulse') n.zoom = (n.zoom || 1) * (1 + .07 * Math.exp(-(loc % .6) * 7)); return n;
}
function zoomOf(p, g, loc) {
  const L = p.look; let z = 1; if (L.zoom === 'punch') z = g.i % 2 ? L.pz || 1.14 : 1; else if (L.zoom === 'slow') z = 1.01 + (L.sz || .1) * (g.i % 2 && g.c.img ? 1 - loc / (g.e - g.s) : loc / (g.e - g.s));
  if (L.beat && p.music?.beats) { const q = g.s + loc + (p.music.start || 0); let b = -1; for (const x of p.music.beats) { if (x > q) break; b = x; } if (b >= 0) z *= 1 + .07 * Math.exp(-(q - b) * 8); } return z;
}
/** The face in the finished picture as [x, y, height], 0 to 1. f only needs the file's w and h. */
export function spot(p, g, loc, f, W, H) {
  const t = faceAt(p.faces?.[g.c.asset], g.c.in + loc * (g.c.speed || 1)), c = pose(p, g, loc), r = region(p, W, H); if (!t || c.rot) return null; const k = zoomOf(p, g, loc) * (c.zoom || 1);
  if ((g.c.fit || p.fit) === 'blur' && Math.abs(f.w / f.h - r.w / r.h) > .08) { const s = Math.min(r.w / f.w, r.h / f.h) * k; return [(r.x + (r.w - f.w * s) / 2 + (c.px || 0) * r.w / 4 + t[1] * f.w * s) / W, (r.y + (r.h - f.h * s) / 2 + (c.py || 0) * r.h / 4 + t[2] * f.h * s) / H, t[3] * f.h * s / H]; }
  const s = Math.max(r.w / f.w, r.h / f.h) * k, [px, py] = c.at ? aim(f, r, k, c.at) : [c.px || 0, c.py || 0]; return [(r.x + (t[1] * f.w - (f.w - r.w / s) * (.5 + px / 2)) * s) / W, (r.y + (t[2] * f.h - (f.h - r.h / s) * (.5 + py / 2)) * s) / H, t[3] * f.h * s / H];
}
const work = {}, sheet = (k, f) => { const c = work[k] ||= mk(1, 1); if (c.width !== f.w || c.height !== f.h) { c.width = f.w; c.height = f.h; } const x = c.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, f.w, f.h); return [c, x]; };
/** Only the person, on nothing. */
function cutout(f, m) { const [c, x] = sheet('person', f); x.imageSmoothingQuality = 'high'; x.drawImage(m, 0, 0, f.w, f.h); x.globalCompositeOperation = 'source-in'; x.drawImage(f.img, 0, 0, f.w, f.h); return { img: c, w: f.w, h: f.h }; }
function backdrop(f, me, c, src) {
  const [o, x] = sheet('back', f), b = Math.round(Math.max(f.w, f.h) * .014), pic = c.bg === 'picture' && c.bgi ? src('bg', { asset: c.bgi }, 0) : null;
  if (pic) cover(x, pic, 0, 0, f.w, f.h); else if (c.bg === 'blur') { x.filter = `blur(${b}px)`; x.drawImage(f.img, -b * 2, -b * 2, f.w + b * 4, f.h + b * 4); x.filter = 'none'; } else { x.fillStyle = c.bgc || '#e8e4f4'; x.fillRect(0, 0, f.w, f.h); }
  x.drawImage(me.img, 0, 0); return { img: o, w: f.w, h: f.h };
}
/** Real warmer and cooler light: more red and less blue, or the other way around. */
function heat(w) {
  const id = 'heat' + Math.round(w * 50); if (!document.getElementById(id)) { const d = document.createElement('div'), b = document.body; d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML = `<svg width="0" height="0"><filter id="${id}" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feColorMatrix values="${1 + w * .2} 0 0 0 0 0 ${1 + w * .03} 0 0 0 0 0 ${1 - w * .3} 0 0 0 0 0 1 0"/></filter></svg>`; b.append(d); } return `url(#${id})`;
}
const tune = c => { const w = c.warm || 0, l = [c.bri && `brightness(${1 + c.bri})`, c.con && `contrast(${1 + c.con})`, c.sat && `saturate(${1 + c.sat})`, w && heat(w)].filter(Boolean); return l.join(' '); };
export function region(p, W, H) {
  const l = p.look.layout; if (l === 'card') return W > H ? { x: W * .27, y: H * .24, w: W * .46, h: H * .5, r: 30 } : { x: W * .1, y: H * .29, w: W * .8, h: H * .46, r: W * .045 };
  if (l === 'split') return { x: 0, y: H * .38, w: W, h: H * .62 }; return { x: 0, y: 0, w: W, h: H };
}

// ---------- a photo in layers ----------
const LAYER = new Map(), small = (img, w, h, most) => { const k = Math.min(1, most / Math.max(w, h)), c = mk(Math.max(2, Math.round(w * k)), Math.max(2, Math.round(h * k))), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height); return [c, x]; };
/** Pictures that are worked out once for a photo and used again in every frame. */
const once = (key, f) => { if (!LAYER.has(key)) { if (LAYER.size > 40) LAYER.delete(LAYER.keys().next().value); LAYER.set(key, f()); } return LAYER.get(key); };
/** Where the wall behind the subject is bright, so words can turn dark there. */
const brightOf = (id, p) => once('b' + id, () => { const [c, x] = small(p.img, p.w, p.h, 420), d = x.getImageData(0, 0, c.width, c.height); for (let i = 0; i < d.data.length; i += 4) { const v = clamp((d.data[i] * .3 + d.data[i + 1] * .59 + d.data[i + 2] * .11 - 176) / 26); d.data[i] = d.data[i + 1] = d.data[i + 2] = 0; d.data[i + 3] = v * 255; } x.putImageData(d, 0, 0); return c; });
/** The shape of the subject in one color, r wider on every side. */
function shape(key, me, col, r, most = 1100) {
  return once(key + col + r.toFixed(1), () => { const k = Math.min(1, most / Math.max(me.w, me.h)), q = Math.ceil(r * k) + 2, c = mk(Math.round(me.w * k) + 2 * q, Math.round(me.h * k) + 2 * q), x = c.getContext('2d'); const s = mk(c.width, c.height), y = s.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(me.img, q, q, me.w * k, me.h * k); y.globalCompositeOperation = 'source-in'; y.fillStyle = col; y.fillRect(0, 0, c.width, c.height); if (r > .5) for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832; x.drawImage(s, Math.cos(a) * r * k, Math.sin(a) * r * k); } x.drawImage(s, 0, 0); return { c, k, q }; });
}
/** A soft shadow of the subject, for when it stands in front of a plain color. */
const shadeOf = (id, me) => once('s' + id, () => { const k = 260 / Math.max(me.w, me.h), q = 24, c = mk(Math.round(me.w * k) + 2 * q, Math.round(me.h * k) + 2 * q), x = c.getContext('2d'), [s, y] = [mk(c.width, c.height)].map(e => [e, e.getContext('2d')])[0]; y.drawImage(me.img, q, q, me.w * k, me.h * k); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#000'; y.fillRect(0, 0, c.width, c.height); x.filter = 'blur(6px)'; x.drawImage(s, 0, 0); x.filter = 'none'; return { c, k, q }; });
const snapped = { key: '', c: null };

/** Things laid over the whole video, like light leaks. The title and the person logic treat them as see-through. */
const laid = i => i.kind === 'media' && i.full && (i.ov || i.mix), MODE = { screen: 'screen', multiply: 'multiply', soft: 'soft-light' };
const POPIN = { rings: .7, tiles: .9, slide: .45, whip: .4, zoom: .4, blur: .4, fade: .4, flash: .35 }, L2 = s => String(s || '').split('\n').filter(x => x.trim()).length;
/** In a filmed clip the subject is looked up once for every clip, so nothing jumps when the person moves. */
function seen(p, g, me, R, cl, z, fit, W, H, u, base0, live0) {
  const q = g.c.pop?.q || once('v' + p.id + g.c.id + [cl.zoom, cl.px, cl.py, fit, W, H].join(), () => { const [c, x] = small(me.img, me.w, me.h, 60), d = x.getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height; let a = w, b = h, e = -1, f = -1; for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 120) { const X = i % w, Y = Math.floor(i / w); a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y); } if (e < 0) return {}; let l = w, r = -1; for (let y = b; y < Math.min(h, b + Math.max(2, (f - b) / 8)); y++) for (let X = 0; X < w; X++) if (d[(y * w + X) * 4 + 3] > 120) { l = Math.min(l, X); r = Math.max(r, X); } return { box: [a / w, b / h, (e + 1) / w, (f + 1) / h], top: [(l + r + 1) / 2 / w, b / h, (r - l + 1) / w] }; });
  const far = fit === 'blur' && Math.abs(me.w / me.h - R.w / R.h) > .08, k = z * (cl.zoom || 1), s = (far ? Math.min : Math.max)(R.w / me.w, R.h / me.h) * k, [px, py] = cl.at ? aim(me, R, k, cl.at) : [cl.px || 0, cl.py || 0], P = far ? [s, R.x + (R.w - me.w * s) / 2 + px * R.w / 4, R.y + (R.h - me.h * s) / 2 + py * R.h / 4] : [s, R.x - (me.w - R.w / s) * (.5 + px / 2) * s, R.y - (me.h - R.h / s) * (.5 + py / 2) * s];
  return { ...known(q, me, P, W, H, u), field: live0.some(i => GFX[i.kind]?.field), ghost: (c, col, dx, dy, zz = 1, a = 1, r = 0) => { const w = Math.min(540, me.w), n = r ? 16 : 0, m = Math.round(me.h * w / me.w), [e, y] = sheet('ghost', { w, h: m }), [f, x] = sheet('ghost2', { w, h: m }), G = r * u / P[0] * w / me.w; y.drawImage(me.img, 0, 0, w, m); y.globalCompositeOperation = 'source-in'; y.fillStyle = col; y.fillRect(0, 0, w, m); for (let i = 0; i < n; i++) x.drawImage(e, Math.cos(i / n * 6.2832) * G, Math.sin(i / n * 6.2832) * G); x.drawImage(e, 0, 0); c.save(); c.setTransform(base0); c.globalAlpha *= a; const cw = me.w * P[0], ch = me.h * P[0], cx = P[1] + cw / 2, cy = P[2] + ch; c.drawImage(f, cx - cw / 2 * zz + dx * u, cy - ch * zz + dy * u, cw * zz, ch * zz); c.restore(); } };
}
/** Draw one moment of the video. src(kind, item, time) gives {img,w,h} or null. Returns boxes for dragging. */
export function render(ctx, W, H, p, t, src, o = {}) {
  const sg = o.segs || segs(p), D = sg.at(-1)?.e || 0, u = Math.min(W, H) / 1080, L = p.look, px = o.px || 1, boxes = [];
  ctx.save(); ctx.fillStyle = L.layout === 'full' ? '#000' : L.panel; ctx.fillRect(0, 0, W, H);
  const g = sg.find(g => t >= g.s && t < g.e) || (t >= D ? sg.at(-1) : null), R = region(p, W, H);
  const live = (p.items || []).filter(i => t >= i.s && t < i.s + i.d && i.kind !== 'sfx').sort((a, b) => (b.full ? 1 : 0) - (a.full ? 1 : 0));
  let me = null, prev = null, cl, z = 1, fit, flt = ''; const cam = live.find(i => GFX[i.kind]?.cam), CG = cam && GFX[cam.kind], solo = live.some(i => GFX[i.kind]?.solo), noTitle = solo || live.some(i => GFX[i.kind]?.top), base0 = ctx.getTransform();
  let X = null, mine = null, deep = null, carded = 0; const apart = g?.c.pop && o.layers?.(g); let field = live.some(i => GFX[i.kind]?.field && i.behind && t - i.s > .18 && i.s + i.d - t > .1);
  if (apart) {      // a photo that was taken apart: what was behind, then the edits, then the subject
    const loc = t - g.s, { cut, plate, q } = apart, S = stage(g.c.pop, q, cut, W, H, loc, g.e - g.s), [pl, pt, pr, pb] = q.pad, id = g.c.asset, kick = live.reduce((a, i) => { const k = GFX[i.kind]?.kick; if (!k) return a; const n = i.kind === 'popstamps' ? L2(i.text) : 1; for (let j = 0; j < n; j++) { const p = t - i.s - (i.at?.[j] ?? .05 + j * Math.min(.42, (i.d - .8) / Math.max(1, n))) - .12; if (p > 0) a += Math.exp(-p * 9) * .022; } return a; }, 0), bump = f => { ctx.save(); if (kick > .0004) { ctx.translate(W / 2, H / 2); ctx.scale(1 + kick, 1 + kick); ctx.translate(-W / 2, -H / 2); } f(); ctx.restore(); }, dim = live.reduce((a, i) => GFX[i.kind]?.dim ? Math.max(a, clamp((t - i.s) / .3)) : a, 0);
    carded = S.card && !S.solo; if (carded) field = false; const K0 = known(q, cut, S.me, W, H, u), under = () => live.filter(i => GFX[i.kind]?.field).forEach(i => { ctx.save(); ctx.globalAlpha = 1; ctx.translate(W / 2, H / 2); ctx.scale(u, u); holding(i.hold); GFX[i.kind].draw(ctx, i, t - i.s, i.d, W / u, H / u, null, K0); holding(0); ctx.restore(); });      // on a card, a colored room is the ground the card stands on
    flt = [GRADES[L.grade]?.[1] || '', tune(g.c)].filter(Boolean).join(' '); const back = () => { const [s, x, y] = S.bg; ctx.drawImage(plate.img, x - pl * cut.w * s, y - pt * cut.h * s, cut.w * (1 + pl + pr) * s, cut.h * (1 + pt + pb) * s); };
    bump(() => { if (flt) ctx.filter = flt; if (S.solo) { ctx.filter = 'none'; ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(u, u); ground(ctx, W / u, H / u, g.c.pop.g || '#1c3a2c', g.c.pop.pat || 'glow', t); ctx.restore(); } else if (S.card) { ctx.filter = 'none'; ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(u, u); ground(ctx, W / u, H / u, g.c.pop.g || '#1c3a2c', g.c.pop.pat || 'glow', t, (S.card[0] + S.card[2] / 2 - W / 2) / u, (S.card[1] + S.card[3] / 2 - H / 2) / u); ctx.restore(); under(); const [x, y, w, h] = S.card; ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.42)'; ctx.shadowBlur = 60 * u * px; ctx.shadowOffsetY = 26 * u * px; ctx.fillStyle = '#fff'; rr(ctx, x - 10 * u, y - 10 * u, w + 20 * u, h + 20 * u, 50 * u); ctx.fill(); ctx.restore(); ctx.save(); rr(ctx, x, y, w, h, 42 * u); ctx.clip(); if (flt) ctx.filter = flt; back(); ctx.restore(); } else back(); }); ctx.filter = 'none';
    if (L.vig) { const q = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .4, W / 2, H / 2, Math.hypot(W, H) * .56); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.55)'); ctx.fillStyle = q; ctx.fillRect(0, 0, W, H); }
    const [ms, mx, my] = S.me, draw1 = (r, dx = 0, dy = 0, z = 1, cx = mx + cut.w * ms / 2, cy = my + cut.h * ms) => { const w = r.c.width / r.k * ms * z, h = r.c.height / r.k * ms * z, X0 = mx - r.q / r.k * ms, Y0 = my - r.q / r.k * ms; return [cx + (X0 - cx) * z + dx, cy + (Y0 - cy) * z + dy, w, h]; };
    X = { ...known(q, cut, S.me, W, H, u), field, plain: !!(S.card || S.solo), bright: field || S.card || S.solo ? null : x => { x.save(); x.setTransform(base0); x.globalAlpha = 1 - dim * .85; const [s, a, b] = S.bg; x.drawImage(brightOf(id, plate), a - pl * cut.w * s, b - pt * cut.h * s, cut.w * (1 + pl + pr) * s, cut.h * (1 + pt + pb) * s); x.restore(); },
      ghost: (c, col, dx, dy, z = 1, a = 1, r = 0) => { const q = shape(id, cut, col, Math.round(r * u / S.s * 2) / 2), [x, y, w, h] = draw1(q, dx * u, dy * u, z); c.save(); c.setTransform(base0); c.globalAlpha *= a; c.drawImage(q.c, x, y, w, h); c.restore(); } };
    deep = i => { const z = 1 + (S.me[0] / S.s - 1) * .35; if (!S.card && !S.solo && Math.abs(z - 1) > .0005) { const [cx, cy] = [W / 2 + X.head[0] * u, H / 2 + X.head[1] * u]; ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); } };
    me = cut; mine = () => bump(() => { const boxed = S.card && !S.solo; if (field || S.card || S.solo) { const q = shadeOf(id, cut), [x, y, w, h] = draw1(q, 0, 22 * u); ctx.globalAlpha = boxed ? .3 : .42; ctx.save(); if (boxed) { ctx.beginPath(); ctx.rect(0, 0, W, S.card[1] + S.card[3]); ctx.clip(); } ctx.drawImage(q.c, x, y, w, h); ctx.restore(); ctx.globalAlpha = 1; } if (boxed) { const [x, y, w, h] = S.card; const [a, b, c] = S.touch, l = a ? x : x - W, r = c ? x + w : x + w + W, up = b ? y : y - H; ctx.beginPath(); ctx.rect(l, up, r - l, y + h * .5 - up); ctx.roundRect(x, y, w, h, 42 * u); ctx.clip(); } if (flt) ctx.filter = flt; ctx.drawImage(cut.img, mx, my, cut.w * ms, cut.h * ms); ctx.filter = 'none'; });
  } else if (g) {
    const loc = t - g.s, when = clamp(g.c.in + loc * (g.c.speed || 1), g.c.in, g.c.out - .001); let f = g.c.art ? artOf(g.c, loc + g.i * 7, W, H) : src('clip', g, when); fit = g.c.fit || p.fit; cl = pose(p, g, loc); z = zoomOf(p, g, loc);
    const behind = (p.hook.behind && p.hook.text.trim()) || live.some(i => i.behind || GFX[i.kind]?.pop && GFX[i.kind].full), m = f && o.person && (g.c.bg || behind || CG?.person) ? o.person(g, f, when) : null; let only = null; if (m) { me = cutout(f, m); if (g.c.bg) f = backdrop(f, me, g.c, src); only = me; if (!behind) me = null; }
    const tr = into(p, g), nx = sg[g.i + 1], ntr = nx ? into(p, nx) : 'none', TR = Math.min(['portal', 'through'].includes(tr) ? Math.max(L.td || 0, .6) : L.td || .35, (g.e - g.s) / 2), v = tr !== 'none' ? clamp(loc / TR) : 1; prev = v < 1 && o.prev?.(g);
    const base = GRADES[L.grade]?.[1] || '', pg = sg[g.i - 1], old = r => { ctx.filter = [base, tune(pg.c)].filter(Boolean).join(' ') || 'none'; place(ctx, prev, r, pose(p, pg, pg.e - pg.s), zoomOf(p, pg, pg.e - pg.s), pg.c.fit || p.fit); ctx.filter = flt || 'none'; }; flt = [base, tune(g.c)].filter(Boolean).join(' '); if (flt) ctx.filter = flt;
    if (tr === 'zoom') z *= 1 + .45 * (1 - easeOut(v));
    if (prev && ['fade', 'wipe', 'slide', 'circle'].includes(tr)) old(tr === 'slide' ? { ...R, x: R.x - R.w * ease(v) } : R);
    if (g.c.color) { ctx.fillStyle = g.c.color; ctx.fillRect(R.x, R.y, R.w, R.h); }
    if (f) { ctx.save();
      if (prev && tr === 'fade') ctx.globalAlpha = ease(v);
      if (prev && tr === 'wipe') { ctx.beginPath(); ctx.rect(R.x, R.y, R.w * ease(v), R.h); ctx.clip(); }
      if (prev && tr === 'circle') { ctx.beginPath(); ctx.arc(R.x + R.w / 2, R.y + R.h / 2, Math.max(.1, ease(v) * Math.hypot(R.w, R.h) / 2), 0, 7); ctx.clip(); }
      if (tr === 'spin' && v < 1) { const k = 1 - easeOut(v), x = R.x + R.w / 2, y = R.y + R.h / 2; ctx.beginPath(); ctx.rect(R.x, R.y, R.w, R.h); ctx.clip(); ctx.translate(x, y); ctx.rotate(-.6 * k); ctx.scale(1 + 1.1 * k, 1 + 1.1 * k); ctx.translate(-x, -y); }
      if (prev && tr === 'whip') { const q = ease(v), sp = Math.sin(Math.PI * v) * R.w * .055; ctx.beginPath(); ctx.rect(R.x, R.y, R.w, R.h); ctx.clip(); for (let k = 0; k < 7; k++) { ctx.globalAlpha = 1 / (k + 1); const dx = (k - 3) * sp; old({ ...R, x: R.x - R.w * q + dx, r: 0 }); place(ctx, f, { ...R, x: R.x + R.w * (1 - q) + dx, r: 0 }, cl, z, fit); } ctx.globalAlpha = 1; }
      else if (prev && (tr === 'portal' || tr === 'through')) through(ctx, tr, v, R, u, () => old(R), () => place(ctx, f, R, cl, z, fit));
      else if (tr === 'blur' && v < 1) { const q = `blur(${((prev && v < .5 ? v : 1 - v) * 56 * u * px).toFixed(1)}px)`; if (prev && v < .5) { old(R); ctx.filter = [base, tune(pg.c), q].filter(Boolean).join(' '); place(ctx, prev, R, pose(p, pg, pg.e - pg.s), zoomOf(p, pg, pg.e - pg.s), pg.c.fit || p.fit); } else { place(ctx, f, R, cl, z, fit); ctx.filter = [flt, q].filter(Boolean).join(' '); place(ctx, f, R, cl, z, fit); } }
      else if ((tr === 'glitch' && v < 1) || (g.c.fx === 'glitch' && rnd(Math.floor(loc * 2.5), g.i) > .5)) slices(ctx, f, R, cl, z, fit, tr === 'glitch' && v < 1 ? .5 * (1 - v) : .14, Math.floor(t * 14));
      else place(ctx, f, prev && tr === 'slide' ? { ...R, x: R.x + R.w * (1 - ease(v)) } : R, cl, z, fit); ctx.restore(); o.shot?.(g, f, z); }
    ctx.filter = 'none';
    if (v < 1 && prev && tr === 'wipe') { ctx.fillStyle = '#fff'; ctx.fillRect(R.x + R.w * ease(v) - 5 * u, R.y, 10 * u, R.h); }
    if (v < 1 && tr === 'flash') { ctx.fillStyle = `rgba(255,255,255,${.75 * (1 - v)})`; ctx.fillRect(0, 0, W, H); }
    if (tr === 'dip' || ntr === 'dip') { const e = ntr === 'dip' ? clamp((g.e - t) / TR) : 1, a = 1 - Math.min(tr === 'dip' ? v : 1, e); if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(R.x, R.y, R.w, R.h); } }
    if (L.vig) { const q = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .4, W / 2, H / 2, Math.hypot(W, H) * .56); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.55)'); ctx.fillStyle = q; ctx.fillRect(0, 0, W, H); }
    if (L.lut && (L.lutk ?? .8) > 0) { const c = ctx.canvas, f = { img: c, w: c.width, h: c.height }, q = gl.look(f, L.lut, L.lutk ?? .8); if (q !== f) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.drawImage(q.img, 0, 0); ctx.restore(); } }
    if (CG && f) {   // a camera effect makes a new picture out of this one
      const q = { w: ctx.canvas.width, h: ctx.canvas.height }, [a, ax] = sheet('camA', q), lt = t - cam.s; ax.drawImage(ctx.canvas, 0, 0); let B = null; if (only && (v >= 1 || ['none', 'flash', 'zoom'].includes(tr))) { const [k, y] = sheet('camB', q); y.save(); y.scale(q.w / W, q.h / H); y.filter = flt || 'none'; place(y, only, R, cl, z, fit, 1); y.restore(); B = k; if (L.lut && gl.looksReady(L.lut)) { const [e, x] = sheet('camC', q); x.drawImage(gl.look({ img: k, ...q }, L.lut, L.lutk ?? .8).img, 0, 0); B = e; } }
      const face = spot(p, g, loc, f, W, H); ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); CG.cam_(ctx, { A: a, B, W, H, u, px, t: lt, d: cam.d, g: { ...cam, color: cam.color || '#ffd23f' }, face, pic: CG.pic && cam.asset ? src('item', cam, lt) : null, clip: [g.c.id, L.layout, g.c.zoom, g.c.px, g.c.py, cam.s].join() }); ctx.restore(); me = null;
    }
  }
  if (!X && me && live.some(i => GFX[i.kind]?.pop)) X = seen(p, g, me, R, cl, z, fit, W, H, u, base0, live);
  // full-frame b-roll sits under the text
  const one = i => {
    if (i.mark && p.open && p.hook.text && t < (p.hook.s || 0) + p.hook.d) i = { ...i, y: H > W * 1.1 ? .235 : .12, k: i.k * .8 };      // the big words of the hook stand in its place, so the watermark waits at the top
    const lt = t - i.s, out = i.kind === 'end' ? 1 : clamp((i.d - lt) / .22);
    if (i.kind === 'media') {
      let f = src('item', i, lt); if (f && (i.mix === 'matte' || i.mix === 'green')) f = gl.clear(f, i.mix, i.keyc, i.tol); if (!f) return; const op = i.op ?? 1, v = i.anim === 'none' ? 1 : easeOut(clamp(lt / .28)); ctx.save(); if (MODE[i.mix]) ctx.globalCompositeOperation = MODE[i.mix];
      if (laid(i)) { ctx.globalAlpha = op * Math.min(1, clamp(lt / .15 + .2), out); place(ctx, f, { x: 0, y: 0, w: W, h: H }, {}, 1, 'cover'); ctx.restore(); return; }
      if (i.full) { ctx.globalAlpha = op * (i.anim === 'none' ? 1 : Math.min(v, out)); place(ctx, f, { x: 0, y: 0, w: W, h: H }, {}, 1 + .06 * lt / i.d, p.fit); ctx.restore(); return; }
      const w = i.k * W, h = w * f.h / f.w, x = i.x * W, y = i.y * H; if (i.style) { ctx.globalAlpha = op; ctx.translate(x, y); dress(ctx, i, f, w, h, lt, u, px); ctx.restore(); boxes.push({ id: i.id, x: x - w / 2, y: y - h / 2, w, h }); return; } ctx.globalAlpha = op * Math.min(v, out); ctx.translate(x, y + (1 - v) * 60 * u); ctx.scale(.9 + .1 * v, .9 + .1 * v);
      const see = clear(f.img); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = i.round && !see ? 30 * u * px : 0; ctx.fillStyle = '#000'; if (i.round && !see) { rr(ctx, -w / 2 + 2, -h / 2 + 2, w - 4, h - 4, 28 * u); ctx.fill(); } ctx.shadowColor = 'transparent'; rr(ctx, -w / 2, -h / 2, w, h, i.round ? 28 * u : 0); ctx.clip(); ctx.drawImage(f.img, -w / 2, -h / 2, w, h); ctx.restore();
      boxes.push({ id: i.id, x: x - w / 2, y: y - h / 2, w, h }); return;
    }
    if (i.kind === 'band') {
      const n = i.assets.length, w = W * .94 / n, h = Math.min(H * .2, w * 1.1), x0 = W * .03, y = i.y * H - h / 2; ctx.save();
      i.assets.forEach((a, k) => { const f = src('band', { id: i.id + k, asset: a }, lt), v = easeOut(clamp((lt - k * .12) / .3)); if (!f) return; ctx.save(); ctx.globalAlpha = Math.min(v, out); ctx.fillStyle = '#fff'; rr(ctx, x0 + w * k + 4 * u, y - (1 - v) * 80 * u, w - 8 * u, h, 14 * u); ctx.fill(); place(ctx, f, { x: x0 + w * k + 10 * u, y: y + 6 * u - (1 - v) * 80 * u, w: w - 20 * u, h: h - 12 * u, r: 9 * u }, {}, 1); ctx.restore(); }); ctx.restore(); boxes.push({ id: i.id, x: x0, y, w: W * .94, h }); return;
    }
    const G = GFX[i.kind]; if (!G || G.cam) return; ctx.save(); if (deep && i.behind && !G.full) deep(i); ctx.globalAlpha = G.own ? 1 : out; const s = u * (i.k || 1); if (X) X.file = G.many ? n => i.assets?.[n] ? src('band', { id: i.id + n, asset: i.assets[n] }, lt) : null : null; ctx.translate(G.full ? W / 2 : i.x * W, G.full ? H / 2 : i.y * H); ctx.scale(G.full ? u : s, G.full ? u : s);
    holding(i.hold); const [w, h] = G.draw(ctx, i, lt, i.d, W / u, H / u, i.asset ? src('item', i, lt) : null, X); holding(0); ctx.restore(); if (!G.full) boxes.push({ id: i.id, x: i.x * W - w * s / 2, y: i.y * H - h * s / 2, w: w * s, h: h * s });
  };
  const front = me && !prev && !live.some(i => i.full && !laid(i)); live.filter(i => i.full && !(front && laid(i))).forEach(one);
  if (L.vhs) { ctx.fillStyle = 'rgba(0,0,0,.13)'; for (let y = 0; y < H; y += 6 * u) ctx.fillRect(0, y, W, 2 * u); const y = (t * 140 % (H + 200)) - 100; ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(0, y, W, 60 * u); rich(ctx, 'PLAY', T('JetBrains Mono', 700, 46, '#fff', { sh: SH }), { cx: 105 * u, cy: H * .06, maxW: 600, align: 'left', k: u, px }); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(60 * u, H * .06 - 17 * u); ctx.lineTo(88 * u, H * .06); ctx.lineTo(60 * u, H * .06 + 17 * u); ctx.fill(); }
  if (L.grain) { if (!noise) { noise = mk(256, 256); const c = noise.getContext('2d'), d = c.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 26; } c.putImageData(d, 0, 0); } const k = Math.floor(t * 15), ox = k * 97 % 256, oy = k * 61 % 256; ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = ctx.createPattern(noise, 'repeat'); ctx.translate(-ox * 1.5, -oy * 1.5); ctx.scale(1.5, 1.5); ctx.fillRect(0, 0, W / 1.5 + 256, H / 1.5 + 256); ctx.restore(); }
  if (L.bars) { const b = W > H ? H * .11 : H * .09; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, b); ctx.fillRect(0, H - b, W, b); }
  const h = p.hook, hd = h.d || D, hs = h.cs || HOOKS[h.style] || HOOKS.bold;
  if (!noTitle && h.text.trim() && t >= (h.s || 0) && t < (h.s || 0) + hd) {
    const lt = t - (h.s || 0), q = lt * (h.sp || 1), a = h.anim, op = { cx: (h.x ?? .5) * W, cy: h.y * H, maxW: W * (W > H ? .6 : .88), k: u * (h.k || 1), px, hi: h.color || null, a: hd < D - .1 ? clamp((hd - lt) / .2) : 1 };
    if (a === 'words') Object.assign(op, { show: i => clamp((q - i * .13) / .22), rise: 1 }); else if (a === 'type') op.show = i => q > i * .16 ? 1 : 0; else if (a === 'fade') op.a *= clamp(q / .4); else if (a === 'slide') { const v = easeOut(clamp(q / .4)); op.a *= clamp(v * 2); op.cx -= (1 - v) * W * .7; } else if (a === 'rise') { const v = easeOut(clamp(q / .4)); op.a *= v; op.cy += (1 - v) * 90 * u; }
    ctx.save(); if (a === 'pop') { const v = back((q + ((h.s || 0) ? 0 : .13)) / .32); ctx.translate(op.cx, op.cy); ctx.scale(v, v); ctx.translate(-op.cx, -op.cy); }
    boxes.push({ id: 'hook', ...rich(ctx, h.text, hs, op) }); ctx.restore();
  }
  const depth = i => { const G = GFX[i.kind]; return G?.field ? 0 : G?.dim ? 1 : G?.pop && G.full ? 2 : 3; }, deepest = (a, b) => depth(a) - depth(b);
  const over = () => live.filter(i => GFX[i.kind]?.over).forEach(i => { ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(u, u); holding(i.hold); GFX[i.kind].over(ctx, i, t - i.s, i.d, W / u, H / u, null, X); holding(0); ctx.restore(); }), order = i => GFX[i.kind]?.first ? 0 : 1, late = i => GFX[i.kind]?.last;
  if (mine) { live.filter(i => i.behind && i.kind !== 'end' && !(carded && GFX[i.kind]?.field)).sort(deepest).forEach(one); mine(); over(); live.filter(laid).forEach(one); }
  else if (front) { live.filter(i => i.behind && i.kind !== 'end').sort(deepest).forEach(one); ctx.save(); if (L.lut && gl.looksReady(L.lut)) { const [c, y] = sheet('lut', me); y.filter = flt || 'none'; y.drawImage(me.img, 0, 0); me = gl.look({ img: c, w: me.w, h: me.h }, L.lut, L.lutk ?? .8); } else if (flt) ctx.filter = flt; if (L.bars) { const b = W > H ? H * .11 : H * .09; ctx.beginPath(); ctx.rect(0, b, W, H - b * 2); ctx.clip(); } place(ctx, me, R, cl, z, fit, 1); ctx.restore(); over(); live.filter(laid).forEach(one); } else { live.filter(i => i.behind && !i.full && i.kind !== 'end').forEach(one); over(); }
  live.filter(i => !i.full && !i.behind && i.kind !== 'end' && !late(i)).sort((a, b) => order(a) - order(b)).forEach(one);
  const s = p.subs, cap = s.on && caption(p, t, o.rev), build = s.mode === 'build';
  if (cap && !solo && !live.some(i => i.kind === 'end')) { let st = s.cs || SUBS[s.style] || SUBS.plain, act = 0; if (cap.ws.some(w => w.k)) st = { ...st, hi: st.hi || { c: st.box && /^#f/i.test(st.box[0]) ? '#c2280f' : (!st.act?.bg && st.act?.c) || '#ffd23f' } }; cap.ws.forEach((w, i) => { if (t >= w.a) act = i; });
    const cy = (cap.ws[0].y ?? s.y) * H, cx = (cap.ws[0].x ?? s.x ?? .5) * W, v = st.pop ? .82 + .18 * back((t - cap.a) / .14) : 1, en = st.in ? clamp((t - cap.a) / .15) : 1; ctx.save(); ctx.translate(cx, cy); ctx.scale(v, v); ctx.translate(-cx, -cy);
    boxes.push({ id: 'subs', ...rich(ctx, cap.ws.map(w => { const q = w.t.replace(/\*/g, ''); return w.k && q ? `*${q}*` : q; }).join(' '), st, { cx, cy: cy + (st.in === 'rise' ? (1 - easeOut(en)) * 46 * u : 0), a: st.in ? en : 1, maxW: W * (W > H ? .7 : .84), k: u * (s.k || 1), px, active: cap.ws.length > 1 || st.act ? act : null, hi: s.color ? (st.act?.bg || st.box && /^#f/i.test(st.box[0]) ? s.color : lift(s.color)) : null, ...(build ? { show: i => t >= cap.ws[i]?.a ? clamp((t - cap.ws[i].a) / .12 + .35) : 0, rise: 1 } : {}) }) }); ctx.restore(); }
  live.filter(i => i.kind === 'end').forEach(one); live.filter(late).forEach(one);
  if (apart && g.i && g.c.tr && POPIN[g.c.tr] && !o.nested) {      // from the finished picture of the photo before
    const v = clamp((t - g.s) / POPIN[g.c.tr]); if (v < 1) { const key = [p.id, g.c.id, o.rev, ctx.canvas.width, ctx.canvas.height].join('|'); if (snapped.key !== key) { const c = snapped.c ||= mk(1, 1); if (c.width !== ctx.canvas.width || c.height !== ctx.canvas.height) { c.width = ctx.canvas.width; c.height = ctx.canvas.height; } const x = c.getContext('2d'); x.setTransform(base0); render(x, W, H, p, g.s - .001, src, { ...o, segs: sg, nested: 1 }); snapped.key = key; } popCut(ctx, g.c.tr, v, snapped.c, W, H, u, g.c.pop.g || '#e8552d', base0); }
  }
  if (L.prog && D) { ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(0, H - 12 * u, W, 12 * u); ctx.fillStyle = L.progc || '#ffd23f'; ctx.fillRect(0, H - 12 * u, W * t / D, 12 * u); }
  ctx.restore(); return boxes;
}
