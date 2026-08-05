import { motion } from 'framer-motion';

export function SlotIndicator({ count, taken, active }) {
  return (
    <div
      className="flex items-center justify-center gap-3"
      aria-label={`${taken} dari ${count} foto terambil`}
    >
      {Array.from({ length: count }, (_, i) => {
        const filled = i < taken;
        const isActive = i === active;
        return (
          <motion.span
            key={i}
            animate={
              isActive
                ? { scale: [1, 1.25, 1], opacity: [0.6, 1, 0.6] }
                : { scale: 1, opacity: filled ? 1 : 0.5 }
            }
            transition={isActive ? { repeat: Infinity, duration: 1.1 } : { duration: 0.2 }}
            className={`size-3.5 rounded-full border-2 ${
              filled
                ? 'border-pink-500 bg-pink-500'
                : 'border-zinc-400 bg-transparent dark:border-zinc-600'
            }`}
          />
        );
      })}
    </div>
  );
}
