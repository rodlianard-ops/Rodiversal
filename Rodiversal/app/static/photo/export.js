// Writes the finished files. Very large PNGs are drawn and compressed strip by strip, so they don't need one giant canvas.
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (u, c = 0xffffffff) => { for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return c; };
const pngChunk = (type, data) => { const u = new Uint8Array(data.length + 12), v = new DataView(u.buffer); v.setUint32(0, data.length); for (let i = 0; i < 4; i++) u[4 + i] = type.charCodeAt(i); u.set(data, 8); v.setUint32(data.length + 8, (crc32(u.subarray(4, data.length + 8)) ^ 0xffffffff) >>> 0); return u; };
const phys = dpi => { const d = new Uint8Array(9), v = new DataView(d.buffer), p = Math.round(dpi / .0254); v.setUint32(0, p); v.setUint32(4, p); d[8] = 1; return pngChunk('pHYs', d); };
const yieldUi = () => new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); });
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/** paint(ctx, x, y) draws the part of the picture that starts at x,y into ctx. */
async function bigPng(paint, W, H, alpha, dpi, prog, stopped) {
  const ch = alpha ? 4 : 3, head = new Uint8Array(13), hv = new DataView(head.buffer); hv.setUint32(0, W); hv.setUint32(4, H); head[8] = 8; head[9] = alpha ? 6 : 2;
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), pngChunk('IHDR', head), phys(dpi)], cs = new CompressionStream('deflate'), wr = cs.writable.getWriter();
  const reading = (async () => { const rd = cs.readable.getReader(); let buf = [], n = 0; const out = () => { const u = new Uint8Array(n); let o = 0; for (const b of buf) { u.set(b, o); o += b.length; } parts.push(new Blob([pngChunk('IDAT', u)])); buf = []; n = 0; }; for (;;) { const { done, value } = await rd.read(); if (done) break; buf.push(value); n += value.length; if (n > 4e6) out(); } if (n) out(); })();
  const SH = Math.max(16, Math.min(512, Math.floor(16e6 / W))), CW = 4096, line = W * ch; let prev = new Uint8Array(line);
  for (let y = 0; y < H; y += SH) {
    if (stopped()) { wr.abort().catch(() => {}); reading.catch(() => {}); throw Error('stopped'); }
    const h = Math.min(SH, H - y), raw = new Uint8Array(line * h);
    for (let x = 0; x < W; x += CW) { const w = Math.min(CW, W - x), c = mkCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); paint(g, x, y); const d = g.getImageData(0, 0, w, h).data; for (let r = 0; r < h; r++) { let i = r * w * 4, o = r * line + x * ch; if (alpha) raw.set(d.subarray(i, i + w * 4), o); else for (let k = 0; k < w; k++) { raw[o++] = d[i]; raw[o++] = d[i + 1]; raw[o++] = d[i + 2]; i += 4; } } c.width = 0; }
    const f = new Uint8Array((line + 1) * h); for (let r = 0; r < h; r++) { const cur = raw.subarray(r * line, (r + 1) * line), o = r * (line + 1) + 1; f[o - 1] = 2; for (let k = 0; k < line; k++) f[o + k] = cur[k] - prev[k]; prev = cur; }
    await wr.write(f); prog((y + h) / H); await yieldUi();
  }
  await wr.close(); await reading; parts.push(pngChunk('IEND', new Uint8Array(0))); return new Blob(parts, { type: 'image/png' });
}
async function oneCanvas(paint, W, H, type, q, dpi) {
  const c = mkCanvas(W, H), g = c.getContext('2d'); if (!g || c.width !== W) throw Error('This size is too large for that file type. Choose PNG.'); paint(g, 0, 0);
  const b = await new Promise(r => c.toBlob(r, type, q)); c.width = 0; if (!b || b.type !== type) throw Error('This size is too large for that file type. Choose PNG.');
  const u = new Uint8Array(await b.slice(0, 40).arrayBuffer()); if (type === 'image/png') return new Blob([b.slice(0, 33), phys(dpi), b.slice(33)], { type });
  if (type === 'image/jpeg' && u[6] === 0x4a && u[7] === 0x46) { u[13] = 1; u[14] = u[16] = dpi >> 8; u[15] = u[17] = dpi & 255; return new Blob([u, b.slice(40)], { type }); } return b;
}
// one JPEG per page inside a PDF
async function makePdf(pages, dpi) {
  const e = new TextEncoder(), parts = [], off = []; let n = 0; const put = x => { const u = typeof x === 'string' ? e.encode(x) : x; parts.push(u); n += u.size ?? u.length; }; put('%PDF-1.4\n');
  const obj = (i, s, blob) => { off[i] = n; put(`${i} 0 obj\n`); if (blob) { put(s + '\nstream\n'); put(blob); put('\nendstream'); } else put(s); put('\nendobj\n'); };
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
  pages.forEach((p, i) => { const k = 3 + i * 3; let u = 72 / dpi; const big = Math.max(p.w, p.h) * u; const uu = big > 14400 ? big / 14400 : 1; const w = (p.w * u / uu).toFixed(2), h = (p.h * u / uu).toFixed(2), s = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`; obj(k, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}]${uu > 1 ? ` /UserUnit ${uu.toFixed(4)}` : ''} /Resources << /XObject << /I ${k + 1} 0 R >> >> /Contents ${k + 2} 0 R >>`); obj(k + 1, `<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.blob.size} >>`, p.blob); obj(k + 2, `<< /Length ${s.length} >>`, e.encode(s)); });
  const x = n, N = 3 + pages.length * 3; put(`xref\n0 ${N}\n0000000000 65535 f \n${Array.from({ length: N - 1 }, (_, i) => String(off[i + 1]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${N} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`); return new Blob(parts, { type: 'application/pdf' });
}
async function makeZip(files) {   // stored, because pictures are already compressed
  const e = new TextEncoder(), parts = [], dir = []; let at = 0;
  for (const f of files) { const name = e.encode(f.name); let c = 0xffffffff; for (let i = 0; i < f.blob.size; i += 8e6) c = crc32(new Uint8Array(await f.blob.slice(i, i + 8e6).arrayBuffer()), c); c = (c ^ 0xffffffff) >>> 0;
    const mk = cd => { const u = new Uint8Array((cd ? 46 : 30) + name.length), v = new DataView(u.buffer); let o = cd ? 6 : 4; v.setUint32(0, cd ? 0x02014b50 : 0x04034b50, true); if (cd) v.setUint16(4, 20, true); v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 8, 0x5c21, true); v.setUint32(o + 10, c, true); v.setUint32(o + 14, f.blob.size, true); v.setUint32(o + 18, f.blob.size, true); v.setUint16(o + 22, name.length, true); if (cd) v.setUint32(42, at, true); u.set(name, cd ? 46 : 30); return u; }; const l = mk(false); dir.push(mk(true)); parts.push(l, f.blob); at += l.length + f.blob.size; }
  const end = new Uint8Array(22), v = new DataView(end.buffer), size = dir.reduce((a, b) => a + b.length, 0); v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, size, true); v.setUint32(16, at, true); return new Blob([...parts, ...dir, end], { type: 'application/zip' });
}
