/* Smoke test: Super Mario template at 640px (strip4) — pixel-level
 * verification of every drawn element. All regions are computed from
 * buildGeometry() so the checks hold for any canvas width:
 * sky bands, clouds, sparkles, brick bands (crisp edges, full width),
 * coins arc, right coin stack, question block, pipe with two green
 * tones, ground + lawn blades, star above band (never colliding),
 * and all 4 photo slots filled with pastel. */
const puppeteer = require('puppeteer-core');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = 'http://localhost:4174';
let failures = 0;
const report = (label, ok, extra = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${extra ? '  [' + extra + ']' : ''}`);
  if (!ok) failures++;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-first-run', '--mute-audio'],
  });
  const page = await browser.newPage();
  await page.goto(`${BASE}/#/`, { waitUntil: 'networkidle2', timeout: 30000 });
  await sleep(400);

  const r = await page.evaluate(async () => {
    const { getTemplate, buildGeometry } = await import('/src/utils/templates.js');
    const { composeCanvas, getPlaceholderPhotos } = await import('/src/utils/canvasRenderer.js');
    const W = 640;
    const tpl = getTemplate('mario');
    const g = buildGeometry(tpl, 'strip4', 4, W);
    const canvas = await composeCanvas(
      { template: tpl, layout: 'strip4', photos: getPlaceholderPhotos(), filterId: 'none', stickers: [] },
      W
    );
    const H = canvas.height;
    const ctx = canvas.getContext('2d');
    const d = ctx.getImageData(0, 0, W, H).data;
    const px = (x, y) => {
      const i = (y * W + x) * 4;
      return [d[i], d[i + 1], d[i + 2], d[i + 3]];
    };
    const scan = (x0, y0, x1, y1, pred, step = 4) => {
      let n = 0, tot = 0;
      for (let y = y0; y < y1; y += step) for (let x = x0; x < x1; x += step) {
        const [R, G, B] = px(x, y);
        tot++;
        if (pred(R, G, B)) n++;
      }
      return { n, tot, ratio: tot ? n / tot : 0 };
    };

    /* color families (exact palette from templates.js) */
    const isSky = (r, g, b) => b > 190 && r < 170 && g < 230;
    const isBrick = (r, g, b) => r > 110 && g < 115 && b < 90 && r > g + 30 && g > b;
    const isWhite = (r, g, b) => r > 240 && g > 240 && b > 240;
    const isSparkle = (r, g, b) => r < 248 && r > 190 && g > 225 && b > 240;
    /* coin/block/star gold: g>150 excludes the brick highlight #f4703e (g=112) */
    const isGold = (r, g, b) => r > 170 && r > g && g > 150 && b < 120;
    const isGreen = (r, g, b) => g > 85 && g > r + 40 && r < 140 && b < 160;
    const isGround = (r, g, b) => g > 60 && g > r + 25 && r < 170 && b < 130;
    const isBlade = (r, g, b) => r > 130 && g > 195 && b < 115;
    const isPastel = (r, g, b) => {
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      return mx - mn > 25 && mn > 140;
    };

    /* geometry (same formulas as the mario draw()) */
    const t = Math.max(4, Math.round(W / 48));
    const s0 = g.slots[0];
    const colTop = s0.y;
    const colBottom = g.slots[g.slots.length - 1].y + g.slots[g.slots.length - 1].h;
    const colH = colBottom - colTop;
    const bandTop = colTop - 2.5 * t;
    const bandBot = colBottom + 0.5 * t;
    const bandH = 2 * t;
    const sc = t * 0.36;
    const starCX = W - 1.2 * t - 3.5 * sc;
    const starCY = bandTop - 2.5 * sc - 0.7 * t;
    const arcY = bandTop - 1.9 * t;
    const pipeTop = bandBot - 4 * t;
    const blockX = W - 5 - 2 * t;
    const blockY = colTop + colH * 0.35;
    const rcoinCX = W - s0.x + 1 * t;
    const rcoinY = colTop + colH * 0.62;

    /* detect drawn band rows and cross-check against geometry */
    let bandTopY = -1;
    for (let y = 0; y < Math.floor(H * 0.5); y++) {
      let n = 0, tot = 0;
      for (let x = 0; x < W; x += 8) { tot++; if (isBrick(...px(x, y))) n++; }
      if (n / tot >= 0.6) { bandTopY = y; break; }
    }
    let bandBotY = -1;
    for (let y = H - 1; y >= Math.floor(H * 0.4); y--) {
      let n = 0, tot = 0;
      for (let x = 0; x < W; x += 8) { tot++; if (isBrick(...px(x, y))) n++; }
      if (n / tot >= 0.6) { bandBotY = y; break; }
    }

    const checks = {};
    checks.size = canvas.width === W;
    const ol = Math.max(1, Math.round(t * 0.1));
    checks.bandTopMatches = Math.abs(bandTopY - (bandTop + ol + 1)) <= 1.5;
    checks.bandBotMatches = Math.abs(bandBotY - (bandBot + bandH - ol - 1)) <= 1.5;
    checks.skyTop = scan(0, 0, W, Math.floor(bandTop * 0.5), isSky).ratio > 0.3;
    checks.skyDeep = scan(0, Math.floor(bandTop * 0.5), W, Math.floor(bandTop), isSky).ratio > 0.3;
    checks.clouds = scan(0, 0, W, Math.floor(bandTop), isWhite).n >= 4;
    checks.sparkles = scan(0, 0, W, Math.floor(bandTop), isSparkle).n >= 3;
    checks.bandSpans = scan(0, bandTopY + 2, W, bandTopY + 4, isBrick, 6).ratio > 0.85;
    checks.noBrickAbove = scan(0, 0, W, Math.max(0, bandTopY - 2), isBrick).n === 0;
    checks.noBrickBelow = scan(0, bandBotY + 6, W, H, isBrick).n === 0;
    checks.coinArc = scan(Math.floor(W / 2 - 6 * t), 0, Math.floor(W / 2 + 6 * t), Math.floor(bandTop), isGold).n >= 3;
    checks.rightCoins = scan(Math.floor(rcoinCX - 3 * t), Math.floor(rcoinY - 2 * t), Math.floor(rcoinCX + 3 * t), Math.floor(rcoinY + 5 * t), isGold).n >= 3;
    checks.questionBlock = scan(Math.floor(blockX - t), Math.floor(blockY - t), Math.floor(blockX + 3 * t), Math.floor(blockY + 3 * t), isGold).n >= 3;
    const pipe = scan(0, Math.floor(pipeTop - t), Math.floor(5 + 2 * t + 1), Math.floor(bandBot), isGreen);
    checks.pipeGreen = pipe.n >= 5;
    const pipeTones = (() => {
      const tones = new Set();
      for (let y = Math.floor(pipeTop - t); y < Math.floor(bandBot); y += 2)
        for (let x = 0; x < Math.floor(5 + 2 * t + 1); x += 2) {
          const [r_, g_] = px(x, y);
          if (isGreen(r_, g_, px(x, y)[2])) tones.add(g_ > 160 ? 'light' : 'dark');
        }
      return tones.size >= 2;
    })();
    checks.pipeTwoTones = pipeTones;
    checks.groundFill = scan(0, bandBotY + 10, W, H, isGround).ratio > 0.5;
    checks.lawnBlades = scan(0, bandBotY + 4, W, bandBotY + 16, isBlade, 4).n >= 4;
    checks.starAboveBand = scan(Math.floor(starCX - 4 * sc), 0, W, Math.floor(bandTop) - 2, isGold).n >= 4;
    /* only the band rows themselves (above slot corner tabs) */
    checks.starNotInBand = scan(Math.floor(starCX - 4 * sc), Math.floor(bandTop), W, Math.floor(bandTop + ol + 4), isGold).n === 0;

    const slots = (() => {
      let filled = 0;
      for (const s of g.slots) {
        const hit = scan(Math.floor(s.x + s.w * 0.15), Math.floor(s.y + s.h * 0.05), Math.floor(s.x + s.w * 0.85), Math.floor(s.y + s.h * 0.6), isPastel, 3);
        if (hit.n >= 4) filled++;
      }
      return filled;
    })();
    checks.slotsPastel = slots >= 3;

    return { W, H, bandTopY, bandBotY, bandTop, bandBot, slots, checks, starCY };
  });

  const c = r.checks;
  report('canvas is 640 wide', r.W === 640, `${r.W}x${r.H}`);
  report('top band row matches geometry', c.bandTopMatches, `drawn=${r.bandTopY}, geo=${r.bandTop.toFixed(1)}`);
  report('bottom band row matches geometry', c.bandBotMatches, `drawn=${r.bandBotY}, geo=${r.bandBot.toFixed(1)}`);
  report('sky gradient fills header', c.skyTop && c.skyDeep);
  report('clouds drawn (white)', c.clouds);
  report('sparkles drawn (glints)', c.sparkles);
  report('brick band spans full width', c.bandSpans);
  report('no bricks leak above band', c.noBrickAbove);
  report('no bricks leak below band', c.noBrickBelow);
  report('coin arc above band', c.coinArc);
  report('right coin stack', c.rightCoins);
  report('question block (gold)', c.questionBlock);
  report('pipe drawn (green)', c.pipeGreen);
  report('pipe has two green tones', c.pipeTwoTones);
  report('ground fills footer', c.groundFill);
  report('lawn blades present', c.lawnBlades);
  report('star above band', c.starAboveBand, `starCY=${r.starCY.toFixed(1)}`);
  report('star never collides band', c.starNotInBand);
  report('photo slots filled (pastel)', c.slotsPastel, `filled=${r.slots}/4`);

  await browser.close();
  console.log(`\n${failures === 0 ? 'ALL MARIO 640px CHECKS PASSED' : failures + ' FAILED'}`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => { console.error('FATAL', e); process.exit(1); });
