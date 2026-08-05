import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const uid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);

export const useStore = create(
  persist(
    (set) => ({
      theme: 'dark',
      muted: false,

      // session
      templateId: 'studio',
      layout: 'strip4',
      photos: [],
      filterId: 'none',
      bgColor: null,
      flip: false,
      stickers: [],

      // history (meta only; full photos live in IndexedDB)
      history: [],

      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setMuted: (muted) => set({ muted }),

      setTemplate: (templateId) => set({ templateId }),
      setLayout: (layout) => set({ layout }),
      setPhotos: (photos) => set({ photos }),
      addPhoto: (dataUrl) => set((s) => ({ photos: [...s.photos, dataUrl] })),
      clearPhotos: () => set({ photos: [] }),
      setFilter: (filterId) => set({ filterId }),
      setBgColor: (bgColor) => set({ bgColor }),
      setFlip: (flip) => set({ flip }),

      setStickers: (stickers) => set({ stickers }),
      addSticker: (sticker) =>
        set((s) => {
          if (sticker.type === 'date' && s.stickers.some((st) => st.type === 'date')) {
            return s;
          }
          return { stickers: [...s.stickers, { ...sticker, id: uid() }] };
        }),
      updateSticker: (id, patch) =>
        set((s) => ({
          stickers: s.stickers.map((st) => (st.id === id ? { ...st, ...patch } : st)),
        })),
      removeSticker: (id) => set((s) => ({ stickers: s.stickers.filter((st) => st.id !== id) })),
      clearStickers: () => set({ stickers: [] }),

      addHistory: (entry) => set((s) => ({ history: [entry, ...s.history].slice(0, 8) })),
      removeHistory: (id) => set((s) => ({ history: s.history.filter((h) => h.id !== id) })),
    }),
    {
      name: 'snapbooth-store',
      partialize: (s) => ({ theme: s.theme, muted: s.muted, history: s.history }),
    }
  )
);
