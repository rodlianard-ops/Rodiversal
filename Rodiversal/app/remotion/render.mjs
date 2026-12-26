// node render.mjs <props.json> <out.mp4|out.jpg> <fonts folder> [frame]
import { bundle } from '@remotion/bundler';
import { ensureBrowser, renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const [, , props, out, fonts, frame] = process.argv, here = path.dirname(fileURLToPath(import.meta.url)), say = (note, p) => console.log('@@' + JSON.stringify({ note, p }));
const inputProps = JSON.parse(readFileSync(props, 'utf8')), browserExecutable = process.env.REMOTION_BROWSER || null;
if (!browserExecutable) { say('Getting the Remotion browser (first time only)', .02); await ensureBrowser({ logLevel: 'error' }); }
const src = path.join(here, 'index.jsx'), key = createHash('sha1').update(readFileSync(src)).update(readFileSync(path.join(here, 'package.json'))).digest('hex').slice(0, 12), outDir = path.join(here, 'bundle-' + key);
if (!existsSync(path.join(outDir, 'index.html'))) { say('Preparing Remotion', .05); await bundle({ entryPoint: src, outDir, publicDir: fonts }); }
const o = { serveUrl: outDir, inputProps, browserExecutable, logLevel: 'error' }, composition = await selectComposition({ ...o, id: 'Film' });
if (frame) await renderStill({ ...o, composition, output: out, frame: +frame, imageFormat: 'jpeg', scale: .25 });
else await renderMedia({ ...o, composition, codec: 'h264', crf: 16, muted: true, outputLocation: out, onProgress: ({ progress }) => say('Remotion is drawing the animation', .1 + progress * .75) });
say('Done', 1); process.exit(0);
