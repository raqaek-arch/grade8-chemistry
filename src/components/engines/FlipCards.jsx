import { useState } from 'react';
import { motion } from 'framer-motion';
import { correct } from '../../lib/rewards';
import { tone } from '../../lib/sound';
import { renderRich } from '../ui/RichText';
import { cx } from '../../lib/utils';

/**
 * Mayer's Pre-training: 3D flip cards defining 2–3 key terms before the concept.
 */
export default function FlipCards({ step, ctx, onDone }) {
  const cards = step.cards || [];
  const [flipped, setFlipped] = useState(() => new Set());
  const [shown, setShown] = useState(() => new Set());

  const toggle = (i) => {
    tone('tap');
    setShown((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
    if (!flipped.has(i)) {
      const nextF = new Set(flipped);
      nextF.add(i);
      setFlipped(nextF);
      correct(ctx.key(`c${i}`), 5, true, { noStreak: true });
      if (nextF.size === cards.length) onDone();
    }
  };

  return (
    <div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(235px,1fr))] gap-3.5 my-3.5">
        {cards.map((c, i) => {
          const isBack = shown.has(i);
          const seen = flipped.has(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => toggle(i)}
              className="group relative h-[225px] text-center focus:outline-none"
              style={{ perspective: '1000px' }}
              aria-pressed={isBack}
            >
              <motion.div
                className="relative w-full h-full"
                style={{ transformStyle: 'preserve-3d' }}
                animate={{ rotateY: isBack ? 180 : 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Front */}
                <div
                  className={cx(
                    'absolute inset-0 rounded-[18px] p-4 flex flex-col items-center justify-center',
                    'bg-surface2 border-[1.5px] border-b-4 border-b-edge transition-colors',
                    seen ? 'border-sig-emerald-line' : 'border-line-strong group-hover:border-sig-amber-line'
                  )}
                  style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                >
                  <div className="font-mono text-[2rem] font-extrabold text-sig-amber-ink leading-tight" dir="ltr">
                    {c.icon}
                  </div>
                  <h3 className="font-head font-bold text-[1.08rem] mt-2">{renderRich(c.front)}</h3>
                  <span className="mt-2.5 text-[.76rem] font-bold px-3 py-0.5 rounded-full bg-sig-amber-bg text-sig-amber-ink border border-sig-amber-line">
                    {seen ? '✓ تمت القراءة — اضغط للقلب' : 'اضغط للقلب'}
                  </span>
                </div>

                {/* Back */}
                <div
                  className="absolute inset-0 rounded-[18px] p-4 flex flex-col items-center justify-center bg-sig-emerald-bg border-[1.5px] border-sig-emerald-line border-b-4 border-b-sig-emerald-dark overflow-y-auto"
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                >
                  <h3 className="font-head font-extrabold text-[1rem] text-sig-emerald-ink mb-1.5">
                    {renderRich(c.front)}
                  </h3>
                  <p className="text-[.92rem] leading-relaxed">{renderRich(c.back)}</p>
                </div>
              </motion.div>
            </button>
          );
        })}
      </div>

      <p className="text-center text-ink2 text-[.92rem] mt-2">
        {flipped.size === cards.length
          ? '✓ ممتاز! المفاهيم الأساسية واضحة الآن.'
          : `اقلب البطاقات (${flipped.size} من ${cards.length})`}
      </p>
    </div>
  );
}
