import { AnimatePresence, motion } from 'framer-motion';
import { useToastStore } from '../../store/useToastStore';

const KIND = {
  xp: 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#1E1302]',
  badge: 'bg-gradient-to-b from-violet-400 to-violet-600 text-white',
  practice: 'bg-sig-emerald-bg text-sig-emerald-ink border-[1.5px] border-sig-emerald',
  info: 'bg-sig-cyan-bg text-sig-cyan-ink border-[1.5px] border-sig-cyan-line',
};

/** Top-center toast stack (XP / badge / practice-mode). */
export default function ToastHost() {
  const toasts = useToastStore((s) => s.toasts);
  return (
    <div
      className="fixed top-[74px] inset-x-0 z-[300] flex flex-col items-center gap-2 pointer-events-none px-3"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className={`px-[18px] py-[9px] rounded-full font-head font-extrabold text-[.9rem] shadow-[0_10px_26px_rgba(0,0,0,.35)] whitespace-nowrap tabular-nums ${KIND[t.kind] || KIND.info}`}
          >
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
