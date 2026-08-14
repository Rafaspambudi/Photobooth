/* Smoke test: slot geometry — every template × every layout builds a
 * canvas and keeps every photo slot fully inside canvas bounds. */
const puppeteer = require('puppeteer-core');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = 'http://localhost:4174';
let failures = 0;
const report = (label, ok, extra = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${extra ? '  [' + extra + ']' : ''}`);
  if (!ok) failures++;
};

const LAYOUTS = [
  { name: 'single', count: 1 },
  { name: 'strip2', count: 2 },
  { name: 'strip4', count: 4 },
  { name: 'grid', count: 4 },
];

async function main() {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-first-run', '--mute-audio'],
  });
  const page = await browser.newPage();
  await page.goto(`${BASE}/#/`, { waitUntil: 'networkidle2', timeout: 30000 });
  await sleep(500);

  const result = await page.evaluate(async (layouts) => {
    const { TEMPLATES, buildGeometry } = await import('/src/utils/templates.js');
    const rows = [];
    let bad = 0;
    for (const tpl of TEMPLATES) {
      const buckets = new Set();
      let ok = true;
      let detail = '';
      for (const l of layouts) {
        try {
          const g = buildGeometry(tpl, l.name, l.count, 1200);
          if (!(g.canvasW > 0) || !(g.canvasH > 0)) { ok = false; detail = `${l.name}:badCanvas`; break; }
          if (g.slots.length < l.count) { ok = false; detail = `${l.name}:slots=${g.slots.length}`; break; }
          for (const s of g.slots) {
            if (!(s.w > 0) || !(s.h > 0) || s.x < 0 || s.y < 0 || s.x + s.w > g.canvasW + 0.5 || s.y + s.h > g.canvasH + 0.5) {
              ok = false; detail = `${l.name}:out@${s.x},${s.y},${s.w}x${s.h}`; break;
            }
            buckets.add(Math.round(s.x / 10));
          }
        } catch (e) {
          ok = false;
          detail = `${l.name}:${String(e).slice(0, 80)}`;
          break;
        }
      }
      if (!ok) bad++;
      rows.push({ name: tpl.name, ok, buckets: buckets.size, detail });
    }
    return { total: TEMPLATES.length, bad, rows };
  }, LAYOUTS);

  for (const r of result.rows) {
    report(`${r.name}`, r.ok, r.ok ? `slotBuckets=${r.buckets}` : r.detail);
  }
  report('all 100 templates × layouts in bounds', result.bad === 0, `${result.total - result.bad}/${result.total}`);

  await browser.close();
  console.log(`\n${failures === 0 ? 'ALL SLOT REGION CHECKS PASSED' : failures + ' FAILED'}`);
  process.exit(failures === 0 ? 0 : 1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
main().catch((e) => { console.error('FATAL', e); process.exit(1); });
