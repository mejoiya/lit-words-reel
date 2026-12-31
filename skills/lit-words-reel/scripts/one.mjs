// One frame at full size, as PNG:  node one.mjs <frame> <out.png>
import { writeFileSync, mkdirSync } from 'fs'; import path from 'path'; import { launch, url } from './browser.mjs';
const [f, out] = process.argv.slice(2); mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); const b = await launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); await p.goto(url()); await p.evaluate(() => FILM.ready); await p.evaluate(t => FILM.seek(t), +f / 30);
writeFileSync(out, Buffer.from((await p.evaluate(() => document.getElementById('c').toDataURL('image/png'))).split(',')[1], 'base64')); console.log(out); await b.close(); process.exit(0);
