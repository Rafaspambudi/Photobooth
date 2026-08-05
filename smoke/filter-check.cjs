/* Smoke test: all 23 photo filters (UI buttons, ctx.filter path,
 * color-matrix fallback path, box blur) + date stamp badge overlay. */
const puppeteer = require('puppeteer-core');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = 'http://localhost:4174';
const EXPECTED_NAMES = [
  'Original', 'B&W', 'Sepia', 'Vintage', 'Vivid', 'Cool', 'Warm', 'Noir',
  'Lembut', 'Dreamy', 'Rosy', 'Emas', 'Madu', 'Senja', 'Violet', 'Lavender',
  'Langit', 'Mint', 'Candy', 'Film', 'Pudar', 'Polar', 'Tinta',
];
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
  const consoleErrors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 160));
  });

  await page.goto(`${BASE}/#/session`, { waitUntil: 'networkidle2', timeout: 30000 });
  await page.evaluate(() => localStorage.clear());
  await page.goto(`${BASE}/#/session`, { waitUntil: 'networkidle2', timeout: 30000 });
  await sleep(800);

  const names = await page.evaluate(() => {
    const row = [...document.querySelectorAll('div')].find((d) =>
      d.className.includes('no-scrollbar') && d.className.includes('overflow-x-auto')
    );
    return row ? [...row.querySelectorAll('button')].map((b) => b.textContent.trim()) : [];
  });
  report('23 filter buttons', names.length === 23, `count=${names.length}`);
  report('all expected names present', EXPECTED_NAMES.every((n) => names.includes(n)));
  report('no duplicate names', names.length === new Set(names).size);

  const filters = await page.evaluate(async () => {
    const { FILTERS } = await import('/src/utils/filters.js');
    return FILTERS.map((f) => ({ id: f.id, name: f.name }));
  });
  report('FILTERS exports 23 entries', filters.length === 23, `count=${filters.length}`);
  report('FILTERS names match UI', filters.every((f, i) => f.name === EXPECTED_NAMES[i]));
  const ids = filters.filter((f) => f.id !== 'none').map((f) => f.id);
  report('22 non-none ids unique', ids.length === new Set(ids).size, `count=${ids.length}`);

  const ctxPath = await page.evaluate(async (ids) => {
    const m = await import('/src/utils/filters.js');
    const c = document.createElement('canvas');
    c.width = 320; c.height = 200;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 320, 200);
    g.addColorStop(0, '#ff9944'); g.addColorStop(0.5, '#44ccff'); g.addColorStop(1, '#9955ee');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 200);
    const src = c.toDataURL('image/png');
    const orig = await m.getFilteredCanvas(src, 'none');
    const od = orig.getContext('2d').getImageData(0, 0, orig.width, orig.height).data;
    const out = {};
    for (const id of ids) {
      const fc = await m.getFilteredCanvas(src, id);
      const d = fc.getContext('2d').getImageData(0, 0, fc.width, fc.height).data;
      let diff = 0;
      for (let i = 0; i < d.length; i += 40) {
        if (Math.abs(d[i] - od[i]) + Math.abs(d[i + 1] - od[i + 1]) + Math.abs(d[i + 2] - od[i + 2]) > 6) diff++;
      }
      out[id] = diff;
    }
    return out;
  }, ids);
  const noChange = ids.filter((id) => !ctxPath[id]);
  report('getFilteredCanvas changes pixels for all 22', noChange.length === 0, `unchanged=[${noChange}]`);

  const matrix = await page.evaluate(async (ids) => {
    const { applyFilterToPixels } = await import('/src/utils/filters.js');
    const samples = [[255,255,255],[128,128,128],[0,0,0],[200,30,30],[30,30,200]];
    const out = {};
    for (const id of ids) {
      const results = samples.map(([r0,g0,b0]) => {
        const d = new Uint8ClampedArray([r0,g0,b0,255]);
        applyFilterToPixels(d, id);
        return [d[0], d[1], d[2]];
      });
      out[id] = {
        results,
        changed: results.some((res, i) => {
          const s = samples[i];
          return Math.abs(res[0]-s[0]) + Math.abs(res[1]-s[1]) + Math.abs(res[2]-s[2]) > 2;
        }),
      };
    }
    return out;
  }, ids);
  const unchanged = ids.filter((id) => !matrix[id].changed);
  report('matrix path changes pixels for all 22', unchanged.length === 0, `unchanged=[${unchanged}]`);

  const gray = matrix.sepia.results[1];
  report('sepia warms gray (r>g>b)', gray[0] > gray[1] && gray[1] > gray[2], gray.join(','));
  const bw = matrix.bw.results[1];
  report('bw gray stays neutral', bw[0] === bw[1] && bw[1] === bw[2], bw.join(','));
  const film = matrix.film.results[2];
  report('film lifts blacks (bias)', film[0] > 0 && film[1] > 0 && film[2] > 0, film.join(','));
  const rosy = matrix.rosy.results[1];
  report('rosy adds red tint', rosy[0] > rosy[1], rosy.join(','));
  const ink = matrix.ink.results[1];
  report('ink gray near neutral', Math.abs(ink[0] - ink[1]) <= 1 && Math.abs(ink[1] - ink[2]) <= 1, ink.join(','));

  const blurInFallback = await page.evaluate(async () => {
    const { boxBlurPixels } = await import('/src/utils/filters.js');
    const d = new Uint8ClampedArray([0,255,0,255,  0,0,0,255,  0,0,0,255,  0,255,0,255]);
    boxBlurPixels(d, 2, 2, 1);
    return [d[1], d[5], d[9], d[13]];
  });
  report('boxBlurPixels softens (fallback blur)', blurInFallback[1] > 0 && blurInFallback[1] < 255, blurInFallback.join(','));

  /* date stamp DOM badge (Editor overlay) */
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
  await sleep(1200);
  await clickByText(page, 'Stiker');
  await sleep(800);
  const clicked = await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('Tambah Stempel Tanggal'));
    if (b) { b.click(); return true; }
    return false;
  });
  report('add date stamp (editor)', clicked);
  await sleep(1200);
  const badge = await page.evaluate(() => {
    const sp = [...document.querySelectorAll('span')].find((s) => {
      const st = s.getAttribute('style') || '';
      return st.includes('Playfair Display') && st.includes('solid');
    });
    if (!sp) return null;
    const cs = getComputedStyle(sp);
    return {
      color: cs.color,
      border: cs.borderTopWidth,
      font: cs.fontFamily.includes('Playfair Display'),
    };
  });
  report('date overlay shows formal badge', !!badge, badge ? badge.color : 'none');
  if (badge) {
    report('badge has hairline frame', badge.border !== '0px');
    report('badge uses Playfair serif font', badge.font);
  }

  report('no console errors', consoleErrors.length === 0, `errs=${consoleErrors.length}`);

  await browser.close();
  console.log(`\n${failures === 0 ? 'ALL FILTER CHECKS PASSED' : failures + ' FAILED'}`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => { console.error('FATAL', e); process.exit(1); });
