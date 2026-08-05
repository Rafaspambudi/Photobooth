import { useEffect, useRef } from 'react';
import { drawOrnament } from '../utils/stickers';

export function OrnamentThumb({ id, color, size = 44 }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 64, 64);
    drawOrnament(ctx, id, size, color);
  }, [id, color, size]);
  return <canvas ref={ref} width={64} height={64} className="size-10" aria-hidden />;
}
