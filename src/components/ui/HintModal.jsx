import { useState, useEffect } from 'react';
import Modal from './Modal';
import Button from './Button';
import { renderRich } from './RichText';
import { tone } from '../../lib/sound';

/**
 * 2-level progressive hint (Vygotsky scaffolding).
 * `onReveal(level)` fires every time a NEW level is revealed (used to count hints).
 */
export default function HintModal({ open, onClose, hints = [], onReveal }) {
  const [level, setLevel] = useState(0);

  useEffect(() => {
    if (open && level === 0 && hints.length) {
      setLevel(1);
      onReveal?.(1);
      tone('tap');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    setLevel(0);
  }, [hints]);

  const more = level < hints.length;
  const next = () => {
    const l = level + 1;
    setLevel(l);
    onReveal?.(l);
    tone('tap');
  };

  return (
    <Modal open={open} onClose={onClose} labelledBy="hint-title">
      <h3 id="hint-title" className="font-head font-bold text-[1.08rem] text-sig-violet-ink mb-2">
        💡 تلميح (المستوى {level || 1} من {hints.length})
      </h3>
      <div className="space-y-2 mb-4">
        {hints.slice(0, Math.max(level, 1)).map((h, i) => (
          <p
            key={i}
            className={
              i === level - 1
                ? 'p-3 rounded-[12px] bg-sig-violet-bg border border-sig-violet-line'
                : 'text-ink2 text-[.9rem]'
            }
          >
            {renderRich(h)}
          </p>
        ))}
      </div>
      <div className="flex gap-2.5 flex-wrap">
        {more && (
          <Button variant="ghost" className="flex-1" onClick={next}>
            تلميح أوضح
          </Button>
        )}
        <Button variant="violet" className="flex-1" onClick={onClose}>
          فهمت، سأجرّب
        </Button>
      </div>
    </Modal>
  );
}
