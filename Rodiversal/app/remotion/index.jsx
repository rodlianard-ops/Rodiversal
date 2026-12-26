import React from 'react';
import { AbsoluteFill, Composition, Sequence, continueRender, delayRender, interpolate, registerRoot, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

const FONTS = [['Inter', 'inter', '800'], ['Inter', 'inter', '500'], ['Anton', 'anton', '400'], ['JetBrains Mono', 'jetbrains-mono', '700'], ['Poppins', 'poppins', '800'], ['Oswald', 'oswald', '700'], ['Playfair Display', 'playfair-display', '700']];
if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  Promise.all(FONTS.flatMap(([f, k, w]) => [['latin', 'U+0000-02BA,U+2000-206F,U+2122'], ['latin-ext', 'U+0100-02BA,U+1E00-1EFF,U+20A0-20C0']].map(([s, r]) => new FontFace(f, `url(${staticFile(`${k}-${s}-${w}-normal.woff2`)})`, { weight: w, unicodeRange: r }).load().then(x => document.fonts.add(x))))).then(() => continueRender(h)).catch(() => continueRender(h));
}
const ink = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) > 150 ? '#141414' : '#ffffff'; };
const THEMES = {
  swiss: { f: 'Inter', w: 800, k: 1, ls: '-0.04em', lh: 1.02, ink: () => '#111111', hi: a => a, align: 'left', move: 'mask' },
  slam: { f: 'Anton', w: 400, k: 1.42, up: 1, lh: 1.1, ink: (a, i) => i % 2 ? '#141414' : ink(a), hi: (a, i) => i % 2 ? a : ink(a) === '#ffffff' ? '#ffe45c' : '#ffffff', align: 'center', move: 'slam' },
  terminal: { f: 'JetBrains Mono', w: 700, k: .72, lh: 1.35, ink: () => '#ececec', hi: a => a, align: 'left', move: 'type' },
  cards: { f: 'Poppins', w: 800, k: .84, lh: 1.14, ink: () => '#1b1b1b', hi: a => a, align: 'center', move: 'pop' },
  blueprint: { f: 'Oswald', w: 700, k: 1.05, up: 1, lh: 1.16, ink: () => '#ffffff', hi: () => '#ffd23f', align: 'center', move: 'rise' },
  quiet: { f: 'Playfair Display', w: 700, k: .95, lh: 1.14, ink: () => '#f7f1e6', hi: a => a, align: 'center', move: 'fade' },
};
const parse = s => { let on = false; return s.split(/\s+/).filter(Boolean).map(r => { const p = r.split('*'), h = on || (p.length > 1 && p[0] === ''); if ((p.length - 1) % 2) on = !on; return { t: p.join(''), h }; }).filter(w => w.t); };

const Words = ({ text, th, accent, i, size, delay = 0, times }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), ws = parse(text); let chars = 0;
  return <div style={{ fontFamily: `"${th.f}"`, fontWeight: th.w, fontSize: size, lineHeight: th.lh, letterSpacing: th.ls, textAlign: th.align, textTransform: th.up ? 'uppercase' : 'none', color: th.ink(accent, i), overflowWrap: 'anywhere' }}>
    {ws.map((w, n) => {
      const st = times?.[n] != null ? Math.max(0, times[n] * fps - 2) : delay + n * (th.move === 'fade' ? 4 : 2.6), s = spring({ frame: f - st, fps, config: { damping: th.move === 'pop' || th.move === 'slam' ? 12 : 20, stiffness: 170 } }), o = interpolate(f - st, [0, th.move === 'fade' ? 14 : 4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      const col = w.h ? th.hi(accent, i) : undefined; let x = { opacity: o }, t = w.t;
      if (th.move === 'mask') x = { transform: `translateY(${(1 - s) * 110}%)` }; if (th.move === 'slam') x = { opacity: o, transform: `scale(${2 - s})` }; if (th.move === 'pop') x = { opacity: o, transform: `scale(${s})` }; if (th.move === 'rise') x = { opacity: o, transform: `translateY(${(1 - s) * 60}px)` };
      if (th.move === 'type') { const c0 = times?.[n] != null ? Math.floor((f - st) * 1.6) : Math.floor((f - delay) * .9) - chars; chars += t.length + 1; t = w.t.slice(0, Math.max(0, c0)); x = {}; }
      return <span key={n} style={{ display: 'inline-block', overflow: th.move === 'mask' ? 'hidden' : 'visible', verticalAlign: 'top', marginRight: '.26em', paddingBottom: th.move === 'mask' ? '.08em' : 0 }}><span style={{ display: 'inline-block', color: col, ...x }}>{t || '\u200b'}</span></span>;
    })}</div>;
};
const fit = (text, W, H, k) => { const n = text.replace(/\*/g, '').length, long = Math.max(...text.replace(/\*/g, '').split(/\s+/).map(w => w.length), 1), u = Math.min(W, H); return Math.min(u * (n < 14 ? .17 : n < 34 ? .125 : n < 70 ? .095 : n < 130 ? .072 : .056) * k, W * .82 / (long * .66)); };

const Scene = ({ s, i, theme, accent }) => {
  const f = useCurrentFrame(), { fps, width: W, height: H, durationInFrames: D } = useVideoConfig(), th = THEMES[theme] || THEMES.swiss, u = Math.min(W, H) / 1080, c = th.ink(accent, i), hi = th.hi(accent, i), P = 90 * u;
  const base = { fontFamily: `"${th.f}"`, fontWeight: th.w, color: c, textTransform: th.up ? 'uppercase' : 'none', letterSpacing: th.ls, lineHeight: th.lh };
  let body;
  if (s.kind === 'count') { const v = interpolate(f, [4, Math.min(D * .6, fps * 1.3)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: x => 1 - (1 - x) ** 3 }), m = s.text.match(/^(\D*)([\d,.]+)(.*)$/), num = m ? parseFloat(m[2].replace(/,/g, '')) : 0, dp = m ? (m[2].split('.')[1] || '').length : 0; const txt = m ? m[1] + (num * v).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp }) + m[3] : s.text;
    body = <div style={{ textAlign: th.align }}><div style={{ ...base, color: hi, fontSize: Math.min(330 * u, W * (['cards', 'terminal'].includes(theme) ? .62 : .8) / Math.max(2, s.text.length) / .6), lineHeight: 1.05, fontVariantNumeric: 'tabular-nums' }}>{txt}</div><Words text={s.sub || ''} {...{ th, accent, i }} size={74 * u * th.k} delay={fps * .5} /></div>; }
  else if (s.kind === 'list') body = <div><Words text={s.text} {...{ th, accent, i }} size={fit(s.text, W, H, th.k) * .78} /><div style={{ marginTop: 46 * u, display: 'grid', gap: 26 * u }}>{s.items.map((x, n) => { const d = fps * .5 + n * Math.min(fps * .55, (D - fps * 1.2) / s.items.length), v = spring({ frame: f - d, fps, config: { damping: 18 } }); return <div key={n} style={{ display: 'flex', gap: 28 * u, alignItems: 'center', opacity: v, transform: `translateX(${(1 - v) * -90 * u}px)` }}><div style={{ width: 62 * u, height: 62 * u, borderRadius: theme === 'cards' ? 99 : 8 * u, background: hi, flex: 'none', display: 'grid', placeItems: 'center' }}><svg width={38 * u} viewBox="0 0 24 24" fill="none" stroke={ink(hi[0] === '#' ? hi : '#ffffff')} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 13l5 5L20 6" strokeDasharray="26" strokeDashoffset={26 * (1 - interpolate(f - d, [5, 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }))} /></svg></div><div style={{ ...base, fontSize: 56 * u * Math.min(1.1, th.k), lineHeight: 1.2 }}>{x.replace(/\*/g, '')}</div></div>; })}</div></div>;
  else if (s.kind === 'versus') body = <div style={{ display: 'flex', flexDirection: W > H ? 'row' : 'column', gap: 36 * u, alignItems: 'stretch', justifyContent: 'center', position: 'relative' }}>{[s.a, s.b].map((x, n) => { const v = spring({ frame: f - n * 7, fps, config: { damping: 15 } }), bg = n ? c : hi; return <div key={n} style={{ ...base, flex: 1, background: bg, color: ink(bg), padding: `${80 * u}px ${40 * u}px`, borderRadius: 26 * u, textAlign: 'center', fontSize: Math.min(110 * u * th.k, W * .7 / Math.max(5, x.length) / .6), transform: `translateX(${(1 - v) * (n ? 1 : -1) * W}px)` }}>{x}</div>; })}</div>;
  else body = <Words text={s.text} times={s.times} {...{ th, accent, i }} size={fit(s.text, W, H, th.k)} />;
  const out = interpolate(f, [D - 6, D - 1], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (theme === 'cards') { const v = spring({ frame: f, fps, config: { damping: 13 } }); body = <div style={{ background: '#fffdf8', borderRadius: 48 * u, padding: `${100 * u}px ${70 * u}px`, boxShadow: `0 ${30 * u}px ${80 * u}px rgba(0,0,0,.28)`, transform: `translateY(${(1 - v) * H * .6 - (1 - out) * 80}px) rotate(${(i % 2 ? 2 : -2) + (1 - v) * 14}deg)` }}>{body}</div>; }
  if (theme === 'terminal') body = <div style={{ background: '#1c1d21', borderRadius: 26 * u, border: `${2 * u}px solid #3a3b41`, overflow: 'hidden' }}><div style={{ height: 74 * u, background: '#2a2b30', display: 'flex', gap: 16 * u, alignItems: 'center', padding: `0 ${30 * u}px` }}>{['#f2655a', '#f3bd4e', '#5fc454'].map(x => <div key={x} style={{ width: 22 * u, height: 22 * u, borderRadius: 99, background: x }} />)}</div><div style={{ padding: 56 * u, minHeight: 380 * u }}>{body}<div style={{ width: 26 * u, height: 52 * u, marginTop: 20 * u, background: accent, opacity: f % 20 < 11 ? 1 : 0 }} /></div></div>;
  return <AbsoluteFill style={{ justifyContent: 'center', padding: P, opacity: ['cards', 'slam'].includes(theme) ? 1 : out }}>{body}</AbsoluteFill>;
};
const Back = ({ theme, accent, scenes }) => {
  const f = useCurrentFrame(), { width: W, height: H, durationInFrames: D, fps } = useVideoConfig(), u = Math.min(W, H) / 1080; let i = 0; scenes.forEach((s, n) => { if (f >= s.from) i = n; }); const l = f - scenes[i].from, v = spring({ frame: l, fps, config: { damping: 18 } });
  if (theme === 'slam') return <AbsoluteFill style={{ background: i % 2 ? '#f4f2ec' : accent }}><AbsoluteFill style={{ background: i % 2 ? accent : '#f4f2ec', transform: `translateY(${v * 100}%)`, opacity: i ? 1 : 0 }} /></AbsoluteFill>;
  if (theme === 'swiss') { const S = 150 * u, q = [[1, 0], [1, 1], [0, 1], [0, 0]], a = q[(i + 3) % 4], b = q[i % 4], x = a[0] + (b[0] - a[0]) * v, y = a[1] + (b[1] - a[1]) * v; return <AbsoluteFill style={{ background: '#ffffff' }}><div style={{ position: 'absolute', width: S, height: S, background: accent, left: 90 * u + x * (W - S - 180 * u), top: 90 * u + y * (H - S - 180 * u) }} /></AbsoluteFill>; }
  if (theme === 'terminal') return <AbsoluteFill style={{ background: '#101114' }} />;
  if (theme === 'cards') return <AbsoluteFill style={{ background: accent }}>{[0, 1, 2, 3, 4].map(n => <div key={n} style={{ position: 'absolute', width: 420 * u, height: 420 * u, borderRadius: 999, background: 'rgba(255,255,255,.16)', left: ((n * .27 + f / fps * .03) % 1.3 - .2) * W, top: ((n * .37) % 1) * H - 100 * u }} />)}</AbsoluteFill>;
  if (theme === 'quiet') return <AbsoluteFill style={{ background: `radial-gradient(circle at ${40 + 20 * f / D}% ${30 + 20 * f / D}%, #3d3428, #17140f 70%)` }} />;
  const g = 90 * u, draw = interpolate(f, [0, fps * 2.2], [1, 0], { extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ background: '#1d4f8f', backgroundImage: `linear-gradient(rgba(255,255,255,.12) ${2 * u}px, transparent 0), linear-gradient(90deg, rgba(255,255,255,.12) ${2 * u}px, transparent 0)`, backgroundSize: `${g}px ${g}px` }}><svg viewBox="0 0 1000 640" style={{ position: 'absolute', bottom: 70 * u, left: W / 2 - 430 * u, width: 860 * u, opacity: .5 }} fill="none" stroke="#fff" strokeWidth="6" pathLength="1">{['M40 330L500 60L960 330', 'M130 290V600H870V290', 'M420 600V420H580V600', 'M220 400H330V500H220Z', 'M670 400H780V500H670Z', 'M700 176V90H770V217'].map(d => <path key={d} d={d} pathLength="1" strokeDasharray="1" strokeDashoffset={draw} />)}</svg></AbsoluteFill>;
};
const Film = ({ scenes, theme, accent }) => <AbsoluteFill><Back {...{ theme, accent, scenes }} />{scenes.map((s, i) => <Sequence key={i} from={s.from} durationInFrames={s.len}><Scene {...{ s, i, theme, accent }} /></Sequence>)}</AbsoluteFill>;
const demo = { theme: 'swiss', accent: '#e3121b', width: 1080, height: 1920, scenes: [{ kind: 'text', text: 'Hello', from: 0, len: 60 }] };
registerRoot(() => <Composition id="Film" component={Film} fps={30} width={1080} height={1920} durationInFrames={60} defaultProps={demo} calculateMetadata={({ props }) => ({ width: props.width, height: props.height, durationInFrames: Math.max(1, ...props.scenes.map(s => s.from + s.len)) })} />);
