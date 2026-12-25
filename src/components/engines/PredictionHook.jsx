import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { AR_LET, shuffle, cx } from '../../lib/utils';
import { correct, wrong } from '../../lib/rewards';
import { tone } from '../../lib/sound';
import { renderRich } from '../ui/RichText';
import { Feedback, Tag } from '../ui/primitives';

/**
 * Piaget's Cognitive Disequilibrium:
 * - mode "predict" (default): NO PENALTY prediction hook! Any choice reveals the surprising
 *   scientific reality + misconception note, awards curiosity XP, and unlocks Next.
 * - mode "story": Textbook narrative MCQ (e.g., شراكة أشجار الزيتون) with instant feedback.
 */
export default function PredictionHook({ step, ctx, onDone }) {
  const isStory = step.type === 'story' || step.mode === 'story';
  const options = step.options || [];
  const order = useMemo(
    () => (isStory ? shuffle(options.map((_, i) => i)) : options.map((_, i) => i)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ctx.sid, ctx.idx]
  );

  const [picked, setPicked] = useState(null);
  const [wrongSet, setWrongSet] = useState(() => new Set());
  const [tries, setTries] = useState(0);
  const [solved, setSolved] = useState(false);

  const onPick = (origIdx) => {
    if (solved) return;
    if (!isStory) {
      // No-penalty prediction hook
      setPicked(origIdx);
      setSolved(true);
      correct(ctx.key('pred'), 10, true);
      onDone();
      return;
    }

    // Story MCQ (option 0 is correct)
    const nextTries = tries + 1;
    setTries(nextTries);
    if (origIdx === 0) {
      setPicked(origIdx);
      setSolved(true);
      correct(ctx.key('story'), 12, nextTries === 1);
      onDone();
    } else {
      setWrongSet((prev) => new Set(prev).add(origIdx));
      wrong();
    }
  };

  return (
    <div>
      {/* Scenario banner */}
      {step.visual && (
        <div className="rounded-[16px] bg-surface2 border border-line p-4 mb-3.5 text-center">
          <div className="text-[2.1rem] leading-none mb-2">{step.visual.icon}</div>
          <p className="font-head font-bold text-[1.02rem]">{renderRich(step.visual.caption)}</p>
        </div>
      )}

      {step.scenario && (
        <div className="p-4 rounded-[16px] bg-sig-amber-bg border border-sig-amber-line mb-3.5 text-[.96rem] leading-relaxed">
          <div className="mb-1.5">
            <Tag tone="gold">{isStory ? '📖 من الكتاب المدرسي' : '🔮 توقّع قبل التجربة (بلا عقوبة)'}</Tag>
          </div>
          <div>{renderRich(step.scenario)}</div>
        </div>
      )}

      <h3 className="font-head font-bold text-[1.06rem] mb-2.5">{renderRich(step.question)}</h3>

      <div className="grid gap-2.5 my-3">
        {order.map((origIdx, dispIdx) => {
          const isPicked = picked === origIdx;
          const isRight = solved && (isStory ? origIdx === 0 : origIdx === step.correctIndex);
          const isBad = wrongSet.has(origIdx);
          return (
            <motion.button
              key={origIdx}
              type="button"
              disabled={solved || isBad}
              onClick={() => {
                tone('tap');
                onPick(origIdx);
              }}
              className={cx(
                'opt',
                isRight && 'ok',
                !isStory && isPicked && !isRight && 'sel',
                isBad && 'bad shake'
              )}
              whileTap={{ scale: 0.99 }}
            >
              <span className="k">{AR_LET[dispIdx]}</span>
              <span className="flex-1">{renderRich(options[origIdx])}</span>
            </motion.button>
          );
        })}
      </div>

      {isStory && wrongSet.size > 0 && !solved && (
        <Feedback tone="bad">فكّر في طريقة تشارُك المزارعين دون أن يتنازل أحد عن أرضه بالكامل، وحاول مجدداً!</Feedback>
      )}

      {solved && (
        <div className="space-y-2.5">
          <Feedback tone="ok">
            {!isStory && typeof step.correctIndex === 'number' && (
              <b className="block mb-1">
                {picked === step.correctIndex
                  ? '🎯 توقّعك أصاب الحقيقة العلمية!'
                  : '🤯 مفاجأة علمية! هذا التوقّع شائع جداً — إليك التفسير:'}
              </b>
            )}
            {renderRich(step.reveal)}
          </Feedback>

          {step.misconception && (
            <Feedback tone="warn">
              <b className="block mb-0.5">⚠️ تنبيه لمفهوم شائع خاطئ:</b>
              {renderRich(step.misconception)}
            </Feedback>
          )}
        </div>
      )}
    </div>
  );
}
