import {
  blobPath,
  drawSpaced,
  drawTape,
  fillRR,
  mulberry32,
  rr,
  sprig,
  star4,
  strokeRR,
} from './templates';
import { drawOrnament } from './stickers';

const TAU = Math.PI * 2;

function seedOf(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function daisy(ctx, x, y, r, petalColor, centerColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = petalColor;
  for (let i = 0; i < 7; i++) {
    const a = (i * Math.PI) / 3.5;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * r * 1.4, Math.sin(a) * r * 1.4, r * 0.55, r * 0.3, a, 0, TAU);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.42, 0, TAU);
  ctx.fillStyle = centerColor;
  ctx.fill();
  ctx.restore();
}

function paintBg(ctx, W, H, cfg, bgColor) {
  if (!cfg) {
    ctx.fillStyle = '#f5f0e8';
    ctx.fillRect(0, 0, W, H);
    return;
  }
  const rnd = mulberry32(seedOf(cfg.seed || 'base'));
  const type = cfg.type || 'paper';
  const base = bgColor || cfg.color || '#f5f0e8';
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);
  switch (type) {
    case 'gradient': {
      if (!bgColor) {
        const gr = ctx.createLinearGradient(0, 0, 0, H);
        gr.addColorStop(0, cfg.color || '#ffffff');
        gr.addColorStop(1, cfg.to || '#e8e2d8');
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, W, H);
      }
      break;
    }
    case 'mesh': {
      for (const [c, fx, fy, r] of cfg.glow || []) {
        const cx = fx * W;
        const cy = fy * H;
        const rr2 = r * W;
        const gr = ctx.createRadialGradient(cx, cy, 4, cx, cy, rr2);
        gr.addColorStop(0, c + (cfg.alphaHex || '33'));
        gr.addColorStop(1, c + '00');
        ctx.fillStyle = gr;
        ctx.fillRect(cx - rr2, cy - rr2, rr2 * 2, rr2 * 2);
      }
      break;
    }
    case 'stars': {
      const n = cfg.n ?? 110;
      for (let i = 0; i < n; i++) {
        ctx.fillStyle = `rgba(255,255,255,${(cfg.minAlpha ?? 0.1) + rnd() * (cfg.maxAlpha ?? 0.5)})`;
        ctx.beginPath();
        ctx.arc(rnd() * W, rnd() * H, (cfg.minR ?? 0.6) + rnd() * (cfg.maxR ?? 1.2), 0, TAU);
        ctx.fill();
      }
      break;
    }
    case 'dots': {
      const d = cfg.size ?? 26;
      for (let x = d / 2; x < W; x += d) {
        for (let y = d / 2; y < H; y += d) {
          if (rnd() < (cfg.density ?? 0.5)) {
            ctx.fillStyle = cfg.dotColor || 'rgba(255,255,255,0.35)';
            ctx.beginPath();
            ctx.arc(
              x + (rnd() - 0.5) * d * 0.4,
              y + (rnd() - 0.5) * d * 0.4,
              (cfg.r ?? 2.2) + rnd() * 1.5,
              0,
              TAU
            );
            ctx.fill();
          }
        }
      }
      break;
    }
    case 'checker': {
      const s = cfg.size ?? 26;
      for (let r = 0; r < Math.ceil(H / s); r++) {
        for (let c2 = 0; c2 < Math.ceil(W / s); c2++) {
          if ((c2 + r) % 2 === 0) {
            ctx.fillStyle = cfg.color2 || 'rgba(255,255,255,0.07)';
            ctx.fillRect(c2 * s, r * s, s, s);
          }
        }
      }
      break;
    }
    case 'waves': {
      const n = cfg.n ?? 5;
      ctx.strokeStyle = cfg.color2 || 'rgba(0,0,0,0.06)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < n; i++) {
        const baseY = ((i + 1) * H) / (n + 1);
        ctx.beginPath();
        for (let x = 0; x <= W; x += 12) {
          const y = baseY + Math.sin((x / W) * TAU * (cfg.freq ?? 2) + i) * (cfg.amp ?? 14);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      break;
    }
    case 'linen': {
      const n = cfg.n ?? 40;
      ctx.strokeStyle = cfg.color2 || 'rgba(0,0,0,0.05)';
      ctx.lineWidth = 1;
      for (let i = 0; i < n; i++) {
        const y = (i * H) / n;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      break;
    }
    case 'sunburst': {
      const n = cfg.n ?? 36;
      ctx.strokeStyle = cfg.color2 || 'rgba(0,0,0,0.05)';
      ctx.lineWidth = 1;
      const cx = W / 2;
      const cy = H / 2;
      const inner = cfg.inner ?? W * 0.05;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * W * 0.75, cy + Math.sin(a) * H * 0.75);
        ctx.stroke();
      }
      break;
    }
  }
}

function paintBorder(ctx, W, H, cfg) {
  if (!cfg || cfg.type === 'none') return;
  const i = cfg.inset ?? 26;
  const c = cfg.color ?? '#2f2620';
  const rad = cfg.radius ?? 8;
  switch (cfg.type) {
    case 'thin':
      strokeRR(ctx, i, i, W - i * 2, H - i * 2, rad, c, cfg.lw ?? 1.5);
      break;
    case 'double':
      strokeRR(ctx, i, i, W - i * 2, H - i * 2, rad, c, cfg.lw ?? 2.5);
      strokeRR(ctx, i + 10, i + 10, W - i * 2 - 20, H - i * 2 - 20, Math.max(2, rad - 2), c, 1);
      break;
    case 'thick':
      strokeRR(ctx, i, i, W - i * 2, H - i * 2, rad, c, cfg.lw ?? 4);
      strokeRR(ctx, i + 8, i + 8, W - i * 2 - 16, H - i * 2 - 16, Math.max(2, rad - 2), c, 1);
      break;
    case 'corners': {
      ctx.strokeStyle = c;
      ctx.lineWidth = cfg.lw ?? 2.5;
      const L = cfg.len ?? 30;
      for (const [cx, cy, dx, dy] of [
        [i, i, 1, 1],
        [W - i, i, -1, 1],
        [i, H - i, 1, -1],
        [W - i, H - i, -1, -1],
      ]) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + dy * L);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + dx * L, cy);
        ctx.stroke();
      }
      break;
    }
    case 'dots': {
      ctx.fillStyle = c;
      const per = Math.max(4, Math.round((W - i * 2) / (cfg.gap ?? 44)));
      for (let k = 0; k < per; k++) {
        const x = i + ((W - i * 2) * (k + 0.5)) / per;
        ctx.beginPath();
        ctx.arc(x, i, cfg.r ?? 3, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, H - i, cfg.r ?? 3, 0, TAU);
        ctx.fill();
      }
      for (let k = 0; k < per; k++) {
        const y = i + ((H - i * 2) * (k + 0.5)) / per;
        ctx.beginPath();
        ctx.arc(i, y, cfg.r ?? 3, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(W - i, y, cfg.r ?? 3, 0, TAU);
        ctx.fill();
      }
      break;
    }
    case 'dashed': {
      ctx.save();
      ctx.setLineDash(cfg.dash ?? [10, 9]);
      strokeRR(ctx, i, i, W - i * 2, H - i * 2, rad, c, cfg.lw ?? 1.5);
      ctx.restore();
      break;
    }
    case 'offset':
      strokeRR(ctx, i, i, W - i * 2, H - i * 2, rad, c, 1);
      strokeRR(ctx, i + 12, i + 12, W - i * 2 - 24, H - i * 2 - 24, Math.max(2, rad - 2), c, 1);
      break;
    case 'glow': {
      ctx.save();
      ctx.shadowColor = cfg.shadow ?? 'rgba(255,255,255,0.8)';
      ctx.shadowBlur = cfg.blur ?? 18;
      strokeRR(ctx, i, i, W - i * 2, H - i * 2, rad, c, cfg.lw ?? 2);
      ctx.restore();
      break;
    }
    case 'ornate': {
      strokeRR(ctx, i, i, W - i * 2, H - i * 2, rad, c, cfg.lw ?? 2.5);
      strokeRR(
        ctx,
        i + 12,
        i + 12,
        W - i * 2 - 24,
        H - i * 2 - 24,
        Math.max(2, rad - 2),
        cfg.inner ?? 'rgba(0,0,0,0.35)',
        1
      );
      ctx.fillStyle = c;
      const d = cfg.diamond ?? 10;
      for (const [cx, cy] of [
        [i + 5, i + 5],
        [W - i - 5, i + 5],
        [i + 5, H - i - 5],
        [W - i - 5, H - i - 5],
      ]) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-d / 2, -d / 2, d, d);
        ctx.restore();
      }
      break;
    }
  }
}

function paintHeader(ctx, W, headerH, cfg) {
  if (!cfg || cfg.type === 'none') return;
  const my = headerH / 2;
  const c = cfg.color ?? '#18181b';
  const size = cfg.size ?? 46;
  ctx.save();
  if (cfg.shadow) {
    ctx.shadowColor = cfg.shadow;
    ctx.shadowBlur = 14;
  }
  switch (cfg.type) {
    case 'script':
      drawSpaced(ctx, cfg.text, W / 2, my - 4, size, '"Caveat"', 700, c, cfg.spacing ?? 1);
      break;
    case 'hand':
      drawSpaced(ctx, cfg.text, W / 2, my - 4, size, '"Caveat"', 600, c, cfg.spacing ?? 1);
      break;
    case 'serif':
      drawSpaced(
        ctx,
        cfg.text,
        W / 2,
        my - 6,
        size,
        '"Playfair Display"',
        600,
        c,
        cfg.spacing ?? 3
      );
      break;
    case 'condensed':
      drawSpaced(ctx, cfg.text, W / 2, my - 8, size, '"Bebas Neue"', 400, c, cfg.spacing ?? 6);
      break;
    case 'spaced':
      drawSpaced(
        ctx,
        cfg.text.toUpperCase(),
        W / 2,
        my - 6,
        size,
        '"Poppins"',
        300,
        c,
        cfg.spacing ?? 8
      );
      break;
    case 'italic': {
      ctx.font = `italic 600 ${size}px "Playfair Display"`;
      ctx.fillStyle = c;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cfg.text, W / 2, my - 6);
      break;
    }
  }
  ctx.restore();
  if (cfg.divider) {
    ctx.strokeStyle = cfg.dividerColor ?? c;
    ctx.lineWidth = 1.2;
    const half = cfg.dividerW ?? 160;
    ctx.beginPath();
    ctx.moveTo(W / 2 - half, my + 26);
    ctx.lineTo(W / 2 - 40, my + 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 + 40, my + 26);
    ctx.lineTo(W / 2 + half, my + 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W / 2, my + 26, 3.2, 0, TAU);
    ctx.fillStyle = cfg.dividerColor ?? c;
    ctx.fill();
  }
  if (cfg.sub) {
    drawSpaced(
      ctx,
      cfg.sub,
      W / 2,
      my + (cfg.divider ? 48 : 34),
      cfg.subSize ?? 15,
      '"Poppins"',
      300,
      c,
      cfg.subSpacing ?? 4
    );
  }
}

function paintFooter(ctx, W, H, footerH, cfg) {
  if (!cfg || !cfg.text) return;
  drawSpaced(
    ctx,
    cfg.text,
    W / 2,
    H - footerH / 2 + 6,
    cfg.size ?? 16,
    '"Poppins"',
    300,
    cfg.color ?? 'rgba(0,0,0,0.55)',
    cfg.spacing ?? 3
  );
}

const CORNER_SIGN = { tl: [1, 1], tr: [-1, 1], bl: [1, -1], br: [-1, -1] };

function paintOrnament(ctx, W, H, o) {
  if (!o) return;
  const c = o.color ?? '#d4af37';
  ctx.globalAlpha = o.alpha ?? 1;
  const corner = (key, off, fn) => {
    const [sx, sy] = CORNER_SIGN[key] || [1, 1];
    const x = sx > 0 ? off : W - off;
    const y = sy > 0 ? off : H - off;
    ctx.save();
    ctx.translate(x, y);
    if (sx < 0) ctx.scale(-1, 1);
    if (sy < 0) ctx.scale(1, -1);
    fn();
    ctx.restore();
  };
  switch (o.type) {
    case 'sprig':
      corner(o.at || 'tl', o.off ?? 52, () =>
        sprig(ctx, 0, 0, -0.5, o.len ?? 90, o.leaf ?? '#8fa07f', o.stem ?? '#75856a')
      );
      break;
    case 'daisy':
      corner(o.at || 'tl', o.off ?? 56, () =>
        daisy(ctx, 0, 0, o.r ?? 12, o.petal ?? '#ffffff', o.center ?? '#f2b64a')
      );
      break;
    case 'star':
      corner(o.at || 'tl', o.off ?? 44, () => star4(ctx, 0, 0, o.r ?? 14, c));
      break;
    case 'diamond':
      corner(o.at || 'tl', o.off ?? 48, () => {
        ctx.fillStyle = c;
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-o.r / 2, -o.r / 2, o.r, o.r);
      });
      break;
    case 'tape':
      corner(o.at || 'tl', o.off ?? 46, () =>
        drawTape(
          ctx,
          0,
          0,
          o.w ?? 140,
          o.h ?? 34,
          o.rot ?? -38,
          o.color ?? '#e9dcba',
          o.alpha ?? 0.8
        )
      );
      break;
    case 'dot':
      corner(o.at || 'tl', o.off ?? 44, () => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(0, 0, o.r ?? 6, 0, TAU);
        ctx.fill();
      });
      break;
    case 'divider': {
      const y = (o.y ?? 0.09) * H;
      const w = o.w ?? 150;
      ctx.strokeStyle = c;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(W / 2 - w, y);
      ctx.lineTo(W / 2 - 40, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(W / 2 + 40, y);
      ctx.lineTo(W / 2 + w, y);
      ctx.stroke();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(W / 2, y, 3.4, 0, TAU);
      ctx.fill();
      break;
    }
    case 'orn':
      corner(o.at || 'tl', o.off ?? 52, () => drawOrnament(ctx, o.orn, o.size ?? 56, c));
      break;
    case 'place': {
      ctx.save();
      ctx.translate(o.x * W, o.y * H);
      drawOrnament(ctx, o.orn, o.size ?? 56, c);
      ctx.restore();
      break;
    }
    case 'scatter': {
      const rnd = mulberry32(seedOf(o.seed || 'scatter'));
      const mx = o.marginX ?? 0.16;
      const my = o.marginY ?? 0.14;
      for (let i = 0; i < (o.n ?? 5); i++) {
        const x = mx * W + rnd() * (1 - mx * 2) * W;
        const y = my * H + rnd() * (1 - my * 2) * H;
        if (Math.abs(y - H / 2) < H * 0.08 && Math.abs(x - W / 2) < W * 0.1) continue;
        ctx.save();
        ctx.translate(x, y);
        drawOrnament(ctx, o.orn, o.size ?? 34, o.color ?? '#ffffff');
        ctx.restore();
      }
      break;
    }
  }
  ctx.globalAlpha = 1;
}

function slotStroke(ctx, s, color, lw) {
  if (s.shape === 'oval') {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.ellipse(s.x + s.w / 2, s.y + s.h / 2, s.w / 2, s.h / 2, 0, 0, TAU);
    ctx.stroke();
  } else if (s.shape === 'blob') {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    blobPath(ctx, s.x + s.w / 2, s.y + s.h / 2, s.w / 2, s.h / 2, s.blobPhase ?? 0);
    ctx.stroke();
  } else {
    strokeRR(ctx, s.x, s.y, s.w, s.h, s.radius, color, lw);
  }
}

function paintSlot(ctx, s, cfg) {
  if (!cfg || cfg.type === 'none') return;
  switch (cfg.type) {
    case 'thin':
      slotStroke(ctx, s, cfg.color ?? 'rgba(0,0,0,0.3)', cfg.lw ?? 1.5);
      break;
    case 'soft':
      slotStroke(ctx, s, cfg.color ?? 'rgba(255,255,255,0.6)', cfg.lw ?? 2);
      break;
    case 'dark':
      slotStroke(ctx, s, cfg.color ?? 'rgba(0,0,0,0.6)', cfg.lw ?? 2);
      break;
    case 'glow': {
      ctx.save();
      ctx.shadowColor = cfg.shadow ?? 'rgba(255,255,255,0.7)';
      ctx.shadowBlur = 12;
      slotStroke(ctx, s, cfg.color ?? 'rgba(255,255,255,0.8)', cfg.lw ?? 2);
      ctx.restore();
      break;
    }
    case 'double':
      slotStroke(ctx, s, cfg.color ?? 'rgba(0,0,0,0.4)', 1.5);
      slotStroke(
        ctx,
        { ...s, x: s.x + 4, y: s.y + 4, w: s.w - 8, h: s.h - 8, radius: Math.max(0, s.radius - 2) },
        cfg.color ?? 'rgba(0,0,0,0.4)',
        1
      );
      break;
    case 'dashed': {
      ctx.save();
      ctx.setLineDash([6, 6]);
      slotStroke(ctx, s, cfg.color ?? 'rgba(255,255,255,0.7)', cfg.lw ?? 1.5);
      ctx.restore();
      break;
    }
    case 'arch': {
      const c1 = cfg.color ?? 'rgba(216,207,194,0.8)';
      const c2 = cfg.inner ?? 'rgba(216,207,194,0.35)';
      const inset = cfg.inset ?? 8;
      for (const [lw, col, off] of [
        [cfg.lw ?? 3, c1, 0],
        [1.2, c2, inset],
      ]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(s.x + off, s.y + s.h);
        ctx.lineTo(s.x + off, s.y + s.h * 0.58);
        ctx.quadraticCurveTo(s.x + off, s.y + s.h * 0.08, s.x + s.w * 0.5, s.y - s.h * 0.09);
        ctx.quadraticCurveTo(s.x + s.w - off, s.y + s.h * 0.08, s.x + s.w - off, s.y + s.h * 0.58);
        ctx.lineTo(s.x + s.w - off, s.y + s.h);
        ctx.stroke();
      }
      break;
    }
  }
}

export function genTemplate(c) {
  return {
    id: c.id,
    name: c.name,
    category: c.category,
    desc: c.desc,
    swatches: c.swatches,
    defaultBg: c.defaultBg,
    stripPadX: c.stripPadX ?? 92,
    singlePadX: c.singlePadX ?? 112,
    padY: c.padY ?? 50,
    headerH: c.headerH ?? 150,
    footerH: c.footerH ?? 60,
    gapY: c.gapY ?? 26,
    slotRadius: c.slotRadius ?? 0,
    slotShape: c.slotShape ?? 'rect',
    thumbLayout: c.thumbLayout ?? 'strip3',
    draw(ctx, g, { bgColor }) {
      const { canvasW: W, canvasH: H, headerH: hh, footerH: fh } = g;
      paintBg(ctx, W, H, c.bg, bgColor);
      if (c.border) paintBorder(ctx, W, H, c.border);
      for (const o of c.orn ?? []) paintOrnament(ctx, W, H, o);
      if (c.header) paintHeader(ctx, W, hh, c.header);
      if (c.footer) paintFooter(ctx, W, H, fh, c.footer);
    },
    drawSlotOverlay(ctx, s) {
      if (c.slot) paintSlot(ctx, s, c.slot);
    },
    drawForeground() {},
  };
}

export { fillRR, rr };
