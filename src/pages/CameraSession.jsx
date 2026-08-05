import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCamera } from '../hooks/useCamera';
import { useSound } from '../hooks/useSound';
import { SlotIndicator } from '../components/SlotIndicator';
import { CountdownOverlay } from '../components/CountdownOverlay';
import { FlashOverlay } from '../components/FlashOverlay';
import { FILTERS, getFilter } from '../utils/filters';
import { useStore } from '../store/photoboothStore';

const ERROR_COPY = {
  denied: {
    title: 'Izin kamera ditolak',
    body: 'Izinkan akses kamera lewat ikon kamera di address bar browser, lalu coba lagi.',
  },
  'no-camera': {
    title: 'Kamera tidak ditemukan',
    body: 'Pastikan perangkatmu punya kamera (webcam/HP) dan tidak dalam mode khusus.',
  },
  busy: {
    title: 'Kamera sedang dipakai',
    body: 'Tutup aplikasi lain yang sedang memakai kamera (contoh: Zoom, WhatsApp), lalu coba lagi.',
  },
  unsupported: {
    title: 'Browser tidak mendukung',
    body: 'Gunakan Chrome, Safari, atau Firefox versi terbaru.',
  },
  constraint: {
    title: 'Mode kamera tidak tersedia',
    body: 'Perangkat tidak mendukung mode yang diminta. Coba flip kamera atau refresh.',
  },
  generic: {
    title: 'Kamera bermasalah',
    body: 'Terjadi kesalahan tak terduga. Coba refresh halaman.',
  },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function CameraSession() {
  const navigate = useNavigate();
  const { videoRef, status, errorKey, toggleFacing, start, capture } = useCamera();

  const photos = useStore((s) => s.photos);
  const setPhotos = useStore((s) => s.setPhotos);
  const setLayout = useStore((s) => s.setLayout);
  const filterId = useStore((s) => s.filterId);
  const setFilter = useStore((s) => s.setFilter);
  const muted = useStore((s) => s.muted);
  const setMuted = useStore((s) => s.setMuted);
  const clearPhotos = useStore((s) => s.clearPhotos);
  const clearStickers = useStore((s) => s.clearStickers);
  const { tick, shoot } = useSound(!muted);

  const [busy, setBusy] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [flashKey, setFlashKey] = useState(0);
  const TARGET = 4;

  const cancelRef = useRef(false);
  const photosRef = useRef(photos);
  photosRef.current = photos;

  /* A new session always starts from a clean slate: photos and stickers
   * from the previous frame must never leak into the next one (they used
   * to accumulate via "← Ambil Ulang" / browser back, which stacked old
   * stickers on every new frame). */
  useEffect(() => {
    clearPhotos();
    clearStickers();
  }, [clearPhotos, clearStickers]);

  useEffect(() => {
    document.title = 'Sesi Foto — SnapBooth';
    cancelRef.current = false;
    start('user');
    return () => {
      cancelRef.current = true;
    };
  }, [start]);

  const captureNow = useCallback(() => {
    const shot = capture();
    if (!shot) return false;
    setPhotos([...photosRef.current, shot]);
    setFlashKey((k) => k + 1);
    shoot();
    return true;
  }, [capture, setPhotos, shoot]);

  const runAuto = async () => {
    if (busy || status !== 'ready') return;
    cancelRef.current = false;
    setBusy(true);
    const target = TARGET;
    for (let i = photosRef.current.length; i < target; i++) {
      if (cancelRef.current) break;
      for (let c = 3; c >= 1; c--) {
        if (cancelRef.current) break;
        setCountdown(c);
        tick();
        await sleep(1000);
      }
      if (cancelRef.current) break;
      setCountdown(0);
      captureNow();
      if (i < target - 1) await sleep(3000);
    }
    setBusy(false);
  };

  const continueToEditor = () => {
    setLayout('strip4');
    navigate('/editor');
  };

  const filter = getFilter(filterId);
  const errorInfo = ERROR_COPY[errorKey] ?? ERROR_COPY.generic;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-start">
        {/* Camera preview */}
        <div className="mx-auto min-w-0 w-full max-w-xl lg:max-w-none">
          <div className="rounded-[1.35rem] bg-gradient-to-br from-pink-500/20 via-amber-400/10 to-violet-500/20 p-1.5 shadow-[0_24px_60px_-24px_rgba(236,72,153,0.35)]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.1rem] bg-zinc-900 ring-1 ring-black/10 dark:ring-white/10">
            <video
              ref={videoRef}
              playsInline
              autoPlay
              muted
              className={`size-full object-cover -scale-x-100 transition-opacity ${
                status === 'ready' ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ filter: filter.css }}
            />
            {status === 'loading' && (
              <div className="absolute inset-0 grid place-items-center">
                <div className="flex flex-col items-center gap-3">
                  <span className="size-10 animate-spin rounded-full border-4 border-zinc-700 border-t-pink-500" />
                  <p className="text-sm text-zinc-400">Menghidupkan kamera…</p>
                </div>
              </div>
            )}
            {status === 'error' && (
              <div className="absolute inset-0 grid place-items-center bg-zinc-900 px-6">
                <div className="text-center">
                  <h2 className="font-semibold text-white">{errorInfo.title}</h2>
                  <p className="mx-auto mt-1.5 max-w-sm text-sm text-zinc-400">{errorInfo.body}</p>
                  <button
                    type="button"
                    onClick={() => start('user')}
                    className="btn-press mt-5 rounded-full bg-pink-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-pink-600"
                  >
                    Coba Lagi
                  </button>
                </div>
              </div>
            )}
            {status === 'ready' && (
              <div className="pointer-events-none absolute inset-0" aria-hidden>
                <div className="absolute left-1/3 top-0 h-full w-px bg-white/25" />
                <div className="absolute left-2/3 top-0 h-full w-px bg-white/25" />
                <div className="absolute left-0 top-1/3 h-px w-full bg-white/25" />
                <div className="absolute left-0 top-2/3 h-px w-full bg-white/25" />
              </div>
            )}
            <CountdownOverlay value={countdown} />
            <FlashOverlay flashKey={flashKey} />

            {/* status chips */}
            <div className="pointer-events-none absolute left-3 top-3 flex gap-2">
              {status === 'ready' && (
                <span className="flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                  <span className="size-2 animate-pulse rounded-full bg-red-500" /> LIVE
                </span>
              )}
              {busy && (
                <span className="flex items-center gap-1.5 rounded-full bg-pink-600/90 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                  <span className="size-2 animate-pulse rounded-full bg-white" aria-hidden />
                  Sedang mengambil foto…
                </span>
              )}
            </div>
          </div>
          </div>

          {/* slots */}
          <div className="mt-4">
            <SlotIndicator
              count={TARGET}
              taken={photos.length}
              active={busy ? photos.length : -1}
            />
          </div>

          {/* mini previews of taken shots — tap × to retake that one */}
          {photos.length > 0 && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {photos.map((p, i) => (
                <div key={i} className="group relative">
                  <img
                    src={p}
                    alt={`Foto ${i + 1}`}
                    className="fade-in h-16 w-20 rounded-lg object-cover ring-1 ring-zinc-300 dark:ring-zinc-700"
                    style={{ filter: filter.css }}
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setPhotos(photos.filter((_, idx) => idx !== i))}
                    aria-label={`Ulang foto ${i + 1}`}
                    title="Ambil ulang foto ini"
                    className="btn-press absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-zinc-900 text-[11px] font-bold text-white shadow ring-1 ring-white disabled:opacity-40 dark:bg-white dark:text-zinc-900"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="w-full min-w-0">
          <div className="card-glass p-5">
            <h1 className="text-xl font-bold">
              Sesi Foto
              <span className="text-gradient"> ✨</span>
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Ambil 4 foto, lalu jepret! Kamu bisa ambil ulang kapan saja.
            </p>

            {/* filters */}
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                Filter live
              </p>
              <div className="no-scrollbar mt-2 flex min-w-0 gap-2 overflow-x-auto pb-1">
                {FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    disabled={busy}
                    onClick={() => setFilter(f.id)}
                    className={`btn-press shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 ${
                      filterId === f.id
                        ? 'border-pink-500 bg-pink-500 text-white shadow-sm shadow-pink-500/25'
                        : 'border-zinc-300 hover:border-zinc-400 dark:border-zinc-700 dark:hover:border-zinc-500'
                    }`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            </div>

            {/* actions */}
            <div className="mt-6 grid gap-3">
              <button
                type="button"
                disabled={busy || status !== 'ready' || photos.length >= TARGET}
                onClick={runAuto}
                className="btn-press inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 px-6 py-4 text-sm font-bold text-white shadow-[0_14px_30px_-12px_rgba(236,72,153,0.55)] transition-opacity hover:opacity-90 disabled:opacity-40"
              >
                Auto 4 Foto (3-2-1)
              </button>
              <button
                type="button"
                disabled={busy || status !== 'ready' || photos.length >= TARGET}
                onClick={captureNow}
                className="btn-press inline-flex items-center justify-center gap-2 rounded-2xl border border-zinc-300 bg-white px-6 py-3.5 text-sm font-semibold text-zinc-800 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
              >
                Jepret Manual
              </button>
            </div>

            {/* utility row */}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={status !== 'ready' || busy}
                onClick={toggleFacing}
                className="btn-press rounded-full border border-zinc-300 px-4 py-2 text-xs font-medium disabled:opacity-40 dark:border-zinc-700"
              >
                Balik Kamera
              </button>
              <button
                type="button"
                onClick={() => setMuted(!muted)}
                className="btn-press rounded-full border border-zinc-300 px-4 py-2 text-xs font-medium dark:border-zinc-700"
                aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
              >
                {muted ? 'Suara off' : 'Suara on'}
              </button>
              {photos.length > 0 && (
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Ketuk × di foto untuk ambil ulang satu per satu.
                </p>
              )}
            </div>

            {/* continue */}
            {photos.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative mt-5 overflow-hidden rounded-2xl bg-gradient-to-br from-pink-500/10 to-amber-500/10 p-4 ring-1 ring-pink-500/20 dark:from-pink-500/15 dark:to-amber-500/10"
              >
                <p className="text-sm font-semibold">
                  {photos.length >= TARGET
                    ? 'Semua 4 foto sudah diambil!'
                    : `${photos.length} dari ${TARGET} foto diambil`}
                </p>
                <button
                  type="button"
                  onClick={continueToEditor}
                  className="btn-press mt-3 w-full rounded-xl bg-zinc-900 px-5 py-3 text-sm font-bold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  Lanjut ke Editor →
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
