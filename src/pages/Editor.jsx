import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { composeCanvas } from '../utils/canvasRenderer';
import { buildGeometry, getTemplate } from '../utils/templates';
import { TEXT_COLORS } from '../utils/stickers';
import { useStore } from '../store/photoboothStore';
import { useElementSize } from '../hooks/useElementSize';
import { StickerItem } from '../components/StickerItem';
import { EditorPanel } from '../components/EditorPanel';

const TABS = [
  { id: 'frame', label: 'Frame' },
  { id: 'sticker', label: 'Stiker' },
  { id: 'text', label: 'Teks' },
  { id: 'filter', label: 'Filter' },
  { id: 'color', label: 'Warna' },
];

const QUERY = '(min-width: 1024px)';
function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia(QUERY).matches);
  useEffect(() => {
    const mql = window.matchMedia(QUERY);
    const onChange = (e) => setIsDesktop(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return isDesktop;
}

export function Editor() {
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();
  const templateId = useStore((s) => s.templateId);
  const layout = useStore((s) => s.layout);
  const photos = useStore((s) => s.photos);
  const filterId = useStore((s) => s.filterId);
  const bgColor = useStore((s) => s.bgColor);
  const flip = useStore((s) => s.flip);
  const stickers = useStore((s) => s.stickers);
  const addSticker = useStore((s) => s.addSticker);
  const updateSticker = useStore((s) => s.updateSticker);
  const removeSticker = useStore((s) => s.removeSticker);

  const [tab, setTab] = useState('frame');
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasFrame, setHasFrame] = useState(false);
  const [textDraft, setTextDraft] = useState('');
  const [textFont, setTextFont] = useState('Caveat');
  const [textColor, setTextColor] = useState('#18181b');
  const [textBold, setTextBold] = useState(true);

  const pvRef = useRef(null);
  const renderToken = useRef(0);
  const [wrapRef, { width: wrapW, height: wrapH }] = useElementSize();

  const template = getTemplate(templateId);
  const geo = useMemo(
    () => buildGeometry(template, layout, Math.max(1, photos.length), 640),
    [template, layout, photos.length]
  );
  const selected = stickers.find((s) => s.id === selectedId) || null;

  // recomposite the preview canvas whenever any source prop changes
  // (debounced: slider/sticker commits can fire several updates in a row)
  useEffect(() => {
    if (!photos.length) return;
    const token = ++renderToken.current;
    let alive = true;
    const timer = setTimeout(() => {
      composeCanvas({ template, layout, photos, filterId, bgColor, flip, stickers: [] }, 640)
        .then((composed) => {
          if (!alive || renderToken.current !== token) return;
          const c = pvRef.current;
          if (!c) return;
          const ctx = c.getContext('2d');
          ctx.clearRect(0, 0, c.width, c.height);
          ctx.drawImage(composed, 0, 0);
          setHasFrame(true);
          setLoading(false);
        })
        .catch((err) => {
          if (alive) {
            console.error('Komposisi preview gagal:', err);
            setLoading(false);
          }
        });
    }, 120);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [template, layout, photos, filterId, bgColor, flip, stickers]);

  useEffect(() => {
    document.title = 'Editor — SnapBooth';
    if (!photos.length) navigate('/session', { replace: true });
  }, [photos.length, navigate]);

  const addAtCenter = useCallback(
    (sticker) => {
      const jitter = () => (Math.random() - 0.5) * 0.04;
      addSticker({ x: 0.5 + jitter(), y: 0.5 + jitter(), rot: 0, ...sticker });
      setTab('sticker');
    },
    [addSticker]
  );

  const commitSticker = useCallback((id, patch) => updateSticker(id, patch), [updateSticker]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      {/* top bar */}
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/session')}
          className="btn-press rounded-full px-4 py-2 text-sm font-medium text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          ← Ambil Ulang
        </button>
        <button
          type="button"
          onClick={() => navigate('/result')}
          className="btn-press inline-flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(0,0,0,0.5)] hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Selesai
          <span aria-hidden>→</span>
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        {/* preview */}
        <div className="min-w-0">
          <div className="mx-auto w-full min-w-0 max-w-[580px] rounded-[1.35rem] bg-gradient-to-br from-pink-500/20 via-amber-400/10 to-violet-500/20 p-1.5 shadow-[0_24px_60px_-24px_rgba(236,72,153,0.35)]">
            <div
              ref={wrapRef}
              className="relative w-full overflow-hidden rounded-[1.1rem] bg-zinc-100 ring-1 ring-black/5 dark:bg-zinc-900 dark:ring-white/10"
              style={{ aspectRatio: `${geo.canvasW}/${geo.canvasH}` }}
            >
              <canvas
                ref={pvRef}
                width={geo.canvasW}
                height={geo.canvasH}
                className="block size-full"
                aria-label="Pratinjau hasil photobooth"
              />
              {loading && !hasFrame && (
                <div className="absolute inset-0 grid place-items-center bg-zinc-100/70 dark:bg-zinc-900/70">
                  <span className="size-8 animate-spin rounded-full border-4 border-zinc-300 border-t-pink-500" />
                </div>
              )}
              {wrapW > 0 &&
                stickers.map((s) => (
                  <StickerItem
                    key={s.id}
                    sticker={s}
                    W={wrapW}
                    H={wrapH}
                    selected={s.id === selectedId}
                    onSelect={setSelectedId}
                    onCommit={(patch) => commitSticker(s.id, patch)}
                    onRemove={removeSticker}
                  />
                ))}
              {!stickers.length && !loading && (
                <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/40 px-3 py-1 text-[11px] text-white/90 backdrop-blur">
                  Pilih tab Stiker atau Teks untuk menambahkan dekorasi
                </p>
              )}
            </div>
          </div>

          {/* mobile tabs */}
          <div
            className="no-scrollbar mt-5 grid grid-cols-5 gap-1 rounded-full bg-zinc-100 p-1 lg:hidden dark:bg-zinc-800/60"
            role="tablist"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`btn-press shrink-0 rounded-full px-2 py-2 text-xs font-medium transition-colors ${
                  tab === t.id
                    ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-white'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* single responsive panel (only the visible one mounts) */}
          {!isDesktop && (
            <div className="mt-4">
              <EditorPanel
                tab={tab}
                onAdd={addAtCenter}
                onSelectSticker={setSelectedId}
                textDraft={textDraft}
                onTextDraft={setTextDraft}
                textFont={textFont}
                onTextFont={setTextFont}
                textColor={textColor}
                onTextColor={setTextColor}
                textBold={textBold}
                onTextBold={setTextBold}
              />
            </div>
          )}
        </div>

        {/* desktop sidebar */}
        <div className="hidden min-w-0 lg:block">
          <div
            className="flex gap-1 rounded-full bg-zinc-100 p-1 dark:bg-zinc-800/60"
            role="tablist"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`btn-press flex-1 rounded-full px-3 py-2 text-xs font-medium transition-colors ${
                  tab === t.id
                    ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-white'
                    : 'text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="mt-6">
            {isDesktop && (
              <EditorPanel
                tab={tab}
                onAdd={addAtCenter}
                onSelectSticker={setSelectedId}
                textDraft={textDraft}
                onTextDraft={setTextDraft}
                textFont={textFont}
                onTextFont={setTextFont}
                textColor={textColor}
                onTextColor={setTextColor}
                textBold={textBold}
                onTextBold={setTextBold}
              />
            )}
          </div>
        </div>
      </div>

      {/* selected sticker quick controls */}
      {selected && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 z-30 w-[min(92vw,480px)] -translate-x-1/2 rounded-2xl border border-zinc-200 bg-white/95 p-4 shadow-2xl backdrop-blur dark:border-zinc-700 dark:bg-zinc-900/95"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold">
              {selected.type === 'emoji'
                ? selected.value
                : selected.type === 'text'
                  ? 'Teks'
                  : selected.type === 'date'
                    ? 'Tanggal'
                    : 'Ornamen'}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="btn-press rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium dark:bg-zinc-800"
                aria-label="Tutup panel stiker"
              >
                Selesai
              </button>
              <button
                type="button"
                onClick={() => {
                  addSticker({ ...selected, x: selected.x + 0.06, y: selected.y + 0.06 });
                }}
                className="btn-press rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium dark:bg-zinc-800"
              >
                Duplikat
              </button>
              <button
                type="button"
                onClick={() => removeSticker(selected.id)}
                className="btn-press rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-600 dark:bg-red-500/15 dark:text-red-400"
              >
                Hapus
              </button>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-4">
            <label className="block">
              <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Ukuran
              </span>
              <input
                type="range"
                min={0.04}
                max={0.55}
                step={0.005}
                value={selected.size}
                onChange={(e) => updateSticker(selected.id, { size: Number(e.target.value) })}
                className="w-full accent-pink-500"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Rotasi {Math.round(selected.rot)}°
              </span>
              <input
                type="range"
                min={-180}
                max={180}
                step={1}
                value={selected.rot}
                onChange={(e) => updateSticker(selected.id, { rot: Number(e.target.value) })}
                className="w-full accent-pink-500"
              />
            </label>
          </div>
          {(selected.type === 'text' ||
            selected.type === 'ornament' ||
            selected.type === 'date') && (
            <div className="mt-3">
              <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Warna
              </span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {TEXT_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => updateSticker(selected.id, { color: c })}
                    className={`size-7 rounded-full border-2 ${
                      selected.color === c ? 'border-pink-500' : 'border-transparent'
                    }`}
                    style={{ background: c }}
                    aria-label={`Warna ${c}`}
                  />
                ))}
                <input
                  type="color"
                  value={selected.color}
                  onChange={(e) => updateSticker(selected.id, { color: e.target.value })}
                  className="size-7 cursor-pointer rounded-full border-2 border-zinc-300 bg-transparent p-0 dark:border-zinc-700"
                  aria-label="Warna custom"
                />
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
