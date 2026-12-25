import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/** Modal — dim + blur backdrop, card box (max 460px). Esc / backdrop click closes. */
export default function Modal({ open, onClose, children, labelledBy, maxWidth = 460, dismissable = true }) {
  useEffect(() => {
    if (!open || !dismissable) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, dismissable]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[rgba(5,9,20,.68)] backdrop-blur-[4px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => dismissable && e.target === e.currentTarget && onClose?.()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            className="w-full bg-surface border border-line-strong rounded-[22px] p-[22px] shadow-card max-h-[90vh] overflow-y-auto"
            style={{ maxWidth }}
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
