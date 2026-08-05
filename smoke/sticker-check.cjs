/* Smoke test: stickers — counts, uniqueness, add flow, pixel render,
 * and the single-date-stamp rule (no duplicate date stickers). */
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
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE ERR:', m.text().slice(0, 160)); });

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
  await sleep(1200);

  const openTab = await clickByText(page, 'Stiker');
  report('sticker tab opens', openTab);
  await sleep(800);

  const counts = await page.evaluate(() => {
    const btns = [...document.querySelectorAll('button')];
    const emoji = btns.filter((b) => (b.getAttribute('aria-label') || '').startsWith('Tambah emoji'));
    const orn = btns.filter((b) => (b.getAttribute('aria-label') || '').startsWith('Tambah ornamen'));
    const groups = [...document.querySelectorAll('p')].filter((p) =>
      ['Ekspresi', 'Cinta & Suka', 'Perayaan', 'Alam', 'Foto & Gaya', 'Makanan', 'Simbol & Lainnya'].includes(p.textContent.trim())
    );
    return { emoji: emoji.length, orn: orn.length, groups: groups.map((g) => g.textContent.trim()) };
  });
  report('emoji count >= 130', counts.emoji >= 130, `emoji=${counts.emoji}`);
  report('ornament count >= 33', counts.orn >= 33, `orn=${counts.orn}`);
  report('emoji groups rendered', counts.groups.length >= 7 && [...new Set(counts.groups)].length === 7, [...new Set(counts.groups)].join(','));

  /* no duplicate emoji / ornament entries in the data */
  const uniq = await page.evaluate(async () => {
    const { EMOJI_GROUPS, ORNAMENTS } = await import('/src/utils/stickers.js');
    const em = EMOJI_GROUPS.flatMap((g) => g.emojis);
    return {
      emojiTotal: em.length,
      emojiUnique: new Set(em).size,
      ornTotal: ORNAMENTS.length,
      ornUnique: new Set(ORNAMENTS.map((o) => o.id)).size,
    };
  });
  report(
    'emoji grid has no duplicates',
    uniq.emojiTotal === uniq.emojiUnique,
    `${uniq.emojiUnique}/${uniq.emojiTotal}`
  );
  report(
    'ornament ids have no duplicates',
    uniq.ornTotal === uniq.ornUnique,
    `${uniq.ornUnique}/${uniq.ornTotal}`
  );

  const stamps = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.textContent.includes('Stempel Tanggal')).length);
  report('date stamp button present', stamps >= 1, `stamps=${stamps}`);

  /* add sticker types and verify pixels */
  const added = await page.evaluate(() => {
    const click = (label) => {
      const b = [...document.querySelectorAll('button')].find((x) => x.getAttribute('aria-label') === label);
      if (b) { b.click(); return true; }
      return false;
    };
    return {
      emoji: click('Tambah emoji 😎'),
      orn: click('Tambah ornamen Kupu-kupu'),
      date: [...document.querySelectorAll('button')].some((b) => b.textContent.includes('Tambah Stempel Tanggal'))
        ? (() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('Tambah Stempel Tanggal')); b.click(); return true; })()
        : false,
    };
  });
  report('add emoji 😎', added.emoji);
  report('add ornament Kupu-kupu', added.orn);
  report('add date stamp', added.date);
  await sleep(1500);

  /* each placed sticker must render EXACTLY one content element — a
   * regression once stacked the emoji glyph twice (emoji span + text
   * fallback span) vertically inside the same StickerItem box */
  const spanPerSticker = await page.evaluate(() => {
    const items = [...document.querySelectorAll('[aria-label^="Stiker "]')];
    return items.map((el) => {
      const directContent = [...el.children].flatMap((d) => [...d.children]);
      const spans = directContent.filter((n) => n.tagName === 'SPAN');
      const imgs = directContent.filter((n) => n.tagName === 'IMG');
      return { label: el.getAttribute('aria-label'), spans: spans.length, imgs: imgs.length };
    });
  });
  const anyStacked = spanPerSticker.some((x) => x.spans > 1 || x.imgs > 1 || (x.spans + x.imgs) > 1);
  report(
    'each sticker renders exactly 1 glyph (no vertical stacking)',
    !anyStacked,
    spanPerSticker.map((x) => `${x.label}=${x.spans + x.imgs}`).join(',')
  );

  /* click the date button 3 more times: must stay at exactly ONE date stamp */
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('Tambah Stempel Tanggal'));
      b?.click();
    });
    await sleep(400);
  }
  await sleep(1200);
  const dateCount = await page.evaluate(
    () => [...document.querySelectorAll('[aria-label^="Stiker"]')].filter((e) => e.getAttribute('aria-label') === 'Stiker date').length
  );
  report('date stamp never duplicates', dateCount === 1, `date=${dateCount}`);

  /* hard guarantee lives in the store itself: even a direct addSticker
   * call with a second date stamp must be ignored */
  const storeGuard = await page.evaluate(async () => {
    const { useStore } = await import('/src/store/photoboothStore.js');
    const s = useStore.getState();
    s.addSticker({ type: 'date', value: 'TEST', color: '#b3261e', size: 0.11 });
    s.addSticker({ type: 'date', value: 'TEST2', color: '#b3261e', size: 0.11 });
    return useStore.getState().stickers.filter((st) => st.type === 'date').length;
  });
  report('store blocks direct duplicate date adds', storeGuard === 1, `date=${storeGuard}`);

  /* clicking date again selects the existing stamp (quick panel appears) */
  const selected = await page.evaluate(() => {
    const bars = [...document.querySelectorAll('div')].filter(
      (d) => d.textContent.includes('Tanggal') && d.querySelector('input[type="range"]')
    );
    return bars.length > 0;
  });
  report('existing date stamp selected on re-click', selected);

  /* THE ANTI-DOUBLE-RENDER GUARANTEE: the editor preview canvas must NOT
   * draw stickers at all (stickers are rendered by the DOM overlay only).
   * Previously the canvas drew the sticker AND the DOM overlay drew it
   * again — two glyphs with different fonts/baselines stacked with a
   * small offset, looking like "ganda berlipat". */
  const previewPx = await page.evaluate(() => {
    const c = document.querySelector('canvas[aria-label="Pratinjau hasil photobooth"]');
    if (!c) return null;
    const ctx = c.getContext('2d');
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    const W = c.width, H = c.height;
    const isGlyph = (r, g, b) => g > 200 && r > 40;      // anything but the pure green fake-camera photo
    const isRed = (r, g, b) => r > 150 && r < 215 && g < 80 && b < 70; // #b3261e date badge
    let glyph = 0, red = 0;
    const anchors = [...document.querySelectorAll('[aria-label^="Stiker "]')];
    for (const a of anchors) {
      const br = a.getBoundingClientRect();
      if (!br.width || !br.height) continue;
      const x0 = Math.max(0, Math.floor((br.left / innerWidth) * W));
      const x1 = Math.min(W, Math.ceil((br.right / innerWidth) * W));
      const y0 = Math.max(0, Math.floor((br.top / innerHeight) * H));
      const y1 = Math.min(H, Math.ceil((br.bottom / innerHeight) * H));
      for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) {
        const i = (y * W + x) * 4;
        if (isGlyph(d[i], d[i + 1], d[i + 2])) glyph++;
        if (isRed(d[i], d[i + 1], d[i + 2])) red++;
      }
    }
    return { W, H, anchors: anchors.length, glyph, red };
  });
  if (!previewPx) { report('preview canvas', false); } else {
    report('DOM overlay still shows all stickers', previewPx.anchors === 3, `anchors=${previewPx.anchors}`);
    report(
      'preview canvas keeps stickers off (no double render)',
      previewPx.glyph === 0 && previewPx.red === 0,
      `glyph=${previewPx.glyph} red=${previewPx.red}`
    );
  }

  /* the EXPORT image must still contain every sticker (Result page renders
   * a full composeCanvas WITH stickers) — proves we only removed the
   * duplicate, not the sticker itself */
  await clickByText(page, 'Selesai');
  await sleep(3200);
  await page.goto(`${BASE}/#/result`, { waitUntil: 'networkidle2', timeout: 30000 });
  await sleep(2500);
  const exportPx = await page.evaluate(async () => {
    const { useStore } = await import('/src/store/photoboothStore.js');
    const { getTemplate, buildGeometry } = await import('/src/utils/templates.js');
    const s = useStore.getState();
    const g = buildGeometry(getTemplate(s.templateId), s.layout, Math.max(1, s.photos.length), 1200);
    const img = document.querySelector('img[alt="Hasil photobooth final"]');
    if (!img || !img.complete) {
      await new Promise((res) => { img.onload = res; });
    }
    const c = document.createElement('canvas');
    c.width = g.canvasW; c.height = g.canvasH;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    const W = c.width, H = c.height;
    const isGlyph = (r, g_, b) => g_ > 200 && r > 40;
    const isDateColor = (r, g_, b) => Math.abs(r - g_) < 14 && Math.abs(g_ - b) < 14 && r > 15 && r < 80;
    const isNearWhite = (r, g_, b) => r > 235 && g_ > 235 && b > 235;
    let emoji = 0, orn = 0, date = 0, dateStencil = 0;
    for (const st of s.stickers) {
      const cx = Math.round(st.x * W), cy = Math.round(st.y * H);
      const half = Math.round((st.size * W) / 2);
      let n = 0, dateN = 0, whiteN = 0;
      for (let y = cy - half; y < cy + half; y += 2)
        for (let x = cx - half; x < cx + half; x += 2) {
          if (x < 0 || y < 0 || x >= W || y >= H) continue;
          const i = (y * W + x) * 4;
          if (isGlyph(d[i], d[i + 1], d[i + 2])) n++;
          if (isDateColor(d[i], d[i + 1], d[i + 2])) dateN++;
          if (isNearWhite(d[i], d[i + 1], d[i + 2])) whiteN++;
        }
      if (st.type === 'emoji') emoji += n;
      if (st.type === 'ornament') orn += n;
      if (st.type === 'date') { date += dateN; dateStencil += whiteN; }
    }
    return { emoji, orn, date, dateStencil };
  });
  report('export image renders emoji sticker', exportPx.emoji > 0, `glyph=${exportPx.emoji}`);
  report('export image renders ornament sticker', exportPx.orn > 0, `glyph=${exportPx.orn}`);
  report(
    'export image renders formal date text',
    exportPx.date > 0,
    `dark=${exportPx.date}`
  );
  report(
    'export date glyphs plain (no white stencil)',
    exportPx.dateStencil < 2,
    `white=${exportPx.dateStencil}`
  );

  /* back to the editor for the restart regression below */
  await clickByText(page, 'Edit Lagi');
  await sleep(2000);
  await page.goto(`${BASE}/#/editor`, { waitUntil: 'networkidle2', timeout: 30000 });
  await sleep(1200);

  /* regression: "← Ambil Ulang" must start a brand-new session — old
   * photos AND stickers from the previous frame must not accumulate */
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('Ambil Ulang'));
    el?.click();
  });
  await sleep(2500);
  report('session restarts with 0 photos', (await countPhotos(page)) === 0);
  for (let i = 0; i < 4; i++) {
    let tries = 0;
    while (tries < 8 && (await countPhotos(page)) === i) {
      await clickByText(page, 'Jepret Manual');
      await sleep(500);
      tries++;
    }
  }
  await clickByText(page, 'Lanjut ke Editor');
  await sleep(1800);
  await page.goto(`${BASE}/#/editor`, { waitUntil: 'networkidle2', timeout: 30000 });
  await sleep(1200);
  const freshStickers = await page.evaluate(() => document.querySelectorAll('[aria-label^="Stiker"]').length);
  report('new session starts with 0 stickers', freshStickers === 0, `stickers=${freshStickers}`);
  await page.evaluate(() => {
    const tab = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Stiker' && x.offsetParent !== null);
    tab?.click();
  });
  await sleep(700);
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('button')].find((x) => x.getAttribute('aria-label') === 'Tambah emoji 😎' && x.offsetParent !== null);
    el?.click();
  });
  await sleep(1000);
  const oneSticker = await page.evaluate(() => document.querySelectorAll('[aria-label^="Stiker"]').length);
  report('one click adds exactly 1 sticker', oneSticker === 1, `stickers=${oneSticker}`);

  await browser.close();
  console.log(`\n${failures === 0 ? 'ALL STICKER CHECKS PASSED' : failures + ' FAILED'}`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => { console.error('FATAL', e); process.exit(1); });
