import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { gcd, shuffle, cx } from '../../lib/utils';
import { correct, wrong } from '../../lib/rewards';
import { tone } from '../../lib/sound';
import { fireConfetti } from '../../lib/confetti';
import Formula from '../ui/Formula';
import Button from '../ui/Button';
import { Feedback, Tag } from '../ui/primitives';

const DEFAULT_ROUNDS = [
  {
    name: 'كلوريد الصوديوم (ملح الطعام)',
    pos: { sym: 'Na⁺', q: 1 },
    neg: { sym: 'Cl⁻', q: -1 },
    formula: 'NaCl',
    distractors: ['Na₂Cl', 'NaCl₂', 'Na₂Cl₂'],
    why: 'أيون صوديوم (+1) يتعادل مع أيون كلوريد (−1) بنسبة 1:1 ← NaCl.',
  },
  {
    name: 'كلوريد المغنيسيوم (مثال الكتاب)',
    pos: { sym: 'Mg²⁺', q: 2 },
    neg: { sym: 'Cl⁻', q: -1 },
    formula: 'MgCl₂',
    distractors: ['MgCl', 'Mg₂Cl', 'MgCl₃'],
    why: 'ذرة Mg²⁺ (+2) تحتاج ذرتي Cl⁻ (−1 −1) ليصبح المجموع صفراً ← MgCl₂.',
  },
  {
    name: 'أكسيد الكالسيوم (الجير الحي)',
    pos: { sym: 'Ca²⁺', q: 2 },
    neg: { sym: 'O²⁻', q: -2 },
    formula: 'CaO',
    distractors: ['Ca₂O₂', 'CaO₂', 'Ca₂O'],
    why: '(+2) + (−2) = 0 مباشرة! نكتب أبسط نسبة CaO وليس Ca₂O₂.',
  },
  {
    name: 'أكسيد البوتاسيوم',
    pos: { sym: 'K⁺', q: 1 },
    neg: { sym: 'O²⁻', q: -2 },
    formula: 'K₂O',
    distractors: ['KO', 'KO₂', 'K₂O₂'],
    why: 'نحتاج أيونَي K⁺ (+1 +1) لتعادل أيون أكسيد واحد O²⁻ (−2) ← K₂O.',
  },
  {
    name: 'كلوريد الألمنيوم',
    pos: { sym: 'Al³⁺', q: 3 },
    neg: { sym: 'Cl⁻', q: -1 },
    formula: 'AlCl₃',
    distractors: ['Al₃Cl', 'AlCl', 'Al₂Cl₃'],
    why: 'أيون Al³⁺ (+3) يتعادل مع 3 أيونات Cl⁻ ← الصيغة AlCl₃.',
  },
  {
    name: 'أكسيد الألمنيوم',
    pos: { sym: 'Al³⁺', q: 3 },
    neg: { sym: 'O²⁻', q: -2 },
    formula: 'Al₂O₃',
    distractors: ['AlO', 'Al₃O₂', 'Al₂O₂'],
    why: 'أيونان Al³⁺ (+6) مع 3 أيونات O²⁻ (−6) يحققان التعادل بأبسط نسبة ← Al₂O₃.',
  },
];

/**
 * Charge Puzzle Lab (W1S3):
 * Balance amber (+) and cyan (−) ion tiles to total charge 0 in lowest ratio,
 * then pick the resulting chemical formula.
 */
export default function ChargePuzzleLab({ step, ctx, onDone }) {
  const rounds = step.rounds || DEFAULT_ROUNDS;
  const [rIdx, setRIdx] = useState(0);
  const [nPos, setNPos] = useState(1);
  const [nNeg, setNNeg] = useState(1);
  const [stage, setStage] = useState('balance'); // 'balance' | 'formula' | 'roundDone' | 'allDone'
  const [errs, setErrs] = useState(0);
  const [solvedFirst, setSolvedFirst] = useState(0);
  const [fb, setFb] = useState(null);

  const r = rounds[rIdx];
  const sum = nPos * r.pos.q + nNeg * r.neg.q;
  const isZero = sum === 0;
  const ratioGcd = gcd(nPos, nNeg);

  const formulaChoices = useMemo(
    () => shuffle([r.formula, ...r.distractors]),
    [r]
  );

  // Build charge equation string e.g. (+2) + (−1) + (−1) = 0
  const eqTerms = [
    ...Array.from({ length: nPos }, () => `(+${r.pos.q})`),
    ...Array.from({ length: nNeg }, () => `(−${Math.abs(r.neg.q)})`),
  ].join(' + ');
  const eqString = `${eqTerms} = ${sum > 0 ? `+${sum}` : sum < 0 ? `−${Math.abs(sum)}` : '0'}`;

  const adjust = (kind, delta) => {
    if (stage !== 'balance') return;
    tone('tap');
    setFb(null);
    if (kind === 'pos') setNPos((v) => Math.max(1, Math.min(5, v + delta)));
    else setNNeg((v) => Math.max(1, Math.min(5, v + delta)));
  };

  const checkBalance = () => {
    if (!isZero) {
      setErrs((e) => e + 1);
      wrong();
      setFb({
        tone: 'bad',
        text: `مجموع الشحنات الآن [[${sum > 0 ? `+${sum}` : `−${Math.abs(sum)}`}]] وليس صفراً! أضف أيونات ${
          sum > 0 ? `سالبة [[${r.neg.sym}]]` : `موجبة [[${r.pos.sym}]]`
        }.`,
      });
      return;
    }
    if (ratioGcd > 1) {
      setErrs((e) => e + 1);
      wrong();
      setFb({
        tone: 'warn',
        text: `المجموع صفر، لكن يمكن تبسيط النسبة! قسّم عدد الأيونات على **${ratioGcd}** للحصول على أبسط صيغة.`,
      });
      return;
    }
    tone('ok');
    setStage('formula');
    setFb({
      tone: 'ok',
      text: `⚖️ تعادل مثالي بأبسط نسبة: [[${eqString}]]! الآن اختر الصيغة الكيميائية الصحيحة للمركب:`,
    });
  };

  const pickFormula = (f) => {
    if (f === r.formula) {
      const first = errs === 0;
      if (first) setSolvedFirst((n) => n + 1);
      correct(ctx.key(`cp${rIdx}`), 16, first);
      fireConfetti();
      setStage('roundDone');
      setFb({ tone: 'ok', text: `✓ ممتاز! الصيغة هي [[${r.formula}]]. ${r.why}` });
    } else {
      setErrs((e) => e + 1);
      wrong();
      setFb({
        tone: 'bad',
        text: `انظر لعدد البلاطات التي احتجتها: **${nPos}** من [[${r.pos.sym}]] و**${nNeg}** من [[${r.neg.sym}]] (الرقم 1 لا يُكتب).`,
      });
    }
  };

  const nextRound = () => {
    if (rIdx < rounds.length - 1) {
      setRIdx((i) => i + 1);
      setNPos(1);
      setNNeg(1);
      setStage('balance');
      setErrs(0);
      setFb(null);
    } else {
      setStage('allDone');
      onDone();
    }
  };

  const resetAll = () => {
    setRIdx(0);
    setNPos(1);
    setNNeg(1);
    setStage('balance');
    setErrs(0);
    setSolvedFirst(0);
    setFb(null);
  };

  if (stage === 'allDone') {
    return (
      <div className="space-y-3">
        <Feedback tone="ok" className="text-center">
          <div className="text-[2.2rem] leading-none mb-1">🧩</div>
          <b className="block font-head text-[1.1rem]">أتقنت هندسة الصيغ الأيونية الست!</b>
          <span className="text-ink2 text-[.92rem]">
            حللت {solvedFirst} من {rounds.length} من المحاولة الأولى.
          </span>
        </Feedback>
        <Button variant="ghost" block onClick={resetAll}>
          ↺ تدرّب مرة أخرى (وضع التدريب)
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
        <Tag tone="gold">
          المركب {rIdx + 1} من {rounds.length}: {r.name}
        </Tag>
        <div className="flex gap-2">
          {stage === 'balance' && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setNPos(1);
                setNNeg(1);
                setFb(null);
                tone('tap');
              }}
            >
              <RotateCcw size={14} /> إعادة
            </Button>
          )}
          <Button variant="violet" size="sm" onClick={ctx.openHint}>
            💡 تلميح
          </Button>
        </div>
      </div>

      {/* Live Charge Balance Stage */}
      <div
        className={cx(
          'rounded-[18px] border p-4 mb-3.5 transition-colors',
          isZero && ratioGcd === 1
            ? 'bg-sig-emerald-bg border-sig-emerald-line'
            : 'bg-surface2 border-line-strong'
        )}
      >
        <div className="grid grid-cols-2 gap-3 items-start">
          {/* Positive tiles */}
          <div className="text-center">
            <span className="block text-[.82rem] text-sig-amber-ink font-bold mb-2">الأيونات الموجبة (فلز)</span>
            <div className="flex flex-wrap justify-center gap-2 min-h-[58px]">
              <AnimatePresence initial={false}>
                {Array.from({ length: nPos }).map((_, i) => (
                  <motion.div
                    key={`p-${i}`}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                    className="px-3 py-2 rounded-[12px] bg-sig-amber-bg border-[1.5px] border-sig-amber-line text-sig-amber-ink font-mono font-extrabold text-[1rem]"
                    dir="ltr"
                  >
                    {r.pos.sym}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <div className="flex items-center justify-center gap-2 mt-3" dir="ltr">
              <button
                type="button"
                className="pm3d"
                disabled={stage !== 'balance' || nPos <= 1}
                onClick={() => adjust('pos', -1)}
                aria-label="إنقاص الأيون الموجب"
              >
                −
              </button>
              <span className={cx('cbox', nPos > 1 && 'hi')}>{nPos}</span>
              <button
                type="button"
                className="pm3d"
                disabled={stage !== 'balance' || nPos >= 5}
                onClick={() => adjust('pos', 1)}
                aria-label="زيادة الأيون الموجب"
              >
                +
              </button>
            </div>
          </div>

          {/* Negative tiles */}
          <div className="text-center">
            <span className="block text-[.82rem] text-sig-cyan-ink font-bold mb-2">الأيونات السالبة (لافلز)</span>
            <div className="flex flex-wrap justify-center gap-2 min-h-[58px]">
              <AnimatePresence initial={false}>
                {Array.from({ length: nNeg }).map((_, i) => (
                  <motion.div
                    key={`n-${i}`}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                    className="px-3 py-2 rounded-[12px] bg-sig-cyan-bg border-[1.5px] border-sig-cyan-line text-sig-cyan-ink font-mono font-extrabold text-[1rem]"
                    dir="ltr"
                  >
                    {r.neg.sym}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <div className="flex items-center justify-center gap-2 mt-3" dir="ltr">
              <button
                type="button"
                className="pm3d"
                disabled={stage !== 'balance' || nNeg <= 1}
                onClick={() => adjust('neg', -1)}
                aria-label="إنقاص الأيون السالب"
              >
                −
              </button>
              <span className={cx('cbox', nNeg > 1 && 'hi')}>{nNeg}</span>
              <button
                type="button"
                className="pm3d"
                disabled={stage !== 'balance' || nNeg >= 5}
                onClick={() => adjust('neg', 1)}
                aria-label="زيادة الأيون السالب"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Charge sum readout */}
        <div className="mt-4 pt-3 border-t border-line text-center">
          <Formula variant={isZero ? 'glow' : 'pill'} className="text-[1rem]">
            {eqString}
          </Formula>
          <div className="mt-1.5 text-[.84rem] font-bold">
            {isZero ? (
              <span className="text-sig-emerald-ink">✨ الشحنات متعادلة (المجموع = صفر)</span>
            ) : (
              <span className="text-sig-red-ink">غير متعادل بعد — اجعل المجموع يساوي 0</span>
            )}
          </div>
        </div>
      </div>

      {stage === 'balance' && (
        <Button variant="gold" block onClick={checkBalance}>
          ✓ تحقّق من التعادل
        </Button>
      )}

      {stage === 'formula' && (
        <div className="space-y-2.5">
          <h3 className="font-head font-bold text-[1.02rem] text-center">اختر الصيغة الكيميائية الصحيحة:</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {formulaChoices.map((f) => (
              <Button key={f} variant="ghost" onClick={() => pickFormula(f)}>
                <Formula variant="plain" className="text-[1.15rem]">
                  {f}
                </Formula>
              </Button>
            ))}
          </div>
        </div>
      )}

      {fb && <Feedback tone={fb.tone}>{fb.text}</Feedback>}

      {stage === 'roundDone' && (
        <Button variant="emerald" block className="mt-3" onClick={nextRound}>
          {rIdx < rounds.length - 1 ? 'المركب التالي ◀' : 'إنهاء لغز الشحنات ✓'}
        </Button>
      )}
    </div>
  );
}
