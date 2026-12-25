import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { shuffle, cx } from '../../lib/utils';
import { correct, wrong } from '../../lib/rewards';
import { renderRich } from '../ui/RichText';
import Button from '../ui/Button';
import { Feedback, Tag } from '../ui/primitives';

const CAT_STYLES = [
  'bg-sig-amber-bg border-sig-amber-line border-b-sig-amber-dark text-sig-amber-ink',
  'bg-sig-cyan-bg border-sig-cyan-line border-b-sig-cyan-dark text-sig-cyan-ink',
  'bg-sig-emerald-bg border-sig-emerald-line border-b-sig-emerald-dark text-sig-emerald-ink',
  'bg-sig-violet-bg border-sig-violet-line border-b-sig-violet-dark text-sig-violet-ink',
];

/**
 * Rapid 2-category or 4-category classifier:
 * - W1S4: 8 formulas → Ionic vs Covalent
 * - W2S8: 6 reactions → 4 reaction indicator categories
 */
export default function QuickClassifier({ step, ctx, onDone }) {
  const categories = step.categories || [];
  const [run, setRun] = useState(0);
  const items = useMemo(
    () => shuffle((step.items || []).map((it, origIdx) => ({ ...it, origIdx }))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ctx.sid, ctx.idx, run]
  );

  const [pos, setPos] = useState(0);
  const [tries, setTries] = useState(0);
  const [firstRight, setFirstRight] = useState(0);
  const [fb, setFb] = useState(null);
  const [locked, setLocked] = useState(false);
  const [badCat, setBadCat] = useState(null);
  const [done, setDone] = useState(false);

  const cur = items[pos];

  const choose = (catId) => {
    if (locked || done || !cur) return;
    const nextTries = tries + 1;
    setTries(nextTries);

    if (cur.cat === catId) {
      const first = nextTries === 1;
      if (first) setFirstRight((n) => n + 1);
      correct(ctx.key(`qc${cur.origIdx}`), 8, first);
      setLocked(true);
      setFb({ tone: 'ok', text: cur.fb });
    } else {
      setBadCat(catId);
      setTimeout(() => setBadCat(null), 380);
      wrong();
      setFb({ tone: 'bad', text: cur.wrongFb || 'ليست هذه الفئة — راقب نوع العناصر أو الدلالة المميزة وجرّب ثانية.' });
    }
  };

  const advance = () => {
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
    setFirstRight(0);
    setFb(null);
    setLocked(false);
    setDone(false);
  };

  if (done) {
    return (
      <div className="space-y-3">
        <Feedback tone="ok" className="text-center">
          <div className="text-[2.1rem] leading-none mb-1">⚡</div>
          <b className="block font-head text-[1.08rem]">أنهيت المصنّف السريع!</b>
          <span className="text-ink2 text-[.92rem]">
            دقة المحاولة الأولى: {firstRight} من {items.length} ({Math.round((firstRight / items.length) * 100)}%).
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
          {pos + 1} / {items.length}
        </Tag>
        <span className="text-ink2 text-[.84rem] font-semibold">
          من المحاولة الأولى: <b className="text-sig-emerald-ink tabular-nums">{firstRight}</b>
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${run}-${pos}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="rounded-[18px] bg-surface2 border-[1.5px] border-line-strong p-5 text-center my-3"
        >
          <div className="text-[1.4rem] font-head font-extrabold">{renderRich(cur.prompt)}</div>
          {cur.sub && <p className="text-ink2 text-[.88rem] mt-1.5">{renderRich(cur.sub)}</p>}
        </motion.div>
      </AnimatePresence>

      <div className={cx('grid gap-2.5 my-3', categories.length > 2 ? 'grid-cols-2' : 'grid-cols-2')}>
        {categories.map((c, ci) => (
          <button
            key={c.id}
            type="button"
            disabled={locked}
            onClick={() => choose(c.id)}
            className={cx(
              'p-3.5 rounded-[14px] border-[1.5px] border-b-4 text-center font-head font-extrabold transition-all',
              'enabled:active:translate-y-[2px] enabled:active:border-b-2',
              CAT_STYLES[ci % CAT_STYLES.length],
              locked && cur.cat === c.id && 'ring-2 ring-sig-emerald',
              badCat === c.id && 'shake'
            )}
          >
            {c.icon && <span className="block text-[1.35rem] mb-0.5">{c.icon}</span>}
            <span className="block text-[.96rem]">{c.label}</span>
          </button>
        ))}
      </div>

      {fb && <Feedback tone={fb.tone}>{fb.text}</Feedback>}

      {locked && (
        <Button variant="gold" block className="mt-3" onClick={advance}>
          {pos < items.length - 1 ? 'التالي ◀' : 'إنهاء التصنيف ✓'}
        </Button>
      )}
    </div>
  );
}
