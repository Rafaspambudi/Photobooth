import { useMemo, useState } from 'react';
import { drawOrnament } from '../utils/stickers';

const ornamentUrlCache = new Map();

function useOrnamentUrl(id, color) {
  return useMemo(() => {
    const key = `${id}:${color}`;
    if (!ornamentUrlCache.has(key)) {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      drawOrnament(ctx, id, 200, color);
      ornamentUrlCache.set(key, c.toDataURL('image/png'));
    }
    return ornamentUrlCache.get(key);
  }, [id, color]);
}

const clamp01 = (v) => Math.min(1, Math.max(0, v));

/**
 * DOM overlay for one sticker. Dragging/resizing updates local state for
 * 60fps feedback and commits to the store on release — the preview canvas
 * only recomposites once per commit.
 */
export function StickerItem({ sticker: st, W, H, selected, onSelect, onCommit, onRemove }) {
  const [drag, setDrag] = useState(null);
  const [resizeSize, setResizeSize] = useState(null);
  const ornamentUrl = useOrnamentUrl(st.type === 'ornament' ? st.value : 'heart', st.color);

  const x = drag ? clamp01(st.x + drag.dx / W) : st.x;
  const y = drag ? clamp01(st.y + drag.dy / H) : st.y;
  const size = resizeSize ?? st.size;
  const px = size * W;

  const beginDrag = (e) => {
    e.preventDefault();
    onSelect(st.id);
    const startX = e.clientX;
    const startY = e.clientY;
    const baseX = st.x;
    const baseY = st.y;
    const el = e.currentTarget;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
    const move = (ev) => setDrag({ dx: ev.clientX - startX, dy: ev.clientY - startY });
    const up = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      setDrag((d) => {
        if (d) onCommit({ x: clamp01(baseX + d.dx / W), y: clamp01(baseY + d.dy / H) });
        return null;
      });
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  };

  const beginResize = (e) => {
    e.stopPropagation();
    e.preventDefault();
    onSelect(st.id);
    const cx = st.x * W;
    const cy = st.y * H;
    const el = e.currentTarget;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
    const move = (ev) => {
      const d = Math.min(0.6, Math.max(0.04, Math.hypot(ev.clientX - cx, ev.clientY - cy) / W));
      setResizeSize(d);
    };
    const up = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      setResizeSize((r) => {
        if (r) onCommit({ size: r });
        return null;
      });
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Stiker ${st.type === 'emoji' ? st.value : st.type}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(st.id);
        }
        if (e.key === 'Delete' || e.key === 'Backspace') onRemove(st.id);
      }}
      onPointerDown={beginDrag}
      className={`absolute z-10 flex touch-none items-center justify-center outline-none select-none ${
        selected ? 'cursor-move' : 'cursor-grab'
      }`}
      style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
    >
      <div
        className={`relative grid place-items-center rounded-md ${
          selected
            ? 'ring-2 ring-pink-500/90 ring-offset-1 ring-offset-white dark:ring-offset-zinc-900'
            : ''
        }`}
        style={{
          transform: `translate(-50%, -50%) rotate(${st.rot}deg)`,
          width: px,
          height: px,
        }}
      >
        {st.type === 'emoji' && (
          <span
            style={{
              fontSize: px,
              lineHeight: 1,
              fontFamily: '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif',
            }}
            aria-hidden
          >
            {st.value}
          </span>
        )}
        {st.type === 'ornament' && (
          <img
            src={ornamentUrl}
            alt=""
            draggable={false}
            className="pointer-events-none size-full select-none"
          />
        )}
        {st.type === 'date' && (
          <span
            className="pointer-events-none flex items-center justify-center whitespace-nowrap"
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: px * 0.32,
              fontWeight: 600,
              lineHeight: 1,
              color: st.color,
              letterSpacing: '0.04em',
              padding: `${px * 0.14}px ${px * 0.22}px`,
              borderRadius: Math.max(2, px * 0.05),
              border: `${Math.max(1, px * 0.02)}px solid ${st.color}`,
            }}
            aria-hidden
          >
            {st.value}
          </span>
        )}
        {st.type === 'text' && (
          <span
            className="pointer-events-none whitespace-nowrap"
            style={{
              fontFamily: st.font,
              fontSize: px,
              fontWeight: st.weight ?? 700,
              color: st.color,
              textShadow: '0 0 8px rgba(255,255,255,0.9), 0 1px 2px rgba(0,0,0,0.3)',
              lineHeight: 1,
            }}
            aria-hidden
          >
            {st.value}
          </span>
        )}
        {selected && (
          <>
            <button
              type="button"
              aria-label="Hapus stiker"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onRemove(st.id);
              }}
              className="absolute -top-3 -right-3 grid size-6 place-items-center rounded-full bg-zinc-900 text-xs text-white shadow dark:bg-white dark:text-zinc-900"
            >
              ✕
            </button>
            <div
              role="slider"
              aria-label="Ubah ukuran stiker"
              onPointerDown={beginResize}
              className="absolute -right-3 -bottom-3 size-6 cursor-nwse-resize rounded-full border-2 border-pink-500 bg-white shadow dark:bg-zinc-900"
            />
          </>
        )}
      </div>
    </div>
  );
}
