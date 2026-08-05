import { Suspense, lazy, useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { useStore } from './store/photoboothStore';

const Landing = lazy(() => import('./pages/Landing').then((m) => ({ default: m.Landing })));
const TemplateGallery = lazy(() =>
  import('./pages/TemplateGallery').then((m) => ({ default: m.TemplateGallery }))
);
const CameraSession = lazy(() =>
  import('./pages/CameraSession').then((m) => ({ default: m.CameraSession }))
);
const Editor = lazy(() => import('./pages/Editor').then((m) => ({ default: m.Editor })));
const Result = lazy(() => import('./pages/Result').then((m) => ({ default: m.Result })));

const NOISE_URL =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")";

const BLOBS = [
  { className: 'b1', size: '50vmax', top: '-14%', left: '-10%', dur: '26s' },
  { className: 'b2', size: '38vmax', top: '4%', left: '74%', dur: '31s', delay: '-6s' },
  { className: 'b4', size: '42vmax', top: '58%', left: '66%', dur: '34s', delay: '-3s' },
];

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function RouteFallback() {
  return (
    <div className="grid min-h-[55vh] place-items-center">
      <span className="size-9 animate-spin rounded-full border-4 border-zinc-200 border-t-pink-500 dark:border-zinc-800" />
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
        className="flex-1"
      >
        <Suspense fallback={<RouteFallback />}>
          <Routes location={location}>
            <Route path="/" element={<Landing />} />
            <Route path="/templates" element={<TemplateGallery />} />
            <Route path="/session" element={<CameraSession />} />
            <Route path="/editor" element={<Editor />} />
            <Route path="/result" element={<Result />} />
            <Route path="*" element={<Landing />} />
          </Routes>
        </Suspense>
      </motion.main>
    </AnimatePresence>
  );
}

export default function App() {
  const theme = useStore((s) => s.theme);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#09090b' : '#faf6f0');
  }, [theme]);

  return (
    <HashRouter>
      <ScrollToTop />
      <div className="flex min-h-screen flex-col">
        {/* floating pastel blobs for a playful, elegant backdrop */}
        <div aria-hidden className="bg-blobs">
          {BLOBS.map((b) => (
            <div
              key={b.className}
              className={`bg-blob ${b.className}`}
              style={{
                width: b.size,
                height: b.size,
                top: b.top,
                left: b.left,
                '--blob-dur': b.dur,
                '--blob-delay': b.delay || '0s',
              }}
            />
          ))}
        </div>
        {/* subtle film-grain overlay for texture */}
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[70] opacity-[0.035]"
          style={{ backgroundImage: NOISE_URL }}
        />
        <Header />
        <AnimatedRoutes />
        <Footer />
      </div>
    </HashRouter>
  );
}
