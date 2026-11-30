// Renders every finding with a share button (overview tiles and section-page cards) as share images (share/<id>-<format>.jpg) from card.html.
// Run from the repo root: node pipeline/render/render-cards.mjs  (needs the playwright package and Chromium).
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = process.cwd();
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg' };
const server = createServer(async (req, res) => {
  const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
  if (p.startsWith('..')) { res.writeHead(403); return res.end(); }
  try { const b = await readFile(join(ROOT, p || 'index.html')); res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(b); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(8765, '127.0.0.1', r));
const BASE = 'http://127.0.0.1:8765/';
const SIZE = { story:[1080,1920], portrait:[1080,1350], square:[1080,1080], link:[1200,630] };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
await page.goto(BASE + 'card.html', { waitUntil: 'networkidle' });
const tiles = await page.evaluate(() => (window.WOKEWATCH.SHARE_ITEMS || window.WOKEWATCH.TILES).map(t => ({ id: t.id, k: t.k })));
const ids = tiles.map(t => t.id);
await mkdir(join(ROOT, 'share'), { recursive: true });
const made = [];
for (const [fmt, [w, h]] of Object.entries(SIZE)) {
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  for (const { id, k } of tiles) {
    // A fresh query string makes every card a full page load (a hash change alone would not re-render).
    await p.goto(BASE + 'card.html?r=' + id + '-' + fmt + '#' + id + '-' + fmt, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    // card.html fits the figure and caption to the card once fonts are in, then marks the page ready
    await p.waitForSelector('body[data-ready]', { timeout: 15000 });
    const el = await p.$('.sc.' + fmt);
    if (!el) throw new Error('no card for ' + id + '-' + fmt);
    const label = await el.getAttribute('aria-label');
    if (!label || !label.startsWith(k + ':')) throw new Error('wrong card for ' + id + '-' + fmt + ': ' + label);
    const file = 'share/' + id + '-' + fmt + '.jpg';
    await el.screenshot({ path: join(ROOT, file), type: 'jpeg', quality: 90 });
    made.push(file);
  }
  await p.close();
}
await writeFile(join(ROOT, 'share/index.json'), JSON.stringify({ count: made.length, formats: SIZE, ids, files: made }, null, 1) + '\n');
await browser.close(); server.close();
console.log('Rendered ' + made.length + ' images');
