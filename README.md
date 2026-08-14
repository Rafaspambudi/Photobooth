# 📸 SnapBooth — Photobooth Interaktif

Web app photobooth lengkap yang berjalan sepenuhnya di browser: ambil foto lewat
kamera (webcam/HP), pilih frame, hias dengan stiker & teks, lalu unduh hasil
resolusi tinggi. **Tidak ada upload — semua foto tetap di perangkatmu.**

## Fitur

- **100 template frame** prosedural (digambar ulang dalam resolusi tinggi saat
  export, tidak pernah pecah) — 50 desain orisinal + 50 frame baru (lucu,
  menarik, estetik) dalam 14 tema: Klasik, Aesthetic, Luxury, Retro,
  Neon, Kawaii, Minimalis, Wedding, Party, Nature, Vintage, Gothic, Cosmic —
  plus desain ikonik: Studio Klasik, Polaroid, Vintage 35mm, Golden Luxe, Art
  Deco, Wedding Elegance, Botanical, Cherry Blossom, Dreamy Clouds, Midnight
  Stars, Zine Grid, Kawaii, Neon Cyber, Noir Rouge, Retro Arcade, Birthday Pop,
  Sunset Beach, Retro 70s, Vintage Postcard, Noir Cathedral, Watercolor Bloom,
  Y2K Chrome, Cosmic Glow, Cottagecore, Royal Jewel
- **Sesi kamera**: preview live, filter real-time sebelum jepret, countdown
  3-2-1 + suara (bisa di-mute), flash saat capture, mode **auto multi-shot**
  maupun jepret manual, flip kamera depan/belakang
- **Editor**: susunan strip 4 foto, 8 filter warna, stiker emoji +
  21 ornamen + stempel tanggal, teks custom (5 font), warna background frame,
  mirror foto — semua stiker **drag & resize** (termasuk rotasi)
- **Export HD** (lebar 1200px+): Download PNG/JPG, salin ke clipboard, Share
  native (Web Share API), WhatsApp, copy link
- **Riwayat sesi** (max 8) — foto tersimpan di IndexedDB, thumbnail di
  localStorage; bisa dibuka ulang dan di-edit lagi
- Dark/light mode, responsif mobile-first, aksesibilitas dasar, loading
  state/skeleton di setiap transisi

## Tech Stack

React 19 + Vite · Tailwind CSS v4 · Zustand (persist) · Framer Motion ·
WebRTC `getUserMedia` · HTML5 Canvas (`ctx.filter`, komposisi manual) ·
IndexedDB · React Router (HashRouter, aman di hosting statis apa pun)

## Cara Install & Run

```bash
npm install
npm run dev        # http://localhost:5173 (terbuka ke LAN untuk tes HP)
```

Build produksi:

```bash
npm run build      # output di dist/
npm run preview    # preview build
```

Lint & format:

```bash
npm run lint
npm run format
```

## Struktur Folder

```
src/
├── components/    # TemplateCard, StickerItem, FilterButton, SlotIndicator,
│                  # CountdownOverlay, FlashOverlay, Toast, ThemeToggle, dll.
├── pages/         # Landing, TemplateGallery, CameraSession, Editor, Result
├── hooks/         # useCamera (WebRTC lifecycle), useSound (beep Web Audio),
│                  # useElementSize (ResizeObserver)
├── utils/         # templates (126 frame canvas + generator sistem), stickers
│                  # (ornamen & emoji), canvasRenderer (kompositor), filters,
│                  # export, idb
├── store/         # photoboothStore (zustand + persist)
└── App.jsx        # Router + tema
```

## Catatan Teknis

- **Kamera**: stream dihentikan otomatis (semua track di-stop) saat keluar dari
  halaman sesi — tidak ada lampu kamera nyala atau kebocoran memori.
- **Filter export**: menggunakan `ctx.filter` canvas (Safari 17.4+, Chrome,
  Firefox). Jika tidak didukung, foto tetap diexport tanpa filter.
- **Layout proporsional**: preview dan export memakai jalur kode yang sama —
  apa yang kamu lihat di editor persis dengan yang diunduh.
- Membutuhkan HTTPS atau `localhost` untuk akses kamera (standar browser).

## Deploy

Hosting statis apa pun (Vercel/Netlify/Cloudflare Pages) — `dist/` berisi
semua yang dibutuhkan, tidak perlu konfigurasi rewrite karena memakai
HashRouter.
