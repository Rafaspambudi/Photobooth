import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { FILTERS, getFilteredCanvas } from '../utils/filters';

function FilterThumb({ photo, filterId }) {
  const ref = useRef(null);
  useEffect(() => {
    let alive = true;
    getFilteredCanvas(photo, filterId, 160)
      .then((c) => {
        if (!alive || !ref.current) return;
        const ctx = ref.current.getContext('2d');
        ctx.clearRect(0, 0, 64, 48);
        const ir = c.width / c.height;
        const dr = 64 / 48;
        let sw, sh, sx, sy;
        if (ir > dr) {
          sh = c.height;
          sw = sh * dr;
          sx = (c.width - sw) / 2;
          sy = 0;
        } else {
          sw = c.width;
          sh = sw / dr;
          sx = 0;
          sy = (c.height - sh) / 2;
        }
        ctx.drawImage(c, sx, sy, sw, sh, 0, 0, 64, 48);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [photo, filterId]);
  return <canvas ref={ref} width={64} height={48} className="size-full rounded-lg object-cover" />;
}

export function FilterButton({ filterId, current, photo, onSelect }) {
  const filter = FILTERS.find((f) => f.id === filterId);
  const active = filterId === current;
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      onClick={() => onSelect(filterId)}
      aria-label={`Filter ${filter.name}`}
      className="flex w-full flex-col items-center gap-1.5 rounded-xl border border-transparent p-1.5 transition-colors"
    >
      <span
        className={`relative block aspect-[4/3] w-full overflow-hidden rounded-lg border ${
          active
            ? 'border-pink-500 ring-2 ring-pink-500/40'
            : 'border-zinc-200 dark:border-zinc-700'
        }`}
      >
        {photo ? (
          <FilterThumb photo={photo} filterId={filterId} />
        ) : (
          <span className="block size-full bg-zinc-100 dark:bg-zinc-800" />
        )}
      </span>
      <span
        className={`text-[11px] font-medium ${
          active ? 'text-pink-500' : 'text-zinc-600 dark:text-zinc-300'
        }`}
      >
        {filter.name}
      </span>
    </motion.button>
  );
}
