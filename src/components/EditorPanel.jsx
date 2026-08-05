import { memo, useRef } from 'react';
import { useStore } from '../store/photoboothStore';
import { TEMPLATES } from '../utils/templates';
import { FILTERS } from '../utils/filters';
import {
  dateStampString,
  EMOJI_GROUPS,
  FONT_OPTIONS,
  ORNAMENTS,
  TEXT_COLORS,
  TEXT_PRESETS,
} from '../utils/stickers';
import { TemplateCard } from './TemplateCard';
import { FilterButton } from './FilterButton';
import { OrnamentThumb } from './OrnamentThumb';

const BG_PRESETS = [
  '#f4ecdc',
  '#ffffff',
  '#fafafa',
  '#0b0b16',
  '#141312',
  '#ffe9f1',
  '#fff6d8',
  '#f6e2c3',
  '#fdf8ee',
  '#fffdf6',
  '#e6f7ff',
  '#f4ecff',
];

const ADD_DEBOUNCE_MS = 250;

export const EditorPanel = memo(function EditorPanel({
  tab,
  onAdd,
  onSelectSticker,
  textDraft,
  onTextDraft,
  textFont,
  onTextFont,
  textColor,
  onTextColor,
  textBold,
  onTextBold,
}) {
  const templateId = useStore((s) => s.templateId);
  const setTemplate = useStore((s) => s.setTemplate);
  const photos = useStore((s) => s.photos);
  const filterId = useStore((s) => s.filterId);
  const setFilter = useStore((s) => s.setFilter);
  const bgColor = useStore((s) => s.bgColor);
  const setBgColor = useStore((s) => s.setBgColor);
  const flip = useStore((s) => s.flip);
  const setFlip = useStore((s) => s.setFlip);
  const clearStickers = useStore((s) => s.clearStickers);
  const hasTextSticker = useStore((s) => s.stickers.some((st) => st.type === 'text'));
  const stickers = useStore((s) => s.stickers);

  const lastDateAdd = useRef(0);
  const lastAdd = useRef({});

  const debouncedAdd = useRef((sticker) => {
    const key = sticker.type === 'text' ? 'text' : sticker.type === 'emoji' ? `emoji:${sticker.value}` : sticker.type === 'ornament' ? `ornament:${sticker.value}` : sticker.type;
    const now = Date.now();
    if (now - (lastAdd.current[key] || 0) < ADD_DEBOUNCE_MS) return;
    lastAdd.current[key] = now;
    onAdd(sticker);
  }).current;

  /* A single elegant date stamp: if one already exists, select it instead
   * of stacking a duplicate identical stamp (with a tiny double-click
   * guard so two rapid clicks can never add two stamps). */
  const handleAddDate = () => {
    const existing = stickers.find((st) => st.type === 'date');
    if (existing) {
      onSelectSticker?.(existing.id);
      return;
    }
    const now = Date.now();
    if (now - lastDateAdd.current < 300) return;
    lastDateAdd.current = now;
    debouncedAdd({ type: 'date', value: dateStampString(), color: '#27272a', size: 0.11 });
  };

  if (tab === 'frame') {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
            Susunan
          </p>
          <div className="mt-2 flex items-center justify-between text-sm">
            <span className="font-medium text-zinc-700 dark:text-zinc-200">Strip 4</span>
            <span className="text-xs text-zinc-400 dark:text-zinc-500">
              {photos.length} dari 4 foto terisi
            </span>
          </div>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
            Ganti frame
          </p>
          <div className="no-scrollbar -mx-1 mt-2 flex min-w-0 snap-x gap-2 overflow-x-auto px-1 pb-1">
            {TEMPLATES.map((t) => (
              <div key={t.id} className="w-[76px] shrink-0 snap-start">
                <TemplateCard
                  template={t}
                  active={templateId === t.id}
                  onSelect={setTemplate}
                  compact
                  thumbWidth={120}
                />
              </div>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setFlip(!flip)}
          className="btn-press flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <span>Mirror foto</span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              flip
                ? 'bg-pink-500/10 text-pink-600 dark:text-pink-300'
                : 'bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500'
            }`}
          >
            {flip ? 'Aktif' : 'Nonaktif'}
          </span>
        </button>
      </div>
    );
  }

  if (tab === 'sticker') {
    return (
      <div className="space-y-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
            Emoji
          </p>
          <div className="mt-2 space-y-4">
            {EMOJI_GROUPS.map((g) => (
              <div key={g.label}>
                <p className="mb-1.5 text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                  {g.label}
                </p>
                <div className="grid grid-cols-6 gap-1">
                  {g.emojis.map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => debouncedAdd({ type: 'emoji', value: e, size: 0.18 })}
                      className="btn-press grid aspect-square place-items-center rounded-lg text-xl hover:bg-zinc-100 dark:hover:bg-zinc-800"
                      aria-label={`Tambah emoji ${e}`}
                    >
                      <span aria-hidden>{e}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
            Ornamen
          </p>
          <div className="mt-2 grid grid-cols-5 gap-1.5">
            {ORNAMENTS.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => debouncedAdd({ type: 'ornament', value: o.id, color: o.color, size: 0.24 })}
                className="btn-press grid place-items-center rounded-lg p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                aria-label={`Tambah ornamen ${o.label}`}
              >
                <OrnamentThumb id={o.id} color={o.color} />
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={handleAddDate}
          className="btn-press w-full rounded-xl border border-dashed border-zinc-400 px-4 py-3 text-sm font-medium text-zinc-600 hover:border-zinc-500 dark:border-zinc-600 dark:text-zinc-300"
        >
          Tambah Stempel Tanggal
        </button>
      </div>
    );
  }

  if (tab === 'text') {
    return (
      <div className="space-y-4">
        <input
          type="text"
          value={textDraft}
          maxLength={40}
          onChange={(e) => onTextDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && textDraft.trim()) {
              debouncedAdd({
                type: 'text',
                value: textDraft.trim(),
                font: `'${textFont}', sans-serif`,
                color: textColor,
                weight: textBold ? 700 : 400,
                size: 0.1,
              });
              onTextDraft('');
            }
          }}
          placeholder="Tulis teksmu… (enter untuk tambah)"
          className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-500/30 dark:border-zinc-700 dark:bg-zinc-800"
          aria-label="Teks custom"
        />
        <div className="flex flex-wrap gap-1.5">
          {TEXT_PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() =>
                debouncedAdd({
                  type: 'text',
                  value: p,
                  font: `'Caveat', cursive`,
                  color: '#18181b',
                  weight: 700,
                  size: 0.09,
                })
              }
              className="btn-press rounded-full bg-zinc-100 px-3 py-1.5 text-xs text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            >
              {p}
            </button>
          ))}
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
            Font
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {FONT_OPTIONS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onTextFont(f.id)}
                className={`btn-press rounded-lg border px-3 py-1.5 text-sm ${
                  textFont === f.id
                    ? 'border-pink-500 bg-pink-500/10 text-pink-600 dark:text-pink-300'
                    : 'border-zinc-300 dark:border-zinc-700'
                }`}
                style={{ fontFamily: f.family }}
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
            Warna
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {TEXT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onTextColor(c)}
                className={`size-7 rounded-full border-2 ${
                  textColor === c ? 'border-pink-500' : 'border-transparent'
                }`}
                style={{ background: c }}
                aria-label={`Warna ${c}`}
              />
            ))}
            <input
              type="color"
              value={textColor}
              onChange={(e) => onTextColor(e.target.value)}
              className="size-7 cursor-pointer rounded-full border-2 border-zinc-300 bg-transparent p-0 dark:border-zinc-700"
              aria-label="Warna custom"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={() => onTextBold(!textBold)}
          aria-pressed={textBold}
          className={`btn-press rounded-lg border px-4 py-2 text-sm font-semibold ${
            textBold
              ? 'border-pink-500 bg-pink-500/10 text-pink-600 dark:text-pink-300'
              : 'border-zinc-300 dark:border-zinc-700'
          }`}
        >
          <span className={textBold ? '' : 'font-normal'}>B Teks tebal</span>
        </button>
        <button
          type="button"
          disabled={!textDraft.trim()}
          onClick={() =>
            debouncedAdd({
              type: 'text',
              value: textDraft.trim(),
              font: `'${textFont}', sans-serif`,
              color: textColor,
              weight: textBold ? 700 : 400,
              size: 0.1,
            })
          }
          className="btn-press w-full rounded-xl bg-zinc-900 px-4 py-3 text-sm font-bold text-white disabled:opacity-40 dark:bg-white dark:text-zinc-900"
        >
          + Tambah Teks
        </button>
        {hasTextSticker && (
          <button
            type="button"
            onClick={clearStickers}
            className="w-full rounded-xl px-4 py-2 text-xs font-medium text-red-500 hover:bg-red-500/10"
          >
            Hapus semua stiker & teks
          </button>
        )}
      </div>
    );
  }

  if (tab === 'filter') {
    return (
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
          Filter warna foto
        </p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {FILTERS.map((f) => (
            <FilterButton
              key={f.id}
              filterId={f.id}
              current={filterId}
              photo={photos[0]}
              onSelect={setFilter}
            />
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'color') {
    return (
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
          Warna background frame
        </p>
        <div className="mt-3 grid grid-cols-6 gap-2">
          {BG_PRESETS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setBgColor(c)}
              className={`btn-press aspect-square rounded-xl border-2 ${
                bgColor === c
                  ? 'border-pink-500 ring-2 ring-pink-500/30'
                  : 'border-zinc-200 dark:border-zinc-700'
              }`}
              style={{ background: c }}
              aria-label={`Background ${c}`}
            />
          ))}
        </div>
        <label className="mt-4 flex items-center gap-3 text-sm">
          <input
            type="color"
            value={bgColor || '#ffffff'}
            onChange={(e) => setBgColor(e.target.value)}
            className="size-9 cursor-pointer rounded-lg border-2 border-zinc-300 bg-transparent p-0 dark:border-zinc-700"
          />
          <span className="text-zinc-500 dark:text-zinc-400">Pilih warna custom…</span>
        </label>
        {bgColor && (
          <button
            type="button"
            onClick={() => setBgColor(null)}
            className="mt-3 rounded-full bg-zinc-100 px-4 py-2 text-xs font-medium dark:bg-zinc-800"
          >
            ↺ Kembalikan warna default
          </button>
        )}
      </div>
    );
  }

  return null;
});
