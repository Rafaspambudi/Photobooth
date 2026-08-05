import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ThemeToggle } from './ThemeToggle';

const links = [
  { to: '/', label: 'Beranda' },
  { to: '/templates', label: 'Template' },
  { to: '/session', label: 'Sesi Foto' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-shadow duration-300 ${
        scrolled
          ? 'border-zinc-200/80 shadow-[0_8px_30px_-16px_rgba(0,0,0,0.2)] bg-[#faf6f0]/90 dark:border-zinc-800/80 dark:bg-zinc-950/90'
          : 'border-zinc-200/70 bg-[#faf6f0]/80 dark:border-zinc-800/70 dark:bg-zinc-950/80'
      } backdrop-blur-md`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link
          to="/"
          className="text-base font-bold tracking-tight text-zinc-900 dark:text-white"
          aria-label="SnapBooth beranda"
        >
          SnapBooth
        </Link>
        <nav className="hidden items-center gap-1 sm:flex" aria-label="Navigasi utama">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                    : 'text-zinc-600 hover:bg-zinc-200/60 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            className="btn-press grid size-10 place-items-center rounded-full border border-zinc-300/60 bg-white/70 text-zinc-700 backdrop-blur hover:border-zinc-400 sm:hidden dark:border-zinc-700/60 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:border-zinc-500"
          >
            {open ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="size-5"
                aria-hidden
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="size-5"
                aria-hidden
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        className={`overflow-hidden bg-[#faf6f0]/95 backdrop-blur-md transition-[max-height] duration-300 sm:hidden dark:bg-zinc-950/95 ${
          open ? 'max-h-64 border-t border-zinc-200/70 dark:border-zinc-800/70' : 'max-h-0'
        }`}
      >
        <nav className="flex flex-col gap-1 px-4 py-3" aria-label="Navigasi mobile">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                    : 'text-zinc-600 hover:bg-zinc-200/60 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
