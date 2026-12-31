// Shared: open the film page in headless Chromium with the GPU on. Set CHROME_PATH to use a particular browser.
// Setup once in the film folder: npm i playwright-core && npx playwright-core install chromium   (or install Chrome / Edge)
import { existsSync } from 'fs'; import { pathToFileURL } from 'url'; import { createRequire } from 'module'; import path from 'path';
const req = createRequire(path.join(process.cwd(), 'x.js')); let pw = null;
for (const n of ['playwright-core', 'playwright']) { try { pw = await import(pathToFileURL(req.resolve(n)).href); break; } catch { } }
if (!pw) { console.error('Playwright is missing. In the film folder run: npm i playwright-core && npx playwright-core install chromium'); process.exit(1); }
const chromium = pw.chromium || pw.default.chromium;
const guess = () => { const L = { win32: ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'], darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'], linux: ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'] }[process.platform] || []; let own = ''; try { own = chromium.executablePath(); } catch { } return existsSync(own) ? undefined : L.find(existsSync); };
const angle = process.env.ANGLE || { win32: 'd3d11', darwin: 'metal' }[process.platform];
const go = () => chromium.launch({ timeout: 45000, executablePath: process.env.CHROME_PATH || guess(), args: ['--force-color-profile=srgb', '--allow-file-access-from-files', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', ...(angle ? ['--use-angle=' + angle] : [])] });
export const launch = async () => { for (let i = 0; ; i++) try { return await go(); } catch (e) { if (i > 1) throw e; console.error('browser start timed out, trying again'); } };
export const url = () => pathToFileURL(path.resolve(process.env.PAGE || 'index.html')).href;
