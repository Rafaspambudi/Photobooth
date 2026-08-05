import { buildGeometry, rr, blobPath } from './templates';
import { getFilteredCanvas } from './filters';
import { drawOrnament } from './stickers';

/* Photo dataURLs are cached so re-composites don't re-decode. */
const imgCache = new Map();

function loadImage(src) {
  if (imgCache.has(src)) return imgCache.get(src);
  const p = new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error('Gagal memuat foto'));
    im.src = src;
  });
  imgCache.set(src, p);
  return p;
}

/* Cover-fit draw with optional mirror flip (flip keeps the sticker layer readable).
 * Sources may be <img> (naturalWidth) or canvas (width). */
function drawCover(ctx, img, dx, dy, dw, dh, flip) {
  const iw = img.naturalWidth ?? img.width;
  const ih = img.naturalHeight ?? img.height;
  const ir = iw / ih;
  const dr = dw / dh;
  let sw, sh, sx, sy;
  if (ir > dr) {
    sh = ih;
    sw = sh * dr;
    sx = (iw - sw) / 2;
    sy = 0;
  } else {
    sw = iw;
    sh = sw / dr;
    sx = 0;
    sy = (ih - sh) / 2;
  }
  if (flip) {
    ctx.translate(dx + dw, dy);
    ctx.scale(-1, 1);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);
  } else {
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  }
}

function drawSticker(ctx, st, W, H) {
  const size = st.size * W;
  ctx.save();
  ctx.translate(st.x * W, st.y * H);
  ctx.rotate((st.rot * Math.PI) / 180);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  switch (st.type) {
    case 'emoji': {
      ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      ctx.fillText(st.value, 0, 0);
      break;
    }
    case 'text': {
      ctx.font = `${st.weight ?? 700} ${size}px ${st.font}`;
      ctx.fillStyle = st.color;
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = Math.max(2, size * 0.05);
      ctx.strokeText(st.value, 0, 0);
      ctx.fillText(st.value, 0, 0);
      break;
    }
    case 'date': {
      /* formal date: elegant serif text in a hairline frame (mirrors the
       * DOM overlay exactly) — no rubber-stamp badge */
      const fs = size * 0.32;
      ctx.font = `600 ${fs}px "Playfair Display", Georgia, serif`;
      const tw = ctx.measureText(st.value).width;
      const bw = tw + size * 0.44;
      const bh = size * 0.6;
      const r = Math.max(2, size * 0.05);
      ctx.fillStyle = st.color;
      ctx.strokeStyle = st.color;
      ctx.lineWidth = Math.max(1, size * 0.02);
      rr(ctx, -bw / 2, -bh / 2, bw, bh, r);
      ctx.stroke();
      ctx.fillText(st.value, 0, 0);
      break;
    }
    case 'ornament': {
      drawOrnament(ctx, st.value, size, st.color);
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

/**
 * Composites photos + template + filter + stickers onto a fresh canvas.
 * All layout math is proportional to `targetWidth`, so preview (small)
 * and export (large) share the exact same code path.
 */
export async function composeCanvas(
  { template, layout, photos, filterId, bgColor, flip, stickers },
  targetWidth = 1200
) {
  const tpl = template;
  const g = buildGeometry(tpl, layout, photos.length, targetWidth);
  const count = Math.min(g.slots.length, photos.length);
  const canvas = document.createElement('canvas');
  canvas.width = g.canvasW;
  canvas.height = g.canvasH;
  const ctx = canvas.getContext('2d');
  const loader = filterId === 'none' ? loadImage : (src) => getFilteredCanvas(src, filterId);
  const imgs = await Promise.all(photos.slice(0, count).map(loader));
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      /* fonts not available — fall back to system fonts */
    }
  }
  tpl.draw(ctx, g, { bgColor });
  g.slots.slice(0, count).forEach((slot, i) => {
    ctx.save();
    ctx.translate(slot.x + slot.w / 2, slot.y + slot.h / 2);
    if (slot.rot) ctx.rotate((slot.rot * Math.PI) / 180);
    if (slot.shape === 'oval') {
      ctx.beginPath();
      ctx.ellipse(0, 0, slot.w / 2, slot.h / 2, 0, 0, Math.PI * 2);
      ctx.clip();
    } else if (slot.shape === 'blob') {
      blobPath(ctx, 0, 0, slot.w / 2, slot.h / 2, slot.blobPhase ?? 0);
      ctx.clip();
    } else if (slot.radius) {
      rr(ctx, -slot.w / 2, -slot.h / 2, slot.w, slot.h, slot.radius);
      ctx.clip();
    }
    drawCover(ctx, imgs[i], -slot.w / 2, -slot.h / 2, slot.w, slot.h, flip);
    ctx.restore();
    tpl.drawSlotOverlay(ctx, slot, g);
  });
  tpl.drawForeground?.(ctx, g);
  stickers.forEach((st) => drawSticker(ctx, st, g.canvasW, g.canvasH));
  return canvas;
}

/* ---------- placeholder photos for template thumbnails ---------- */

let placeholders = null;
export function getPlaceholderPhotos() {
  if (placeholders) return placeholders;
  placeholders = [];
  const emojis = ['😊', '🥳', '🤩', '✨'];
  const hues = ['#ffb3c6', '#b8c0ff', '#ffd6a5', '#caffbf'];
  for (let k = 0; k < 4; k++) {
    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 480;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 480);
    grad.addColorStop(0, hues[k % hues.length]);
    grad.addColorStop(1, hues[(k + 1) % hues.length]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 480);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '150px "Apple Color Emoji","Segoe UI Emoji",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emojis[k], 320, 230);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.font = '26px Poppins, sans-serif';
    ctx.fillText('foto kamu di sini', 320, 350);
    placeholders.push(c.toDataURL('image/jpeg', 0.85));
  }
  return placeholders;
}
