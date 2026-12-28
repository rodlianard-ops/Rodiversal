// Help for One Hit Creator: a card that explains a switch or shows a style big, and the window for the person's own voice.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/** One floating card. It opens when the mouse rests on something, when the keyboard gets there, or with a tap on an i. */
const tip = document.createElement('div'); tip.id = 'tip'; tip.setAttribute('role', 'tooltip'); tip.popover = 'manual'; document.body.append(tip);
let at = null, timer = 0;
export function hideTip() { clearTimeout(timer); at?.removeAttribute('aria-describedby'); at = null; if (tip.matches(':popover-open')) tip.hidePopover(); }
function show(el, html, big) {
  if (at === el || !el.isConnected) return; hideTip(); at = el; tip.innerHTML = html; tip.className = big || ''; tip.style.left = tip.style.top = '0'; tip.showPopover(); el.setAttribute('aria-describedby', 'tip');
  const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, W = document.documentElement.clientWidth, H = innerHeight, g = 10, fit = (v, n, m) => Math.max(g, Math.min(v, m - n - g));
  let x = fit(r.left + r.width / 2 - w / 2, w, W), y; if (r.bottom + g + h <= H - g) y = r.bottom + g; else if (r.top - g - h >= g) y = r.top - g - h; else { y = fit(r.top + r.height / 2 - h / 2, h, H); x = r.right + g + w <= W - g ? r.right + g : r.left - g - w >= g ? r.left - g - w : x; }
  tip.style.left = `${x}px`; tip.style.top = `${y}px`;
}
/** tell gives the words for a data-tip: { html, big }. */
export function tips(root, tell) {
  const of = e => e.target.closest?.('[data-tip]'), open = el => { const t = tell(el.dataset.tip); if (t) show(el, t.html, t.big); };
  root.addEventListener('pointerover', e => { const el = of(e); if (!el || e.pointerType === 'touch' || el === at) return; clearTimeout(timer); timer = setTimeout(() => open(el), at ? 60 : 220); });
  root.addEventListener('pointerout', e => { const el = of(e); if (el && e.pointerType !== 'touch' && !el.contains(e.relatedTarget)) hideTip(); });
  root.addEventListener('focusin', e => { const el = of(e); if (el?.matches(':focus-visible')) open(el); });
  root.addEventListener('focusout', hideTip);
  root.addEventListener('click', e => { const el = e.target.closest('.i'); if (!el) return; e.stopPropagation(); const same = at === el && e.pointerType === 'touch'; if (same) hideTip(); else open(el); }, true);
}
addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); }); addEventListener('scroll', hideTip, { capture: true, passive: true });

const READ = 'Magandang araw! Ako ang nagsasalita sa mga video namin. Gusto kong ipakita sa inyo kung paano namin tinutulungan ang mga tao araw-araw. Simple lang ito, kaya makinig kayong mabuti. If you have a question, just send us a message, at sasagutin namin kayo agad.';

/** Record or pick a voice, name it, and it can read every script. done(state, id) runs when something changed. */
export function voiceBox({ api, task, state, done }) {
  document.querySelector('#vb')?.remove(); const d = document.createElement('dialog'); d.id = 'vb'; d.setAttribute('aria-labelledby', 'vbh'); document.body.append(d);
  let st = state, rec = null, blob = null, url = '', busy = 0, msg = '', name = 'My voice', ok = false, live = true; const $ = s => d.querySelector(s);
  const say = t => { msg = t || ''; const e = $('#vbs'); if (e) { e.textContent = msg; e.hidden = !msg; } };
  const draw = () => {
    if (!live) return; const l = st.voices.filter(v => v.mine);
    d.innerHTML = `<h2 id="vbh">Your own voice</h2><p>Record yourself once, and Rodiversal can read any script in your voice, in Tagalog, Taglish and English. The recording stays on this computer.</p>
    ${l.length ? `<ul class="vl">${l.map(v => `<li><b>${esc(v.name)}</b><button data-v="hear" data-id="${esc(v.id)}" ${busy || !st.ready ? 'disabled' : ''}>Hear it</button><button data-v="del" data-id="${esc(v.id)}" aria-label="Remove ${esc(v.name)}" ${busy ? 'disabled' : ''}>Remove</button></li>`).join('')}</ul>` : ''}
    <h3>${l.length ? 'Add another voice' : 'Read this out loud'}</h3><p class="rd">${READ}</p><p>Sit in a quiet room, close to the microphone, and talk the way you do in your videos. 15 seconds is enough.</p>
    <div class="r"><button class="${rec ? 'dk' : ''}" data-v="rec" ${busy ? 'disabled' : ''}>${rec ? '<span id="vbt">Stop</span>' : blob ? 'Record again' : 'Record'}</button><button data-v="file" ${busy || rec ? 'disabled' : ''}>Use a recording I have</button></div>
    ${blob ? `<audio controls src="${url}" aria-label="Your recording"></audio><label class="nm">Name<input type="text" id="vbn" maxlength="40" value="${esc(name)}"></label><label class="ck"><input type="checkbox" id="vbo" ${ok ? 'checked' : ''}> This is my own voice, or this person told me I may use it.</label>` : ''}
    <p id="vbs" role="status" ${msg ? '' : 'hidden'}>${esc(msg)}</p><div class="r">${blob ? `<button class="dk" data-v="save" ${busy ? 'disabled' : ''}>Save this voice</button>` : ''}<button data-v="close">Close</button></div>`;
  };
  const take = b => { blob = b; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(b); };
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'audio/*,video/*,.m4a,.mp3,.wav,.ogg,.opus,.amr'; inp.onchange = () => { const f = inp.files[0]; if (!f) return; name = f.name.replace(/\.[^.]*$/, '').slice(0, 40) || name; take(f); say(''); draw(); };
  async function record() {
    if (rec) return rec.stop(); let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch { return say('I can\'t hear a microphone. Plug one in, or allow it with the icon next to the address at the top.'); }
    if (!live || rec) return s.getTracks().forEach(t => t.stop());
    const m = new MediaRecorder(s, { audioBitsPerSecond: 192000 }), part = [], t0 = Date.now(); rec = m; m.ondataavailable = e => part.push(e.data); const over = new Promise(r => { m.onstop = r; }); m.start(500); say('I\'m listening. Read the text, then press Stop.'); draw(); $('[data-v=rec]').focus();
    const tick = setInterval(() => { const n = Math.floor((Date.now() - t0) / 1000), e = $('#vbt'); if (e) e.textContent = `Stop, 0:${String(n).padStart(2, '0')}`; if (n >= 45 && m.state === 'recording') m.stop(); }, 300);
    await over; clearInterval(tick); s.getTracks().forEach(t => t.stop()); rec = null; if (!live) return; take(new Blob(part, { type: m.mimeType })); say('Listen to it. If it sounds clear, save it.'); draw();
  }
  async function hear(id) { say('Making a sample. This takes about half a minute.'); const [a] = await task(await api('speak', { voice: id, lines: [SAMPLE.Taglish] }), say); say(''); await new Audio(`/media/${a.id}/${a.file}`).play(); }
  d.addEventListener('input', e => { if (e.target.id === 'vbn') name = e.target.value; if (e.target.id === 'vbo') { ok = e.target.checked; if (ok) say(''); } });
  d.addEventListener('click', async e => {
    const b = e.target.closest('[data-v]'); if (!b) return; e.stopPropagation(); const w = b.dataset.v; if (w === 'close') return d.close(); if (w === 'file') return inp.click(); if (w === 'rec') return record().catch(x => say(x.message));
    if (w === 'save' && !ok) { say('Tick the box first: only use a voice when it is yours, or when that person agreed.'); return $('#vbo').focus(); }
    if (w === 'del' && b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Remove it for good?'; return; }
    busy = 1; try {
      if (w === 'hear') { draw(); await hear(b.dataset.id); }
      else if (w === 'del') { st = await api('voices', { do: 'remove', id: b.dataset.id }); say('Removed.'); done(st); }
      else if (w === 'save') { draw(); say('Saving'); st = await task(await api(`voices/add?ok=1&name=${encodeURIComponent(name.trim() || 'My voice')}`, blob instanceof File ? new Blob([blob]) : blob), say); blob = null; ok = false; name = 'My voice'; say(`Saved. ${st.note || (st.ready ? 'You can pick it under Voice now.' : 'Close this and press Get this voice once.')}`); done(st, st.added); }
    } catch (x) { say(x.message); } finally { busy = 0; draw(); }
  });
  d.addEventListener('close', () => { live = false; if (rec) rec.stop(); if (url) URL.revokeObjectURL(url); d.remove(); }); draw(); d.showModal();
}
export const SAMPLE = { English: 'Hi! This is how I sound when I read your script.', Tagalog: 'Kumusta! Ganito ako magsalita kapag binabasa ko ang script mo.', Taglish: 'Hi! Ganito ako magsalita kapag binabasa ko ang script mo. Just send us a message!' };
