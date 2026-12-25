import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { shuffle, cx } from '../../lib/utils';
import { correct, wrong } from '../../lib/rewards';
import { renderRich } from '../ui/RichText';
import Button from '../ui/Button';
import { Feedback, Tag } from '../ui/primitives';

/**
 * 2-bin interactive sorting game:
 * e.g. Ionic vs Covalent (W1S2), Chemical vs Physical (W2S5).
 */
export default function SortGame({ step, ctx, onDone }) {
  const bins = step.bins || []; // [{ id, label, hint, tone: 'amber'|'cyan'|'emerald' }]
  const [run, setRun] = useState(0);
  const items = useMemo(
    () => shuffle((step.items || []).map((it, origIdx) => ({ ...it, origIdx }))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ctx.sid, ctx.idx, run]
  );

  const [pos, setPos] = useState(0);
  const [tries, setTries] = useState(0);
  const [firstTryCount, setFirstTryCount] = useState(0);
  const [fb, setFb] = useState(null); // { tone, text }
  const [locked, setLocked] = useState(false);
  const [shakeBin, setShakeBin] = useState(null);
  const [done, setDone] = useState(false);

  const cur = items[pos];

  const pickBin = (binId) => {
    if (locked || done || !cur) return;
    const nextTries = tries + 1;
    setTries(nextTries);

    if (cur.bin === binId) {
      const first = nextTries === 1;
      if (first) setFirstTryCount((c) => c + 1);
      correct(ctx.key(`s${cur.origIdx}`), 10, first);
      setLocked(true);
      setFb({ tone: 'ok', text: cur.fb });
    } else {
      setShakeBin(binId);
      setTimeout(() => setShakeBin(null), 400);
      wrong();
      setFb({ tone: 'bad', text: cur.wrongFb || 'فكّر في نوع العناصر أو هل نتجت مادة جديدة؟ جرّب الفئة الأخرى.' });
    }
  };

  const nextItem = () => {
    if (pos < items.length - 1) {
      setPos((p) => p + 1);
      setTries(0);
      setLocked(false);
      setFb(null);
    } else {
      setDone(true);
      onDone();
    }
  };

  const restart = () => {
    setRun((r) => r + 1);
    setPos(0);
    setTries(0);
    setFirstTryCount(0);
    setFb(null);
    setLocked(false);
    setDone(false);
  };

  if (done) {
    return (
      <div className="space-y-3">
        <Feedback tone="ok" className="text-center">
          <div className="text-[2.1rem] leading-none mb-1">🎯</div>
          <b className="block font-head text-[1.08rem]">أنهيت لعبة الفرز بنجاح!</b>
          <span className="text-ink2 text-[.92rem]">
            صنّفت {firstTryCount} من {items.length} من المحاولة الأولى.
          </span>
        </Feedback>
        <Button variant="ghost" block onClick={restart}>
          ↺ تدرّب مرة أخرى (وضع التدريب)
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-3">
        <Tag tone="gold">
          البطاقة {pos + 1} من {items.length}
        </Tag>
        <div className="flex gap-1 flex-1 max-w-[200px]">
          {items.map((_, i) => (
            <span
              key={i}
              className={cx(
                'flex-1 h-1.5 rounded-full transition-colors',
                i < pos ? 'bg-sig-emerald' : i === pos ? 'bg-sig-amber' : 'bg-elev'
              )}
            />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${run}-${pos}`}
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -8 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className="rounded-[18px] bg-surface2 border-[1.5px] border-line-strong p-6 text-center my-3"
        >
          {cur.icon && <div className="text-[2rem] mb-1.5">{cur.icon}</div>}
          <div className="font-head font-extrabold text-[1.35rem]">{renderRich(cur.label)}</div>
          {cur.sub && <p className="text-ink2 text-[.9rem] mt-1">{renderRich(cur.sub)}</p>}
        </motion.div>
      </AnimatePresence>

      <div className="grid grid-cols-2 gap-3 my-3">
        {bins.map((b, bi) => {
          const isAmber = b.tone === 'amber' || bi === 0;
          return (
            <button
              key={b.id}
              type="button"
              disabled={locked}
              onClick={() => pickBin(b.id)}
              className={cx(
                'p-4 rounded-[16px] border-[1.5px] border-b-4 text-center transition-all',
                'enabled:active:translate-y-[2px] enabled:active:border-b-2',
                isAmber
                  ? 'bg-sig-amber-bg border-sig-amber-line border-b-sig-amber-dark text-sig-amber-ink'
                  : 'bg-sig-cyan-bg border-sig-cyan-line border-b-sig-cyan-dark text-sig-cyan-ink',
                locked && cur.bin === b.id && 'ring-2 ring-sig-emerald',
                shakeBin === b.id && 'shake'
              )}
            >
              <div className="text-[1.45rem] mb-1">{b.icon}</div>
              <b className="block font-head font-extrabold text-[1.02rem]">{b.label}</b>
              {b.sub && <small className="block text-[.78rem] text-ink2 mt-0.5">{b.sub}</small>}
            </button>
          );
        })}
      </div>

      {fb && <Feedback tone={fb.tone}>{fb.text}</Feedback>}

      {locked && (
        <Button variant="gold" block className="mt-3" onClick={nextItem}>
          {pos < items.length - 1 ? 'البطاقة التالية ◀' : 'عرض الملخص ✓'}
        </Button>
      )}
    </div>
  );
}
