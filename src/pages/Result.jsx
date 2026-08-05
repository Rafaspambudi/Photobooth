import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { composeCanvas } from '../utils/canvasRenderer';
import { getTemplate } from '../utils/templates';
import {
  canvasToBlob,
  copyImageToClipboard,
  copyText,
  downloadBlob,
  openWhatsApp,
  sessionUrl,
} from '../utils/export';
import { loadSession, saveSession } from '../utils/idb';
import { useStore } from '../store/photoboothStore';
import { Toast } from '../components/Toast';

const CONFETTI_COLORS = ['#f472b6', '#a78bfa', '#38bdf8', '#facc15', '#4ade80', '#fb7185'];

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        dur: 2.6 + Math.random() * 1.8,
        drift: (Math.random() - 0.5) * 160,
        rot: (Math.random() - 0.5) * 900,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        size: 6 + Math.random() * 8,
        round: Math.random() > 0.5,
      })),
    []
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-[65] overflow-hidden" aria-hidden>
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="absolute top-[-24px]"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.round ? p.size : p.size * 0.6,
            background: p.color,
            borderRadius: p.round ? '50%' : 2,
          }}
          initial={{ y: -24, rotate: 0, opacity: 1 }}
          animate={{ y: '108vh', x: p.drift, rotate: p.rot, opacity: [1, 1, 0.8] }}
          transition={{ duration: p.dur, delay: p.delay, ease: 'easeIn' }}
        />
      ))}
    </div>
  );
}

export function Result() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const shotId = params.get('shot');

  const photos = useStore((s) => s.photos);
  const templateId = useStore((s) => s.templateId);
  const layout = useStore((s) => s.layout);
  const filterId = useStore((s) => s.filterId);
  const bgColor = useStore((s) => s.bgColor);
  const flip = useStore((s) => s.flip);
  const stickers = useStore((s) => s.stickers);
  const history = useStore((s) => s.history);
  const setPhotos = useStore((s) => s.setPhotos);
  const setLayout = useStore((s) => s.setLayout);
  const setFilter = useStore((s) => s.setFilter);
  const setBgColor = useStore((s) => s.setBgColor);
  const setFlip = useStore((s) => s.setFlip);
  const setStickers = useStore((s) => s.setStickers);
  const clearPhotos = useStore((s) => s.clearPhotos);
  const addHistory = useStore((s) => s.addHistory);

  const [canvas, setCanvas] = useState(null);
  const [renderUrl, setRenderUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [restored, setRestored] = useState(null); // { photos, meta } when viewed from history
  const [toast, setToast] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [showConfetti] = useState(() => !shotId && photos.length > 0);
  const toastTimer = useRef(null);
  const savedRef = useRef(false);

  const sourcePhotos = restored ? restored.photos : photos;
  const sourceMeta = restored ? restored.meta : null;
  const activeTemplate = getTemplate(sourceMeta?.template || templateId);
  const activeLayout = sourceMeta?.layout || layout;
  const currentId = restored ? restored.meta.id : shotId || null;

  const showToast = useCallback((msg, type = 'ok') => {
    setToast({ id: Date.now(), msg, type });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  /* load history entry if ?shot= is present */
  useEffect(() => {
    let alive = true;
    if (!shotId) {
      if (!photos.length) navigate('/session', { replace: true });
      else setLoading(false);
      return;
    }
    const meta = history.find((h) => h.id === shotId);
    loadSession(shotId)
      .then((data) => {
        if (!alive) return;
        if (data && meta) setRestored({ photos: data, meta });
        else setRestored({ photos: null, meta });
      })
      .catch(() => {
        if (alive) setRestored({ photos: null, meta });
      });
    return () => {
      alive = false;
    };
  }, [shotId, history, photos.length, navigate]);

  /* render full-resolution composite */
  useEffect(() => {
    if (!sourcePhotos || !sourcePhotos.length) {
      if (restored && !restored.photos) setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    const opts = {
      template: activeTemplate,
      layout: activeLayout,
      photos: sourcePhotos,
      filterId: sourceMeta?.filterId || filterId,
      bgColor: sourceMeta?.bgColor || bgColor,
      flip: sourceMeta?.flip || flip,
      stickers: sourceMeta ? [] : stickers,
    };
    composeCanvas(opts, 1200)
      .then((c) => {
        if (!alive) return;
        setCanvas(c);
        setRenderUrl(c.toDataURL('image/jpeg', 0.9));
        setLoading(false);
      })
      .catch(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [
    sourcePhotos,
    activeTemplate,
    activeLayout,
    sourceMeta,
    filterId,
    bgColor,
    flip,
    stickers,
    restored,
  ]);

  /* persist new sessions to history (IndexedDB photos + localStorage meta) */
  useEffect(() => {
    if (savedRef.current || shotId || !photos.length) return;
    savedRef.current = true;
    const id = `s-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    (async () => {
      try {
        await saveSession(id, photos);
      } catch {
        /* history is best-effort */
      }
      try {
        const c = await composeCanvas(
          {
            template: activeTemplate,
            layout,
            photos,
            filterId,
            bgColor,
            flip,
            stickers,
          },
          600
        );
        addHistory({
          id,
          createdAt: Date.now(),
          template: templateId,
          layout,
          filterId,
          bgColor,
          flip,
          thumb: c.toDataURL('image/jpeg', 0.8),
        });
      } catch {
        /* noop */
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.title = 'Hasil — SnapBooth';
  }, []);

  const makeBlob = useCallback(
    async (type, quality) => {
      if (!canvas) return null;
      try {
        return await canvasToBlob(canvas, type, quality);
      } catch {
        return null;
      }
    },
    [canvas]
  );

  const handleDownload = async (type) => {
    const isPng = type === 'png';
    const blob = await makeBlob(isPng ? 'image/png' : 'image/jpeg', isPng ? undefined : 0.92);
    if (!blob) {
      showToast('Gagal membuat file', 'error');
      return;
    }
    downloadBlob(blob, `snapbooth-${currentId || Date.now()}.${isPng ? 'png' : 'jpg'}`);
    showToast(isPng ? 'PNG diunduh' : 'JPG diunduh');
  };

  const handleCopy = async () => {
    const blob = await makeBlob('image/png');
    if (!blob) return;
    const ok = await copyImageToClipboard(blob);
    showToast(ok ? 'Gambar disalin ke clipboard' : 'Gagal menyalin gambar', ok ? 'ok' : 'error');
  };

  const handleShare = async () => {
    const blob = await makeBlob('image/png');
    if (!blob) return;
    const file = new File([blob], 'snapbooth.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: 'SnapBooth',
          text: `Hasil photoboothku — frame ${activeTemplate.name}!`,
        });
        return;
      } catch {
        /* user cancelled */
      }
    }
    const ok = await copyImageToClipboard(blob);
    showToast(
      ok ? 'Gambar disalin ke clipboard' : 'Browser tidak mendukung share file',
      ok ? 'ok' : 'error'
    );
  };

  const handleWhatsApp = () => {
    const url = currentId ? sessionUrl(currentId) : window.location.href;
    openWhatsApp(`Lihat hasil photoboothku. Frame: ${activeTemplate.name}\n${url}`);
  };

  const handleCopyLink = async () => {
    const url = currentId ? sessionUrl(currentId) : window.location.href;
    const ok = await copyText(url);
    showToast(ok ? 'Link disalin' : 'Gagal menyalin link', ok ? 'ok' : 'error');
  };

  const handleOpenHistory = async (h) => {
    const data = await loadSession(h.id).catch(() => null);
    if (data) {
      setCopiedId(h.id);
      setRestored({ photos: data, meta: h });
    } else {
      setCopiedId(h.id);
      setRestored({ photos: null, meta: h });
    }
  };

  const handleEditAgain = () => {
    if (restored) {
      const meta = restored.meta;
      setPhotos(restored.photos);
      setLayout(meta.layout || 'strip4');
      setFilter(meta.filterId || 'none');
      setBgColor(meta.bgColor || null);
      setFlip(meta.flip || false);
      setStickers([]);
      savedRef.current = true;
    }
    navigate('/editor');
  };

  const handleRetake = () => {
    clearPhotos();
    navigate('/session');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {showConfetti && <Confetti />}
      <div className="text-center">
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold sm:text-4xl"
        >
          Hasilmu <span className="text-gradient">keren</span>!
        </motion.h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          {restored
            ? 'Dibuka dari riwayat sesi.'
            : 'Sesi ini otomatis tersimpan di riwayat perangkatmu.'}
        </p>
      </div>

      <div className="mt-8 flex flex-col items-center gap-8 lg:flex-row lg:items-start lg:justify-center">
        {/* preview */}
        <div className="w-full min-w-0 max-w-md">
          <div className="rounded-[1.35rem] bg-gradient-to-br from-pink-500/20 via-amber-400/10 to-violet-500/20 p-1.5 shadow-[0_24px_60px_-24px_rgba(236,72,153,0.35)]">
            <div className="relative overflow-hidden rounded-[1.1rem] bg-zinc-100 ring-1 ring-black/10 dark:bg-zinc-900 dark:ring-white/10">
            {renderUrl ? (
              <img src={renderUrl} alt="Hasil photobooth final" className="block w-full" />
            ) : restored && !restored.photos ? (
              <div className="grid aspect-[4/5] place-items-center p-8 text-center">
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Foto asli sesi ini tidak ditemukan di perangkat. Riwayat hanya menyimpan
                  thumbnail.
                </p>
              </div>
            ) : (
              <div className="grid aspect-[4/5] place-items-center">
                <span className="size-9 animate-spin rounded-full border-4 border-zinc-300 border-t-pink-500" />
              </div>
            )}
            {loading && renderUrl && (
              <div className="absolute inset-0 grid place-items-center bg-white/40 backdrop-blur-[2px] dark:bg-black/40">
                <span className="size-9 animate-spin rounded-full border-4 border-zinc-300 border-t-pink-500" />
              </div>
            )}
          </div>
          </div>
          <p className="mt-2 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
            {activeTemplate.name} ·{' '}
            {activeLayout === 'single'
              ? 'single shot'
              : `strip ${activeLayout.replace('strip', '')}`}{' '}
            · {loading ? 'merender…' : 'resolusi ekspor 1200px'}
          </p>
        </div>

        {/* actions */}
        <div className="w-full min-w-0 max-w-md">
          <div className="card-glass p-5">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleDownload('png')}
                disabled={!canvas}
                className="btn-press col-span-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 px-4 py-3.5 text-sm font-bold text-white shadow-[0_14px_30px_-12px_rgba(236,72,153,0.55)] transition-opacity hover:opacity-90 disabled:opacity-40"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                </svg>
                Download PNG (HD)
              </button>
              <button
                type="button"
                onClick={() => handleDownload('jpg')}
                disabled={!canvas}
                className="btn-press inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-300 px-4 py-3 text-sm font-semibold transition-colors hover:border-zinc-400 disabled:opacity-40 dark:border-zinc-700 dark:hover:border-zinc-500"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                </svg>
                Download JPG
              </button>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!canvas}
                className="btn-press inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-300 px-4 py-3 text-sm font-semibold transition-colors hover:border-zinc-400 disabled:opacity-40 dark:border-zinc-700 dark:hover:border-zinc-500"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
                  <rect x="9" y="9" width="13" height="13" rx="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                Salin Gambar
              </button>
              <button
                type="button"
                onClick={handleShare}
                disabled={!canvas}
                className="btn-press inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-300 px-4 py-3 text-sm font-semibold transition-colors hover:border-zinc-400 disabled:opacity-40 dark:border-zinc-700 dark:hover:border-zinc-500"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
                </svg>
                Share
              </button>
              <button
                type="button"
                onClick={handleWhatsApp}
                disabled={!canvas}
                className="btn-press inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-300 px-4 py-3 text-sm font-semibold transition-colors hover:border-zinc-400 disabled:opacity-40 dark:border-zinc-700 dark:hover:border-zinc-500"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
                WhatsApp
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                disabled={!canvas}
                className="btn-press inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-300 px-4 py-3 text-sm font-semibold transition-colors hover:border-zinc-400 disabled:opacity-40 dark:border-zinc-700 dark:hover:border-zinc-500"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
                Copy Link
              </button>
            </div>

            <div className="mt-4 border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={handleEditAgain}
                  disabled={!sourcePhotos?.length}
                  className="btn-press rounded-xl bg-zinc-100 px-3 py-2.5 text-xs font-semibold dark:bg-zinc-800 disabled:opacity-40"
                >
                  Edit Lagi
                </button>
                <button
                  type="button"
                  onClick={handleRetake}
                  className="btn-press rounded-xl bg-zinc-100 px-3 py-2.5 text-xs font-semibold dark:bg-zinc-800"
                >
                  Ambil Ulang
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearPhotos();
                    navigate('/templates');
                  }}
                  className="btn-press rounded-xl bg-zinc-100 px-3 py-2.5 text-xs font-semibold dark:bg-zinc-800"
                >
                  Sesi Baru
                </button>
              </div>
            </div>
          </div>

          {restored && !restored.photos && (
            <p className="mt-3 rounded-xl bg-amber-100 px-4 py-3 text-xs text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
              File asli sesi ini sudah tidak tersedia di perangkat. Foto lainnya masih bisa dilihat
              dari riwayat.
            </p>
          )}
        </div>
      </div>

      {/* history */}
      {history.length > 0 && (
        <section className="mt-14">
          <h2 className="text-lg font-bold">
            Riwayat <span className="text-gradient">sesi</span>
          </h2>
          <div className="no-scrollbar mt-4 flex min-w-0 gap-3 overflow-x-auto pb-2">
            {history.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => handleOpenHistory(h.id)}
                className={`group w-32 shrink-0 overflow-hidden rounded-xl border text-left transition-shadow hover:shadow-lg ${
                  copiedId === h.id
                    ? 'border-pink-500 ring-2 ring-pink-500/40'
                    : 'border-zinc-200 dark:border-zinc-800'
                }`}
                aria-label={`Buka sesi ${getTemplate(h.template).name}`}
              >
                <img
                  src={h.thumb}
                  alt={`Riwayat ${getTemplate(h.template).name}`}
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <p className="truncate px-2 py-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                  {new Date(h.createdAt).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </p>
              </button>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-zinc-400 dark:text-zinc-500">
            Riwayat tersimpan di perangkat ini (max 8 sesi). Buka lewat link?{' '}
            <Link to="/" className="underline">
              kembali ke beranda
            </Link>
            .
          </p>
        </section>
      )}

      <Toast toast={toast} />
    </div>
  );
}
