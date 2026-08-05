/* Smoke test: perf — the Editor panel must never remount during slider
 * drags (a remount would recreate canvases: count getContext calls). */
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

const countPhotos = (page) => page.$$eval('img[alt^="Foto"]', (imgs) => imgs.length);

/* Drag the selected sticker's size slider via ~25 input events. */
const dragSlider = (page) =>
  page.evaluate(() => {
    window.__ctxCount = 0;
    const slider = document.querySelector('input[type="range"]');
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    let v = 0.1;
    const tick = () => {
      setter.call(slider, String(v));
      slider.dispatchEvent(new Event('input', { bubbles: true }));
      v += 0.008;
      if (v <= 0.34) setTimeout(tick, 100);
    };
    tick();
  });

async function main() {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: [
      '--use-fake-ui-for-media-stream',
      '--use-fake-device-for-media-stream',
      '--no-first-run',
      '--mute-audio',
    ],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  const consoleErrors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 160));
  });

  await page.goto(`${BASE}/#/session`, { waitUntil: 'networkidle2', timeout: 30000 });
  await page.evaluate(() => localStorage.clear());
  await page.goto(`${BASE}/#/session`, { waitUntil: 'networkidle2', timeout: 30000 });
  await sleep(800);
  for (let i = 0; i < 4; i++) {
    let tries = 0;
    while (tries < 8 && (await countPhotos(page)) === i) {
      await clickByText(page, 'Jepret Manual');
      await sleep(500);
      tries++;
    }
    report(`capture ${i + 1}/4`, (await countPhotos(page)) === i + 1);
  }
  await clickByText(page, 'Lanjut ke Editor');
  await sleep(1500);
  await page.goto(`${BASE}/#/editor`, { waitUntil: 'networkidle2', timeout: 30000 });
  await sleep(1500);

  await page.evaluate(() => {
    if (!window.__ctxCount) {
      window.__ctxCount = 0;
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (...args) {
        window.__ctxCount++;
        return orig.apply(this, args);
      };
    }
  });

  await clickByText(page, 'Stiker');
  await sleep(800);
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find(
      (x) => x.getAttribute('aria-label') === 'Tambah emoji 😎'
    );
    b?.click();
  });
  await sleep(800);
  await page.evaluate(() => {
    const el = document.querySelector('[aria-label^="Stiker"]');
    el?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 }));
  });
  await sleep(600);
  const hasSlider = await page.evaluate(() => !!document.querySelector('input[type="range"]'));
  report('size slider visible', hasSlider);

  /* 1. sticker tab: drag slider, panel must not remount */
  await dragSlider(page);
  await sleep(2800);
  const ctxDuringStickerDrag = await page.evaluate(() => window.__ctxCount);
  report('sticker drag: panel not remounted', ctxDuringStickerDrag <= 8, `getContext=${ctxDuringStickerDrag}`);

  /* 2. frame tab: 50 TemplateCards; drag must not rebuild them */
  await clickByText(page, 'Frame');
  await sleep(2500);
  const frameImgs = await page.evaluate(() => document.querySelectorAll('img[alt^="Pratinjau frame"]').length);
  report('frame strip thumbnails rendered', frameImgs > 0, `count=${frameImgs}`);
  await dragSlider(page);
  await sleep(2800);
  const ctxDuringFrameDrag = await page.evaluate(() => window.__ctxCount);
  report('frame tab: no card rebuild during drag', ctxDuringFrameDrag <= 8, `getContext=${ctxDuringFrameDrag}`);

  /* 3. filter tab: 23 thumbs; drag must not rebuild them */
  await clickByText(page, 'Filter');
  await sleep(3500);
  const filterCanvases = await page.evaluate(
    () => document.querySelectorAll('canvas[width="64"]').length
  );
  report('filter thumbs rendered (23)', filterCanvases >= 23, `count=${filterCanvases}`);
  await dragSlider(page);
  await sleep(2800);
  const ctxDuringFilterDrag = await page.evaluate(() => window.__ctxCount);
  report('filter tab: no thumb rebuild during drag', ctxDuringFilterDrag <= 8, `getContext=${ctxDuringFilterDrag}`);

  /* 4. preview canvas still recomposites (debounced) */
  const preview = await page.evaluate(() => {
    const c = document.querySelector('canvas[aria-label="Pratinjau hasil photobooth"]');
    const ctx = c.getContext('2d');
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    return { w: c.width, h: c.height, nonEmpty: d.some((v, i) => i % 4 !== 3 && v > 0) };
  });
  report('preview canvas composed', preview.nonEmpty, `${preview.w}x${preview.h}`);

  report('no console errors', consoleErrors.length === 0, `errs=${consoleErrors.length}`);

  await browser.close();
  console.log(`\n${failures === 0 ? 'ALL PERF CHECKS PASSED' : failures + ' FAILED'}`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => { console.error('FATAL', e); process.exit(1); });
