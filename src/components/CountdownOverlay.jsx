import { AnimatePresence, motion } from 'framer-motion';

export function CountdownOverlay({ value }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center" aria-hidden>
      <AnimatePresence mode="popLayout">
        {value > 0 && (
          <motion.span
            key={value}
            initial={{ scale: 2.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            className="font-condensed grid size-36 place-items-center rounded-full bg-black/40 text-[6.5rem] leading-none text-white backdrop-blur-[2px] sm:size-44 sm:text-[8rem]"
            style={{
              boxShadow: '0 0 60px rgba(236,72,153,0.4), inset 0 0 26px rgba(255,255,255,0.07)',
            }}
          >
            {value}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
