// The box at the top of the home page: one request makes the whole video.
const box = document.querySelector('#all'), $ = s => box.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const api = async (p, b) => { let r; try { r = await fetch('/api/' + p, b === undefined ? {} : { method: 'POST', body: b instanceof Blob ? b : JSON.stringify(b) }); } catch { throw Error('Rodiversal has been closed. Open it again with the ROD icon, then reload this page.'); } const j = await r.json(); if (!r.ok) throw Error(j.error || 'Something went wrong.'); return j; };
const VOICES = { af_heart: 'Heart, warm woman', af_bella: 'Bella, lively woman', af_nicole: 'Nicole, very soft woman', am_michael: 'Michael, calm man', am_fenrir: 'Fenrir, strong man', am_puck: 'Puck, young man', bf_emma: 'Emma, British woman', bm_george: 'George, British man' };
const LENS = { 15: '15 seconds', 20: '20 seconds', 30: '30 seconds', 45: '45 seconds', 60: '1 minute', 90: '1 and a half minutes' }, SHAPES = { '9:16': 'Tall, for TikTok and Reels', '4:5': 'Instagram post', '1:1': 'Square', '16:9': 'Wide, for YouTube' };
const keep = v => { try { return v ? localStorage.setItem('whole', JSON.stringify(v)) : JSON.parse(localStorage.getItem('whole')) || {}; } catch { return {}; } };
const MAIN = ['auto', 'flat', 'three', 'real'];
/** Every part can be switched off before it starts. The names are the ones in whole.py. */
const PARTS = { 'Editing': { words: 'Words in the scenes', subs: 'Subtitles', cuts: 'Moving cuts', camera: 'Camera moves', trim: 'Cut my pauses', sounds: 'Sound effects', bar: 'Progress bar', ending: 'Closing line', check: 'Last check' }, 'Graphics': { lists: 'Checklists', numbers: 'Big numbers', charts: 'Charts', icons: 'Icons', chats: 'Chats and phones', arrows: 'Arrows and circles', compare: 'Comparisons' }, 'Extra helpers': { lemo: 'Lemo-Opuscar', onetake: 'OneTake' } };
const EXTRA = PARTS['Extra helpers'], isOn = k => o.on[k] ?? k !== 'onetake', has = k => !(k in EXTRA) || !!S.helpers?.[k];
let o = { q: '', secs: '30', shape: '9:16', look: 'auto', voice: 'af_heart', brand: '', music: '', ...keep() }, files = [], assets = [], brands = [], S = {}, msg = '', who = null, open = false, sending = 0, shown = '', timer = 0, hidden = 0, rec = null, wait = 0, sure = 0, heard = ''; o.on = { ...o.on };
const put = () => keep({ ...o, files: files.map(f => f.id), hidden }), scenesFor = () => Math.max(2, Math.round(+o.secs / 5.5));
/** The first scene sets the look. After that, three are designed at the same time. 3D takes longer to draw. */
const howLong = () => { const n = 1 + Math.ceil((scenesFor() - 1) / 3); const k = ['three', 'real', 'clay', 'launch', 'neon'].includes(o.look) ? 1.5 : 1; return `${Math.round((n * 5 + 3) * k)} to ${Math.round((n * 9 + 6) * k)} minutes`; };
const looks = () => ({ ...S.looks, ...(isOn('lemo') ? S.films : {}) }), pic = k => k.startsWith('lemo:') ? '/api/whole/poster?k=' + k.slice(5) : `/looks/${k.replace(':', '-')}.jpg`;
const card = (k, n) => `<button role="radio" aria-checked="${o.look === k}" class="${o.look === k ? 'on' : ''}" data-w="look" data-id="${esc(k)}">${k === 'auto' ? '<i><svg viewBox="0 0 24 24"><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/></svg></i>' : `<img src="${esc(pic(k))}" alt="" loading="lazy">`}${esc(n)}</button>`;
function styles() {
  const all = looks(); if (S.looks && !all[o.look]) o.look = 'auto'; const show = MAIN.includes(o.look) ? MAIN : [...MAIN, o.look], n = Object.keys(all).length - 1;
  return `<p class="h" id="sl">Animation style. Every scene keeps the one you pick.</p><div class="sty" role="radiogroup" aria-labelledby="sl">${show.map(k => card(k, all[k] || k)).join('')}<button data-w="more"><i class="n">${n}</i>See all ${n} styles</button></div><p class="mad">${S.made?.[o.look] ? `Made with ${esc(S.made[o.look])}.` : o.look === 'auto' ? 'One style that fits your idea, for the whole video.' : 'Made with HyperFrames and Lemo-Opuscar.'}</p>`;
}
const parts = () => Object.entries(PARTS).map(([t, l]) => `<p class="h">${t}</p><div class="tg">${Object.entries(l).map(([k, n]) => `<button role="switch" aria-checked="${has(k) && isOn(k)}" data-w="on" data-id="${k}" ${has(k) ? '' : 'disabled'}><i></i>${n}</button>`).join('')}${l.lemo ? `<small>${has('lemo') && has('onetake') ? '' : 'A grey one is not on this computer yet. Your Claude or ChatGPT app can set it up from the Rodiversal page on GitHub. '}Lemo-Opuscar is fine for business videos. OneTake is free for personal videos only, so leave it off for a business.</small>` : ''}</div>`).join('');
/** Every style with a picture, and a search. */
function browse() {
  document.querySelector('#pk')?.remove(); const d = document.createElement('dialog'); d.id = 'pk'; d.className = 'sp'; d.innerHTML = '<h2>Animation styles</h2><p>Click one. Every scene of the video keeps it.</p><input type="text" id="pq" placeholder="Search, like paper or 3D" aria-label="Search styles"><div class="grid"></div><div class="r"><button class="dk" data-x="1">Close</button></div>'; document.body.append(d);
  const list = () => { const q = d.querySelector('#pq').value.toLowerCase().split(/\s+/).filter(Boolean), l = Object.entries(looks()).filter(([k, n]) => k !== 'auto' && q.every(w => `${n} ${S.kinds?.[k] || ''}`.toLowerCase().includes(w))); d.querySelector('.grid').innerHTML = l.map(([k, n]) => `<button data-a="${esc(k)}" class="${o.look === k ? 'on' : ''}"><img src="${esc(pic(k))}" alt="" loading="lazy"><span>${esc(n)}</span></button>`).join('') || '<p>Nothing found.</p>'; };
  d.oninput = list; d.onclick = e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); if (b.dataset.a) { o.look = b.dataset.a; put(); } d.close(); }; d.onclose = () => { d.remove(); form(); $('.sty .on')?.focus(); }; list(); d.showModal();
}
const sel = (k, name, l) => `<label>${name}<select data-k="${k}">${Object.entries(l).map(([v, n]) => `<option value="${esc(v)}" ${String(o[k]) === v ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
const isSong = a => a.kind === 'audio';

/** Speak instead of typing. The words are added to the box, so they can be fixed before anything starts. */
const mic = () => !navigator.mediaDevices?.getUserMedia ? '' : `<button class="mic ${rec ? 'on' : ''}" data-w="mic" ${wait ? 'disabled' : ''}>${rec ? '<i></i><span id="mt">Stop</span>' : `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg><span>${wait ? 'Writing it down' : sure ? 'Get it' : 'Speak'}</span>`}</button>`;
const mics = () => { const e = $('.mic'); if (e) { const f = document.activeElement === e; e.outerHTML = mic(); if (f) $('.mic').focus(); } };
/** What the microphone says stands right under the words, not at the end of the form. */
const tellMic = t => { heard = t || ''; const e = $('#ms'); if (e) { e.textContent = heard; e.hidden = !heard; } };
async function hear() {
  if (rec) return rec.stop(); if (wait) return;
  if (!S.ears && !sure) { sure = 1; mics(); return tellMic('Speaking needs a free listening tool, once. It is about 480 MB and stays on this computer. Press Get it, then speak.'); }
  let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch { return tellMic('I can\'t hear a microphone. Plug one in, or allow it with the icon next to the address at the top.'); }
  if (rec) return s.getTracks().forEach(t => t.stop());
  const m = new MediaRecorder(s), part = [], t0 = Date.now(); rec = m; m.ondataavailable = e => part.push(e.data); const over = new Promise(r => { m.onstop = r; }); m.start(1000); api('dictate/ready', {}).catch(() => {}); mics(); tellMic('I\'m listening. Say your idea, then press Stop.');
  const tick = setInterval(() => { const n = Math.floor((Date.now() - t0) / 1000), e = $('#mt'); if (e) e.textContent = `Stop, ${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; if (n >= 300 && m.state === 'recording') m.stop(); }, 500);
  await over; clearInterval(tick); s.getTracks().forEach(t => t.stop()); rec = null; wait = 1; sure = 0; mics(); tellMic('Writing down what you said');
  try { const r = await task(await api('dictate', new Blob(part, { type: m.mimeType })), tellMic); S.ears = true; const had = o.q.trimEnd(); o.q = `${had}${had && !/[.!?,:;]$/.test(had) ? '.' : ''} ${r.text}`.trim().slice(0, 8000); put(); const q = $('#wq'); if (q) { q.value = o.q; q.scrollTop = q.scrollHeight; } tellMic('Check the words. You can speak again to add more.'); } catch (e) { tellMic(e.message); } finally { wait = 0; if (msg.startsWith('Press Stop') || msg.startsWith('One moment')) say(''); mics(); }
}

function form() {
  const songs = assets.filter(a => isSong(a) && !a.pack && !a.tts && !['sfx', 'voice'].includes(a.tag) && a.shelf !== 'sfx').slice(0, 60), song = assets.find(a => a.id === o.music);
  if (song && !songs.includes(song)) songs.unshift(song); if (o.brand && !brands.some(b => b.id === o.brand)) o.brand = '';
  box.innerHTML = `<h1>One Hit Creator</h1><p>One idea in, a whole video out. Say what you're thinking, and ${esc(S.brain || 'Claude')} writes the script, records the voice, animates every scene, and does the cuts, sounds and subtitles.</p>
  <div class="say"><textarea id="wq" rows="4" maxlength="8000" aria-label="What the video is about" placeholder="Show people why an old roof can still be saved. Make it feel like a small movie, funny at the start, and end with: book a free roof check.">${esc(o.q)}</textarea>${mic()}</div><p id="ms" role="status" ${heard ? '' : 'hidden'}>${esc(heard)}</p>
  <div class="adds">${files.map(a => `<figure title="${esc(a.name)}">${isSong(a) ? '<div class="snd">Music</div>' : `<img src="/media/${a.id}/thumb.jpg" alt="">`}<span>${esc(a.name)}</span><button data-w="drop" data-id="${a.id}" aria-label="Take ${esc(a.name)} out">x</button></figure>`).join('')}<button data-w="add" ${sending ? 'disabled' : ''}>Add files</button><button data-w="pick">Pick from my assets</button><small>${files.length ? 'These go into the video.' : 'A video of you talking, photos, clips or your logo. Add nothing, and everything is made from scratch.'}</small></div>
  <div class="opt">${sel('secs', 'Length', LENS)}${sel('shape', 'Shape', SHAPES)}${brands.length ? sel('brand', 'Brand', { '': 'None', ...Object.fromEntries(brands.map(b => [b.id, b.n])) }) : ''}</div>
  ${styles()}${parts()}<details ${open ? 'open' : ''}><summary>Voice and music</summary><div class="opt">${sel('voice', 'Voice', VOICES)}${sel('music', 'Music', { '': 'None', ...Object.fromEntries(songs.map(a => [a.id, a.name.slice(0, 50)])) })}</div></details>
  ${who && !who.ok ? `<div class="bar" role="alert" style="margin:0 0 14px"><span><b style="display:block">Connect an account first</b>${esc(who.why)}</span><button class="dk" data-w="settings">Open Settings</button></div>` : ''}<div class="r">${S.ready ? `<button class="dk big1" data-w="go" ${sending ? 'disabled' : ''}>Make my video</button><small id="wt">About ${howLong()}. It uses your ${esc(S.brain || 'Claude')} plan.</small>` : '<button class="dk big1" data-w="get">Get the scene maker</button><small>Needed once for the animations. It is free, and about 400 MB.</small>'}</div><p id="wm" role="status" style="margin:12px 0 0;font-weight:700" ${msg ? '' : 'hidden'}>${esc(msg)}</p>`;
}
function busy(j) {
  const h = shown === 'busy'; if (!h) box.innerHTML = `<h1 id="wh"></h1><p id="wp"></p><div class="prog" role="progressbar" aria-label="How far it is"><i id="wb"></i></div><p id="wn" role="status" style="font-weight:700"></p><div class="r"><button data-w="stop" id="ws">Stop</button><small>You can close this page and do other things. Leave Rodiversal and the computer on.</small></div>`;
  $('#wh').textContent = S.name ? `Making "${S.name}"` : 'Making your video'; $('#wp').textContent = S.plan || S.request || ''; $('#wb').style.width = Math.round((j.progress || 0) * 100) + '%'; $('#wn').textContent = j.stopping ? 'Stopping. What is finished is put together.' : `${j.note}.${j.minutes ? ` ${j.minutes} minute${j.minutes > 1 ? 's' : ''} so far.` : ''}`; $('#ws').disabled = !!j.stopping;
}
function ready(r) {
  box.innerHTML = `<h1>${r.stopped ? 'This is what was finished' : 'Your video is ready'}</h1><p><b>${esc(r.name)}</b>. ${esc(r.plan)}</p>${r.failed && !r.stopped ? `<p>${r.failed} of ${r.films + r.failed} animated scenes did not work out, so ${r.failed > 1 ? 'they have' : 'it has'} a simple graphic. ${esc(r.why)}</p>` : ''}<div class="r"><a class="bt dk big1" style="display:inline-grid;place-items:center;text-decoration:none;border-radius:999px" href="/video/#${esc(r.project)}">Open the video</a><button data-w="new">Make another one</button><small>Everything in it can still be changed.</small></div>`;
}
function draw(force) {
  const j = S.job, k = j?.state === 'running' ? 'busy' : j?.state === 'done' && j.id !== hidden ? 'ready' : 'form';
  if (k === 'busy') busy(j); else if (k !== shown || force) { if (k === 'ready') ready(j.result); else { if (j?.state === 'error' && j.id !== hidden) { msg = j.error === 'Stopped.' ? 'Stopped.' : j.error; hidden = j.id; put(); if (S.project) msg += ' What was made so far is under Your work.'; } form(); } } shown = k; clearTimeout(timer); if (k === 'busy') timer = setTimeout(look, 2500);
}
async function look() { try { S = await api('whole'); draw(); } catch (e) { say(e.message); clearTimeout(timer); timer = setTimeout(look, 8000); } }
function say(t) { msg = t || ''; const e = $('#wm') || $('#wn'); if (e) { e.textContent = msg; e.hidden = !msg; } }
const task = async (j, tell = say) => { for (;;) { const q = await api('job/' + j.id); if (q.state === 'done') return q.result; if (q.state === 'error') throw Error(q.error); tell(`${q.note}: ${Math.round((q.progress || 0) * 100)}%`); await new Promise(r => setTimeout(r, 500)); } };
function use(a) { if (files.some(f => f.id === a.id)) return; if (files.filter(f => !isSong(f)).length >= 12) return say('12 files is the most for one video.'); if (isSong(a)) { files = files.filter(f => !isSong(f)); o.music = a.id; } files.push(a); if (!assets.some(x => x.id === a.id)) assets.unshift(a); put(); }
async function add(l) {
  l = [...l]; if (!l.length) return; sending++; form(); let bad = '';
  for (const [i, f] of l.entries()) { say(`Copying ${f.name}${l.length > 1 ? ` (${i + 1} of ${l.length})` : ''}`); try { use(await task(await api('upload?tag=extra&name=' + encodeURIComponent(f.name), f))); } catch (e) { bad = `${f.name}: ${e.message}`; } }
  sending--; msg = bad; if (shown === 'form') form();
}
function pick() {
  document.querySelector('#pk')?.remove(); const d = document.createElement('dialog'); d.id = 'pk'; d.innerHTML = '<h2>Pick from my assets</h2><p>Click the ones to use.</p><input type="text" id="pq" placeholder="Search" aria-label="Search your assets"><div class="grid"></div><div class="r"><button class="dk" data-x="1">Done</button></div>'; document.body.append(d);
  const list = () => { const q = d.querySelector('#pq').value.toLowerCase().split(/\s+/).filter(Boolean), l = assets.filter(a => ['image', 'video'].includes(a.kind) && !a.of && q.every(w => `${a.name} ${a.topic || ''} ${a.group || ''}`.toLowerCase().includes(w))).slice(0, 80); d.querySelector('.grid').innerHTML = l.map(a => `<button data-a="${a.id}" class="${files.some(f => f.id === a.id) ? 'on' : ''}" title="${esc(a.name)}"><img src="/media/${a.id}/thumb.jpg" alt="" loading="lazy"><span>${esc(a.name)}</span></button>`).join('') || '<p>Nothing found.</p>'; };
  d.oninput = list; d.onclick = e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); if (b.dataset.x) return d.close(); const a = assets.find(x => x.id === b.dataset.a), i = files.findIndex(f => f.id === a.id); if (i < 0) use(a); else { files.splice(i, 1); put(); } b.classList.toggle('on', files.some(f => f.id === a.id)); }; d.onclose = () => { d.remove(); form(); }; list(); d.showModal();
}
const inp = document.createElement('input'); inp.type = 'file'; inp.multiple = true; inp.hidden = true; inp.accept = 'video/*,image/*,audio/*,.mov,.mkv,.heic'; document.body.append(inp); inp.onchange = () => { const l = [...inp.files]; inp.value = ''; add(l); };
box.addEventListener('input', e => { if (e.target.id === 'wq') { o.q = e.target.value; put(); if (heard && !rec && !wait && !sure) tellMic(''); } });
box.addEventListener('change', e => { const k = e.target.dataset.k; if (!k) return; o[k] = e.target.value; if (k === 'music') { files = files.filter(f => !isSong(f) || f.id === o.music); } put(); const t = $('#wt'); if (t) t.textContent = `About ${howLong()}. It uses your ${S.brain || 'Claude'} plan.`; });
box.addEventListener('toggle', e => { if (e.target.tagName === 'DETAILS') open = e.target.open; }, true);
box.addEventListener('click', async e => {
  const b = e.target.closest('[data-w]'); if (!b) return; e.stopPropagation(); const w = b.dataset.w; try {
    if (w === 'mic') await hear(); else if (w === 'more') browse();
    else if (w === 'look') { o.look = b.dataset.id; put(); form(); $('.sty .on').focus(); }
    else if (w === 'on') { const id = b.dataset.id; o.on[id] = !isOn(id); put(); if (id === 'lemo') { form(); $('[data-id=lemo]').focus(); } else b.setAttribute('aria-checked', isOn(id)); }
    else if (w === 'settings') { put(); location.href = '/settings/'; } else if (w === 'add') inp.click(); else if (w === 'pick') { assets = (await api('assets')).sort((a, c) => (c.added || 0) - (a.added || 0)); pick(); } else if (w === 'drop') { const a = files.find(f => f.id === b.dataset.id); files = files.filter(f => f !== a); if (a && isSong(a)) o.music = ''; put(); form(); }
    else if (w === 'get') { b.disabled = true; await task(await api('scene/get', {})); say(''); await look(); draw(1); }
    else if (w === 'new') { hidden = S.job.id; o.q = ''; files = []; o.music = ''; msg = ''; heard = ''; put(); draw(); $('#wq').focus(); }
    else if (w === 'stop') { b.disabled = true; await api('stop', { id: S.job.id }); await look(); }
    else if (w === 'go') { if (rec || wait) return say(rec ? 'Press Stop first, so your words are written down.' : 'One moment, I am still writing down what you said.'); if (o.q.trim().length < 8 && !files.some(f => !isSong(f))) { say('Say what the video should be about first. One sentence is enough.'); return $('#wq').focus(); } b.disabled = true; say('Checking your account'); who = await api('whole/account'); if (!who.ok) { msg = ''; form(); $('[data-w=settings]').focus(); return; } msg = ''; await api('whole', { request: o.q, secs: +o.secs, shape: o.shape, look: o.look, on: Object.fromEntries(Object.values(PARTS).flatMap(l => Object.keys(l)).map(k => [k, has(k) && isOn(k)])), voice: o.voice, brand: o.brand, music: o.music, files: files.filter(f => !isSong(f)).map(f => f.id) }); shown = ''; await look(); }
  } catch (x) { b.disabled = false; say(x.message); }
});
/** Files dropped on this box belong to this video. Anywhere else, the page opens them as before. */
window.wholeDrop = e => { box.classList.remove('over'); const r = box.getBoundingClientRect(), hit = shown === 'form' && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; if (hit) add(e.dataTransfer?.files || []); return hit; };
try {
  const was = keep(); hidden = was.hidden || 0; [S, brands, assets] = await Promise.all([api('whole'), api('brands').catch(() => []), api('assets').catch(() => [])]); assets.sort((a, c) => (c.added || 0) - (a.added || 0)); files = (was.files || []).map(i => assets.find(a => a.id === i)).filter(Boolean); if (o.music && !assets.some(a => a.id === o.music)) o.music = ''; draw(1);
  const see = async () => { who = await api('whole/account').catch(() => null); if (shown === 'form' && who && !who.ok && !sending) { const q = $('#wq'), on = document.activeElement === q, at = q.selectionStart; form(); if (on) { $('#wq').focus(); $('#wq').setSelectionRange(at, at); } } }; see();
  if (location.hash === '#all') { box.scrollIntoView(); $('#wq')?.focus(); }
} catch (e) { console.error(e); }
