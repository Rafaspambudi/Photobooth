/* Smoke test: template catalog — pin exactly 100 frames on landing,
 * all 100 thumbnails lazy-load on /templates, and every template
 * composes a non-empty 640px preview without throwing. */
const puppeteer = require('puppeteer-core');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = 'http://localhost:4174';
let failures = 0;
const report = (label, ok, extra = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${extra ? '  [' + extra + ']' : ''}`);
  if (!ok) failures++;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function clickByText(page, text, selector = 'button') {
  return page.evaluate(
    (sel, txt) => {
      const el = [...document.querySelectorAll(sel)].find(
        (b) => b.textContent.trim() === txt || b.textContent.trim().startsWith(txt)
      );
      if (el) { el.click(); return true; }
      return false;
    },
    selector,
    text
  );
}

async function main() {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-first-run', '--mute-audio'],
  });
  const page = await browser.newPage();
  const errors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 160));
  });

  await page.goto(`${BASE}/#/`, { waitUntil: 'networkidle2', timeout: 30000 });
  await sleep(600);
  const landing = await page.evaluate(() => {
    const body = document.body.innerText;
    const frameBtn = [...document.querySelectorAll('a,button')].find((b) => b.textContent.includes('Lihat Template'));
    return {
      has50: body.includes('100 frame siap pakai'),
      hasTemplateBtn: !!frameBtn,
    };
  });
  report('landing pins 100 frame', landing.has50);
  report('landing "Lihat Template" CTA', landing.hasTemplateBtn);

  await page.goto(`${BASE}/#/templates`, { waitUntil: 'networkidle2', timeout: 30000 });
  await sleep(800);

  for (let i = 0; i < 8; i++) {
    const n = await page.$$eval('img[alt^="Pratinjau frame"]', (imgs) => imgs.length);
    if (n >= 100) break;
    await clickByText(page, 'Muat lebih banyak');
    for (let k = 0; k < 5; k++) {
      await page.evaluate(() => window.scrollBy(0, 900));
      await sleep(150);
    }
  }
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await sleep(1500);

  const dom = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll('img[alt^="Pratinjau frame"]')];
    return {
      total: imgs.length,
      loaded: imgs.filter((i) => i.complete && i.naturalWidth > 0).length,
    };
  });
  report('100 thumbnails rendered (lazy load)', dom.total === 100 && dom.loaded === 100, `${dom.loaded}/${dom.total}`);

  const all = await page.evaluate(async () => {
    const { TEMPLATES, getTemplate } = await import('/src/utils/templates.js');
    const { composeCanvas, getPlaceholderPhotos } = await import('/src/utils/canvasRenderer.js');
    const photos = getPlaceholderPhotos();
    const names = new Set();
    const ids = new Set();
    const results = [];
    for (const tpl of TEMPLATES) {
      names.add(tpl.name);
      ids.add(tpl.id);
      const layout = tpl.thumbLayout === 'single' ? 'single' : 'strip4';
      try {
        const canvas = await composeCanvas({ template: tpl, layout, photos: photos.slice(0, 4), filterId: 'none', stickers: [] }, 640);
        const ctx = canvas.getContext('2d');
        const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let painted = 0;
        for (let i = 3; i < d.length; i += 4000) if (d[i] > 0) painted++;
        results.push({ name: tpl.name, w: canvas.width, h: canvas.height, painted });
      } catch (e) {
        results.push({ name: tpl.name, err: String(e).slice(0, 140) });
      }
    }
    return { total: TEMPLATES.length, names: names.size, ids: ids.size, results };
  });
  report('TEMPLATES count is 100', all.total === 100, `${all.total}`);
  report('template names unique', all.names === all.total, `${all.names}/${all.total}`);
  report('template ids unique', all.ids === all.total, `${all.ids}/${all.total}`);
  const bad = all.results.filter((r) => r.err || r.painted === 0);
  report('all 100 compose non-empty at 640', bad.length === 0, bad.map((b) => `${b.name}${b.err ? ':' + b.err : ':blank'}`).join(' | ').slice(0, 200));

  report('no console errors on template pages', errors.length === 0, errors.join(' | ').slice(0, 160));

  await browser.close();
  console.log(`\n${failures === 0 ? 'ALL TEMPLATE CHECKS PASSED' : failures + ' FAILED'}`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => { console.error('FATAL', e); process.exit(1); });
