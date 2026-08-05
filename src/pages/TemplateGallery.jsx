import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { TemplateCard } from '../components/TemplateCard';
import { CATEGORIES, TEMPLATES } from '../utils/templates';
import { useStore } from '../store/photoboothStore';

const PAGE_SIZE = 20;

export function TemplateGallery() {
  const [cat, setCat] = useState('Semua');
  const [page, setPage] = useState(1);
  const templateId = useStore((s) => s.templateId);
  const setTemplate = useStore((s) => s.setTemplate);
  const navigate = useNavigate();

  const list = cat === 'Semua' ? TEMPLATES : TEMPLATES.filter((t) => t.category === cat);
  const shown = list.slice(0, page * PAGE_SIZE);
  const hasMore = shown.length < list.length;
  const countOf = (c) =>
    c === 'Semua' ? TEMPLATES.length : TEMPLATES.filter((t) => t.category === c).length;

  useEffect(() => {
    setPage(1);
  }, [cat]);

  const pick = (id) => {
    setTemplate(id);
    navigate('/session');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <header className="text-center">
        <h1 className="text-3xl font-bold sm:text-4xl">
          Pilih <span className="text-zinc-900 dark:text-white">Frame</span>-mu
        </h1>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          {TEMPLATES.length} desain frame berbeda — klik salah satu untuk langsung mulai sesi foto.
        </p>
      </header>

      <div
        className="no-scrollbar mt-8 flex min-w-0 gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:justify-center"
        role="tablist"
        aria-label="Kategori template"
      >
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={cat === c}
            onClick={() => setCat(c)}
            className={`btn-press shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              cat === c
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800/80 dark:text-zinc-300 dark:hover:bg-zinc-700'
            }`}
          >
            {c}
            <span
              className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                cat === c
                  ? 'bg-white/20 text-white dark:bg-zinc-900/20 dark:text-zinc-900'
                  : 'bg-zinc-200 text-zinc-500 dark:bg-zinc-700 dark:text-zinc-400'
              }`}
            >
              {countOf(c)}
            </span>
          </button>
        ))}
      </div>

      <motion.div layout className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {shown.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.25 }}
            >
              <TemplateCard template={t} active={templateId === t.id} onSelect={pick} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {hasMore && (
        <div className="mt-10 flex flex-col items-center gap-2.5">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setPage((p) => p + 1)}
            className="btn-press group inline-flex items-center gap-2 rounded-full border border-zinc-300 px-6 py-2.5 text-sm font-medium transition-colors hover:border-zinc-400 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:border-zinc-500 dark:hover:bg-zinc-800"
          >
            Muat lebih banyak
            <svg
              className="size-3.5 text-zinc-400 transition-transform duration-200 group-hover:translate-y-0.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M12 5v14M19 12l-7 7-7-7" />
            </svg>
          </motion.button>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
            Menampilkan {shown.length} dari {list.length} frame
          </p>
        </div>
      )}

      <p className="mt-10 text-center text-xs text-zinc-400 dark:text-zinc-500">
        Semua frame digambar ulang dalam resolusi tinggi saat export — tidak akan pecah di layar
        mana pun.
      </p>
    </div>
  );
}
