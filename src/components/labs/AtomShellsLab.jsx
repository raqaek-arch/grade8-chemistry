import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { electronsAr, shuffle, cx } from '../../lib/utils';
import { correct, wrong } from '../../lib/rewards';
import { tone } from '../../lib/sound';
import { fireConfetti } from '../../lib/confetti';
import Formula from '../ui/Formula';
import Button from '../ui/Button';
import { Feedback, Tag } from '../ui/primitives';

const DEFAULT_ATOMS = [
  {
    sym: 'Li',
    ar: 'الليثيوم',
    z: 3,
    target: [2, 1],
    metal: true,
    action: 'lose',
    delta: 1,
    ion: 'Li⁺',
    ionConfig: '2',
    distractors: ['Li⁻', 'Li²⁺', 'Li²⁻'],
    note: 'الليثيوم يفقد إلكتروناً واحداً فيستقر بغلاف أول مكتمل بـ 2 إلكترون (مثل الهيليوم He)، ويصبح 3p⁺ > 2e⁻ ← Li⁺.',
  },
  {
    sym: 'O',
    ar: 'الأكسجين',
    z: 8,
    target: [2, 6],
    metal: false,
    action: 'gain',
    delta: 2,
    ion: 'O²⁻',
    ionConfig: '2, 8',
    distractors: ['O²⁺', 'O⁻', 'O⁶⁺'],
    note: 'الأكسجين لديه 6 إلكترونات تكافؤ، فيكتسب إلكترونين ليكمل الثمانية (2,8)، فيصبح 8p⁺ < 10e⁻ ← O²⁻.',
  },
  {
    sym: 'Mg',
    ar: 'المغنيسيوم',
    z: 12,
    target: [2, 8, 2],
    metal: true,
    action: 'lose',
    delta: 2,
    ion: 'Mg²⁺',
    ionConfig: '2, 8',
    distractors: ['Mg²⁻', 'Mg⁺', 'Mg⁶⁻'],
    note: 'المغنيسيوم يفقد إلكترونين أسهل من اكتساب 6، فيصبح لديه 12p⁺ مقابل 10e⁻ ← أيون موجب Mg²⁺.',
  },
  {
    sym: 'Cl',
    ar: 'الكلور',
    z: 17,
    target: [2, 8, 7],
    metal: false,
    action: 'gain',
    delta: 1,
    ion: 'Cl⁻',
    ionConfig: '2, 8, 8',
    distractors: ['Cl⁺', 'Cl⁷⁺', 'Cl²⁻'],
    note: 'الكلور يحتاج إلكتروناً واحداً فقط ليصل إلى 8 في غلافه الأخير، فيصبح 17p⁺ < 18e⁻ ← أيون سالب Cl⁻.',
  },
  {
    sym: 'Al',
    ar: 'الألمنيوم',
    z: 13,
    target: [2, 8, 3],
    metal: true,
    action: 'lose',
    delta: 3,
    ion: 'Al³⁺',
    ionConfig: '2, 8',
    distractors: ['Al³⁻', 'Al⁵⁻', 'Al⁺'],
    note: 'الألمنيوم فلز يفقد 3 إلكترونات ليصل إلى التوزيع المستقر (2,8)، فيصبح 13p⁺ > 10e⁻ ← Al³⁺.',
  },
];

const SHELL_CAPS = [2, 8, 8];
const SHELL_NAMES = ['الغلاف الأول', 'الغلاف الثاني', 'الغلاف الثالث'];
const RADII = [42, 72, 102];

/**
 * Interactive Bohr Shell Lab (W1S2):
 * 1) Fill shells inner-to-outer
 * 2) Choose lose/gain with proper Arabic grammar (إلكتروناً واحداً / إلكترونين / 3 إلكترونات)
 * 3) Choose resulting ion charge
 */
export default function AtomShellsLab({ step, ctx, onDone }) {
  const atoms = step.atoms || DEFAULT_ATOMS;
  const [idx, setIdx] = useState(0);
  const [stage, setStage] = useState('fill'); // 'fill' | 'action' | 'charge' | 'roundDone' | 'allDone'
  const [shells, setShells] = useState([0, 0, 0]);
  const [errs, setErrs] = useState(0);
  const [solvedFirst, setSolvedFirst] = useState(0);
  const [fb, setFb] = useState(null);

  const atom = atoms[idx];
  const placed = shells[0] + shells[1] + shells[2];
  const remaining = atom.z - placed;
  const activeShellIdx = shells[0] < 2 ? 0 : shells[1] < 8 ? 1 : 2;
  const accent = atom.metal ? '#F59E0B' : '#38BDF8';

  // Action choices with proper Arabic grammar
  const actionChoices = useMemo(() => {
    const right = {
      id: 'ok',
      label: `${atom.action === 'lose' ? 'يفقد' : 'يكتسب'} ${electronsAr(atom.delta)}`,
    };
    const oppAction = atom.action === 'lose' ? 'يكتسب' : 'يفقد';
    const altCount = atom.action === 'lose' ? 8 - atom.delta : atom.delta === 1 ? 7 : 6;
    const wrong1 = { id: 'w1', label: `${oppAction} ${electronsAr(atom.delta)}` };
    const wrong2 = { id: 'w2', label: `${oppAction} ${electronsAr(altCount)}` };
    return shuffle([right, wrong1, wrong2]);
  }, [atom]);

  const chargeChoices = useMemo(
    () => shuffle([{ id: 'ok', label: atom.ion }, ...atom.distractors.map((d, i) => ({ id: `w${i}`, label: d }))]),
    [atom]
  );

  const addElectron = (si) => {
    if (stage !== 'fill' || remaining <= 0) return;
    if (si > activeShellIdx) {
      tone('bad');
      setFb({ tone: 'warn', text: `املأ ${SHELL_NAMES[activeShellIdx]} بالكامل أولاً قبل الانتقال للغلاف التالي!` });
      return;
    }
    if (shells[si] >= SHELL_CAPS[si]) {
      tone('bad');
      setFb({ tone: 'warn', text: `${SHELL_NAMES[si]} ممتلئ بسعته القصوى (${SHELL_CAPS[si]} إلكترونات).` });
      return;
    }
    const next = shells.slice();
    next[si] += 1;
    setShells(next);
    setFb(null);
    tone('tap');

    const newTotal = next[0] + next[1] + next[2];
    if (newTotal === atom.z) {
      tone('ok');
      setStage('action');
      setFb({
        tone: 'ok',
        text: `أحسنت! التوزيع الإلكتروني لـ [[${atom.sym}]] هو [[${atom.target.join(', ')}]]. والآن: كيف يستقر؟`,
      });
    }
  };

  const quickFillShell = () => {
    if (stage !== 'fill' || remaining <= 0) return;
    const si = activeShellIdx;
    const space = SHELL_CAPS[si] - shells[si];
    const add = Math.min(space, remaining);
    const next = shells.slice();
    next[si] += add;
    setShells(next);
    setFb(null);
    tone('tap');
    if (next[0] + next[1] + next[2] === atom.z) {
      tone('ok');
      setStage('action');
      setFb({
        tone: 'ok',
        text: `توزيع [[${atom.sym}]] هو [[${atom.target.join(', ')}]]. والآن: هل يفقد أم يكتسب إلكترونات؟`,
      });
    }
  };

  const onAction = (ch) => {
    if (ch.id === 'ok') {
      tone('ok');
      setStage('charge');
      setFb({
        tone: 'ok',
        text: `صحيح! ${atom.ar} ${ch.label} ليصبح توزيعه المستقر [[(${atom.ionConfig})]]. ما رمز الأيون الناتج؟`,
      });
    } else {
      setErrs((e) => e + 1);
      wrong();
      setFb({
        tone: 'bad',
        text: `انظر إلى الغلاف الأخير (${atom.target[atom.target.length - 1]} إلكترون). الذرة تختار الطريق الأقل طاقة (فقد 1–3 أو اكتساب 1–3).`,
      });
    }
  };

  const onCharge = (ch) => {
    if (ch.id === 'ok') {
      const first = errs === 0;
      if (first) setSolvedFirst((n) => n + 1);
      correct(ctx.key(`a${idx}`), 16, first);
      fireConfetti();
      setStage('roundDone');
      setFb({ tone: 'ok', text: atom.note });
    } else {
      setErrs((e) => e + 1);
      wrong();
      const eAfter = atom.action === 'lose' ? atom.z - atom.delta : atom.z + atom.delta;
      setFb({
        tone: 'bad',
        text: `تذكّر! البروتونات الموجبة ثابتة [[${atom.z} p⁺]]، والإلكترونات السالبة صارت [[${eAfter} e⁻]]. أيهما أكثر؟`,
      });
    }
  };

  const nextAtom = () => {
    if (idx < atoms.length - 1) {
      setIdx((i) => i + 1);
      setStage('fill');
      setShells([0, 0, 0]);
      setErrs(0);
      setFb(null);
    } else {
      setStage('allDone');
      onDone();
    }
  };

  const resetAll = () => {
    setIdx(0);
    setStage('fill');
    setShells([0, 0, 0]);
    setErrs(0);
    setSolvedFirst(0);
    setFb(null);
  };

  if (stage === 'allDone') {
    return (
      <div className="space-y-3">
        <Feedback tone="ok" className="text-center">
          <div className="text-[2.2rem] leading-none mb-1">⚡</div>
          <b className="block font-head text-[1.1rem]">أتقنت بناء الأغلفة وتحويل الذرات إلى أيونات!</b>
          <span className="text-ink2 text-[.92rem]">
            أكملت {solvedFirst} من {atoms.length} ذرات دون أخطاء.
          </span>
        </Feedback>
        <Button variant="ghost" block onClick={resetAll}>
          ↺ تدرّب مرة أخرى (وضع التدريب)
        </Button>
      </div>
    );
  }

  // Determine displayed shells (after ion formation on roundDone, show stable ion shells!)
  const shownShells =
    stage === 'roundDone'
      ? atom.ionConfig.split(',').map((s) => Number(s.trim()))
      : shells.slice(0, atom.target.length);

  return (
    <div>
      {/* Header row */}
      <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
        <Tag tone="gold">
          الذرة {idx + 1} من {atoms.length}: {atom.ar} <Formula variant="plain">{`${atom.sym}(${atom.z})`}</Formula>
        </Tag>
        <div className="flex items-center gap-2">
          {stage === 'fill' && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setShells([0, 0, 0]);
                setFb(null);
                tone('tap');
              }}
            >
              <RotateCcw size={14} /> مسح
            </Button>
          )}
          <Button variant="violet" size="sm" onClick={ctx.openHint}>
            💡 تلميح
          </Button>
        </div>
      </div>

      {/* Bohr SVG stage */}
      <div className="rounded-[18px] bg-surface2 border border-line p-3 mb-3.5 text-center">
        <svg viewBox="0 0 320 240" className="w-full max-w-[320px] mx-auto h-auto" role="img" aria-label={`نموذج ذرة ${atom.ar}`}>
          {/* Shells */}
          {atom.target.map((_, si) => {
            const r = RADII[si];
            const count = shownShells[si] || 0;
            const isActive = stage === 'fill' && si === activeShellIdx;
            const isOuter = si === shownShells.length - 1;
            const eColor = stage === 'roundDone' ? '#10B981' : isOuter ? accent : '#94A3B8';
            return (
              <g key={si}>
                <circle
                  cx="160"
                  cy="120"
                  r={r}
                  fill="none"
                  stroke={stage === 'roundDone' ? '#10B981' : isActive ? accent : 'var(--line-strong)'}
                  strokeWidth={isActive ? 2.4 : 1.4}
                  strokeDasharray={isActive ? '6 4' : undefined}
                  opacity={isActive ? 0.95 : 0.55}
                />
                {Array.from({ length: count }).map((_, ei) => {
                  const ang = (ei / Math.max(count, 1)) * Math.PI * 2 - Math.PI / 2;
                  const ex = 160 + r * Math.cos(ang);
                  const ey = 120 + r * Math.sin(ang);
                  return (
                    <motion.circle
                      key={`${si}-${ei}`}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                      cx={ex}
                      cy={ey}
                      r={isOuter ? 6.5 : 5}
                      fill={eColor}
                      stroke="var(--bg)"
                      strokeWidth="1.5"
                    />
                  );
                })}
              </g>
            );
          })}

          {/* Nucleus */}
          <circle
            cx="160"
            cy="120"
            r="24"
            fill={stage === 'roundDone' ? 'var(--emerald-bg)' : atom.metal ? 'var(--amber-bg)' : 'var(--cyan-bg)'}
            stroke={stage === 'roundDone' ? '#10B981' : accent}
            strokeWidth="2.4"
          />
          <text x="160" y="118" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="15" fontWeight="800" fill="var(--ink)">
            {stage === 'roundDone' ? atom.ion : atom.sym}
          </text>
          <text x="160" y="133" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="9.5" fontWeight="700" fill="var(--ink2)">
            {atom.z} p⁺
          </text>
        </svg>

        {/* Live shell counter pills */}
        <div className="flex justify-center gap-2 flex-wrap mt-1" dir="ltr">
          {atom.target.map((_, si) => (
            <span
              key={si}
              className={cx(
                'px-2.5 py-0.5 rounded-[9px] font-mono text-[.82rem] font-bold border tabular-nums',
                si === activeShellIdx && stage === 'fill'
                  ? 'bg-sig-amber-bg border-sig-amber-line text-sig-amber-ink'
                  : 'bg-surface border-line text-ink2'
              )}
            >
              S{si + 1}: {shownShells[si] || 0}/{SHELL_CAPS[si]}
            </span>
          ))}
        </div>
      </div>

      {/* Stage 1: Fill shells */}
      {stage === 'fill' && (
        <div className="space-y-3">
          <p className="text-center text-[.95rem]">
            وزّع <b className="text-sig-amber-ink tabular-nums">{atom.z}</b> إلكترونات من الداخل إلى الخارج (المتبقي:{' '}
            <b className="text-sig-cyan-ink tabular-nums">{remaining}</b>)
          </p>
          <div className="grid grid-cols-3 gap-2">
            {atom.target.map((_, si) => (
              <Button
                key={si}
                variant={si === activeShellIdx ? 'gold' : 'ghost'}
                size="sm"
                onClick={() => addElectron(si)}
                className="flex-col py-2 min-h-[58px]"
              >
                <span className="text-[.82rem]">{SHELL_NAMES[si]}</span>
                <span className="font-mono text-[.8rem] opacity-85" dir="ltr">
                  +1 e⁻ ({shells[si]}/{SHELL_CAPS[si]})
                </span>
              </Button>
            ))}
          </div>
          <Button variant="ghost" size="sm" block onClick={quickFillShell}>
            ⚡ املأ {SHELL_NAMES[activeShellIdx]} بسرعة
          </Button>
        </div>
      )}

      {/* Stage 2: Lose or gain */}
      {stage === 'action' && (
        <div className="space-y-2.5">
          <h3 className="font-head font-bold text-[1.02rem] text-center">
            الخطوة 2: ماذا تفعل ذرة {atom.ar} <Formula>{atom.sym}</Formula> لتصل إلى الاستقرار؟
          </h3>
          <div className="grid gap-2 sm:grid-cols-3">
            {actionChoices.map((ch) => (
              <Button key={ch.id} variant="ghost" onClick={() => onAction(ch)}>
                {ch.label}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Stage 3: Resulting ion charge */}
      {stage === 'charge' && (
        <div className="space-y-2.5">
          <h3 className="font-head font-bold text-[1.02rem] text-center">
            الخطوة 3: اختر رمز وشحنة الأيون الناتج:
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {chargeChoices.map((ch) => (
              <Button key={ch.id} variant="ghost" onClick={() => onCharge(ch)}>
                <Formula variant="plain" className="text-[1.15rem]">
                  {ch.label}
                </Formula>
              </Button>
            ))}
          </div>
        </div>
      )}

      {fb && <Feedback tone={fb.tone}>{fb.text}</Feedback>}

      {stage === 'roundDone' && (
        <Button variant="emerald" block className="mt-3" onClick={nextAtom}>
          {idx < atoms.length - 1 ? 'الذرة التالية ◀' : 'إنهاء مختبر الأغلفة ✓'}
        </Button>
      )}
    </div>
  );
}
