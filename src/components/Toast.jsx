import { AnimatePresence, motion } from 'framer-motion';

export function Toast({ toast }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 12, opacity: 0 }}
            className="flex items-center gap-2 rounded-full bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white shadow-xl dark:bg-white dark:text-zinc-900"
            role="status"
          >
            <span
              className={`size-2 shrink-0 rounded-full ${
                toast.type === 'error' ? 'bg-red-400' : 'bg-emerald-400'
              }`}
              aria-hidden
            />
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
