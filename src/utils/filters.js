export const FILTERS = [
  { id: 'none', name: 'Original', css: 'none', ctx: 'none' },
  { id: 'bw', name: 'B&W', css: 'grayscale(1)', ctx: 'grayscale(1)' },
  {
    id: 'sepia',
    name: 'Sepia',
    css: 'sepia(0.85) contrast(1.05)',
    ctx: 'sepia(0.85) contrast(1.05)',
  },
  {
    id: 'vintage',
    name: 'Vintage',
    css: 'sepia(0.35) contrast(0.95) saturate(0.85) brightness(1.02)',
    ctx: 'sepia(0.35) contrast(0.95) saturate(0.85) brightness(1.02)',
  },
  {
    id: 'vivid',
    name: 'Vivid',
    css: 'saturate(1.6) contrast(1.12)',
    ctx: 'saturate(1.6) contrast(1.12)',
  },
  {
    id: 'cool',
    name: 'Cool',
    css: 'hue-rotate(12deg) saturate(1.2) brightness(1.02)',
    ctx: 'hue-rotate(12deg) saturate(1.2) brightness(1.02)',
  },
  {
    id: 'warm',
    name: 'Warm',
    css: 'sepia(0.25) saturate(1.35) brightness(1.03) hue-rotate(-8deg)',
    ctx: 'sepia(0.25) saturate(1.35) brightness(1.03) hue-rotate(-8deg)',
  },
  {
    id: 'noir',
    name: 'Noir',
    css: 'grayscale(1) contrast(1.3) brightness(0.92)',
    ctx: 'grayscale(1) contrast(1.3) brightness(0.92)',
  },
  /* ---- Efek percantik ---- */
  {
    id: 'soft',
    name: 'Lembut',
    css: 'brightness(1.06) saturate(1.05) contrast(0.9) blur(0.6px)',
    ctx: 'brightness(1.06) saturate(1.05) contrast(0.9) blur(0.6px)',
    blur: 1,
  },
  {
    id: 'dream',
    name: 'Dreamy',
    css: 'brightness(1.08) saturate(1.3) contrast(0.88) blur(0.5px)',
    ctx: 'brightness(1.08) saturate(1.3) contrast(0.88) blur(0.5px)',
    blur: 1,
  },
  {
    id: 'rosy',
    name: 'Rosy',
    css: 'sepia(0.16) saturate(1.35) brightness(1.05) hue-rotate(-14deg)',
    ctx: 'sepia(0.16) saturate(1.35) brightness(1.05) hue-rotate(-14deg)',
  },
  {
    id: 'golden',
    name: 'Emas',
    css: 'sepia(0.3) saturate(1.25) brightness(1.05) contrast(1.03)',
    ctx: 'sepia(0.3) saturate(1.25) brightness(1.05) contrast(1.03)',
  },
  {
    id: 'honey',
    name: 'Madu',
    css: 'sepia(0.5) saturate(1.1) brightness(1.04)',
    ctx: 'sepia(0.5) saturate(1.1) brightness(1.04)',
  },
  {
    id: 'sunset',
    name: 'Senja',
    css: 'sepia(0.42) saturate(1.3) brightness(1.03) hue-rotate(-10deg)',
    ctx: 'sepia(0.42) saturate(1.3) brightness(1.03) hue-rotate(-10deg)',
  },
  {
    id: 'violet',
    name: 'Violet',
    css: 'hue-rotate(26deg) saturate(1.3) brightness(1.03)',
    ctx: 'hue-rotate(26deg) saturate(1.3) brightness(1.03)',
  },
  {
    id: 'lavender',
    name: 'Lavender',
    css: 'hue-rotate(16deg) saturate(1.1) brightness(1.07) contrast(0.96)',
    ctx: 'hue-rotate(16deg) saturate(1.1) brightness(1.07) contrast(0.96)',
  },
  {
    id: 'sky',
    name: 'Langit',
    css: 'hue-rotate(-14deg) saturate(1.3) brightness(1.06)',
    ctx: 'hue-rotate(-14deg) saturate(1.3) brightness(1.06)',
  },
  {
    id: 'mint',
    name: 'Mint',
    css: 'hue-rotate(32deg) saturate(1.15) brightness(1.05)',
    ctx: 'hue-rotate(32deg) saturate(1.15) brightness(1.05)',
  },
  {
    id: 'candy',
    name: 'Candy',
    css: 'saturate(1.5) contrast(1.06) brightness(1.05)',
    ctx: 'saturate(1.5) contrast(1.06) brightness(1.05)',
  },
  {
    id: 'film',
    name: 'Film',
    css: 'contrast(0.92) brightness(1.05) saturate(0.9)',
    ctx: 'contrast(0.92) brightness(1.05) saturate(0.9)',
  },
  {
    id: 'fade',
    name: 'Pudar',
    css: 'contrast(0.85) saturate(0.7) brightness(1.08)',
    ctx: 'contrast(0.85) saturate(0.7) brightness(1.08)',
  },
  {
    id: 'polar',
    name: 'Polar',
    css: 'brightness(1.1) contrast(1.15) saturate(0.82)',
    ctx: 'brightness(1.1) contrast(1.15) saturate(0.82)',
  },
  {
    id: 'ink',
    name: 'Tinta',
    css: 'grayscale(0.92) contrast(1.22) brightness(1.02)',
    ctx: 'grayscale(0.92) contrast(1.22) brightness(1.02)',
  },
];

export const getFilter = (id) => FILTERS.find((f) => f.id === id) ?? FILTERS[0];

/* ------------------------------------------------------------------ */
/* Robust pixel pipeline: works even when canvas 2D ctx.filter is     */
/* unsupported (Safari < 18, older Android WebViews). Modern browsers */
/* use ctx.filter; others get an equivalent color-matrix transform.   */
/* ------------------------------------------------------------------ */

const IDENTITY = [
  [1, 0, 0, 0, 0],
  [0, 1, 0, 0, 0],
  [0, 0, 1, 0, 0],
  [0, 0, 0, 1, 0],
];

const LUMINANCE = [0.213, 0.715, 0.072];

function mul(a, b) {
  const out = Array.from({ length: 4 }, () => [0, 0, 0, 0, 0]);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      let v = 0;
      for (let k = 0; k < 4; k++) v += a[r][k] * b[k][c];
      out[r][c] = v;
    }
    let bias = a[r][4];
    for (let k = 0; k < 4; k++) bias += a[r][k] * b[k][4];
    out[r][4] = bias;
  }
  return out;
}

const lerp = (a, b, t) => a.map((row, r) => row.map((v, c) => v + (b[r][c] - v) * t));

const lumRow = () => [LUMINANCE[0], LUMINANCE[1], LUMINANCE[2], 0, 0];
const grayscaleM = (k) => lerp(IDENTITY, [lumRow(), lumRow(), lumRow(), [0, 0, 0, 1, 0]], k);

const sepiaM = (k) =>
  lerp(
    IDENTITY,
    [
      [0.393, 0.769, 0.189, 0, 0],
      [0.349, 0.686, 0.168, 0, 0],
      [0.272, 0.534, 0.131, 0, 0],
      [0, 0, 0, 1, 0],
    ],
    k
  );

const saturateM = (s) => lerp(IDENTITY, [lumRow(), lumRow(), lumRow(), [0, 0, 0, 1, 0]], 1 - s);

const contrastM = (c) => {
  const off = 0.5 * (1 - c);
  return [
    [c, 0, 0, 0, off],
    [0, c, 0, 0, off],
    [0, 0, c, 0, off],
    [0, 0, 0, 1, 0],
  ];
};

const brightnessM = (b) => [
  [b, 0, 0, 0, 0],
  [0, b, 0, 0, 0],
  [0, 0, b, 0, 0],
  [0, 0, 0, 1, 0],
];

const hueRotateM = (deg) => {
  const rad = (deg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return [
    [
      0.213 + cos * 0.787 - sin * 0.213,
      0.715 - cos * 0.715 - sin * 0.715,
      0.072 - cos * 0.072 + sin * 0.928,
      0,
      0,
    ],
    [
      0.213 - cos * 0.213 + sin * 0.143,
      0.715 + cos * 0.285 + sin * 0.14,
      0.072 - cos * 0.072 - sin * 0.283,
      0,
      0,
    ],
    [
      0.213 - cos * 0.213 - sin * 0.787,
      0.715 - cos * 0.715 + sin * 0.715,
      0.072 + cos * 0.928 + sin * 0.072,
      0,
      0,
    ],
    [0, 0, 0, 1, 0],
  ];
};

const clampByte = (v) => Math.max(0, Math.min(255, Math.round(v)));

/** Returns a copy of the matrix with per-channel bias added (0..1 units). */
function addBias(m, r, g, b) {
  const out = m.map((row) => [...row]);
  out[0][4] += r;
  out[1][4] += g;
  out[2][4] += b;
  return out;
}

/**
 * Fast separable box blur (horizontal + vertical passes). `data` is the
 * raw RGBA buffer from getImageData; used when the filter has a `blur`
 * prop and ctx.filter is unavailable (Safari < 18 fallback).
 */
export function boxBlurPixels(data, w, h, r) {
  if (r < 1) return;
  const tmp = new Uint8ClampedArray(data.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let rs = 0;
      let gs = 0;
      let bs = 0;
      let n = 0;
      for (let k = -r; k <= r; k++) {
        const i = (y * w + Math.min(w - 1, Math.max(0, x + k))) * 4;
        rs += data[i];
        gs += data[i + 1];
        bs += data[i + 2];
        n++;
      }
      const o = (y * w + x) * 4;
      tmp[o] = rs / n;
      tmp[o + 1] = gs / n;
      tmp[o + 2] = bs / n;
      tmp[o + 3] = data[o + 3];
    }
  }
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      let rs = 0;
      let gs = 0;
      let bs = 0;
      let n = 0;
      for (let k = -r; k <= r; k++) {
        const i = (Math.min(h - 1, Math.max(0, y + k)) * w + x) * 4;
        rs += tmp[i];
        gs += tmp[i + 1];
        bs += tmp[i + 2];
        n++;
      }
      const o = (y * w + x) * 4;
      data[o] = rs / n;
      data[o + 1] = gs / n;
      data[o + 2] = bs / n;
    }
  }
}

function matrixFor(id) {
  switch (id) {
    case 'bw':
      return grayscaleM(1);
    case 'sepia':
      return mul(contrastM(1.05), sepiaM(0.85));
    case 'vintage':
      return mul(brightnessM(1.02), mul(saturateM(0.85), mul(contrastM(0.95), sepiaM(0.35))));
    case 'vivid':
      return mul(contrastM(1.12), saturateM(1.6));
    case 'cool':
      return mul(brightnessM(1.02), mul(saturateM(1.2), hueRotateM(12)));
    case 'warm':
      return mul(hueRotateM(-8), mul(brightnessM(1.03), mul(saturateM(1.35), sepiaM(0.25))));
    case 'noir':
      return mul(brightnessM(0.92), mul(contrastM(1.3), grayscaleM(1)));
    case 'soft':
      return mul(brightnessM(1.06), mul(saturateM(1.05), contrastM(0.9)));
    case 'dream':
      return mul(brightnessM(1.08), mul(saturateM(1.3), contrastM(0.88)));
    case 'rosy':
      return addBias(
        mul(sepiaM(0.16), mul(saturateM(1.35), mul(brightnessM(1.05), hueRotateM(-14)))),
        0.03,
        0,
        0
      );
    case 'golden':
      return mul(sepiaM(0.3), mul(saturateM(1.25), mul(brightnessM(1.05), contrastM(1.03))));
    case 'honey':
      return mul(sepiaM(0.5), mul(saturateM(1.1), brightnessM(1.04)));
    case 'sunset':
      return mul(sepiaM(0.42), mul(saturateM(1.3), mul(brightnessM(1.03), hueRotateM(-10))));
    case 'violet':
      return mul(hueRotateM(26), mul(saturateM(1.3), brightnessM(1.03)));
    case 'lavender':
      return mul(hueRotateM(16), mul(saturateM(1.1), mul(brightnessM(1.07), contrastM(0.96))));
    case 'sky':
      return mul(hueRotateM(-14), mul(saturateM(1.3), brightnessM(1.06)));
    case 'mint':
      return mul(hueRotateM(32), mul(saturateM(1.15), brightnessM(1.05)));
    case 'candy':
      return addBias(mul(saturateM(1.5), mul(contrastM(1.06), brightnessM(1.05))), 0.02, 0, 0.015);
    case 'film':
      return addBias(
        mul(contrastM(0.92), mul(brightnessM(1.05), saturateM(0.9))),
        0.03,
        0.03,
        0.03
      );
    case 'fade':
      return mul(contrastM(0.85), mul(saturateM(0.7), brightnessM(1.08)));
    case 'polar':
      return mul(brightnessM(1.1), mul(contrastM(1.15), saturateM(0.82)));
    case 'ink':
      return mul(grayscaleM(0.92), mul(contrastM(1.22), brightnessM(1.02)));
    default:
      return IDENTITY;
  }
}

/**
 * Applies a filter straight onto pixel data (Uint8ClampedArray).
 * Works everywhere — no canvas ctx.filter required.
 */
export function applyFilterToPixels(data, filterId) {
  if (filterId === 'none') return;
  const m = matrixFor(filterId);
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    data[i] = clampByte(m[0][0] * r + m[0][1] * g + m[0][2] * b + m[0][4] * 255);
    data[i + 1] = clampByte(m[1][0] * r + m[1][1] * g + m[1][2] * b + m[1][4] * 255);
    data[i + 2] = clampByte(m[2][0] * r + m[2][1] * g + m[2][2] * b + m[2][4] * 255);
  }
}

function supportsCanvasFilter() {
  if (typeof document === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return 'filter' in c.getContext('2d');
  } catch {
    return false;
  }
}

/* Cached filtered canvases so re-composites never re-decode/re-filter. */
const filteredCache = new Map();

/**
 * Returns a canvas of the photo with the filter baked in. Uses the fast
 * native ctx.filter when available and falls back to the color matrix.
 * Pass `maxW` to render at a capped width (used for small thumbnails so
 * dozens of filters never process full-resolution pixels).
 */
export async function getFilteredCanvas(src, filterId, maxW = 0) {
  const key = `${filterId}|${src}|${maxW}`;
  if (filteredCache.has(key)) return filteredCache.get(key);
  const p = (async () => {
    const img = await new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => reject(new Error('Gagal memuat foto'));
      im.src = src;
    });
    let w = img.naturalWidth;
    let h = img.naturalHeight;
    if (maxW > 0 && w > maxW) {
      h = Math.max(1, Math.round((h * maxW) / w));
      w = maxW;
    }
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    if (filterId !== 'none') {
      const f = getFilter(filterId);
      if (supportsCanvasFilter()) {
        ctx.filter = f.ctx;
        ctx.drawImage(img, 0, 0, w, h);
        ctx.filter = 'none';
      } else {
        const data = ctx.getImageData(0, 0, c.width, c.height);
        applyFilterToPixels(data.data, filterId);
        if (f.blur) boxBlurPixels(data.data, c.width, c.height, f.blur);
        ctx.putImageData(data, 0, 0);
      }
    }
    return c;
  })();
  filteredCache.set(key, p);
  return p;
}
