import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { composeCanvas, getPlaceholderPhotos } from '../utils/canvasRenderer';

/**
 * TemplateCard renders a real composite of the frame (with placeholder
 * photos) onto a small canvas — zero image assets required. The composite
 * is only built once the card approaches the viewport, so opening a big
 * gallery never renders dozens of canvases at once on low-end devices.
 */
export function TemplateCard({
  template,
  active = false,
  onSelect,
  showMeta = true,
  compact = false,
  thumbWidth = 300,
}) {
  const [url, setUrl] = useState(null);
  const cardRef = useRef(null);

  useEffect(() => {
    let alive = true;
    let io = null;
    const build = () => {
      const photos = getPlaceholderPhotos();
      composeCanvas(
        {
          template,
          layout: template.thumbLayout,
          photos: photos.slice(0, 3),
          filterId: 'none',
          bgColor: null,
          flip: false,
          stickers: [],
        },
        thumbWidth
      )
        .then((c) => {
          if (alive) setUrl(c.toDataURL('image/jpeg', 0.82));
        })
        .catch(() => {});
    };
    if (!('IntersectionObserver' in window)) {
      build();
      return () => {
        alive = false;
      };
    }
    io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.isIntersecting) {
            build();
            io.disconnect();
            break;
          }
        }
      },
      { rootMargin: '400px 0px' }
    );
    io.observe(cardRef.current);
    return () => {
      alive = false;
      if (io) io.disconnect();
    };
  }, [template, thumbWidth]);

  return (
    <motion.button
      ref={cardRef}
      type="button"
      whileHover={{ y: compact ? -2 : -4 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => onSelect?.(template.id)}
      aria-label={`Pilih template ${template.name}`}
      className={`group relative block w-full overflow-hidden text-left ${
        compact
          ? `rounded-xl transition-shadow ${
              active
                ? 'ring-2 ring-pink-500'
                : 'ring-1 ring-black/5 hover:ring-2 hover:ring-zinc-300 dark:ring-white/10 dark:hover:ring-zinc-600'
            }`
          : `rounded-2xl border shadow-sm transition-colors ${
              active
                ? 'border-pink-500 ring-2 ring-pink-500/50 dark:border-pink-400'
                : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-600'
            }`
      }`}
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
        {url ? (
          <img
            src={url}
            alt={`Pratinjau frame ${template.name}`}
            loading="lazy"
            className="fade-in size-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="skeleton size-full" />
        )}
        {active && (
          <span className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-gradient-to-br from-pink-500 to-amber-500 text-[11px] font-bold text-white shadow-md">
            ✓
          </span>
        )}
      </div>
      {!compact && showMeta && (
        <div className="px-3 py-2.5">
          <p className="truncate text-sm font-semibold">{template.name}</p>
          <div className="mt-1.5 flex items-center gap-1.5">
            {template.swatches.slice(0, 3).map((c) => (
              <span
                key={c}
                className="size-3.5 rounded-full border border-black/10 dark:border-white/20"
                style={{ background: c }}
                aria-hidden
              />
            ))}
            <span className="ml-auto rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
              {template.category}
            </span>
          </div>
        </div>
      )}
    </motion.button>
  );
}
