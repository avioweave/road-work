// Headless browser check + screenshots for the demo.
//   NODE_PATH=/home/ai/dev/anywhere-store/node_modules node test/browser-demo.mjs [baseUrl] [outDir] [--gpu]
// Serve the repo root first (python3 -m http.server 18732 --bind 127.0.0.1).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith('--')) || 'http://127.0.0.1:18732').replace(/\/$/, '');
const out = args.filter((a) => !a.startsWith('--'))[1] || path.resolve('docs/screenshots');
const gpu = args.includes('--gpu');
fs.mkdirSync(out, { recursive: true });

const launchArgs = gpu
  ? ['--use-angle=vulkan', '--enable-features=Vulkan', '--ignore-gpu-blocklist', '--enable-gpu']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({ args: launchArgs });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(base + '/docs/', { waitUntil: 'load' });
await page.waitForFunction(() => window.demo, null, { timeout: 60000 });
await page.evaluate(() => window.demo.pause());

const results = { gpu: await page.evaluate(() => window.demo.gpu()), shots: [], checks: [] };
const shot = async (name, set, extra) => {
  await page.evaluate(([s, e]) => { window.demo.set(s); if (e && e.look) window.demo.look(e.look[0], e.look[1]); window.demo.render(); }, [set, extra || null]);
  const file = path.join(out, name + '.png');
  await page.locator('#scene').screenshot({ path: file });
  // pixel sanity: the canvas must not be a flat colour (proves it actually rendered, not blank)
  const px = await page.evaluate(() => {
    const gl = window.demo.renderer.getContext(); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
    const b = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b);
    const seen = new Set(); for (let i = 0; i < b.length; i += 4 * 97) seen.add((b[i] >> 3) << 10 | (b[i + 1] >> 3) << 5 | (b[i + 2] >> 3));
    return seen.size;
  });
  const info = await page.evaluate(() => window.demo.info());
  results.shots.push({ name, file, colors: px, calls: info.info.calls, triangles: info.info.triangles });
  // flat-shaded solid-colour props (plain concrete, plain grey asphalt) legitimately quantize to
  // few colour buckets even when fully rendered; >5 distinct buckets still rules out a blank/solid frame
  results.checks.push({ name, ok: px > 5 });
  console.log(name, 'colors=' + px, 'calls=' + info.info.calls, 'tris=' + info.info.triangles);
};

await shot('strip-overview', { view: 'strip', seed: 11 }, { look: [[12, 7, 16], [0, 0.6, 0]] });
await shot('strip-close', { view: 'strip', seed: 3 }, { look: [[2, 1.4, 3], [0, 0.4, 0]] });
await shot('taper-overview', { view: 'taper', seed: 20, taperSpeed: 35 }, { look: [[18, 12, 15], [6, 0.6, -20]] });
await shot('taper-highway-speed', { view: 'taper', seed: 20, taperSpeed: 55 }, { look: [[18, 12, 15], [6, 0.6, -20]] });
for (const k of await page.evaluate(() => window.demo.types)) {
  await shot('single-' + k, { view: 'single', prop: k, seed: 7 });
}
await shot('cone-36in', { view: 'single', prop: 'cone', coneSize: '36in', seed: 7 });
await shot('jersey-scuffed-white', { view: 'single', prop: 'jerseyBarrier', barrierColor: 'white', scuffed: true, seed: 7 });
await shot('trailer-custom-message', { view: 'single', prop: 'matrixTrailer', message: 'SLOW DOWN', seed: 7 });

results.errors = errors;
fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(results, null, 1));
await browser.close();
const bad = results.checks.filter((c) => !c.ok);
console.log('errors', errors.length, errors.slice(0, 5));
if (errors.length || bad.length) { console.log('FAILED', bad); process.exit(1); }
console.log('ok', results.shots.length, 'shots');
