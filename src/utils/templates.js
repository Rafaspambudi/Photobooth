import { drawOrnament } from './stickers';
import { SYSTEM_TEMPLATES_A } from './systemConfigsA';
import { SYSTEM_TEMPLATES_B } from './systemConfigsB';

const TAU = Math.PI * 2;

/* ---------- shared canvas helpers ---------- */

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  rr(ctx, x, y, w, h, r);
  ctx.fill();
}

export function strokeRR(ctx, x, y, w, h, r, color, lw = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  rr(ctx, x, y, w, h, r);
  ctx.stroke();
}

/* Organic blob outline (smoothly interpolated lobes). Used for organic
 * photo frames; `phase` rotates the lobe pattern for per-slot variety. */
export function blobPath(ctx, cx, cy, rx, ry, phase = 0) {
  const lobes = [1.08, 0.94, 1.12, 0.9, 1.06, 0.96, 1.1, 0.93];
  const n = lobes.length;
  ctx.beginPath();
  for (let i = 0; i <= 128; i++) {
    const a = (i / 128) * Math.PI * 2 + phase;
    const t = ((((a / (Math.PI * 2)) * n) % n) + n) % n;
    const li = Math.floor(t);
    const f = t - li;
    const k = lobes[li] * (1 - f) + lobes[(li + 1) % n] * f;
    const px = cx + Math.cos(a) * rx * k;
    const py = cy + Math.sin(a) * ry * k;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function drawSpaced(ctx, text, x, y, size, family, weight, color, spacing = 0) {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if ('letterSpacing' in ctx) {
    ctx.letterSpacing = `${spacing}px`;
    ctx.fillText(text, x, y);
    ctx.letterSpacing = '0px';
  } else {
    const chars = [...text];
    const widths = chars.map((c) => ctx.measureText(c).width);
    const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
    let cur = x - total / 2;
    chars.forEach((c, i) => {
      ctx.fillText(c, cur + widths[i] / 2, y);
      cur += widths[i] + spacing;
    });
  }
}

export function drawTape(ctx, x, y, w, h, rot, color = '#e9dcba', alpha = 0.75) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((rot * Math.PI) / 180);
  ctx.globalAlpha = alpha;
  fillRR(ctx, -w / 2, -h / 2, w, h, h * 0.12, color);
  ctx.restore();
}

export function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* eucalyptus-style sprig: a stem with paired leaves, rotated into place */
export function sprig(ctx, x, y, angle, len, leafColor, stemColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = stemColor;
  ctx.lineWidth = Math.max(2, len * 0.02);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -len);
  ctx.stroke();
  for (const t of [0.28, 0.52, 0.76]) {
    const py = -len * t;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(0, py);
      ctx.rotate(side * 0.9);
      ctx.fillStyle = leafColor;
      ctx.beginPath();
      ctx.ellipse(0, -len * 0.15, len * 0.038, len * 0.14, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.save();
  ctx.translate(0, -len);
  ctx.rotate(-0.55);
  ctx.fillStyle = leafColor;
  ctx.beginPath();
  ctx.ellipse(0, -len * 0.13, len * 0.038, len * 0.13, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/* soft fluffy cloud blob */
function cloud(ctx, x, y, w, color) {
  const h = w * 0.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(-w * 0.28, 0, w * 0.26, 0, TAU);
  ctx.arc(0, -h * 0.2, w * 0.32, 0, TAU);
  ctx.arc(w * 0.28, 0, w * 0.26, 0, TAU);
  ctx.fill();
  ctx.fillRect(-w * 0.54, -h * 0.04, w * 1.08, h * 0.54);
  ctx.restore();
}

/* four-point sparkle star */
export function star4(ctx, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.lineTo(Math.cos(a + Math.PI / 4) * r * 0.32, Math.sin(a + Math.PI / 4) * r * 0.32);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/* 8-bit pixel heart */
function pixelHeart(ctx, x, y, s, color) {
  const px = s / 6;
  const rows = [
    [0, 1, 1, 0, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1],
    [0, 1, 1, 1, 1, 1, 0],
    [0, 0, 1, 1, 1, 0, 0],
    [0, 0, 0, 1, 0, 0, 0],
  ];
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  rows.forEach((row, ry) => {
    row.forEach((v, rx) => {
      if (v) ctx.fillRect((rx - 3) * px, (ry - 2.5) * px, px, px);
    });
  });
  ctx.restore();
}

/* ---------- geometry ---------- */

export function buildGeometry(tpl, layout, photoCount, W) {
  const n =
    layout === 'single' ? 1 : Math.max(2, parseInt(layout.replace('strip', ''), 10) || photoCount);
  const isSingle = layout === 'single';
  const padX = isSingle ? tpl.singlePadX : tpl.stripPadX;
  const slotW = W - padX * 2;
  const slotH = Math.round(slotW * 0.75);
  const headerH = tpl.headerH ?? 0;
  const footerH = tpl.footerH ?? 0;
  const gapY = tpl.gapY ?? 24;
  const padY = tpl.padY ?? 46;
  const H = headerH + footerH + n * slotH + (n - 1) * gapY + padY * 2;
  const slots = [];
  for (let i = 0; i < n; i++) {
    slots.push({
      x: padX,
      y: headerH + padY + i * (slotH + gapY),
      w: slotW,
      h: slotH,
      rot: isSingle ? 0 : (tpl.tilts?.[i] ?? 0),
      radius: tpl.slotRadius ?? 0,
      shape: tpl.slotShape ?? 'rect',
      blobPhase: i * 0.55,
    });
  }
  return { canvasW: W, canvasH: H, slots, headerH, footerH, layout };
}

/* ---------- template definitions ---------- */

const studio = {
  id: 'studio',
  name: 'Studio Klasik',
  category: 'Klasik',
  desc: 'Frame foto klasik bergaya studio — cream paper dengan border ganda.',
  swatches: ['#f4ecdc', '#fdf6ec', '#efe4d0'],
  defaultBg: '#f4ecdc',
  stripPadX: 90,
  singlePadX: 110,
  padY: 58,
  headerH: 150,
  footerH: 64,
  gapY: 28,
  thumbLayout: 'strip3',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, slots } = g;
    ctx.fillStyle = bgColor || '#f4ecdc';
    ctx.fillRect(0, 0, W, H);
    strokeRR(ctx, 22, 22, W - 44, H - 44, 8, '#2f2620', 3);
    strokeRR(ctx, 34, 34, W - 68, H - 68, 6, '#2f2620', 1);
    const gold = '#d4af37';
    const L = 26;
    for (const [cx, cy, dx, dy] of [
      [34, 34, 1, 1],
      [W - 34, 34, -1, 1],
      [34, H - 34, 1, -1],
      [W - 34, H - 34, -1, -1],
    ]) {
      ctx.strokeStyle = gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * L);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * L, cy);
      ctx.stroke();
    }
    ctx.strokeStyle = '#2f2620';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 150, 66);
    ctx.lineTo(W / 2 - 40, 66);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 + 40, 66);
    ctx.lineTo(W / 2 + 150, 66);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W / 2, 66, 5, 0, TAU);
    ctx.fillStyle = '#2f2620';
    ctx.fill();
    // faint inner lining behind each photo
    slots.forEach((s) =>
      fillRR(ctx, s.x - 5, s.y - 5, s.w + 10, s.h + 10, 2, 'rgba(47,38,32,0.08)')
    );
  },
  drawSlotOverlay() {},
  drawForeground(ctx, g) {
    if (g.layout !== 'single' && g.slots.length >= 2) {
      const s = g.slots[0];
      drawTape(ctx, s.x + 26, s.y - 4, 96, 30, -13);
      drawTape(ctx, s.x + s.w - 26, s.y - 4, 96, 30, 13);
    } else {
      const s = g.slots[0];
      drawTape(ctx, s.x + 30, s.y + 24, 110, 32, -14);
      drawTape(ctx, s.x + s.w - 30, s.y + 24, 110, 32, 14);
    }
  },
};

const polaroid = {
  id: 'polaroid',
  name: 'Polaroid',
  category: 'Aesthetic',
  desc: 'Instant photo klasik — bingkai putih dengan caption tulisan tangan.',
  swatches: ['#fffdf6', '#fdf3e7', '#f0f7fa'],
  defaultBg: '#fffdf6',
  stripPadX: 64,
  singlePadX: 90,
  padY: 40,
  headerH: 0,
  footerH: 0,
  gapY: 52,
  thumbLayout: 'single',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, slots } = g;
    ctx.fillStyle = bgColor || '#fffdf6';
    ctx.fillRect(0, 0, W, H);
    slots.forEach((s) => {
      const card = { x: s.x - 12, y: s.y - 12, w: s.w + 24, h: s.h + 96 };
      fillRR(ctx, card.x + 7, card.y + 10, card.w, card.h, 4, 'rgba(0,0,0,0.14)');
      fillRR(ctx, card.x, card.y, card.w, card.h, 4, '#ffffff');
      ctx.strokeStyle = 'rgba(0,0,0,0.08)';
      ctx.lineWidth = 1;
      rr(ctx, card.x, card.y, card.w, card.h, 4);
      ctx.stroke();
      drawTape(ctx, s.x + s.w / 2, s.y - 14, 40, 84, g.layout === 'single' ? 0 : 2);
    });
  },
  drawSlotOverlay() {},
  drawForeground() {},
};

const film = {
  id: 'film',
  name: 'Vintage 35mm',
  category: 'Retro',
  desc: 'Film strip hitam dengan lubang sproket di sisi foto.',
  swatches: ['#141312', '#1e1c19', '#262320'],
  defaultBg: '#141312',
  stripPadX: 102,
  singlePadX: 120,
  padY: 44,
  headerH: 118,
  footerH: 84,
  gapY: 26,
  thumbLayout: 'strip3',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, slots } = g;
    ctx.fillStyle = bgColor || '#141312';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#0c0b0a';
    const holeW = 24;
    const holeH = 15;
    for (const s of slots) {
      for (let y = s.y + 6; y < s.y + s.h - 6; y += 44) {
        rr(ctx, (s.x - 102) / 2 + 18, y, holeW, holeH, 4);
        ctx.fill();
        rr(ctx, W - (s.x - 102) / 2 - 18 - holeW, y, holeW, holeH, 4);
        ctx.fill();
      }
    }
    // sprocket edge strips
    ctx.fillStyle = '#0c0b0a';
    ctx.fillRect(20, 0, 16, H);
    ctx.fillRect(W - 36, 0, 16, H);
    // film frame markers
    ctx.strokeStyle = '#4a443c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 190, 64);
    ctx.lineTo(W / 2 + 190, 64);
    ctx.stroke();
  },
  drawSlotOverlay(ctx, s) {
    strokeRR(ctx, s.x - 2, s.y - 2, s.w + 4, s.h + 4, 3, '#3f3b36', 2);
  },
  drawForeground() {},
};

const neon = {
  id: 'neon',
  name: 'Neon Cyber',
  category: 'Neon',
  desc: 'Hitam neon dengan border glow cyan-magenta dan scanlines.',
  swatches: ['#0b0b16', '#120a1e', '#0a1418'],
  defaultBg: '#0b0b16',
  stripPadX: 70,
  singlePadX: 90,
  padY: 50,
  headerH: 132,
  footerH: 84,
  gapY: 30,
  slotRadius: 14,
  thumbLayout: 'strip3',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H } = g;
    ctx.fillStyle = bgColor || '#0b0b16';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.02)';
    for (let y = 0; y < H; y += 5) ctx.fillRect(0, y, W, 1);
    ctx.save();
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 16;
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 220, 60);
    ctx.lineTo(W / 2 + 220, 60);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.shadowColor = '#e879f9';
    ctx.shadowBlur = 22;
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 140, 84);
    ctx.lineTo(W / 2 - 40, 84);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 + 40, 84);
    ctx.lineTo(W / 2 + 140, 84);
    ctx.stroke();
    ctx.restore();
    // corner brackets
    const bx = 22;
    const len = 38;
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 4;
    const corners = [
      [bx, bx, 1, 1],
      [W - bx, bx, -1, 1],
      [bx, H - bx, 1, -1],
      [W - bx, H - bx, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + dx * len, cy);
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, cy + dy * len);
      ctx.stroke();
    }
  },
  drawSlotOverlay(ctx, s) {
    ctx.save();
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 24;
    strokeRR(ctx, s.x - 6, s.y - 6, s.w + 12, s.h + 12, s.radius + 6, '#22d3ee', 2.5);
    ctx.restore();
    ctx.save();
    ctx.shadowColor = '#f472b6';
    ctx.shadowBlur = 18;
    strokeRR(ctx, s.x - 2, s.y + 6, s.w + 4, s.h + 4, s.radius + 2, 'rgba(244,114,182,0.85)', 2);
    ctx.restore();
  },
  drawForeground() {},
};

const kawaii = {
  id: 'kawaii',
  name: 'Pastel Kawaii',
  category: 'Kawaii',
  desc: 'Pastel pink dengan bingkai bulat, hati, dan bintang lucu.',
  swatches: ['#ffe9f1', '#e6f7ff', '#f4ecff'],
  defaultBg: '#ffe9f1',
  stripPadX: 64,
  singlePadX: 84,
  padY: 44,
  headerH: 128,
  footerH: 64,
  gapY: 30,
  slotRadius: 20,
  thumbLayout: 'single',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, headerH } = g;
    ctx.fillStyle = bgColor || '#ffe9f1';
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.setLineDash([12, 12]);
    strokeRR(ctx, 22, 22, W - 44, H - 44, 26, '#ffa8cc', 3);
    ctx.restore();
    const my = headerH / 2;
    ctx.save();
    ctx.translate(W / 2 - 190, my + 4);
    drawOrnament(ctx, 'heart', 34, '#ffb1d1');
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 + 190, my + 2);
    drawOrnament(ctx, 'heart', 26, '#ff8fbf');
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 - 90, my + 10);
    drawOrnament(ctx, 'sparkle', 20, '#ffd166');
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 + 90, my + 10);
    drawOrnament(ctx, 'sparkle', 16, '#b8a7ff');
    ctx.restore();
    ctx.save();
    ctx.translate(W - 66, 56);
    drawOrnament(ctx, 'sparkle', 30, '#ffd166');
    ctx.restore();
    ctx.save();
    ctx.translate(W - 90, headerH + 140);
    drawOrnament(ctx, 'star', 24, '#ffd166');
    ctx.restore();
    ctx.save();
    ctx.translate(84, H - g.footerH - 120);
    drawOrnament(ctx, 'sparkle', 22, '#b8a7ff');
    ctx.restore();
  },
  drawSlotOverlay(ctx, s) {
    strokeRR(ctx, s.x, s.y, s.w, s.h, s.radius, '#ff8fbf', 4);
  },
  drawForeground() {},
};

const minimal = {
  id: 'minimal',
  name: 'Minimalis',
  category: 'Minimalis',
  desc: 'Bersih dan tenang — garis tipis dengan banyak ruang kosong.',
  swatches: ['#fafafa', '#f4f4f4', '#fbf7f1'],
  defaultBg: '#fafafa',
  stripPadX: 150,
  singlePadX: 180,
  padY: 40,
  headerH: 96,
  footerH: 72,
  gapY: 44,
  thumbLayout: 'single',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H } = g;
    ctx.fillStyle = bgColor || '#fafafa';
    ctx.fillRect(0, 0, W, H);
    strokeRR(ctx, 36, 36, W - 72, H - 72, 2, '#18181b', 1.5);
    ctx.strokeStyle = 'rgba(24,24,27,0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 60, 58);
    ctx.lineTo(W / 2 + 60, 58);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W / 2, 58, 2.4, 0, TAU);
    ctx.fillStyle = '#18181b';
    ctx.fill();
  },
  drawSlotOverlay() {},
  drawForeground() {},
};

const wedding = {
  id: 'wedding',
  name: 'Wedding Elegance',
  category: 'Wedding',
  desc: 'Koran pernikahan — kertas koran, pita emas, dan foto portrait oval.',
  swatches: ['#f4ede0', '#f9f4e9', '#efe5d3'],
  defaultBg: '#f4ede0',
  stripPadX: 84,
  singlePadX: 104,
  padY: 50,
  headerH: 172,
  footerH: 112,
  gapY: 30,
  slotRadius: 6,
  slotShape: 'oval',
  thumbLayout: 'single',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H } = g;
    ctx.fillStyle = bgColor || '#f4ede0';
    ctx.fillRect(0, 0, W, H);
    // halftone newsprint texture
    const rng = mulberry32(31);
    ctx.fillStyle = 'rgba(43,43,43,0.06)';
    for (let i = 0; i < 720; i++) {
      ctx.beginPath();
      ctx.arc(rng() * W, rng() * H, 0.8 + rng() * 1.1, 0, TAU);
      ctx.fill();
    }
    const ink = '#2b2b2b';
    const gold = '#b8912e';
    // masthead rules (thick + hairline pairs)
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(34, 44);
    ctx.lineTo(W - 34, 44);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(34, 62);
    ctx.lineTo(W - 34, 62);
    ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = gold;
    ctx.beginPath();
    ctx.moveTo(34, 132);
    ctx.lineTo(W - 34, 132);
    ctx.stroke();
    // center ornament between rules
    const my = 96;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 170, my);
    ctx.lineTo(W / 2 - 44, my);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 + 44, my);
    ctx.lineTo(W / 2 + 170, my);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, my);
    ctx.fillStyle = ink;
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 - 200, my);
    drawOrnament(ctx, 'sparkle', 14, gold);
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 + 200, my);
    drawOrnament(ctx, 'sparkle', 14, gold);
    ctx.restore();
    // closing masthead rules at footer
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(34, H - 66);
    ctx.lineTo(W - 34, H - 66);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(34, H - 50);
    ctx.lineTo(W - 34, H - 50);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, H - 58);
    ctx.fillStyle = gold;
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
    // vertical column rules in the margins
    ctx.strokeStyle = 'rgba(43,43,43,0.4)';
    ctx.lineWidth = 1;
    for (const x of [54, W - 54]) {
      ctx.beginPath();
      ctx.moveTo(x, 158);
      ctx.lineTo(x, H - 96);
      ctx.stroke();
    }
    // gold corner rosettes
    for (const [cx, cy, dx, dy] of [
      [40, 40, 1, 1],
      [W - 40, 40, -1, 1],
      [40, H - 40, 1, -1],
      [W - 40, H - 40, -1, -1],
    ]) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = gold;
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-9, -9, 18, 18);
      ctx.restore();
      ctx.save();
      ctx.translate(cx + dx * 24, cy + dy * 24);
      drawOrnament(ctx, 'sparkle', 10, gold);
      ctx.restore();
    }
  },
  drawSlotOverlay(ctx, s) {
    if (s.shape === 'oval') {
      ctx.strokeStyle = '#2b2b2b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(s.x + s.w / 2, s.y + s.h / 2, s.w / 2, s.h / 2, 0, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = '#b8912e';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(s.x + s.w / 2, s.y + s.h / 2, s.w / 2 - 6, s.h / 2 - 6, 0, 0, TAU);
      ctx.stroke();
    } else {
      strokeRR(ctx, s.x, s.y, s.w, s.h, s.radius, '#c9a227', 1.5);
    }
  },
  drawForeground() {},
};

const CONFETTI_COLORS = ['#ff4d8d', '#ff9f1c', '#ffd23f', '#4dc3ff', '#7bd88f', '#b78bff'];
const confetti = (() => {
  const rng = mulberry32(42);
  return Array.from({ length: 46 }, () => ({
    x: rng(),
    y: rng(),
    s: 6 + rng() * 12,
    r: rng() * Math.PI,
    c: CONFETTI_COLORS[Math.floor(rng() * CONFETTI_COLORS.length)],
    t: Math.floor(rng() * 3),
  }));
})();

const birthday = {
  id: 'birthday',
  name: 'Birthday Pop',
  category: 'Party',
  desc: 'Perayaan penuh confetti, balon, dan warna ceria.',
  swatches: ['#fff6d8', '#fff0e8', '#f0fbff'],
  defaultBg: '#fff6d8',
  stripPadX: 60,
  singlePadX: 80,
  padY: 44,
  headerH: 150,
  footerH: 84,
  gapY: 28,
  slotRadius: 12,
  thumbLayout: 'single',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, headerH } = g;
    ctx.fillStyle = bgColor || '#fff6d8';
    ctx.fillRect(0, 0, W, H);
    for (const p of confetti) {
      const x = p.x * W;
      const y = p.y * H;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      if (p.t === 0) ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      else if (p.t === 1) {
        ctx.beginPath();
        ctx.arc(0, 0, p.s / 2, 0, TAU);
        ctx.fill();
      } else {
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 ? p.s * 0.2 : p.s * 0.5;
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          i === 0
            ? ctx.moveTo(r * Math.cos(a), r * Math.sin(a))
            : ctx.lineTo(r * Math.cos(a), r * Math.sin(a));
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    const my = headerH / 2;
    ctx.save();
    ctx.translate(W / 2 - 190, my + 26);
    drawOrnament(ctx, 'star', 30, '#ffd23f');
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 + 190, my + 26);
    drawOrnament(ctx, 'star', 30, '#ffd23f');
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2, my + 26);
    drawOrnament(ctx, 'balloon', 44, '#ff4d8d');
    ctx.restore();
    ctx.save();
    ctx.translate(96, 96);
    drawOrnament(ctx, 'balloon', 96, '#ff4d8d');
    ctx.restore();
    ctx.save();
    ctx.translate(W - 96, H - 96);
    drawOrnament(ctx, 'balloon', 96, '#4dc3ff');
    ctx.restore();
  },
  drawSlotOverlay(ctx, s) {
    strokeRR(ctx, s.x, s.y, s.w, s.h, s.radius, '#ffffff', 3);
  },
  drawForeground() {},
};

const retro70 = {
  id: 'retro70',
  name: 'Retro 70s',
  category: 'Retro',
  desc: 'Nuansa cream-oranye groovy dengan lingkaran khas era 70-an.',
  swatches: ['#f6e2c3', '#f2d9b0', '#f8ecd6'],
  defaultBg: '#f6e2c3',
  stripPadX: 76,
  singlePadX: 96,
  padY: 46,
  headerH: 124,
  footerH: 92,
  gapY: 30,
  slotRadius: 10,
  thumbLayout: 'single',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H } = g;
    ctx.fillStyle = bgColor || '#f6e2c3';
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.arc(W / 2, -30, 150, 0, TAU);
    ctx.clip();
    ctx.fillStyle = '#e8b45c';
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#e0a13c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(W - 130, 150, 92, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(120, H - 150, 64, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = '#c96f3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 200, 76);
    ctx.quadraticCurveTo(W / 2 - 100, 44, W / 2, 76);
    ctx.quadraticCurveTo(W / 2 + 100, 44, W / 2 + 200, 76);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, H - g.footerH / 2 + 22);
    drawOrnament(ctx, 'sun', 30, '#c96f3a');
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 - 120, H - g.footerH / 2 + 22);
    drawOrnament(ctx, 'sparkle', 20, '#e8b45c');
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 + 120, H - g.footerH / 2 + 22);
    drawOrnament(ctx, 'sparkle', 20, '#e8b45c');
    ctx.restore();
  },
  drawSlotOverlay(ctx, s) {
    strokeRR(ctx, s.x, s.y, s.w, s.h, s.radius, '#fff8ea', 4);
  },
  drawForeground() {},
};

const zine = {
  id: 'zine',
  name: 'Zine Grid',
  category: 'Aesthetic',
  desc: 'Kolase zine hitam-tebal dengan aksen merah dan miring playful.',
  swatches: ['#ffffff', '#faf6f0', '#f2f2f2'],
  defaultBg: '#ffffff',
  stripPadX: 44,
  singlePadX: 64,
  padY: 40,
  headerH: 104,
  footerH: 84,
  gapY: 26,
  tilts: [-1.8, 1.2, -1.2, 1.8],
  thumbLayout: 'strip3',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, headerH } = g;
    ctx.fillStyle = bgColor || '#ffffff';
    ctx.fillRect(0, 0, W, H);
    strokeRR(ctx, 16, 16, W - 32, H - 32, 3, '#111111', 4);
    strokeRR(ctx, 24, 24, W - 48, H - 48, 3, '#ff4d4d', 2);
    ctx.fillStyle = '#ff4d4d';
    ctx.fillRect(W / 2 + 130, headerH / 2 - 32, 30, 30);
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 180, headerH / 2 + 30);
    ctx.lineTo(W / 2 + 40, headerH / 2 + 30);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2 + 80, headerH / 2 + 30);
    ctx.rotate(-0.08);
    drawOrnament(ctx, 'star', 18, '#111111');
    ctx.restore();
  },
  drawSlotOverlay(ctx, s) {
    strokeRR(ctx, s.x, s.y, s.w, s.h, 0, '#111111', 3);
    ctx.strokeStyle = '#ff4d4d';
    ctx.lineWidth = 5;
    const l = 16;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y + l);
    ctx.lineTo(s.x, s.y);
    ctx.lineTo(s.x + l, s.y);
    ctx.stroke();
  },
  drawForeground() {},
};

const golden = {
  id: 'golden',
  name: 'Golden Luxe',
  category: 'Luxury',
  desc: 'Hitam zamrud dengan foil emas — kemewahan yang tenang.',
  swatches: ['#101512', '#1a2118', '#211d12'],
  defaultBg: '#101512',
  stripPadX: 84,
  singlePadX: 104,
  padY: 46,
  headerH: 150,
  footerH: 84,
  gapY: 28,
  slotRadius: 6,
  thumbLayout: 'single',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, headerH } = g;
    if (bgColor) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);
    } else {
      const gr = ctx.createLinearGradient(0, 0, W, H);
      gr.addColorStop(0, '#101512');
      gr.addColorStop(0.5, '#1a2216');
      gr.addColorStop(1, '#101512');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, W, H);
    }
    const gold = '#d4af37';
    strokeRR(ctx, 24, 24, W - 48, H - 48, 8, 'rgba(212,175,55,0.85)', 2);
    strokeRR(ctx, 34, 34, W - 68, H - 68, 6, 'rgba(212,175,55,0.35)', 1);
    const my = headerH / 2;
    ctx.save();
    ctx.shadowColor = 'rgba(212,175,55,0.55)';
    ctx.shadowBlur = 20;
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 250, my - 4);
    ctx.lineTo(W / 2 - 80, my - 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 + 80, my - 4);
    ctx.lineTo(W / 2 + 250, my - 4);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 250, my + 28);
    ctx.lineTo(W / 2 - 80, my + 28);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 + 80, my + 28);
    ctx.lineTo(W / 2 + 250, my + 28);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, my + 12);
    drawOrnament(ctx, 'diamond', 14, gold);
    ctx.restore();
    ctx.save();
    ctx.shadowColor = 'rgba(212,175,55,0.35)';
    ctx.shadowBlur = 18;
    ctx.translate(W / 2 - 140, my + 12);
    drawOrnament(ctx, 'sparkle', 20, gold);
    ctx.restore();
    ctx.save();
    ctx.shadowColor = 'rgba(212,175,55,0.35)';
    ctx.shadowBlur = 18;
    ctx.translate(W / 2 + 140, my + 12);
    drawOrnament(ctx, 'sparkle', 20, gold);
    ctx.restore();
    // corner flourishes
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2;
    const L = 26;
    for (const [cx, cy, dx, dy] of [
      [38, 38, 1, 1],
      [W - 38, 38, -1, 1],
      [38, H - 38, 1, -1],
      [W - 38, H - 38, -1, -1],
    ]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * L);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * L, cy);
      ctx.stroke();
    }
  },
  drawSlotOverlay(ctx, s) {
    strokeRR(ctx, s.x, s.y, s.w, s.h, s.radius, 'rgba(212,175,55,0.55)', 1.5);
  },
  drawForeground() {},
};

const deco = {
  id: 'deco',
  name: 'Art Deco',
  category: 'Luxury',
  desc: 'Cream & emas dengan sunburst geometris khas era Gatsby.',
  swatches: ['#f7f1e3', '#f2ecdb', '#faf5ea'],
  defaultBg: '#f7f1e3',
  stripPadX: 80,
  singlePadX: 100,
  padY: 44,
  headerH: 150,
  footerH: 80,
  gapY: 26,
  slotRadius: 4,
  thumbLayout: 'single',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, headerH } = g;
    ctx.fillStyle = bgColor || '#f7f1e3';
    ctx.fillRect(0, 0, W, H);
    const gold = '#c9a227';
    const teal = '#0f4c5c';
    // sunburst rays clipped to the header band
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, headerH + 20);
    ctx.clip();
    ctx.fillStyle = '#eed27c';
    for (let i = -1; i <= W / 34 + 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 34 + 17, headerH + 40);
      ctx.lineTo(i * 34, -20);
      ctx.lineTo(i * 34 + 34, -20);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#e8c86a';
    ctx.beginPath();
    ctx.arc(W / 2, headerH + 40, 120, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // deco stepped borders
    strokeRR(ctx, 22, 22, W - 44, H - 44, 2, teal, 2);
    strokeRR(ctx, 32, 32, W - 64, H - 64, 2, gold, 1.2);
    strokeRR(ctx, 42, 42, W - 84, H - 84, 2, 'rgba(15,76,92,0.5)', 1);
    const my = headerH / 2;
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 210, my - 10);
    ctx.lineTo(W / 2 - 40, my - 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 + 40, my - 10);
    ctx.lineTo(W / 2 + 210, my - 10);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, my - 10);
    drawOrnament(ctx, 'diamond', 16, gold);
    ctx.restore();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 210, my + 28);
    ctx.lineTo(W / 2 + 210, my + 28);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 - 210, my + 34);
    ctx.lineTo(W / 2 + 210, my + 34);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, my + 31);
    drawOrnament(ctx, 'diamond', 16, gold);
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 - 160, my + 10);
    drawOrnament(ctx, 'sparkle', 18, gold);
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 + 160, my + 10);
    drawOrnament(ctx, 'sparkle', 18, gold);
    ctx.restore();
  },
  drawSlotOverlay(ctx, s) {
    strokeRR(ctx, s.x, s.y, s.w, s.h, s.radius, 'rgba(15,76,92,0.6)', 1.5);
  },
  drawForeground() {},
};

const botanical = {
  id: 'botanical',
  name: 'Botanical',
  category: 'Aesthetic',
  desc: 'Cream & sage dengan rangkaian daun eucalyptus di sudut.',
  swatches: ['#f8f5ee', '#f3efe4', '#fbf8f2'],
  defaultBg: '#f8f5ee',
  stripPadX: 90,
  singlePadX: 110,
  padY: 48,
  headerH: 132,
  footerH: 80,
  gapY: 30,
  slotRadius: 6,
  thumbLayout: 'single',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, headerH } = g;
    ctx.fillStyle = bgColor || '#f8f5ee';
    ctx.fillRect(0, 0, W, H);
    const sage = '#7d9276';
    const deep = '#3f5147';
    strokeRR(ctx, 26, 26, W - 52, H - 52, 6, 'rgba(63,81,71,0.35)', 1.5);
    sprig(ctx, 62, 70, Math.PI * 0.29, 130, sage, deep);
    sprig(ctx, W - 62, 70, -Math.PI * 0.29, 130, sage, deep);
    sprig(ctx, 62, H - 70, Math.PI * 0.71, 130, sage, deep);
    sprig(ctx, W - 62, H - 70, -Math.PI * 0.71, 130, sage, deep);
    const my = headerH / 2;
    ctx.strokeStyle = 'rgba(125,146,118,0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 170, my - 4);
    ctx.lineTo(W / 2 - 70, my - 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 + 70, my - 4);
    ctx.lineTo(W / 2 + 170, my - 4);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, my - 4);
    drawOrnament(ctx, 'leaf', 20, sage);
    ctx.restore();
    ctx.strokeStyle = 'rgba(125,146,118,0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 170, my + 26);
    ctx.lineTo(W / 2 - 70, my + 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 + 70, my + 26);
    ctx.lineTo(W / 2 + 170, my + 26);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, my + 26);
    drawOrnament(ctx, 'leaf', 20, sage);
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 - 130, my + 30);
    drawOrnament(ctx, 'sparkle', 14, sage);
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 + 130, my + 30);
    drawOrnament(ctx, 'sparkle', 14, sage);
    ctx.restore();
  },
  drawSlotOverlay() {},
  drawForeground() {},
};

const sakura = {
  id: 'sakura',
  name: 'Cherry Blossom',
  category: 'Kawaii',
  desc: 'Pink lembut dengan kelopak sakura bertebaran dan washi tape.',
  swatches: ['#fdeef3', '#fbd9e6', '#fdf1e8'],
  defaultBg: '#fdeef3',
  stripPadX: 66,
  singlePadX: 86,
  padY: 44,
  headerH: 130,
  footerH: 70,
  gapY: 30,
  slotRadius: 14,
  thumbLayout: 'single',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, headerH } = g;
    if (bgColor) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);
    } else {
      const gr = ctx.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#fdeef3');
      gr.addColorStop(1, '#fbd9e6');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, W, H);
    }
    const pink = '#f4a7c3';
    const deep = '#d97ea4';
    const rng = mulberry32(7);
    for (let i = 0; i < 26; i++) {
      ctx.save();
      ctx.translate(rng() * W, rng() * H);
      ctx.rotate(rng() * TAU);
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = rng() > 0.5 ? pink : '#f8c4d8';
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 9, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    for (const [fx, fy] of [
      [120, headerH + 90],
      [W - 130, headerH + 150],
      [90, H - 110],
    ]) {
      ctx.save();
      ctx.translate(fx, fy);
      drawOrnament(ctx, 'sakura', 60, deep);
      ctx.restore();
    }
    const my = headerH / 2;
    ctx.save();
    ctx.globalAlpha = 0.85;
    drawTape(ctx, 42, 40, 130, 34, -8, '#f8c4d8');
    drawTape(ctx, W - 42, 40, 130, 34, 8, '#f8c4d8');
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 - 190, my + 10);
    drawOrnament(ctx, 'flower', 34, deep);
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 + 190, my + 10);
    drawOrnament(ctx, 'flower', 34, deep);
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2, my + 10);
    drawOrnament(ctx, 'sparkle', 22, '#ffb1d1');
    ctx.restore();
  },
  drawSlotOverlay(ctx, s) {
    strokeRR(ctx, s.x, s.y, s.w, s.h, s.radius, 'rgba(217,126,164,0.6)', 3);
  },
  drawForeground() {},
};

const clouds = {
  id: 'clouds',
  name: 'Dreamy Clouds',
  category: 'Aesthetic',
  desc: 'Langit biru lembut dengan awan kapas dan matahari.',
  swatches: ['#dbeafe', '#e0f2fe', '#eef5ff'],
  defaultBg: '#dbeafe',
  stripPadX: 70,
  singlePadX: 90,
  padY: 46,
  headerH: 132,
  footerH: 76,
  gapY: 32,
  slotRadius: 16,
  thumbLayout: 'single',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, headerH } = g;
    if (bgColor) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);
    } else {
      const gr = ctx.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#bfdcf5');
      gr.addColorStop(1, '#e8f4fd');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.save();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(W - 140, headerH + 70, 46, 0, TAU);
    ctx.fill();
    ctx.restore();
    cloud(ctx, 110, headerH + 70, 200, 'rgba(255,255,255,0.95)');
    cloud(ctx, W / 2 + 60, H - 120, 260, 'rgba(255,255,255,0.9)');
    cloud(ctx, 180, H - 190, 180, 'rgba(255,255,255,0.85)');
    star4(ctx, 70, headerH + 40, 10, 'rgba(59,110,165,0.6)');
    star4(ctx, W - 70, H - 60, 12, 'rgba(59,110,165,0.6)');
    const my = headerH / 2;
    ctx.save();
    ctx.translate(W / 2, my + 12);
    drawOrnament(ctx, 'sun', 34, '#fde68a');
    ctx.restore();
    ctx.strokeStyle = 'rgba(59,110,165,0.75)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 190, my - 8);
    ctx.lineTo(W / 2 - 70, my - 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 + 70, my - 8);
    ctx.lineTo(W / 2 + 190, my - 8);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2 - 130, my + 22);
    drawOrnament(ctx, 'sparkle', 16, 'rgba(255,255,255,0.9)');
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 + 130, my + 22);
    drawOrnament(ctx, 'sparkle', 16, 'rgba(255,255,255,0.9)');
    ctx.restore();
    cloud(ctx, W / 2 + 160, my + 40, 150, 'rgba(255,255,255,0.7)');
  },
  drawSlotOverlay(ctx, s) {
    strokeRR(ctx, s.x, s.y, s.w, s.h, s.radius, '#ffffff', 3);
  },
  drawForeground() {},
};

const stars = {
  id: 'stars',
  name: 'Midnight Stars',
  category: 'Aesthetic',
  desc: 'Langit malam dengan rasi bintang, bulan sabit, dan galaksi.',
  swatches: ['#0b1220', '#101a30', '#0a1424'],
  defaultBg: '#0b1220',
  stripPadX: 76,
  singlePadX: 96,
  padY: 48,
  headerH: 136,
  footerH: 80,
  gapY: 28,
  slotRadius: 10,
  thumbLayout: 'single',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, headerH } = g;
    if (bgColor) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);
    } else {
      const gr = ctx.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#0b1220');
      gr.addColorStop(0.5, '#101a30');
      gr.addColorStop(1, '#0a1424');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, W, H);
    }
    // milky-way band
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = '#7aa2f7';
    ctx.lineWidth = 130;
    ctx.beginPath();
    ctx.moveTo(-80, H * 0.75);
    ctx.quadraticCurveTo(W * 0.4, H * 0.2, W + 60, H * 0.85);
    ctx.stroke();
    ctx.restore();
    const rng = mulberry32(99);
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.35 + rng() * 0.6})`;
      ctx.beginPath();
      ctx.arc(rng() * W, rng() * H, 0.6 + rng() * 1.8, 0, TAU);
      ctx.fill();
    }
    star4(ctx, W - 130, 90, 16, '#fde68a');
    star4(ctx, 120, H - 120, 12, '#c4b5fd');
    star4(ctx, W / 2, H - 90, 10, '#93c5fd');
    ctx.save();
    ctx.translate(W - 120, headerH + 44);
    drawOrnament(ctx, 'moon', 70, '#fde68a');
    ctx.restore();
    const my = headerH / 2;
    ctx.save();
    ctx.shadowColor = 'rgba(125,211,252,0.5)';
    ctx.shadowBlur = 16;
    star4(ctx, W / 2 - 170, my, 14, '#f4f1de');
    star4(ctx, W / 2 + 170, my, 14, '#f4f1de');
    ctx.strokeStyle = 'rgba(244,241,222,0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 120, my + 28);
    ctx.lineTo(W / 2 + 120, my + 28);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2, my + 34);
    drawOrnament(ctx, 'moon', 26, '#fde68a');
    ctx.restore();
  },
  drawSlotOverlay(ctx, s) {
    strokeRR(ctx, s.x, s.y, s.w, s.h, s.radius, 'rgba(122,162,247,0.45)', 1.5);
  },
  drawForeground() {},
};

const postcard = {
  id: 'postcard',
  name: 'Vintage Postcard',
  category: 'Retro',
  desc: 'Kartu pos retro dengan garis PAR AVION dan perangko.',
  swatches: ['#efe6d3', '#f2ead8', '#eadfca'],
  defaultBg: '#efe6d3',
  stripPadX: 76,
  singlePadX: 96,
  padY: 44,
  headerH: 128,
  footerH: 118,
  gapY: 28,
  slotRadius: 4,
  thumbLayout: 'single',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, headerH } = g;
    ctx.fillStyle = bgColor || '#efe6d3';
    ctx.fillRect(0, 0, W, H);
    const ink = '#8a6d3b';
    ctx.save();
    ctx.setLineDash([10, 8]);
    strokeRR(ctx, 30, 30, W - 60, H - 60, 4, ink, 1.5);
    ctx.restore();
    // airmail stripes
    ctx.save();
    ctx.translate(72, 68);
    ctx.rotate(-0.25);
    ctx.beginPath();
    ctx.rect(-48, -26, 96, 36);
    ctx.clip();
    for (let i = -50; i <= 50; i += 11) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(i - 20, 20);
      ctx.lineTo(i + 20, -20);
      ctx.stroke();
    }
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-48, -26, 96, 36);
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = 'rgba(138,109,59,0.8)';
    ctx.strokeRect(-40, -18, 80, 20);
    ctx.restore();
    ctx.restore();
    // stamp
    ctx.save();
    ctx.translate(W - 102, H - g.footerH / 2);
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 2;
    ctx.strokeRect(-38, -46, 76, 92);
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(-30, -38, 60, 76);
    ctx.restore();
    ctx.save();
    ctx.translate(0, -22);
    drawOrnament(ctx, 'sun', 16, '#c0392b');
    ctx.restore();
    ctx.fillStyle = '#f6a5a0';
    ctx.fillRect(-24, 2, 48, 22);
    ctx.fillStyle = '#2f6b4f';
    ctx.beginPath();
    ctx.moveTo(-24, 24);
    ctx.lineTo(-8, 6);
    ctx.lineTo(6, 22);
    ctx.lineTo(14, 10);
    ctx.lineTo(24, 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(-4, 30, 8, 4);
    ctx.restore();
    const my = headerH / 2;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 250, my - 10);
    ctx.lineTo(W / 2 + 250, my - 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 - 250, my + 22);
    ctx.lineTo(W / 2 + 250, my + 22);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, my + 6);
    drawOrnament(ctx, 'diamond', 18, ink);
    ctx.restore();
    ctx.strokeStyle = 'rgba(138,109,59,0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, H - 152);
    ctx.lineTo(W - 40, H - 152);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(138,109,59,0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, H - 96);
    ctx.lineTo(W - 40, H - 96);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2 - 150, H - 96);
    drawOrnament(ctx, 'heart', 16, 'rgba(138,109,59,0.7)');
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 + 150, H - 96);
    drawOrnament(ctx, 'heart', 16, 'rgba(138,109,59,0.7)');
    ctx.restore();
  },
  drawSlotOverlay() {},
  drawForeground() {},
};

const arcade = {
  id: 'arcade',
  name: 'Retro Arcade',
  category: 'Party',
  desc: 'Pixel 8-bit dengan neon cyan-magenta dan grid arcade.',
  swatches: ['#1a0b2e', '#150826', '#220d38'],
  defaultBg: '#1a0b2e',
  stripPadX: 66,
  singlePadX: 86,
  padY: 46,
  headerH: 140,
  footerH: 86,
  gapY: 30,
  thumbLayout: 'strip3',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, headerH } = g;
    if (bgColor) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);
    } else {
      const gr = ctx.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#1a0b2e');
      gr.addColorStop(1, '#120620');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.strokeStyle = 'rgba(139,92,246,0.12)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    pixelHeart(ctx, 90, 84, 42, '#ff2d78');
    pixelHeart(ctx, W - 90, 84, 42, '#22d3ee');
    pixelHeart(ctx, 90, H - 90, 30, '#22d3ee');
    pixelHeart(ctx, W - 90, H - 90, 42, '#ff2d78');
    const my = headerH / 2;
    ctx.save();
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 12;
    ctx.strokeStyle = '#a5f3fc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 220, my - 4);
    ctx.lineTo(W / 2 - 40, my - 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 + 40, my - 4);
    ctx.lineTo(W / 2 + 220, my - 4);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(W / 2 - 14, my - 14, 28, 28);
    ctx.strokeStyle = '#ff2d78';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 14, my + 6);
    ctx.lineTo(W / 2 + 14, my + 6);
    ctx.stroke();
    ctx.strokeStyle = '#a5f3fc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 180, my + 30);
    ctx.lineTo(W / 2 + 180, my + 30);
    ctx.stroke();
  },
  drawSlotOverlay(ctx, s) {
    ctx.save();
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 14;
    strokeRR(ctx, s.x - 3, s.y - 3, s.w + 6, s.h + 6, 3, '#22d3ee', 2.5);
    ctx.restore();
  },
  drawForeground() {},
};

const rouge = {
  id: 'rouge',
  name: 'Noir Rouge',
  category: 'Neon',
  desc: 'Sinematik noir — hitam pekat dengan neon merah dan letterbox.',
  swatches: ['#0c0c0e', '#120d10', '#0a0a0c'],
  defaultBg: '#0c0c0e',
  stripPadX: 70,
  singlePadX: 90,
  padY: 48,
  headerH: 132,
  footerH: 80,
  gapY: 30,
  thumbLayout: 'strip3',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, headerH } = g;
    ctx.fillStyle = bgColor || '#0c0c0e';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.02)';
    for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1);
    const red = '#ff2d55';
    const my = headerH / 2;
    ctx.save();
    ctx.shadowColor = red;
    ctx.shadowBlur = 30;
    ctx.strokeStyle = red;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 240, my - 6);
    ctx.lineTo(W / 2 + 240, my - 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 - 240, my + 30);
    ctx.lineTo(W / 2 + 240, my + 30);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2, my + 12);
    drawOrnament(ctx, 'diamond', 18, '#ff7a95');
    ctx.restore();
  },
  drawSlotOverlay(ctx, s) {
    ctx.save();
    ctx.shadowColor = '#ff2d55';
    ctx.shadowBlur = 20;
    strokeRR(ctx, s.x - 5, s.y - 5, s.w + 10, s.h + 10, 4, '#ff2d55', 2.5);
    ctx.restore();
    // letterbox bars
    ctx.fillStyle = '#0c0c0e';
    ctx.fillRect(s.x, s.y, s.w, 12);
    ctx.fillRect(s.x, s.y + s.h - 12, s.w, 12);
  },
  drawForeground() {},
};

const beach = {
  id: 'beach',
  name: 'Sunset Beach',
  category: 'Party',
  desc: 'Sunset tropis dengan palem, ombak, dan burung laut.',
  swatches: ['#ff9a8b', '#ff6a88', '#ffb199'],
  defaultBg: '#ff9a8b',
  stripPadX: 70,
  singlePadX: 90,
  padY: 48,
  headerH: 132,
  footerH: 84,
  gapY: 32,
  slotRadius: 12,
  thumbLayout: 'single',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, headerH } = g;
    if (bgColor) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);
    } else {
      const gr = ctx.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#ffd6a5');
      gr.addColorStop(0.45, '#ff9a8b');
      gr.addColorStop(1, '#ff6a88');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.save();
    ctx.fillStyle = '#fff3c9';
    ctx.beginPath();
    ctx.arc(W / 2, headerH + 60, 58, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(90, H - 36);
    drawOrnament(ctx, 'palm', 150, '#4a2634');
    ctx.restore();
    ctx.save();
    ctx.translate(W - 90, H - 26);
    ctx.scale(-1, 1);
    drawOrnament(ctx, 'palm', 110, '#4a2634');
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const wy of [H - 56, H - 36]) {
      ctx.beginPath();
      ctx.moveTo(0, wy);
      ctx.bezierCurveTo(W * 0.2, wy - 14, W * 0.3, wy + 14, W * 0.5, wy);
      ctx.bezierCurveTo(W * 0.7, wy - 14, W * 0.8, wy + 14, W, wy);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(74,38,52,0.8)';
    ctx.lineWidth = 3;
    for (const [bx, by] of [
      [W * 0.28, headerH + 110],
      [W * 0.36, headerH + 96],
      [W * 0.7, headerH + 120],
    ]) {
      ctx.beginPath();
      ctx.moveTo(bx - 12, by);
      ctx.quadraticCurveTo(bx - 6, by - 8, bx, by);
      ctx.quadraticCurveTo(bx + 6, by - 8, bx + 12, by);
      ctx.stroke();
    }
    const my = headerH / 2;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 8;
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 200, my - 4);
    ctx.lineTo(W / 2 + 200, my - 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 - 200, my + 18);
    ctx.lineTo(W / 2 + 200, my + 18);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2, my + 7);
    drawOrnament(ctx, 'sun', 30, '#ffffff');
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 - 220, my + 20);
    drawOrnament(ctx, 'wave', 26, 'rgba(255,255,255,0.9)');
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 + 220, my + 20);
    drawOrnament(ctx, 'wave', 26, 'rgba(255,255,255,0.9)');
    ctx.restore();
  },
  drawSlotOverlay(ctx, s) {
    strokeRR(ctx, s.x, s.y, s.w, s.h, s.radius, 'rgba(255,255,255,0.95)', 3);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.25)';
    ctx.shadowBlur = 10;
    strokeRR(ctx, s.x, s.y, s.w, s.h, s.radius, 'rgba(255,255,255,0.5)', 4);
    ctx.restore();
  },
  drawForeground() {},
};

const gothic = {
  id: 'gothic',
  name: 'Noir Cathedral',
  category: 'Luxury',
  desc: 'Gothic arch elegan — batu gelap, aksen emas, dan siluet katedral.',
  swatches: ['#15100d', '#241a14', '#0d0a08'],
  defaultBg: '#15100d',
  stripPadX: 96,
  singlePadX: 116,
  padY: 60,
  headerH: 156,
  footerH: 66,
  gapY: 30,
  thumbLayout: 'strip3',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, headerH } = g;
    if (bgColor) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);
    } else {
      const gr = ctx.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#1c1510');
      gr.addColorStop(0.5, '#15100d');
      gr.addColorStop(1, '#0d0a08');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, W, H);
    }
    const stone = '#cbb9a5';
    const gold = '#c9a227';
    strokeRR(ctx, 24, 24, W - 48, H - 48, 6, stone, 2);
    strokeRR(ctx, 32, 32, W - 64, H - 64, 4, 'rgba(201,162,39,0.5)', 1);
    // stone window columns top
    ctx.strokeStyle = 'rgba(203,185,165,0.5)';
    ctx.lineWidth = 1.5;
    const cols = 7;
    for (let i = 1; i < cols; i++) {
      const x = (W / cols) * i;
      ctx.beginPath();
      ctx.moveTo(x, 38);
      ctx.lineTo(x, 74);
      ctx.stroke();
    }
    const my = headerH / 2;
    ctx.save();
    ctx.shadowColor = 'rgba(201,162,39,0.4)';
    ctx.shadowBlur = 16;
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 240, my - 8);
    ctx.lineTo(W / 2 + 240, my - 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 - 240, my + 30);
    ctx.lineTo(W / 2 + 240, my + 30);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2, my + 11);
    drawOrnament(ctx, 'diamond', 18, gold);
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 - 150, my + 20);
    drawOrnament(ctx, 'sparkle', 16, gold);
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 + 150, my + 20);
    drawOrnament(ctx, 'sparkle', 16, gold);
    ctx.restore();
  },
  drawSlotOverlay(ctx, s) {
    const gold = '#c9a227';
    ctx.save();
    ctx.strokeStyle = '#cbb9a5';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(s.x + 7, s.y + s.h);
    ctx.lineTo(s.x + 7, s.y + s.h * 0.55);
    ctx.quadraticCurveTo(s.x + 7, s.y + s.h * 0.1, s.x + s.w * 0.5, s.y - 12);
    ctx.quadraticCurveTo(s.x + s.w - 7, s.y + s.h * 0.1, s.x + s.w - 7, s.y + s.h * 0.55);
    ctx.lineTo(s.x + s.w - 7, s.y + s.h);
    ctx.stroke();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(s.x + 12, s.y + s.h);
    ctx.lineTo(s.x + 12, s.y + s.h * 0.55);
    ctx.quadraticCurveTo(s.x + 12, s.y + s.h * 0.12, s.x + s.w * 0.5, s.y - 8);
    ctx.quadraticCurveTo(s.x + s.w - 12, s.y + s.h * 0.12, s.x + s.w - 12, s.y + s.h * 0.55);
    ctx.lineTo(s.x + s.w - 12, s.y + s.h);
    ctx.stroke();
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.moveTo(s.x + s.w / 2, s.y - 19);
    ctx.lineTo(s.x + s.w / 2 + 5, s.y - 9);
    ctx.lineTo(s.x + s.w / 2, s.y - 14);
    ctx.lineTo(s.x + s.w / 2 - 5, s.y - 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },
  drawForeground() {},
};

const watercolor = {
  id: 'watercolor',
  name: 'Watercolor Bloom',
  category: 'Aesthetic',
  desc: 'Wash pastel lembut dengan sapuan bunga — lembut dan dreamy.',
  swatches: ['#fdf9f2', '#fdf2ee', '#f4f0fa'],
  defaultBg: '#fdf9f2',
  stripPadX: 96,
  singlePadX: 116,
  padY: 56,
  headerH: 146,
  footerH: 62,
  gapY: 30,
  thumbLayout: 'strip3',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, headerH } = g;
    ctx.fillStyle = bgColor || '#fdf9f2';
    ctx.fillRect(0, 0, W, H);
    // soft watercolor washes
    const rand = mulberry32(20260802);
    const washes = [
      ['#f9c7d3', W * 0.16, H * 0.22, 300],
      ['#c9b8ec', W * 0.84, H * 0.3, 260],
      ['#fbd3a6', W * 0.2, H * 0.82, 280],
      ['#a8d8ea', W * 0.8, H * 0.86, 240],
      ['#f6c9e8', W * 0.5, H * 0.48, 220],
    ];
    for (const [c, cx, cy, r] of washes) {
      const gr = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      gr.addColorStop(0, c + '59');
      gr.addColorStop(1, c + '00');
      ctx.fillStyle = gr;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
    const ink = 'rgba(109,91,123,0.5)';
    const pink = '#c98ba0';
    strokeRR(ctx, 30, 30, W - 60, H - 60, 14, ink, 2);
    strokeRR(ctx, 40, 40, W - 80, H - 80, 10, 'rgba(201,139,160,0.4)', 1.5);
    // sprigs + flowers in corners
    const corner = [
      [44, 44, -0.5, -0.9],
      [W - 44, 44, 0.5, -0.9],
      [44, H - 44, -0.5, 0.9],
      [W - 44, H - 44, 0.5, 0.9],
    ];
    for (const [cx, cy, dx, dy] of corner) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.atan2(dy, dx) + (dx > 0 ? -0.6 : 0.6));
      sprig(ctx, 0, 0, 0.4 * (dx > 0 ? -1 : 1), 84, '#9db48e', '#8a9a80');
      ctx.restore();
      ctx.fillStyle = '#f6d5e0';
      for (const [fx, fy] of [
        [cx + dx * 34, cy + dy * 30],
        [cx + dx * 64, cy + dy * 62],
      ]) {
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 + rand() * 0.2;
          ctx.beginPath();
          ctx.ellipse(fx + Math.cos(a) * 11, fy + Math.sin(a) * 11, 6, 3.6, a, 0, TAU);
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(fx, fy, 4, 0, TAU);
        ctx.fillStyle = '#f2b64a';
        ctx.fill();
      }
    }
    const my = headerH / 2;
    ctx.strokeStyle = 'rgba(109,91,123,0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 230, my - 6);
    ctx.lineTo(W / 2 - 60, my - 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 + 60, my - 6);
    ctx.lineTo(W / 2 + 230, my - 6);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, my - 6);
    drawOrnament(ctx, 'flower', 30, pink);
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 - 120, my + 22);
    drawOrnament(ctx, 'sparkle', 16, 'rgba(201,139,160,0.8)');
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 + 120, my + 22);
    drawOrnament(ctx, 'sparkle', 16, 'rgba(201,139,160,0.8)');
    ctx.restore();
  },
  drawSlotOverlay(ctx, s) {
    strokeRR(ctx, s.x, s.y, s.w, s.h, s.radius, 'rgba(201,139,160,0.55)', 2);
  },
  drawForeground() {},
};

const y2k = {
  id: 'y2k',
  name: 'Y2K Chrome',
  category: 'Retro',
  desc: 'Gradient chrome ala 2000-an — checkerboard, metalik, dan playful.',
  swatches: ['#1e1b4b', '#312e81', '#4c1d95'],
  defaultBg: '#1e1b4b',
  stripPadX: 92,
  singlePadX: 112,
  padY: 54,
  headerH: 168,
  footerH: 64,
  gapY: 26,
  thumbLayout: 'strip3',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, headerH } = g;
    if (bgColor) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);
    } else {
      const gr = ctx.createLinearGradient(0, 0, W, H);
      gr.addColorStop(0, '#1e1b4b');
      gr.addColorStop(0.55, '#6d28d9');
      gr.addColorStop(1, '#db2777');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, W, H);
    }
    // checkerboard strips
    const sq = 12;
    const drawCheck = (y0, rows) => {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < Math.ceil(W / sq); c++) {
          if ((c + r) % 2 === 0) {
            ctx.fillStyle = 'rgba(229,231,235,0.16)';
            ctx.fillRect(c * sq, y0 + r * sq, sq, sq);
          }
        }
      }
    };
    drawCheck(12, 2);
    drawCheck(H - 24, 2);
    // chrome border
    const chrome = ctx.createLinearGradient(0, 0, W, 0);
    chrome.addColorStop(0, '#e5e7eb');
    chrome.addColorStop(0.5, '#94a3b8');
    chrome.addColorStop(1, '#e5e7eb');
    strokeRR(ctx, 26, 26, W - 52, H - 52, 10, chrome, 4);
    strokeRR(ctx, 34, 34, W - 68, H - 68, 8, 'rgba(255,255,255,0.35)', 1);
    // asterisks
    const rand = mulberry32(20001231);
    for (let i = 0; i < 9; i++) {
      const x = 60 + rand() * (W - 120);
      const y = 96 + rand() * (H - 200);
      if (Math.abs(y - headerH / 2) < 90) continue;
      ctx.fillStyle = `rgba(255,255,255,${0.3 + rand() * 0.4})`;
      ctx.beginPath();
      ctx.moveTo(x, y - 9);
      ctx.lineTo(x + 2.4, y - 2.4);
      ctx.lineTo(x + 9, y);
      ctx.lineTo(x + 2.4, y + 2.4);
      ctx.lineTo(x, y + 9);
      ctx.lineTo(x - 2.4, y + 2.4);
      ctx.lineTo(x - 9, y);
      ctx.lineTo(x - 2.4, y - 2.4);
      ctx.closePath();
      ctx.fill();
    }
    const my = headerH / 2;
    const chromeBar = ctx.createLinearGradient(W / 2 - 220, 0, W / 2 + 220, 0);
    chromeBar.addColorStop(0, '#ffffff');
    chromeBar.addColorStop(0.5, '#a5f3fc');
    chromeBar.addColorStop(1, '#f9a8d4');
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 12;
    ctx.strokeStyle = chromeBar;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 230, my - 18);
    ctx.lineTo(W / 2 + 230, my - 18);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 - 230, my + 40);
    ctx.lineTo(W / 2 + 230, my + 40);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2, my + 11);
    ctx.shadowColor = 'rgba(165,243,252,0.8)';
    ctx.shadowBlur = 14;
    drawOrnament(ctx, 'star', 26, '#a5f3fc');
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 - 130, my + 11);
    drawOrnament(ctx, 'sparkle', 18, '#fde68a');
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 + 130, my + 11);
    drawOrnament(ctx, 'sparkle', 18, '#f9a8d4');
    ctx.restore();
  },
  drawSlotOverlay(ctx, s) {
    strokeRR(ctx, s.x, s.y, s.w, s.h, s.radius, 'rgba(255,255,255,0.9)', 2.5);
    strokeRR(
      ctx,
      s.x + 4,
      s.y + 4,
      s.w - 8,
      s.h - 8,
      Math.max(0, s.radius - 2),
      'rgba(249,168,212,0.7)',
      1
    );
  },
  drawForeground() {},
};

const galaxy = {
  id: 'galaxy',
  name: 'Cosmic Glow',
  category: 'Aesthetic',
  desc: 'Nebula ungu dengan bintang & bintang jatuh — petualangan luar angkasa.',
  swatches: ['#0b0618', '#160d2e', '#1b0f33'],
  defaultBg: '#0b0618',
  stripPadX: 96,
  singlePadX: 116,
  padY: 56,
  headerH: 152,
  footerH: 64,
  gapY: 28,
  thumbLayout: 'strip3',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, headerH } = g;
    ctx.fillStyle = bgColor || '#0b0618';
    ctx.fillRect(0, 0, W, H);
    const nebulas = [
      ['#7c3aed', W * 0.3, H * 0.2, 420],
      ['#db2777', W * 0.78, H * 0.78, 380],
      ['#4f46e5', W * 0.75, H * 0.28, 300],
    ];
    for (const [c, cx, cy, r] of nebulas) {
      const gr = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
      gr.addColorStop(0, c + '55');
      gr.addColorStop(1, c + '00');
      ctx.fillStyle = gr;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
    const rand = mulberry32(19990417);
    for (let i = 0; i < 140; i++) {
      const x = rand() * W;
      const y = rand() * H;
      ctx.fillStyle = `rgba(255,255,255,${0.12 + rand() * 0.6})`;
      ctx.beginPath();
      ctx.arc(x, y, 0.6 + rand() * 1.4, 0, TAU);
      ctx.fill();
    }
    // shooting star
    const sx0 = W * 0.74;
    const sy0 = 58;
    const sx1 = W * 0.6;
    const sy1 = 128;
    const comet = ctx.createLinearGradient(sx0, sy0, sx1, sy1);
    comet.addColorStop(0, 'rgba(255,255,255,0.95)');
    comet.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save();
    ctx.strokeStyle = comet;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx0, sy0);
    ctx.lineTo(sx1, sy1);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.shadowColor = 'rgba(139,92,246,0.8)';
    ctx.shadowBlur = 18;
    strokeRR(ctx, 26, 26, W - 52, H - 52, 12, 'rgba(196,181,253,0.85)', 2);
    ctx.restore();
    const my = headerH / 2;
    ctx.save();
    ctx.shadowColor = 'rgba(139,92,246,0.65)';
    ctx.shadowBlur = 22;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 240, my - 14);
    ctx.lineTo(W / 2 + 240, my - 14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 - 240, my + 34);
    ctx.lineTo(W / 2 + 240, my + 34);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2, my + 10);
    ctx.shadowColor = 'rgba(196,181,253,0.9)';
    ctx.shadowBlur = 14;
    drawOrnament(ctx, 'star', 24, '#ffffff');
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 - 140, my + 10);
    drawOrnament(ctx, 'sparkle', 16, '#c4b5fd');
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 + 140, my + 10);
    drawOrnament(ctx, 'sparkle', 16, '#c4b5fd');
    ctx.restore();
  },
  drawSlotOverlay(ctx, s) {
    ctx.save();
    ctx.shadowColor = 'rgba(139,92,246,0.7)';
    ctx.shadowBlur = 14;
    strokeRR(ctx, s.x, s.y, s.w, s.h, s.radius, 'rgba(196,181,253,0.65)', 2);
    ctx.restore();
  },
  drawForeground() {},
};

const cottage = {
  id: 'cottage',
  name: 'Cottagecore',
  category: 'Aesthetic',
  desc: 'Kertas kraft, washi tape, dan bunga daisy — hangat ala pedesaan.',
  swatches: ['#efe3cf', '#f4ead9', '#e8d9c0'],
  defaultBg: '#efe3cf',
  stripPadX: 96,
  singlePadX: 116,
  padY: 56,
  headerH: 148,
  footerH: 64,
  gapY: 28,
  thumbLayout: 'strip3',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, headerH } = g;
    ctx.fillStyle = bgColor || '#efe3cf';
    ctx.fillRect(0, 0, W, H);
    // subtle grain dashes
    const rand = mulberry32(19870513);
    ctx.strokeStyle = 'rgba(120,95,60,0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 60; i++) {
      ctx.beginPath();
      const x = rand() * W;
      const y = rand() * H;
      ctx.moveTo(x, y);
      ctx.lineTo(x + 3, y + 3);
      ctx.stroke();
    }
    const green = '#5f6f52';
    const _brown = '#8a6f52';
    // washi tape corners
    drawTape(ctx, 66, 40, 150, 34, -14, '#e8b8c8', 0.8);
    drawTape(ctx, W - 66, 40, 150, 34, 14, '#a8c8b0', 0.8);
    drawTape(ctx, 66, H - 40, 150, 34, 14, '#d9c39a', 0.8);
    drawTape(ctx, W - 66, H - 40, 150, 34, -14, '#b0bcd8', 0.8);
    // corner sprigs
    const corner = [
      [46, 44, -1, -1],
      [W - 46, 44, 1, -1],
      [46, H - 44, -1, 1],
      [W - 46, H - 44, 1, 1],
    ];
    for (const [cx, cy, dx, dy] of corner) {
      sprig(
        ctx,
        cx + dx * 8,
        cy + dy * 8,
        Math.atan2(dy, dx) - (dx > 0 ? 0.5 : -0.5),
        78,
        '#8fa07f',
        '#75856a'
      );
    }
    // daisies
    for (const [fx, fy] of [
      [W / 2 - 210, H - 40],
      [W / 2 + 210, H - 40],
      [W / 2 - 130, 40],
      [W / 2 + 130, 40],
    ]) {
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(rand() * 0.6 - 0.3);
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 7; i++) {
        const a = (i * Math.PI) / 3.5;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 12, Math.sin(a) * 12, 5.5, 3.2, a, 0, TAU);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, TAU);
      ctx.fillStyle = '#f2b64a';
      ctx.fill();
      ctx.restore();
    }
    const my = headerH / 2;
    ctx.save();
    ctx.translate(W / 2 - 190, my + 6);
    drawOrnament(ctx, 'flower', 30, '#d9c39a');
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 + 190, my + 6);
    drawOrnament(ctx, 'flower', 30, '#d9c39a');
    ctx.restore();
    ctx.strokeStyle = green;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 130, my + 6);
    ctx.lineTo(W / 2 - 40, my + 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 + 40, my + 6);
    ctx.lineTo(W / 2 + 130, my + 6);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, my + 6);
    drawOrnament(ctx, 'heart', 14, green);
    ctx.restore();
    ctx.strokeStyle = green;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 230, my + 34);
    ctx.lineTo(W / 2 + 230, my + 34);
    ctx.stroke();
    for (let x = W / 2 - 230; x <= W / 2 + 230; x += 32) {
      ctx.beginPath();
      ctx.arc(x, my + 34, 2.4, 0, TAU);
      ctx.fillStyle = green;
      ctx.fill();
    }
  },
  drawSlotOverlay(ctx, s) {
    strokeRR(ctx, s.x, s.y, s.w, s.h, s.radius, 'rgba(95,111,82,0.55)', 2);
  },
  drawForeground() {},
};

const jewel = {
  id: 'jewel',
  name: 'Royal Jewel',
  category: 'Luxury',
  desc: 'Zamrud gelap dengan bingkai emas dan aksen berlian — anggun nan mewah.',
  swatches: ['#0c2b23', '#123a2e', '#081f18'],
  defaultBg: '#0c2b23',
  stripPadX: 96,
  singlePadX: 116,
  padY: 58,
  headerH: 158,
  footerH: 66,
  gapY: 30,
  thumbLayout: 'strip3',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, headerH } = g;
    if (bgColor) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);
    } else {
      const gr = ctx.createLinearGradient(0, 0, W, H);
      gr.addColorStop(0, '#0f332a');
      gr.addColorStop(0.5, '#0c2b23');
      gr.addColorStop(1, '#051a14');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, W, H);
    }
    const gold = '#d4af37';
    ctx.save();
    ctx.shadowColor = 'rgba(212,175,55,0.35)';
    ctx.shadowBlur = 10;
    strokeRR(ctx, 24, 24, W - 48, H - 48, 6, gold, 2.5);
    ctx.restore();
    strokeRR(ctx, 34, 34, W - 68, H - 68, 4, 'rgba(212,175,55,0.4)', 1);
    // diamond accents along top & bottom
    ctx.fillStyle = gold;
    const diamond = (x, y, r) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-r / 2, -r / 2, r, r);
      ctx.restore();
    };
    const n = 9;
    for (let i = 0; i < n; i++) {
      const x = (W / (n - 1)) * i;
      diamond(x, 24, 10);
      diamond(x, H - 24, 10);
    }
    const my = headerH / 2;
    ctx.save();
    ctx.shadowColor = 'rgba(212,175,55,0.5)';
    ctx.shadowBlur = 18;
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 250, my - 16);
    ctx.lineTo(W / 2 - 70, my - 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 + 70, my - 16);
    ctx.lineTo(W / 2 + 250, my - 16);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2, my - 16);
    ctx.shadowColor = 'rgba(212,175,55,0.6)';
    ctx.shadowBlur = 12;
    drawOrnament(ctx, 'diamond', 16, gold);
    ctx.restore();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 250, my + 34);
    ctx.lineTo(W / 2 - 70, my + 34);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 + 70, my + 34);
    ctx.lineTo(W / 2 + 250, my + 34);
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, my + 34);
    drawOrnament(ctx, 'diamond', 16, gold);
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 - 130, my + 34);
    drawOrnament(ctx, 'sparkle', 14, 'rgba(212,175,55,0.8)');
    ctx.restore();
    ctx.save();
    ctx.translate(W / 2 + 130, my + 34);
    drawOrnament(ctx, 'sparkle', 14, 'rgba(212,175,55,0.8)');
    ctx.restore();
  },
  drawSlotOverlay(ctx, s) {
    ctx.save();
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    rr(ctx, s.x, s.y, s.w, s.h, s.radius);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(212,175,55,0.45)';
    ctx.lineWidth = 1;
    rr(ctx, s.x + 5, s.y + 5, s.w - 10, s.h - 10, Math.max(0, s.radius - 2));
    ctx.stroke();
    ctx.restore();
  },
  drawForeground() {},
};

function drawBrickBand(ctx, x, y, w, h, t) {
  const ot = Math.max(1, Math.round(t * 0.12));
  const gap = Math.max(1, Math.round(t * 0.1));
  const subRows = 4;
  const br = (h - ot * 2 - (subRows - 1) * gap) / subRows;
  const bw = t;
  const shadeW = Math.max(1, bw * 0.16);
  const shadeH = Math.max(1, br * 0.28);
  ctx.fillStyle = '#7a2410';
  ctx.fillRect(x, y, w, h);
  for (let r = 0; r < subRows; r++) {
    const ry = y + ot + r * (br + gap);
    const off = r % 2 ? (bw + gap) / 2 : 0;
    for (let bx = x + ot - gap + off; bx < x + w - ot + gap; bx += bw + gap) {
      ctx.fillStyle = '#d8552d';
      ctx.fillRect(bx, ry, bw, br);
      ctx.fillStyle = '#f4703e';
      ctx.fillRect(bx, ry, bw, Math.max(1, br * 0.3));
      ctx.fillStyle = '#a83b1d';
      ctx.fillRect(bx + bw - shadeW, ry, shadeW, br);
      ctx.fillRect(bx, ry + br - shadeH, bw, shadeH);
    }
  }
}

function drawPixelCloud(ctx, x, y, c, rows) {
  const r = rows || [
    [0, 0, 1, 1, 1, 0, 0],
    [0, 1, 1, 1, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1],
    [0, 1, 1, 1, 1, 1, 0],
  ];
  r.forEach((row, ry) => {
    row.forEach((v, rx) => {
      if (!v) return;
      ctx.fillStyle = ry === r.length - 1 ? '#cfe4ff' : '#ffffff';
      ctx.fillRect(x + rx * c, y + ry * c, c + 0.5, c + 0.5);
    });
  });
}

function drawPixelCoin(ctx, cx, cy, r) {
  const ot = Math.max(1, r * 0.16);
  ctx.fillStyle = '#b57a10';
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.fillStyle = '#f5b81c';
  ctx.fillRect(cx - r + ot, cy - r + ot, r * 2 - ot * 2, r * 2 - ot * 2);
  ctx.fillStyle = '#ffd95e';
  ctx.fillRect(cx - r + ot, cy - r + ot, r * 2 - ot * 2, (r * 2 - ot * 2) * 0.42);
  ctx.fillStyle = '#d99a12';
  ctx.fillRect(cx - r + ot, cy + r * 0.25, r * 2 - ot * 2, r * 0.75 - ot);
  ctx.fillStyle = '#fff3c4';
  ctx.fillRect(cx - r * 0.62, cy - r * 0.62, Math.max(1, r * 0.42), Math.max(1, r * 0.28));
}

function drawPixelPipe(ctx, x, top, bodyW, capW, h, t) {
  const ot = Math.max(1, Math.round(t * 0.14));
  const bodyX = x + (capW - bodyW) / 2;
  const capH = h * 0.24;
  const bodyTop = top + capH;
  const bodyH = h - capH;
  ctx.fillStyle = '#0e5a2e';
  ctx.fillRect(x, top, capW, capH);
  ctx.fillRect(bodyX, bodyTop, bodyW, bodyH);
  ctx.fillStyle = '#27ae60';
  ctx.fillRect(x + ot, top + ot, capW - ot * 2, capH - ot * 2);
  ctx.fillRect(bodyX + ot, bodyTop + ot, bodyW - ot * 2, bodyH - ot * 2);
  ctx.fillStyle = '#9af0c0';
  ctx.fillRect(x + ot, top + ot, capW - ot * 2, Math.max(1, capH * 0.18));
  ctx.fillStyle = '#66e09b';
  ctx.fillRect(bodyX + ot, bodyTop + ot, Math.max(1, bodyW * 0.28), bodyH - ot * 2);
  const shade = Math.max(1, bodyW * 0.2);
  ctx.fillStyle = '#1a7a3f';
  ctx.fillRect(bodyX + bodyW - ot - shade, bodyTop + ot, shade, bodyH - ot * 2);
  ctx.fillRect(x + capW - ot - shade, top + ot, shade, capH - ot * 2);
}

function drawPixelGround(ctx, W, y, H, t) {
  if (y >= H) return;
  const h = H - y;
  const seam = Math.max(1, t * 0.1);
  const gh = Math.min(1.1 * t, h - seam);
  ctx.fillStyle = '#1e4a0f';
  ctx.fillRect(0, y, W, seam);
  if (gh > 0) {
    ctx.fillStyle = '#4f8f26';
    ctx.fillRect(0, y + seam, W, gh);
    const step = Math.max(3, t * 0.5);
    const blade = Math.max(2, t * 0.22);
    ctx.fillStyle = '#8fd45a';
    for (let bx = 0; bx < W; bx += step * 2) {
      ctx.fillRect(bx, y + seam, blade, Math.min(gh, Math.max(2, t * 0.45)));
    }
  }
  ctx.fillStyle = '#3f7d1e';
  ctx.fillRect(0, y + seam + gh, W, Math.max(0, h - seam - gh - t * 0.6));
  ctx.fillStyle = '#2e5f13';
  ctx.fillRect(0, H - t * 0.6, W, t * 0.6);
}

function drawQuestionBlock(ctx, x, y, t) {
  const ot = Math.max(1, Math.round(t * 0.14));
  const s = 2 * t;
  ctx.fillStyle = '#ca6713';
  ctx.fillRect(x, y, s, s);
  ctx.fillStyle = '#f8b800';
  ctx.fillRect(x + ot, y + ot, s - ot * 2, s - ot * 2);
  ctx.fillStyle = '#ffdf6b';
  ctx.fillRect(x + ot, y + ot, s - ot * 2, Math.max(1, (s - ot * 2) * 0.3));
  ctx.fillStyle = '#d98c00';
  ctx.fillRect(
    x + ot,
    y + s - ot * 2 - Math.max(1, (s - ot * 2) * 0.3),
    s - ot * 2,
    Math.max(1, (s - ot * 2) * 0.3)
  );
  const rv = Math.max(2, t * 0.24);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + ot + rv * 0.3, y + ot + rv * 0.3, rv, rv);
  ctx.fillRect(x + s - ot - rv * 1.3, y + ot + rv * 0.3, rv, rv);
  ctx.fillRect(x + ot + rv * 0.3, y + s - ot - rv * 1.3, rv, rv);
  ctx.fillRect(x + s - ot - rv * 1.3, y + s - ot - rv * 1.3, rv, rv);
}

function drawPixelStar(ctx, cx, cy, c) {
  const rows = [
    [0, 0, 0, 1, 0, 0, 0],
    [0, 0, 0, 1, 0, 0, 0],
    [0, 1, 0, 1, 0, 1, 0],
    [0, 0, 1, 1, 1, 0, 0],
    [1, 1, 1, 2, 1, 1, 1],
    [0, 0, 1, 1, 1, 0, 0],
    [0, 1, 0, 1, 0, 1, 0],
  ];
  const half = rows.length / 2;
  rows.forEach((row, ry) => {
    row.forEach((v, rx) => {
      if (!v) return;
      ctx.fillStyle = v === 2 ? '#ffffff' : '#ffd23f';
      ctx.fillRect(cx + (rx - half) * c, cy + (ry - half) * c, c + 0.5, c + 0.5);
    });
  });
}

const mario = {
  id: 'mario',
  name: 'Super Mario',
  category: 'Retro',
  desc: 'Pixel art klasik ala Mario — langit biru, bata merah, koin emas, pipa hijau. HD di semua ukuran.',
  swatches: ['#4c9aef', '#d8552d', '#ffd23f'],
  defaultBg: '#4c9aef',
  stripPadX: 92,
  singlePadX: 110,
  padY: 58,
  headerH: 210,
  footerH: 110,
  gapY: 30,
  slotRadius: 0,
  thumbLayout: 'single',
  draw(ctx, g, { bgColor }) {
    const { canvasW: W, canvasH: H, slots } = g;
    const t = Math.max(4, Math.round(W / 48));
    const s0 = slots[0];
    const colTop = s0.y;
    const colBottom = slots[slots.length - 1].y + slots[slots.length - 1].h;
    const bandTop = colTop - 2.5 * t;
    const bandBot = colBottom + 0.5 * t;
    const bandH = 2 * t;
    const colH = colBottom - colTop;

    if (bgColor) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);
    } else {
      const bands = ['#3b7fe4', '#4a8ce8', '#5c9bec', '#6eabee', '#84bcf1', '#9fd7ff'];
      const bh = Math.ceil(H / bands.length);
      bands.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, i * bh, W, bh);
      });
    }

    const ol = Math.max(1, t * 0.1);
    drawBrickBand(ctx, 0, bandTop, W, bandH, t);
    drawBrickBand(ctx, 0, bandBot, W, bandH, t);
    ctx.fillStyle = '#5c1f10';
    ctx.fillRect(0, bandTop, W, ol);
    ctx.fillRect(0, bandBot + bandH - ol, W, ol);
    drawPixelGround(ctx, W, bandBot + bandH, H, t);

    const sp = Math.max(2, t * 0.12);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    [
      [0.18, 0.8],
      [0.45, 1.6],
      [0.72, 2.4],
    ].forEach(([fx, fy]) => {
      ctx.fillRect(W * fx, fy * t, sp, sp);
    });

    if (bandTop > 5 * t * 0.55) {
      const cw = t * 0.55;
      drawPixelCloud(ctx, 1.2 * t, bandTop - 4 * cw - 0.3 * t, cw);
      const mc = t * 0.44;
      drawPixelCloud(ctx, 5.65 * t, bandTop - 4 * mc - 0.3 * t, mc, [
        [0, 1, 1, 1, 0],
        [1, 1, 1, 1, 1],
        [0, 1, 1, 1, 0],
      ]);
    }

    const sc = t * 0.36;
    const hh = 2.5 * sc;
    if (bandTop > 2.5 * t) {
      drawPixelStar(ctx, W - 1.2 * t - 3.5 * sc, bandTop - hh - 0.7 * t, sc);
    }

    for (let k = -2; k <= 2; k++) {
      drawPixelCoin(ctx, W / 2 + k * 2.4 * t, bandTop - 1.9 * t + Math.abs(k) * 0.5 * t, 0.8 * t);
    }

    const pipeX = 5;
    const bodyW = 1.8 * t;
    const capW = 2 * t;
    drawPixelPipe(ctx, pipeX, bandBot - 4 * t, bodyW, capW, 4 * t, t);
    drawPixelCoin(ctx, pipeX + bodyW / 2, bandBot - 5.5 * t, 0.8 * t);

    const blockX = W - 5 - 2 * t;
    const blockY = colTop + colH * 0.35;
    drawQuestionBlock(ctx, blockX, blockY, t);
    for (let k = 0; k < 3; k++) {
      drawPixelCoin(ctx, W - s0.x + 1 * t, colTop + colH * 0.62 + k * 1.4 * t, 0.85 * t);
    }
  },
  drawSlotOverlay(ctx, s, g) {
    const t = Math.max(4, Math.round(g.canvasW / 48));
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = Math.max(2, t * 0.12);
    rr(ctx, s.x, s.y, s.w, s.h, 0);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(13,42,84,0.3)';
    ctx.lineWidth = 1;
    rr(ctx, s.x + 3, s.y + 3, s.w - 6, s.h - 6, 0);
    ctx.stroke();
    const r = Math.max(2, t * 0.26);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(s.x - r / 2, s.y - r / 2, r, r);
    ctx.fillRect(s.x + s.w - r / 2, s.y - r / 2, r, r);
    ctx.fillRect(s.x - r / 2, s.y + s.h - r / 2, r, r);
    ctx.fillRect(s.x + s.w - r / 2, s.y + s.h - r / 2, r, r);
    ctx.restore();
  },
  drawForeground() {},
};

export const TEMPLATES = [
  studio,
  polaroid,
  film,
  golden,
  deco,
  wedding,
  botanical,
  clouds,
  stars,
  zine,
  minimal,
  kawaii,
  sakura,
  neon,
  rouge,
  arcade,
  birthday,
  beach,
  retro70,
  postcard,
  gothic,
  watercolor,
  y2k,
  galaxy,
  cottage,
  jewel,
  mario,
  ...SYSTEM_TEMPLATES_A,
  ...SYSTEM_TEMPLATES_B,
];

export const getTemplate = (id) => TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];

export const CATEGORIES = [
  'Semua',
  'Klasik',
  'Aesthetic',
  'Luxury',
  'Retro',
  'Neon',
  'Kawaii',
  'Minimalis',
  'Wedding',
  'Party',
  'Nature',
  'Vintage',
  'Gothic',
  'Cosmic',
];
