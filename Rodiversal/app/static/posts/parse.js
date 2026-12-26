// Turns ChatGPT's caption and blog files into labelled parts. No page code in here, so it can be tested alone.
export const PARTS = {
  facebook: ['Facebook caption', 0, 63206], instagram: ['Instagram caption', 0, 2200], google: ['Google My Business caption', 0, 1500], linkedin: ['LinkedIn post', 0, 3000], x: ['X post', 0, 280], tiktok: ['TikTok caption', 0, 2200], threads: ['Threads post', 0, 500], pinterest: ['Pinterest description', 0, 500], youtube: ['YouTube description', 0, 5000], alt: ['Photo alt text', 0],
  title: ['Blog title', 1], metaTitle: ['Meta title', 1, 60], metaDesc: ['Meta description', 1, 160], fbTitle: ['Facebook meta title', 1, 60], fbDesc: ['Facebook meta description', 1, 200], slug: ['URL slug', 1], excerpt: ['Excerpt', 1], keywords: ['Keywords', 1], blogAlt: ['Blog photo alt text', 1], body: ['Blog body', 1],
};
const C = '( caption| post| copy| text| description| update)?';
const LABELS = [
  ['fbTitle', /^(facebook|fb|og|open graph|social)( share)? (meta )?title$/], ['fbDesc', /^(facebook|fb|og|open graph|social)( share)? (meta )?description$/],
  ['facebook', RegExp(`^(facebook|fb)${C}$`)], ['instagram', RegExp(`^(instagram|ig|insta)${C}$`)], ['google', RegExp(`^(google business( profile)?|google my business|gbp|gmb)${C}$`)], ['linkedin', RegExp(`^linkedin${C}$`)], ['x', /^(x (caption|post|copy)|(x )?twitter( caption| post| copy)?)$/], ['tiktok', RegExp(`^tiktok${C}$`)], ['threads', RegExp(`^threads${C}$`)], ['pinterest', RegExp(`^pinterest${C}$`)], ['youtube', RegExp(`^youtube${C}$`)],
  ['blogAlt', /^(blog|featured|hero)( photo| image| picture)? alt text$/], ['alt', /^((photo|image|picture|graphic|social)s? )?alt text$/],
  ['metaTitle', /^(meta|seo)( page)? title$/], ['metaDesc', /^(meta|seo)( page)? description$/], ['title', /^((blog|post|article|page)( post)? title|title|h1)$/], ['slug', /^((url|seo|blog|post|page) )?(slug|url)$/], ['excerpt', /^((blog|post) )?(excerpt|summary)$/], ['keywords', /^((focus|seo|primary|target|meta) )?(keyword|keyphrase|tag)s?$/], ['body', /^(blog|article|post)( post)? (body|content|copy)$|^(full )?(blog|article)( post)?$/],
  ['topic', /^(live )?(calendar )?topic$/], ['notes', /^(review only|review|internal( review)?( notes?)?|editorial notes?|production notes?|review notes?|sources?|references|(built in )?image (generation )?prompts?|built in image generation prompts?)$/],
];
const norm = s => s.replace(/[*_#`]+/g, '').replace(/[-–—/]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
const find = s => { const n = norm(s); return n.length < 60 && LABELS.find(l => l[1].test(n))?.[0]; };
/** Is this line a label? Gives {key, rest, strong}. */
function label(line) {
  const t = line.trim(); if (!t || t.length > 4000 || /^[-*+]\s/.test(t)) return null;
  const whole = find(t.replace(/[:：]\s*\**$/, '')); if (whole) return { key: whole, rest: '', strong: /^#|^\*\*|:\**$/.test(t) || norm(t).includes(' ') };
  const m = t.match(/^(?:#{1,6}\s*)?\**([^:：]{1,45}?)\**\s*[:：]\**\s*(.*)$/); let k = m && find(m[1]); if (k) return { key: k, rest: m[2].trim(), strong: true };
  const d = t.match(/^(?:#{1,6}\s*)?\**(review only|editorial notes?|internal notes?)\**\s*[-–—(]\s*(.*)$/i); return d ? { key: 'notes', rest: d[2], strong: true } : null;
}
const MON = 'january,february,march,april,may,june,july,august,september,october,november,december'.split(',');
export function findDate(s) {
  let m = s.match(/(20\d\d)[-_.](\d{1,2})[-_.](\d{1,2})(?!\d)/); if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = s.match(/\b([a-z]{3,9})\.? (\d{1,2})(?:st|nd|rd|th)?,? (20\d\d)\b/i); if (m) { const i = MON.findIndex(x => x.startsWith(m[1].toLowerCase())); if (i >= 0) return `${m[3]}-${String(i + 1).padStart(2, '0')}-${m[2].padStart(2, '0')}`; } return '';
}
export const tidy = s => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/__(.+?)__/g, '$1').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, (m, t, u) => t === u || u.includes(t) ? u : `${t}: ${u}`).replace(/\\([#*_[\]()])/g, '$1').replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim();

export function parse(text, name = '') {
  const L = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n'), out = {}, notes = []; let cur = null, topic = '', intro = [], one = false;
  const isBlog = /blog|article/i.test(name) || L.some(l => /^\**\s*(meta|seo) title/i.test(l)) || (L.some(l => /^# \S/.test(l)) && L.filter(l => /^## \S/.test(l)).length > 1);
  const push = s => { if (cur === 'notes') notes.push(s); else if (cur) (out[cur] ||= []).push(s); else intro.push(s); };
  for (let i = 0; i < L.length; i++) {
    const line = L[i], lb = label(line), hr = /^\s*([-*_])(\s*\1){2,}\s*$/.test(line);
    if (cur === 'body') {   // inside a blog, only an unmistakable label ends it, so its own headings are safe
      if (hr) { const n = L.slice(i + 1).find(x => x.trim()), q = n && label(n); if (!n || (q && q.strong)) cur = null; else push(line); continue; }
      else if (lb && lb.strong && !/^#/.test(line.trim()) && (lb.rest || lb.key === 'notes' || /caption|post/i.test(line)) && lb.key !== 'body' && !(lb.key === 'title') && L[i - 1]?.trim() === '') { cur = null; }
      else { push(line); continue; }
    }
    if (cur === 'notes' && !(lb && lb.key !== 'notes' && lb.key !== 'title' && lb.key !== 'topic' && lb.strong && L[i - 1]?.trim() === '' && !out[lb.key])) { push(line); continue; }
    if (hr) { if (one) cur = null; continue; }
    if (lb) { if (lb.key === 'topic') { topic = lb.rest; continue; } if (lb.key === 'notes') { cur = 'notes'; push(line); continue; } if (out[lb.key]?.some(x => x.trim())) { push(line); continue; } cur = lb.key; one = !!lb.rest && ['title', 'metaTitle', 'metaDesc', 'fbTitle', 'fbDesc', 'slug', 'keywords', 'alt', 'blogAlt'].includes(cur); out[cur] = lb.rest ? [lb.rest] : []; continue; }
    if (isBlog && /^#{1,6} \S/.test(line) && (!cur || one || !PARTS[cur]?.[1] || cur !== 'body')) { cur = 'body'; one = false; push(line); continue; }
    if (isBlog && !cur && line.trim() && !out.body && (out.title || out.metaTitle || out.metaDesc || out.slug)) { cur = 'body'; one = false; push(line); continue; }
    if (one && !line.trim()) { cur = null; one = false; continue; }
    push(line);
  }
  if (isBlog && !out.body && intro.join('').length > 400) { out.body = intro; intro = []; }
  const r = {}; for (const [k, v] of Object.entries(out)) { const t = v.join('\n').trim(); if (t) r[k] = t; }
  if (r.body) { const m = r.body.match(/^# +(.+?)\s*#*(?:\n|$)/); if (m) { r.title ||= m[1]; r.body = r.body.slice(m[0].length).trim(); } r.body = r.body.replace(/\n+\s*([-*_])(\s*\1){2,}\s*$/, '').trim(); }
  for (const k in r) if (k !== 'body') r[k] = tidy(r[k]); if (r.slug) r.slug = r.slug.replace(/^`|`$/g, '');
  if (isBlog && r.alt && !r.blogAlt && !r.facebook) { r.blogAlt = r.alt; delete r.alt; }
  return { parts: r, notes: notes.join('\n').trim(), topic: tidy(topic), date: findDate(name) || findDate(L.slice(0, 8).join(' ')), blog: isBlog };
}
const flat = s => ' ' + s.toLowerCase().replace(/\.[a-z]{2,8}$/, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
/** Does a file belong to this project? With no words given, every file in its folder does. */
export function mine(path, words) { const ws = (words || '').split(',').map(flat).filter(w => w.trim()); if (!ws.length) return true; const s = flat(path); return ws.some(w => s.includes(w) || (w.trim().length > 4 && s.replace(/ /g, '').includes(w.replace(/ /g, '')))); }
export function nameTopic(path, words) { let s = path.split('/').pop().replace(/\.\w+$/, '').replace(/20\d\d[-_.]\d{1,2}[-_.]\d{1,2}/, ''); for (const w of (words || '').split(',').map(w => w.trim()).sort((a, b) => b.length - a.length)) if (w) s = s.replace(RegExp(`(^|[^a-z0-9])${w.split(/\s+/).map(x => x.replace(/[^\w]/g, '\\$&')).join('[^a-z0-9]*')}(?=[^a-z0-9]|$)`, 'i'), ' '); return s.replace(/[_-]+/g, ' ').replace(/\b(and review|captions?|review|blogs?|current|social|posts?|final|v\d+)\b/gi, '').replace(/\band\s*$/i, '').replace(/\s+/g, ' ').trim(); }
/** The project's files become one set for each date. */
export function group(files, words = '') {
  const sets = [], other = [];
  for (const f of files) {
    const p = parse(f.text, f.path.split('/').pop()), keys = Object.keys(p.parts); if (!keys.length) { other.push(f); continue; }
    let s = sets.find(s => s.date === p.date && !keys.some(k => s.parts[k])); if (!s) sets.push(s = { date: p.date, topic: '', parts: {}, notes: [], files: [], at: 0 });
    Object.assign(s.parts, p.parts); s.topic ||= p.topic || nameTopic(f.path, words); if (p.notes) s.notes.push([f.path, p.notes]); s.files.push(f); s.at = Math.max(s.at, f.at);
  }
  return { sets: sets.sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.at - a.at), other };
}
