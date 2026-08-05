import { AnimatePresence, motion } from 'framer-motion';

export function FlashOverlay({ flashKey }) {
  return (
    <AnimatePresence>
      <motion.div
        key={flashKey}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 0] }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4, times: [0, 0.35, 1] }}
        className="pointer-events-none absolute inset-0 z-10 rounded-2xl bg-white"
        aria-hidden
      />
    </AnimatePresence>
  );
}
