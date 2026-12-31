// Check frames before rendering. Run in the film folder:
//   node snap.mjs <out.jpg> <columns> <frame | from:to:step> ...     FRAME NUMBERS at 30 fps, not seconds
//   SCALE=.5 for a closer look (default .2), FAST=1 for quick drafts without motion blur
import { mkdirSync, writeFileSync } from 'fs'; import path from 'path'; import { launch, url } from './browser.mjs';
const [out, cols, ...specs] = process.argv.slice(2), k = +(process.env.SCALE || .2), err = []; mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const b = await launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => err.push(String(e.stack || e)));
await p.goto(url()); if (process.env.FAST) await p.evaluate(() => { window.FAST = 1; }); await p.evaluate(() => FILM.ready).catch(e => err.push(String(e)));
const F = specs.flatMap(s => { if (!s.includes(':')) return [+s]; const [a, c, d] = s.split(':').map(Number), r = []; for (let i = a; i <= c; i += d || 1) r.push(i); return r; }), t0 = Date.now();
const url64 = await p.evaluate(async ([F, k, co]) => { const w = Math.round(1080 * k), h = Math.round(1920 * k), o = document.createElement('canvas'), x = o.getContext('2d'); o.width = w * co; o.height = h * Math.ceil(F.length / co); x.imageSmoothingQuality = 'high'; x.font = '14px monospace';
  for (let i = 0; i < F.length; i++) { await FILM.seek(F[i] / 30); const X = i % co * w, Y = Math.floor(i / co) * h; x.drawImage(document.getElementById('c'), X, Y, w, h); x.fillStyle = '#000'; x.fillRect(X, Y, 44, 18); x.fillStyle = '#ff0'; x.fillText(F[i], X + 4, Y + 14); } return o.toDataURL('image/jpeg', .9); }, [F, k, Math.min(+cols, F.length)]).catch(e => { err.push(e.message); return null; });
if (url64) writeFileSync(out, Buffer.from(url64.split(',')[1], 'base64')); if (err.length) console.log('ERRORS\n' + [...new Set(err)].join('\n')); else console.log(`${out}: ${F.length} frames, ${((Date.now() - t0) / F.length).toFixed(0)} ms each`); await b.close(); process.exit(err.length ? 1 : 0);
