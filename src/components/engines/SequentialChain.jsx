import { useState, useMemo } from 'react';
import { AR_LET, shuffle, cx } from '../../lib/utils';
import { correct, wrong } from '../../lib/rewards';
import { renderRich } from '../ui/RichText';
import Button from '../ui/Button';
import { Feedback, Tag } from '../ui/primitives';

/**
 * Multi-step scaffolded textbook question:
 * - W1S3: Hypothetical elements X(16) & Y(20) → configs → X²⁻, Y²⁺ → YX
 * - W2S6: K₂CO₃ + HNO₃ balancing step-by-step
 */
export default function SequentialChain({ step, ctx, onDone }) {
  const parts = step.parts || [];
  const orders = useMemo(
    () => parts.map((p) => shuffle(p.o.map((_, i) => i))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ctx.sid, ctx.idx]
  );

  const [pIdx, setPIdx] = useState(0);
  const [tries, setTries] = useState(0);
  const [wrongSet, setWrongSet] = useState(() => new Set());
  const [solvedPart, setSolvedPart] = useState(false);
  const [allDone, setAllDone] = useState(false);

  const part = parts[pIdx];
  const order = orders[pIdx] || [];

  const choose = (origIdx) => {
    if (solvedPart || allDone) return;
    const nextTries = tries + 1;
    setTries(nextTries);

    if (origIdx === 0) {
      correct(ctx.key(`p${pIdx}`), 10, nextTries === 1);
      setSolvedPart(true);
      if (pIdx === parts.length - 1) {
        setAllDone(true);
        onDone();
      }
    } else {
      setWrongSet((prev) => new Set(prev).add(origIdx));
      wrong();
    }
  };

  const nextPart = () => {
    setPIdx((i) => i + 1);
    setTries(0);
    setWrongSet(new Set());
    setSolvedPart(false);
  };

  return (
    <div>
      {step.intro && (
        <div className="flex gap-3 items-start p-3.5 rounded-[14px] bg-sig-cyan-bg border border-sig-cyan-line mb-3.5">
          <span className="text-[1.5rem] leading-none shrink-0">📘</span>
          <div className="text-[.95rem] leading-relaxed">{renderRich(step.intro)}</div>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 mb-2">
        <Tag tone="gold">
          الخطوة {pIdx + 1} من {parts.length}
        </Tag>
        {step.hints?.length > 0 && (
          <Button variant="violet" size="sm" onClick={ctx.openHint}>
            💡 تلميح
          </Button>
        )}
      </div>

      <h3 className="font-head font-bold text-[1.06rem] mb-2">{renderRich(part.q)}</h3>

      <div className="grid gap-2.5 my-3">
        {order.map((origIdx, dispIdx) => {
          const isOk = solvedPart && origIdx === 0;
          const isBad = wrongSet.has(origIdx);
          return (
            <button
              key={origIdx}
              type="button"
              disabled={solvedPart || isBad}
              onClick={() => choose(origIdx)}
              className={cx('opt', isOk && 'ok', isBad && 'bad shake')}
            >
              <span className="k">{AR_LET[dispIdx]}</span>
              <span className="flex-1">{renderRich(part.o[origIdx])}</span>
            </button>
          );
        })}
      </div>

      {wrongSet.size > 0 && !solvedPart && (
        <Feedback tone="bad">حاول مرة أخرى! يمكنك استخدام زر 💡 تلميح للمساعدة.</Feedback>
      )}

      {solvedPart && (
        <div className="space-y-2.5">
          <Feedback tone="ok">{part.fb}</Feedback>
          {!allDone ? (
            <Button variant="gold" block onClick={nextPart}>
              الجزء التالي ◀
            </Button>
          ) : (
            <Feedback tone="ok">
              <b>🎉 {renderRich(step.endMsg || 'أحسنت! أتقنت الحل المتسلسل.')}</b>
            </Feedback>
          )}
        </div>
      )}
    </div>
  );
}
