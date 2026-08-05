const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export const EMOJI_GROUPS = [
  {
    label: 'Ekspresi',
    emojis: [
      '😎',
      '😁',
      '😆',
      '🤩',
      '😜',
      '😝',
      '🤪',
      '😉',
      '😘',
      '😗',
      '🥳',
      '😂',
      '😊',
      '😇',
      '🙃',
      '😏',
      '🫠',
      '🥸',
      '😴',
      '🤔',
    ],
  },
  {
    label: 'Cinta & Suka',
    emojis: [
      '❤️',
      '🧡',
      '💛',
      '💚',
      '💙',
      '💜',
      '🖤',
      '🤍',
      '💖',
      '💗',
      '💓',
      '💞',
      '💕',
      '💘',
      '💝',
      '💌',
      '💋',
      '🫶',
      '😍',
      '🥰',
    ],
  },
  {
    label: 'Perayaan',
    emojis: [
      '🎉',
      '🎊',
      '🎈',
      '🎂',
      '🍰',
      '🧁',
      '🎁',
      '🥂',
      '🍾',
      '🎆',
      '🎇',
      '🎀',
      '✨',
      '⭐',
      '🌟',
      '💫',
      '🪄',
      '🏆',
      '🥇',
      '🎯',
    ],
  },
  {
    label: 'Alam',
    emojis: [
      '🌸',
      '🌺',
      '🌻',
      '🌷',
      '🌹',
      '🥀',
      '🌼',
      '🍀',
      '🌿',
      '☘️',
      '🌈',
      '☁️',
      '⛅',
      '🌞',
      '🌙',
      '🦋',
      '🐝',
      '🐞',
      '🦄',
      '🐻',
      '🐼',
      '🐬',
    ],
  },
  {
    label: 'Foto & Gaya',
    emojis: [
      '📸',
      '📷',
      '🤳',
      '🎥',
      '🎧',
      '🎤',
      '🎬',
      '👑',
      '💍',
      '🕶️',
      '🎩',
      '💄',
      '👜',
      '👠',
      '💃',
      '🕺',
      '🧸',
      '🚀',
      '🌍',
      '🗺️',
    ],
  },
  {
    label: 'Makanan',
    emojis: [
      '🍕',
      '🍔',
      '🍟',
      '🍦',
      '🍩',
      '🍪',
      '🍓',
      '🍉',
      '🍍',
      '🍫',
      '🍿',
      '🥤',
      '🍹',
      '🧋',
      '☕',
      '🍵',
    ],
  },
  {
    label: 'Simbol & Lainnya',
    emojis: [
      '👍',
      '👎',
      '👏',
      '🙌',
      '🤝',
      '👋',
      '✌️',
      '🤞',
      '🙏',
      '💪',
      '👀',
      '💯',
      '🔥',
      '❄️',
      '⚡',
      '💎',
      '🔔',
      '🎵',
      '🎶',
      '🧿',
    ],
  },
];

export const EMOJIS = EMOJI_GROUPS.flatMap((g) => g.emojis);

export const ORNAMENTS = [
  { id: 'heart', label: 'Hati', color: '#ff5d8f' },
  { id: 'star', label: 'Bintang', color: '#ffd23f' },
  { id: 'sparkle', label: 'Kilin', color: '#ffd23f' },
  { id: 'flower', label: 'Bunga', color: '#ff8fab' },
  { id: 'sakura', label: 'Sakura', color: '#f4a7c3' },
  { id: 'crown', label: 'Mahkota', color: '#ffd23f' },
  { id: 'balloon', label: 'Balon', color: '#ff5d8f' },
  { id: 'bow', label: 'Pita', color: '#ff5d8f' },
  { id: 'rings', label: 'Cincin', color: '#d4af37' },
  { id: 'leaf', label: 'Daun', color: '#7d9276' },
  { id: 'sun', label: 'Matahari', color: '#ffb703' },
  { id: 'moon', label: 'Bulan', color: '#fbbf24' },
  { id: 'cloud', label: 'Awan', color: '#b8c6db' },
  { id: 'wave', label: 'Ombak', color: '#4dc3ff' },
  { id: 'palm', label: 'Palem', color: '#2f6b4f' },
  { id: 'bolt', label: 'Petir', color: '#ffd23f' },
  { id: 'music', label: 'Musik', color: '#18181b' },
  { id: 'diamond', label: 'Permata', color: '#7dd3fc' },
  { id: 'tape', label: 'Selo', color: '#e9dcba' },
  { id: 'gift', label: 'Kado', color: '#ff5d8f' },
  { id: 'smiley', label: 'Smiley', color: '#ffd23f' },
  { id: 'butterfly', label: 'Kupu-kupu', color: '#ff8fab' },
  { id: 'clover', label: 'Semanggi', color: '#3f9b63' },
  { id: 'tulip', label: 'Tulip', color: '#ff6f91' },
  { id: 'rose', label: 'Mawar', color: '#e63946' },
  { id: 'camera', label: 'Kamera', color: '#2b3a55' },
  { id: 'snowflake', label: 'Salju', color: '#7dd3fc' },
  { id: 'flame', label: 'Api', color: '#ff7b00' },
  { id: 'trophy', label: 'Piala', color: '#f59e0b' },
  { id: 'rocket', label: 'Roket', color: '#7c3aed' },
  { id: 'compass', label: 'Kompas', color: '#0ea5e9' },
  { id: 'hourglass', label: 'Jam Pasir', color: '#c9a24b' },
  { id: 'anchor', label: 'Jangkar', color: '#2f6b4f' },
];

export function drawOrnament(ctx, id, size, color) {
  const s = size;
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.06);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  switch (id) {
    case 'heart': {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.34);
      ctx.bezierCurveTo(-s * 0.56, -s * 0.02, -s * 0.32, -s * 0.52, 0, -s * 0.26);
      ctx.bezierCurveTo(s * 0.32, -s * 0.52, s * 0.56, -s * 0.02, 0, s * 0.34);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'star': {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? s * 0.5 : s * 0.21;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        i === 0
          ? ctx.moveTo(r * Math.cos(a), r * Math.sin(a))
          : ctx.lineTo(r * Math.cos(a), r * Math.sin(a));
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'sparkle': {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.5);
      ctx.quadraticCurveTo(s * 0.12, -s * 0.12, s * 0.5, 0);
      ctx.quadraticCurveTo(s * 0.12, s * 0.12, 0, s * 0.5);
      ctx.quadraticCurveTo(-s * 0.12, s * 0.12, -s * 0.5, 0);
      ctx.quadraticCurveTo(-s * 0.12, -s * 0.12, 0, -s * 0.5);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'flower': {
      const petal = s * 0.18;
      const spread = s * 0.2;
      for (let i = 0; i < 5; i++) {
        const a = (i * TAU) / 5 - Math.PI / 2;
        ctx.beginPath();
        ctx.arc(spread * Math.cos(a), spread * Math.sin(a), petal, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.arc(0, 0, petal * 0.8, 0, TAU);
      ctx.fill();
      break;
    }
    case 'sakura': {
      const petal = s * 0.2;
      const spread = s * 0.15;
      for (let i = 0; i < 5; i++) {
        const a = (i * TAU) / 5 - Math.PI / 2;
        ctx.save();
        ctx.translate(spread * Math.cos(a), spread * Math.sin(a));
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(0, -petal * 0.55, petal * 0.5, petal * 0.52, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, petal * 0.32, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath();
      ctx.arc(0, 0, petal * 0.14, 0, TAU);
      ctx.fill();
      break;
    }
    case 'bow': {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.02);
      ctx.bezierCurveTo(-s * 0.08, -s * 0.34, -s * 0.44, -s * 0.34, -s * 0.5, -s * 0.06);
      ctx.bezierCurveTo(-s * 0.52, s * 0.2, -s * 0.18, s * 0.2, 0, -s * 0.02);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.02);
      ctx.bezierCurveTo(s * 0.08, -s * 0.34, s * 0.44, -s * 0.34, s * 0.5, -s * 0.06);
      ctx.bezierCurveTo(s * 0.52, s * 0.2, s * 0.18, s * 0.2, 0, -s * 0.02);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -s * 0.02, s * 0.13, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc(0, -s * 0.02, s * 0.05, 0, TAU);
      ctx.fill();
      break;
    }
    case 'rings': {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(3, s * 0.11);
      ctx.beginPath();
      ctx.arc(-s * 0.15, 0, s * 0.27, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(s * 0.15, 0, s * 0.27, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.42);
      ctx.lineTo(s * 0.05, -s * 0.35);
      ctx.lineTo(s * 0.14, -s * 0.31);
      ctx.lineTo(s * 0.05, -s * 0.27);
      ctx.lineTo(0, -s * 0.2);
      ctx.lineTo(-s * 0.05, -s * 0.27);
      ctx.lineTo(-s * 0.14, -s * 0.31);
      ctx.lineTo(-s * 0.05, -s * 0.35);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'leaf': {
      ctx.save();
      ctx.rotate(-0.55);
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, s * 0.2);
      ctx.quadraticCurveTo(-s * 0.36, -s * 0.02, 0, -s * 0.02);
      ctx.quadraticCurveTo(s * 0.36, -s * 0.02, s * 0.3, s * 0.2);
      ctx.quadraticCurveTo(0, s * 0.32, -s * 0.3, s * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = Math.max(1.5, s * 0.03);
      ctx.beginPath();
      ctx.moveTo(-s * 0.28, s * 0.18);
      ctx.quadraticCurveTo(0, s * 0.1, s * 0.26, s * 0.18);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'crown': {
      ctx.beginPath();
      ctx.moveTo(-s * 0.4, s * 0.16);
      ctx.lineTo(-s * 0.4, -s * 0.05);
      ctx.lineTo(-s * 0.24, -s * 0.34);
      ctx.lineTo(0, -s * 0.06);
      ctx.lineTo(s * 0.24, -s * 0.34);
      ctx.lineTo(s * 0.4, -s * 0.05);
      ctx.lineTo(s * 0.4, s * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-s * 0.42, s * 0.16, s * 0.84, s * 0.12);
      break;
    }
    case 'balloon': {
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.08, s * 0.28, s * 0.36, 0, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-s * 0.05, s * 0.28);
      ctx.lineTo(s * 0.05, s * 0.28);
      ctx.lineTo(s * 0.06, s * 0.38);
      ctx.lineTo(0, s * 0.44);
      ctx.lineTo(-s * 0.06, s * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, s * 0.44);
      ctx.quadraticCurveTo(s * 0.16, s * 0.46, s * 0.12, s * 0.5);
      ctx.stroke();
      break;
    }
    case 'sun': {
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.22, 0, TAU);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 4);
        ctx.fillRect(s * 0.24, -s * 0.035, s * 0.14, s * 0.07);
        ctx.restore();
      }
      break;
    }
    case 'cloud': {
      ctx.beginPath();
      ctx.arc(-s * 0.22, s * 0.02, s * 0.16, 0, TAU);
      ctx.arc(0, -s * 0.06, s * 0.2, 0, TAU);
      ctx.arc(s * 0.22, s * 0.02, s * 0.16, 0, TAU);
      ctx.fill();
      ctx.fillRect(-s * 0.36, -s * 0.04, s * 0.72, s * 0.22);
      break;
    }
    case 'wave': {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(3, s * 0.09);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-s * 0.5, s * 0.05);
      ctx.bezierCurveTo(-s * 0.3, -s * 0.18, -s * 0.1, s * 0.2, s * 0.05, s * 0.02);
      ctx.bezierCurveTo(s * 0.2, -s * 0.18, s * 0.35, s * 0.14, s * 0.5, 0);
      ctx.stroke();
      break;
    }
    case 'palm': {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(3, s * 0.07);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, s * 0.5);
      ctx.quadraticCurveTo(s * 0.03, s * 0.08, -s * 0.02, -s * 0.14);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI * 0.92 + (i * Math.PI * 1.7) / 5;
        ctx.beginPath();
        ctx.moveTo(-s * 0.02, -s * 0.14);
        ctx.quadraticCurveTo(
          -s * 0.02 + Math.cos(a) * s * 0.18,
          -s * 0.14 + Math.sin(a) * s * 0.18,
          -s * 0.02 + Math.cos(a) * s * 0.42,
          -s * 0.14 + Math.sin(a) * s * 0.42
        );
        ctx.stroke();
      }
      ctx.lineWidth = Math.max(1.5, s * 0.03);
      for (let i = 0; i < 4; i++) {
        const a = -Math.PI * 0.92 + (i * Math.PI * 1.7) / 3;
        const bx = -s * 0.02 + Math.cos(a) * s * 0.42;
        const by = -s * 0.14 + Math.sin(a) * s * 0.42;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(
          bx + Math.cos(a + 0.5) * s * 0.16,
          by + Math.sin(a + 0.5) * s * 0.16,
          bx + Math.cos(a) * s * 0.05,
          by + Math.sin(a) * s * 0.05
        );
        ctx.stroke();
      }
      break;
    }
    case 'bolt': {
      ctx.beginPath();
      ctx.moveTo(s * 0.14, -s * 0.5);
      ctx.lineTo(-s * 0.16, s * 0.1);
      ctx.lineTo(s * 0.02, s * 0.1);
      ctx.lineTo(-s * 0.14, s * 0.5);
      ctx.lineTo(s * 0.18, -s * 0.08);
      ctx.lineTo(s * 0.02, -s * 0.08);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'music': {
      ctx.beginPath();
      ctx.arc(-s * 0.16, s * 0.2, s * 0.12, 0, TAU);
      ctx.arc(s * 0.16, s * 0.2, s * 0.12, 0, TAU);
      ctx.fill();
      ctx.fillRect(-s * 0.18, -s * 0.4, s * 0.05, s * 0.58);
      ctx.fillRect(s * 0.13, -s * 0.4, s * 0.05, s * 0.58);
      ctx.save();
      ctx.translate(-s * 0.14, -s * 0.4);
      ctx.rotate(0.45);
      ctx.fillRect(0, -s * 0.03, s * 0.32, s * 0.06);
      ctx.restore();
      break;
    }
    case 'diamond': {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.5);
      ctx.lineTo(s * 0.4, 0);
      ctx.lineTo(0, s * 0.5);
      ctx.lineTo(-s * 0.4, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.5);
      ctx.lineTo(s * 0.4, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'tape': {
      ctx.globalAlpha = 0.6;
      rr(ctx, -s * 0.5, -s * 0.16, s, s * 0.32, s * 0.06);
      ctx.fill();
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-s * 0.5, -s * 0.04, s, s * 0.08);
      break;
    }
    case 'moon': {
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.42, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(s * 0.18, -s * 0.12, s * 0.34, 0, TAU);
      ctx.fill();
      break;
    }
    case 'gift': {
      ctx.fillRect(-s * 0.4, -s * 0.14, s * 0.8, s * 0.54);
      ctx.fillRect(-s * 0.44, -s * 0.2, s * 0.88, s * 0.12);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillRect(-s * 0.07, -s * 0.2, s * 0.14, s * 0.6);
      ctx.beginPath();
      ctx.arc(-s * 0.12, -s * 0.26, s * 0.08, 0, TAU);
      ctx.arc(s * 0.12, -s * 0.26, s * 0.08, 0, TAU);
      ctx.fill();
      break;
    }
    case 'smiley': {
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.42, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.55)';
      ctx.lineWidth = Math.max(2, s * 0.05);
      ctx.beginPath();
      ctx.arc(-s * 0.14, -s * 0.08, s * 0.05, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(s * 0.14, -s * 0.08, s * 0.05, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, s * 0.04, s * 0.2, Math.PI * 0.2, Math.PI * 0.8);
      ctx.stroke();
      break;
    }
    case 'butterfly': {
      ctx.beginPath();
      ctx.ellipse(-s * 0.26, -s * 0.1, s * 0.24, s * 0.32, -0.5, 0, TAU);
      ctx.ellipse(s * 0.26, -s * 0.1, s * 0.24, s * 0.32, 0.5, 0, TAU);
      ctx.ellipse(-s * 0.22, s * 0.26, s * 0.16, s * 0.22, 0.4, 0, TAU);
      ctx.ellipse(s * 0.22, s * 0.26, s * 0.16, s * 0.22, -0.4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.ellipse(-s * 0.26, -s * 0.12, s * 0.09, s * 0.13, -0.5, 0, TAU);
      ctx.ellipse(s * 0.26, -s * 0.12, s * 0.09, s * 0.13, 0.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(0, s * 0.08, s * 0.05, s * 0.38, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.5, s * 0.03);
      ctx.beginPath();
      ctx.moveTo(-s * 0.02, -s * 0.28);
      ctx.quadraticCurveTo(-s * 0.16, -s * 0.42, -s * 0.2, -s * 0.5);
      ctx.moveTo(s * 0.02, -s * 0.28);
      ctx.quadraticCurveTo(s * 0.16, -s * 0.42, s * 0.2, -s * 0.5);
      ctx.stroke();
      break;
    }
    case 'clover': {
      const l = s * 0.24;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * l * 0.18, Math.sin(a) * l * 0.18);
        ctx.bezierCurveTo(
          Math.cos(a + 0.75) * l * 1.15,
          Math.sin(a + 0.75) * l * 0.85,
          Math.cos(a - 0.75) * l * 1.15,
          Math.sin(a - 0.75) * l * 0.85,
          Math.cos(a) * l * 0.18,
          Math.sin(a) * l * 0.18
        );
        ctx.fill();
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(2, s * 0.07);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, s * 0.02);
      ctx.quadraticCurveTo(s * 0.03, s * 0.26, -s * 0.07, s * 0.44);
      ctx.stroke();
      break;
    }
    case 'tulip': {
      ctx.beginPath();
      ctx.moveTo(-s * 0.2, -s * 0.18);
      ctx.quadraticCurveTo(-s * 0.24, -s * 0.52, 0, -s * 0.48);
      ctx.quadraticCurveTo(s * 0.24, -s * 0.52, s * 0.2, -s * 0.18);
      ctx.lineTo(s * 0.14, s * 0.02);
      ctx.lineTo(-s * 0.14, s * 0.02);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(2, s * 0.06);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, s * 0.02);
      ctx.quadraticCurveTo(s * 0.05, s * 0.22, -s * 0.06, s * 0.42);
      ctx.stroke();
      ctx.fillRect(-s * 0.15, -s * 0.44, s * 0.3, s * 0.07);
      break;
    }
    case 'rose': {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(2, s * 0.09);
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.1 + i * s * 0.1, i * 1.15, i * 1.15 + Math.PI * 1.55);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.46, 0, TAU);
      ctx.stroke();
      break;
    }
    case 'camera': {
      ctx.fillStyle = color;
      rr(ctx, -s * 0.44, -s * 0.14, s * 0.88, s * 0.44, s * 0.09);
      ctx.fill();
      rr(ctx, -s * 0.11, -s * 0.26, s * 0.22, s * 0.12, s * 0.03);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, s * 0.02, s * 0.13, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath();
      ctx.arc(0, s * 0.02, s * 0.065, 0, TAU);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.fillRect(-s * 0.32, s * 0.02, s * 0.1, s * 0.07);
      break;
    }
    case 'snowflake': {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.5, s * 0.05);
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const cx = Math.cos(a);
        const cy = Math.sin(a);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(cx * s * 0.42, cy * s * 0.42);
        ctx.moveTo(cx * s * 0.22, cy * s * 0.22);
        ctx.lineTo(
          Math.cos(a + 0.5) * s * 0.12 + cx * s * 0.3,
          Math.sin(a + 0.5) * s * 0.12 + cy * s * 0.3
        );
        ctx.moveTo(cx * s * 0.22, cy * s * 0.22);
        ctx.lineTo(
          Math.cos(a - 0.5) * s * 0.12 + cx * s * 0.3,
          Math.sin(a - 0.5) * s * 0.12 + cy * s * 0.3
        );
        ctx.stroke();
      }
      break;
    }
    case 'flame': {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.5);
      ctx.bezierCurveTo(-s * 0.36, s * 0.14, -s * 0.2, -s * 0.22, 0, -s * 0.44);
      ctx.bezierCurveTo(s * 0.16, -s * 0.2, s * 0.12, -s * 0.08, s * 0.24, -s * 0.06);
      ctx.bezierCurveTo(s * 0.36, s * 0.12, s * 0.32, s * 0.36, 0, s * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.ellipse(-s * 0.06, s * 0.12, s * 0.08, s * 0.16, 0.2, 0, TAU);
      ctx.fill();
      break;
    }
    case 'trophy': {
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, -s * 0.38);
      ctx.lineTo(-s * 0.3, -s * 0.12);
      ctx.bezierCurveTo(-s * 0.34, s * 0.06, -s * 0.18, s * 0.2, 0, s * 0.2);
      ctx.bezierCurveTo(s * 0.18, s * 0.2, s * 0.34, s * 0.06, s * 0.3, -s * 0.12);
      ctx.lineTo(s * 0.3, -s * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(2, s * 0.07);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-s * 0.3, -s * 0.22, s * 0.13, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(s * 0.3, -s * 0.22, s * 0.13, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.fillRect(-s * 0.07, s * 0.2, s * 0.14, s * 0.1);
      ctx.fillRect(-s * 0.22, s * 0.3, s * 0.44, s * 0.09);
      break;
    }
    case 'rocket': {
      ctx.save();
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.44);
      ctx.quadraticCurveTo(s * 0.24, -s * 0.12, s * 0.18, s * 0.2);
      ctx.lineTo(0, s * 0.34);
      ctx.lineTo(-s * 0.18, s * 0.2);
      ctx.quadraticCurveTo(-s * 0.24, -s * 0.12, 0, -s * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.arc(0, -s * 0.08, s * 0.1, 0, TAU);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-s * 0.09, s * 0.28);
      ctx.lineTo(0, s * 0.5);
      ctx.lineTo(s * 0.09, s * 0.28);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'compass': {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(2.5, s * 0.07);
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.42, 0, TAU);
      ctx.stroke();
      ctx.save();
      ctx.rotate(-0.6);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.3);
      ctx.lineTo(s * 0.09, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.3);
      ctx.lineTo(-s * 0.09, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.08, 0, TAU);
      ctx.fill();
      break;
    }
    case 'hourglass': {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(2.5, s * 0.08);
      ctx.strokeRect(-s * 0.26, -s * 0.46, s * 0.52, s * 0.92);
      ctx.beginPath();
      ctx.moveTo(-s * 0.26, -s * 0.32);
      ctx.lineTo(s * 0.26, -s * 0.32);
      ctx.moveTo(-s * 0.26, s * 0.32);
      ctx.lineTo(s * 0.26, s * 0.32);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-s * 0.26, -s * 0.46);
      ctx.lineTo(0, 0);
      ctx.lineTo(s * 0.26, -s * 0.46);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-s * 0.26, s * 0.46);
      ctx.lineTo(0, 0);
      ctx.lineTo(s * 0.26, s * 0.46);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'anchor': {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(2.5, s * 0.08);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, -s * 0.16, s * 0.14, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.02);
      ctx.lineTo(0, s * 0.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, s * 0.28, s * 0.16, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, s * 0.04);
      ctx.quadraticCurveTo(-s * 0.14, s * 0.24, 0, s * 0.2);
      ctx.moveTo(s * 0.3, s * 0.04);
      ctx.quadraticCurveTo(s * 0.14, s * 0.24, 0, s * 0.2);
      ctx.stroke();
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

export const FONT_OPTIONS = [
  { id: 'Caveat', name: 'Handwriting', family: "'Caveat', cursive" },
  { id: 'Poppins', name: 'Modern', family: "'Poppins', sans-serif" },
  { id: 'Playfair Display', name: 'Elegant', family: "'Playfair Display', serif" },
  { id: 'Bebas Neue', name: 'Bold', family: "'Bebas Neue', sans-serif" },
  { id: 'Special Elite', name: 'Typewriter', family: "'Special Elite', monospace" },
];

export const TEXT_COLORS = [
  '#18181b',
  '#ffffff',
  '#ff5d8f',
  '#7c3aed',
  '#0ea5e9',
  '#16a34a',
  '#f59e0b',
  '#dc2626',
];

export const TEXT_PRESETS = [
  'BEST DAY EVER 🎉',
  'smile :)',
  'friends 4ever',
  'love u ♡',
  'party time!',
  'happy birthday 🎂',
  'just married 💍',
  '2026 ✨',
  'too cool for you',
  'hi there 👋',
];

export function dateStampString() {
  const d = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  return d.toUpperCase().replace(/\./g, '');
}
