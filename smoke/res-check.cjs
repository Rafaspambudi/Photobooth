/* Smoke test: result page — capture 4 photos, finish editing, and the
 * final HD result image must load at full export resolution. */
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
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });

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
  await sleep(1800);
  await clickByText(page, 'Selesai');
  await sleep(2500);

  const fin = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll('img')].filter((i) => i.alt && i.alt.includes('Hasil'));
    const loader = [...document.querySelectorAll('[aria-label*="Menyiapkan"],[role="progressbar"]')];
    return {
      present: imgs.length > 0,
      naturalW: imgs[0]?.naturalWidth || 0,
      naturalH: imgs[0]?.naturalHeight || 0,
      loaderVisible: loader.some((l) => l.offsetParent !== null),
      url: location.hash,
    };
  });
  report('result page reached', fin.url.includes('result'), fin.url);
  report('final HD image rendered', fin.present && fin.naturalW >= 1000, `${fin.naturalW}x${fin.naturalH}`);
  report('no infinite loading state', !fin.loaderVisible);
  report('no console errors on result', errors.length === 0, errors.join(' | ').slice(0, 160));

  await browser.close();
  console.log(`\n${failures === 0 ? 'ALL RESULT CHECKS PASSED' : failures + ' FAILED'}`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => { console.error('FATAL', e); process.exit(1); });
