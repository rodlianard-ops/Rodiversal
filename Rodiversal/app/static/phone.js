/* Only added to the pages when they are opened in the Rodiversal phone app. */
(() => {
  const root = document.documentElement; root.classList.add('rp');
  const app = window.RodPhone, video = /^\/video\/?$/.test(location.pathname), photo = /^\/photo\/?$/.test(location.pathname), exportsNow = new Set();
  const save = path => app?.save(path), $ = s => document.querySelector(s);
  // finished videos and photos are kept on the computer, and a copy comes to the phone
  const real = window.fetch.bind(window);
  window.fetch = async (u, o) => {
    const r = await real(u, o), p = new URL(typeof u === 'string' ? u : u.url || u.href, location.href).pathname;
    if (r.ok && (p === '/api/photo/finished' || p === '/api/export/finish' || exportsNow.has(p))) r.clone().json().then(j => {
      if (p === '/api/photo/finished') save('/finished-photos/' + encodeURIComponent(j.file));
      else if (p === '/api/export/finish') exportsNow.add('/api/job/' + j.id);
      else if (j.state === 'done' || j.state === 'error') { exportsNow.delete(p); if (j.result?.file) save('/finished/' + encodeURIComponent(j.result.file)); }
    }).catch(() => {});
    return r;
  };
  document.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a) return; const u = new URL(a.href, location.href); if (u.origin === location.origin && /^\/finished(-photos)?\//.test(u.pathname)) { e.preventDefault(); save(u.pathname); } }, true);
  if (location.pathname === '/' && app && !app.version) addEventListener('DOMContentLoaded', () => {
    // the first phone apps can't update themselves yet, so this one saves the file in the phone's Download folder
    const d = document.createElement('div'); d.id = 'pup'; d.innerHTML = '<b>There is a new phone app</b><span>Install this one by hand. After that, the app offers its own updates.</span><button class="go">Get it</button><button>Later</button>';
    const [go, no] = d.querySelectorAll('button'); no.onclick = () => d.remove(); go.onclick = () => { save('/finished/Rodiversal.apk'); go.hidden = true; no.textContent = 'Close'; d.querySelector('span').textContent = 'When the phone says it is saved, open your Files app, go to Download, tap Rodiversal.apk and choose Install.'; }; (document.querySelector('header') || document.body.firstElementChild).after(d);
  });
  if (video) root.classList.add('rpe', 'rpv');
  if (!video && !photo) return;

  addEventListener('DOMContentLoaded', () => {
    // tapping the open tab again hides its panel, so the picture gets more room
    document.addEventListener('click', e => {
      const b = e.target.closest?.('#tabs button'); if (!b) return; const shut = document.body.classList.contains('shut');
      document.body.classList.toggle('shut', !shut && b.classList.contains('on')); setTimeout(() => dispatchEvent(new Event('resize')), 60);
    }, true);
    if (photo) {
      // two quick taps count as a double-click
      let last = 0, X = 0, Y = 0, got = 0; document.addEventListener('dblclick', e => { if (e.isTrusted) got = Date.now(); }, true);
      document.addEventListener('touchend', e => {
        const t = e.changedTouches[0], c = e.target; if (c.tagName !== 'CANVAS' || e.touches.length) return; const now = Date.now(), two = now - last < 350 && Math.hypot(t.clientX - X, t.clientY - Y) < 24; last = two ? 0 : now; X = t.clientX; Y = t.clientY;
        if (two) setTimeout(() => { if (got < now) c.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, clientX: t.clientX, clientY: t.clientY })); }, 60);
      }, true);
      return;
    }
    const tl = $('#tl'), z = $('#zoom'); let let_through = false, tapped = 0, gap = 0, z0 = 0;
    const zoom = v => { z.value = Math.max(0, Math.min(100, v)); z.dispatchEvent(new Event('input')); };
    // a swipe moves the timeline. A tap picks a clip or a moment. Only a clip that is already picked can be dragged.
    tl.addEventListener('pointerdown', e => { if (let_through || !e.isTrusted) return; gap = 0; e.target.addEventListener('touchmove', move, { passive: false }); if (!e.isPrimary) { e.stopPropagation(); window.dispatchEvent(new PointerEvent('pointercancel')); return; } const b = e.target.closest('.b'); if (e.target.closest('#ruler') || b?.classList.contains('sel')) return; e.stopPropagation(); }, true);
    tl.addEventListener('click', e => {
      if (!e.isTrusted || e.target.closest('#ruler') || e.target.closest('.b.sel') && Date.now() - tapped > 400) return; tapped = Date.now();
      const q = { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY, pointerId: 1, pointerType: 'touch' }; let_through = true;
      try { (document.elementFromPoint(e.clientX, e.clientY) || tl).dispatchEvent(new PointerEvent('pointerdown', q)); } finally { let_through = false; } window.dispatchEvent(new PointerEvent('pointerup', q));
    });
    // two fingers zoom. The timeline is drawn again while zooming, so the listener sits on what was touched (see pointerdown above).
    const far = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const move = e => { if (e.touches.length === 2) { if (e.cancelable) e.preventDefault(); if (!gap) { gap = far(e.touches); z0 = +z.value; } zoom(z0 + Math.log(far(e.touches) / gap) / Math.log(75) * 100); } };
    const d = document.createElement('div'); d.id = 'zb'; d.innerHTML = '<button aria-label="Zoom out">-</button><button aria-label="Zoom in">+</button>'; $('#bar').append(d); d.children[0].onclick = () => zoom(+z.value - 12); d.children[1].onclick = () => zoom(+z.value + 12);
  });
})();
