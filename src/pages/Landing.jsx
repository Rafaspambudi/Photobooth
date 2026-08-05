import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TemplateCard } from '../components/TemplateCard';
import { TEMPLATES } from '../utils/templates';
import { useStore } from '../store/photoboothStore';

const FEATURES = [
  {
    title: `${TEMPLATES.length} frame siap pakai`,
    desc: 'Dari studio klasik hingga art deco mewah — semua digambar prosedural, tajam di segala resolusi.',
  },
  {
    title: 'Hitung mundur & multi-shot',
    desc: 'Mode auto 3-2-1 dengan flash, atau jepret manual kapan pun kamu siap.',
  },
  {
    title: 'Stiker, teks & filter',
    desc: 'Ornamen, tanggal, dan teks custom — semua bisa digeser dan diatur ukurannya.',
  },
  {
    title: '100% privat',
    desc: 'Foto tidak pernah meninggalkan perangkatmu. Tidak ada upload, tidak ada server.',
  },
];

const STEPS = [
  {
    title: 'Jepret foto',
    desc: 'Hitung mundur otomatis, flash, dan mode burst — satu sesi, beberapa momen.',
  },
  {
    title: 'Pilih frame & hias',
    desc: `${TEMPLATES.length} template elegant, filter warna, ornamen, dan teks custom.`,
  },
  {
    title: 'Unduh hasil HD',
    desc: 'Export 1200px dengan satu ketukan, atau buka lagi dari riwayat.',
  },
];

export function Landing() {
  const setTemplate = useStore((s) => s.setTemplate);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 pb-20 pt-16 text-center sm:pt-24">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="font-serif mx-auto mt-5 max-w-3xl text-balance text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
              Booth foto <span className="text-zinc-900 dark:text-white">interaktif</span> langsung
              dari kamera kamu
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base text-zinc-600 sm:text-lg dark:text-zinc-400">
              Jepret 4 foto, pilih frame favorit, hias dengan stiker & teks, lalu unduh hasil
              HD-nya. Semua terjadi di browser — cepat, mudah, dan gratis.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Link to="/session" className="btn-primary">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-4"
                  aria-hidden
                >
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                Mulai Sesi Foto
              </Link>
              <Link to="/templates" className="btn-secondary">
                Lihat Template
              </Link>
            </div>
          </motion.div>

          {/* template preview row */}
          <div className="mt-16 text-left">
            <div className="mb-4 flex items-end justify-between">
              <h2 className="text-lg font-bold sm:text-xl">Frame unggulan</h2>
              <Link
                to="/templates"
                className="btn-press text-sm font-semibold text-pink-600 hover:text-pink-700 dark:text-pink-400"
              >
                Lihat semua →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {TEMPLATES.slice(0, 8).map((t) => (
                <div key={t.id} className="text-left">
                  <TemplateCard
                    template={t}
                    showMeta={false}
                    onSelect={(id) => {
                      setTemplate(id);
                      window.location.hash = '#/templates';
                    }}
                  />
                  <p className="mt-2 truncate text-center text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    {t.name}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <p className="chip mx-auto border border-zinc-300 bg-zinc-100 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          Fitur
        </p>
        <h2 className="mt-3 text-balance text-center text-2xl font-bold sm:text-3xl">
          Semua yang kamu butuhkan untuk{' '}
          <span className="text-zinc-900 dark:text-white">booth foto</span>
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="card-glass p-6"
            >
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {f.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-6">
        <p className="chip mx-auto border border-zinc-300 bg-zinc-100 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          Cara kerja
        </p>
        <h2 className="mt-3 text-balance text-center text-2xl font-bold sm:text-3xl">
          Tiga langkah <span className="text-zinc-900 dark:text-white">simpel</span>
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="card-glass relative overflow-hidden p-6"
            >
              <span className="font-display absolute right-4 top-3 bg-gradient-to-br from-pink-500 to-amber-500 bg-clip-text text-5xl font-bold text-transparent opacity-20">
                {i + 1}
              </span>
              <h3 className="font-semibold">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {s.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
