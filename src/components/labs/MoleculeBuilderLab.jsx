import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { shuffle, cx, electronsAr, pairsAr } from '../../lib/utils';
import { correct, wrong } from '../../lib/rewards';
import { tone } from '../../lib/sound';
import { fireConfetti } from '../../lib/confetti';
import Formula from '../ui/Formula';
import { renderRich } from '../ui/RichText';
import Button from '../ui/Button';
import { Feedback, Tag } from '../ui/primitives';

/**
 * 5 Curriculum Molecules for World 1 Session 4:
 *   H₂, O₂, H₂O, NH₃, CH₄
 * CRITICAL PEDAGOGICAL REQUIREMENT:
 *   In Dot mode ("تمثيل بالنقاط"), cyan non-bonding LONE PAIRS MUST be rendered
 *   for O₂ (2 lone pairs on each O), H₂O (2 lone pairs on O), and NH₃ (1 lone pair on N)
 *   with a clear legend so students count all 8 valence electrons around the central atom!
 */
const MOLECULES = [
  {
    id: 'H2',
    formula: 'H₂',
    name: 'جزيء الهيدروجين',
    needPrompt: 'كم إلكتروناً تحتاج كل ذرة هيدروجين [[H]] لتصل إلى الاستقرار (2 إلكترون مثل He)؟',
    needAns: 1,
    needOpts: [1, 2, 3, 4],
    totalPairs: 1,
    centralOctet: 2,
    centralLabel: 'كل ذرة H',
    sharedElectronsCentral: 2,
    loneElectronsCentral: 0,
    bondQ: 'ما نوع وعدد الروابط التساهمية في جزيء الهيدروجين [[H₂]]؟',
    bondOpts: ['رابطة تساهمية أحادية واحدة (H–H)', 'رابطة تساهمية ثنائية (H=H)', 'رابطتان أحاديتان', 'رابطة أيونية'],
    bondFb: 'تتشارك الذرتان زوجاً واحداً من الإلكترونات ← رابطة تساهمية أحادية [[H–H]].',
  },
  {
    id: 'O2',
    formula: 'O₂',
    name: 'جزيء الأكسجين',
    needPrompt: 'ذرة الأكسجين [[O (2,6)]] لديها 6 إلكترونات تكافؤ. كم إلكتروناً تحتاج لتكمل الثمانية؟',
    needAns: 2,
    needOpts: [1, 2, 3, 4],
    totalPairs: 2,
    centralOctet: 8,
    centralLabel: 'كل ذرة O',
    sharedElectronsCentral: 4,
    loneElectronsCentral: 4,
    bondQ: 'ما نوع الرابطة التساهمية بين ذرتي الأكسجين في [[O₂]]؟',
    bondOpts: ['رابطة تساهمية ثنائية (O=O)', 'رابطة تساهمية أحادية (O–O)', 'رابطة ثلاثية', 'رابطة أيونية'],
    bondFb: 'تتشارك الذرتان زوجين (4 إلكترونات) ← رابطة ثنائية [[O=O]]، ولكل ذرة زوجان حران سماويان ليكون المجموع 8!',
  },
  {
    id: 'H2O',
    formula: 'H₂O',
    name: 'جزيء الماء',
    needPrompt: 'ذرة الأكسجين المركزية [[O (2,6)]] كم إلكتروناً تحتاج لتكمل الثمانية؟',
    needAns: 2,
    needOpts: [1, 2, 3, 4],
    totalPairs: 2,
    centralOctet: 8,
    centralLabel: 'ذرة O المركزية',
    sharedElectronsCentral: 4,
    loneElectronsCentral: 4,
    bondQ: 'كم عدد الروابط التساهمية الأحادية في جزيء الماء [[H₂O]]؟',
    bondOpts: ['رابطتان تساهميتان أحاديتان (H–O–H)', 'رابطة واحدة فقط', '3 روابط أحادية', 'رابطة ثنائية واحدة'],
    bondFb: 'تكوّن ذرة O رابطتين أحاديتين مع ذرتي H (4 إلكترونات مشتركة) + زوجين حرّين سماويين (4 إلكترونات) = 8 إلكترونات حول O!',
  },
  {
    id: 'NH3',
    formula: 'NH₃',
    name: 'جزيء الأمونيا',
    needPrompt: 'ذرة النيتروجين المركزية [[N (2,5)]] لديها 5 إلكترونات تكافؤ. كم إلكتروناً تحتاج؟',
    needAns: 3,
    needOpts: [1, 2, 3, 4],
    totalPairs: 3,
    centralOctet: 8,
    centralLabel: 'ذرة N المركزية',
    sharedElectronsCentral: 6,
    loneElectronsCentral: 2,
    bondQ: 'كم عدد الروابط التساهمية الأحادية في جزيء الأمونيا [[NH₃]]؟',
    bondOpts: ['3 روابط تساهمية أحادية', 'رابطتان أحاديتان', '4 روابط أحادية', 'رابطة ثلاثية'],
    bondFb: 'تكوّن ذرة N ثلاث روابط أحادية مع 3 ذرات H (6 إلكترونات مشتركة) + زوج حر سماوي واحد (2e⁻) = 8 إلكترونات حول N!',
  },
  {
    id: 'CH4',
    formula: 'CH₄',
    name: 'جزيء الميثان',
    needPrompt: 'ذرة الكربون المركزية [[C (2,4)]] لديها 4 إلكترونات تكافؤ. كم إلكتروناً تحتاج لتستقر؟',
    needAns: 4,
    needOpts: [1, 2, 3, 4],
    totalPairs: 4,
    centralOctet: 8,
    centralLabel: 'ذرة C المركزية',
    sharedElectronsCentral: 8,
    loneElectronsCentral: 0,
    bondQ: 'كم عدد الروابط التساهمية الأحادية في جزيء الميثان [[CH₄]]؟',
    bondOpts: ['4 روابط تساهمية أحادية', 'رابطتان أحاديتان', '3 روابط أحادية', 'رابطة واحدة'],
    bondFb: 'تتشارك ذرة C مع 4 ذرات H بأربعة أزواج مشتركة (8 إلكترونات حول C و2 حول كل H) دون أزواج حرة.',
  },
];

/** Renders a dot-pair or covalent bond line */
function SharedPair({ x, y, vertical = true, viewMode }) {
  if (viewMode === 'line') {
    return vertical ? (
      <line x1={x - 16} y1={y} x2={x + 16} y2={y} stroke="#FCD34D" strokeWidth="4.2" strokeLinecap="round" />
    ) : (
      <line x1={x} y1={y - 16} x2={x} y2={y + 16} stroke="#FCD34D" strokeWidth="4.2" strokeLinecap="round" />
    );
  }
  return (
    <motion.g initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 20 }}>
      {vertical ? (
        <>
          <circle cx={x} cy={y - 7} r="5.3" fill="#FCD34D" stroke="#1E1302" strokeWidth="1" />
          <circle cx={x} cy={y + 7} r="5.3" fill="#FCD34D" stroke="#1E1302" strokeWidth="1" />
        </>
      ) : (
        <>
          <circle cx={x - 7} cy={y} r="5.3" fill="#FCD34D" stroke="#1E1302" strokeWidth="1" />
          <circle cx={x + 7} cy={y} r="5.3" fill="#FCD34D" stroke="#1E1302" strokeWidth="1" />
        </>
      )}
    </motion.g>
  );
}

/** Non-bonding cyan lone pair — MUST show in Dot mode */
function LonePair({ x, y, horizontal = true }) {
  return (
    <g>
      <rect
        x={horizontal ? x - 16 : x - 9}
        y={horizontal ? y - 9 : y - 16}
        width={horizontal ? 32 : 18}
        height={horizontal ? 18 : 32}
        rx="9"
        fill="rgba(56,189,248,.16)"
        stroke="#38BDF8"
        strokeWidth="1.2"
      />
      {horizontal ? (
        <>
          <circle cx={x - 7} cy={y} r="4.8" fill="#38BDF8" />
          <circle cx={x + 7} cy={y} r="4.8" fill="#38BDF8" />
        </>
      ) : (
        <>
          <circle cx={x} cy={y - 7} r="4.8" fill="#38BDF8" />
          <circle cx={x} cy={y + 7} r="4.8" fill="#38BDF8" />
        </>
      )}
    </g>
  );
}

function AtomNode({ x, y, sym, central = false }) {
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r={central ? 24 : 20}
        fill={central ? 'var(--amber-bg)' : 'var(--cyan-bg)'}
        stroke={central ? '#F59E0B' : '#38BDF8'}
        strokeWidth="2.2"
      />
      <text
        x={x}
        y={y + 6}
        textAnchor="middle"
        fontFamily="JetBrains Mono,monospace"
        fontSize={central ? 17 : 15}
        fontWeight="800"
        fill="var(--ink)"
      >
        {sym}
      </text>
    </g>
  );
}

function MoleculeSVG({ mol, sharedCount, viewMode }) {
  const showDots = viewMode === 'dot';
  const complete = sharedCount >= mol.totalPairs;

  if (mol.id === 'H2') {
    const gap = sharedCount > 0 ? 52 : 82;
    return (
      <svg viewBox="0 0 420 190" className="w-full max-w-[420px] mx-auto h-auto" role="img" aria-label="جزيء الهيدروجين">
        <AtomNode x={210 - gap} y={95} sym="H" />
        <AtomNode x={210 + gap} y={95} sym="H" />
        {sharedCount >= 1 && <SharedPair x={210} y={95} vertical viewMode={viewMode} />}
        {sharedCount === 0 && (
          <>
            <circle cx={210 - gap + 28} cy={95} r="5" fill="#FCD34D" />
            <circle cx={210 + gap - 28} cy={95} r="5" fill="#FCD34D" />
          </>
        )}
      </svg>
    );
  }

  if (mol.id === 'O2') {
    const gap = sharedCount > 0 ? 58 : 88;
    return (
      <svg viewBox="0 0 420 200" className="w-full max-w-[420px] mx-auto h-auto" role="img" aria-label="جزيء الأكسجين مع الأزواج الحرة">
        <AtomNode x={210 - gap} y={100} sym="O" central />
        <AtomNode x={210 + gap} y={100} sym="O" central />
        {/* Cyan lone pairs on both O atoms in Dot mode */}
        {showDots && (
          <>
            <LonePair x={210 - gap - 36} y={80} horizontal={false} />
            <LonePair x={210 - gap - 36} y={120} horizontal={false} />
            <LonePair x={210 + gap + 36} y={80} horizontal={false} />
            <LonePair x={210 + gap + 36} y={120} horizontal={false} />
          </>
        )}
        {/* Shared pairs (double bond!) */}
        {sharedCount >= 1 && <SharedPair x={210} y={82} vertical={viewMode === 'line'} viewMode={viewMode} />}
        {sharedCount >= 2 && <SharedPair x={210} y={118} vertical={viewMode === 'line'} viewMode={viewMode} />}
        {!complete && (
          <text x="210" y="182" textAnchor="middle" fontFamily="Cairo" fontSize="12" fill="var(--ink2)">
            الأزواج المشتركة: {sharedCount} من 2
          </text>
        )}
      </svg>
    );
  }

  if (mol.id === 'H2O') {
    return (
      <svg viewBox="0 0 420 210" className="w-full max-w-[420px] mx-auto h-auto" role="img" aria-label="جزيء الماء مع زوجين حرين">
        <AtomNode x={210} y={112} sym="O" central />
        <AtomNode x={102} y={112} sym="H" />
        <AtomNode x={318} y={112} sym="H" />
        {/* Two cyan lone pairs on O (top & bottom) in Dot mode */}
        {showDots && (
          <>
            <LonePair x={210} y={66} horizontal />
            <LonePair x={210} y={158} horizontal />
          </>
        )}
        {sharedCount >= 1 && <SharedPair x={156} y={112} vertical viewMode={viewMode} />}
        {sharedCount >= 2 && <SharedPair x={264} y={112} vertical viewMode={viewMode} />}
      </svg>
    );
  }

  if (mol.id === 'NH3') {
    return (
      <svg viewBox="0 0 420 220" className="w-full max-w-[420px] mx-auto h-auto" role="img" aria-label="جزيء الأمونيا مع زوج حر واحد">
        <AtomNode x={210} y={108} sym="N" central />
        <AtomNode x={104} y={108} sym="H" />
        <AtomNode x={316} y={108} sym="H" />
        <AtomNode x={210} y={190} sym="H" />
        {/* One cyan lone pair on top of N in Dot mode */}
        {showDots && <LonePair x={210} y={62} horizontal />}
        {sharedCount >= 1 && <SharedPair x={157} y={108} vertical viewMode={viewMode} />}
        {sharedCount >= 2 && <SharedPair x={263} y={108} vertical viewMode={viewMode} />}
        {sharedCount >= 3 && <SharedPair x={210} y={151} vertical={false} viewMode={viewMode} />}
      </svg>
    );
  }

  // CH4
  return (
    <svg viewBox="0 0 420 230" className="w-full max-w-[420px] mx-auto h-auto" role="img" aria-label="جزيء الميثان">
      <AtomNode x={210} y={115} sym="C" central />
      <AtomNode x={104} y={115} sym="H" />
      <AtomNode x={316} y={115} sym="H" />
      <AtomNode x={210} y={32} sym="H" />
      <AtomNode x={210} y={198} sym="H" />
      {sharedCount >= 1 && <SharedPair x={157} y={115} vertical viewMode={viewMode} />}
      {sharedCount >= 2 && <SharedPair x={263} y={115} vertical viewMode={viewMode} />}
      {sharedCount >= 3 && <SharedPair x={210} y={73} vertical={false} viewMode={viewMode} />}
      {sharedCount >= 4 && <SharedPair x={210} y={157} vertical={false} viewMode={viewMode} />}
    </svg>
  );
}

export default function MoleculeBuilderLab({ ctx, onDone }) {
  const [mIdx, setMIdx] = useState(0);
  const [stage, setStage] = useState('need'); // 'need' | 'share' | 'bondQ' | 'roundDone' | 'allDone'
  const [shared, setShared] = useState(0);
  const [viewMode, setViewMode] = useState('dot'); // 'dot' | 'line'
  const [errs, setErrs] = useState(0);
  const [solvedFirst, setSolvedFirst] = useState(0);
  const [fb, setFb] = useState(null);

  const mol = MOLECULES[mIdx];
  const bondOrder = useMemo(() => shuffle(mol.bondOpts.map((_, i) => i)), [mol]);

  const answerNeed = (val) => {
    if (val === mol.needAns) {
      tone('ok');
      setStage('share');
      setFb({
        tone: 'ok',
        text: `صحيح! تحتاج ${electronsAr(mol.needAns)}. اضغط زر المشاركة لتكوين ${pairsAr(mol.totalPairs)}.`,
      });
    } else {
      setErrs((e) => e + 1);
      wrong();
      setFb({ tone: 'bad', text: 'احسب كم ينقص الغلاف الأخير ليصل إلى الاستقرار (2 للهيدروجين، و8 لبقية الذرات).' });
    }
  };

  const shareOne = () => {
    const next = shared + 1;
    setShared(next);
    tone('pop');
    if (next >= mol.totalPairs) {
      setStage('bondQ');
      setViewMode('dot');
      setFb({
        tone: 'ok',
        text: `✨ اكتملت المشاركة! جرّب التبديل بين **النقاط** و**الخطوط** وتأكّد من عدد الإلكترونات حول ${mol.centralLabel}، ثم أجب عن السؤال بالأسفل.`,
      });
    }
  };

  const answerBond = (origIdx) => {
    if (origIdx === 0) {
      const first = errs === 0;
      if (first) setSolvedFirst((n) => n + 1);
      correct(ctx.key(`mol${mIdx}`), 16, first);
      fireConfetti();
      setStage('roundDone');
      setFb({ tone: 'ok', text: mol.bondFb });
    } else {
      setErrs((e) => e + 1);
      wrong();
      setFb({ tone: 'bad', text: 'عدّ الأزواج الذهبية المشتركة (أو الخطوط) بين الذرات وحاول ثانية!' });
    }
  };

  const nextMol = () => {
    if (mIdx < MOLECULES.length - 1) {
      setMIdx((i) => i + 1);
      setStage('need');
      setShared(0);
      setViewMode('dot');
      setErrs(0);
      setFb(null);
    } else {
      setStage('allDone');
      onDone();
    }
  };

  const resetAll = () => {
    setMIdx(0);
    setStage('need');
    setShared(0);
    setViewMode('dot');
    setErrs(0);
    setSolvedFirst(0);
    setFb(null);
  };

  if (stage === 'allDone') {
    return (
      <div className="space-y-3">
        <Feedback tone="ok" className="text-center">
          <div className="text-[2.2rem] leading-none mb-1">🤝</div>
          <b className="block font-head text-[1.1rem]">بنيت الجزيئات التساهمية الخمسة بنجاح!</b>
          <span className="text-ink2 text-[.92rem]">
            أكملت {solvedFirst} من {MOLECULES.length} دون أي خطأ.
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
          الجزيء {mIdx + 1} من {MOLECULES.length}: {mol.name} <Formula variant="plain">{mol.formula}</Formula>
        </Tag>
        <Button variant="violet" size="sm" onClick={ctx.openHint}>
          💡 تلميح
        </Button>
      </div>

      {/* Molecule SVG stage */}
      <div className="rounded-[18px] bg-surface2 border border-line p-3.5 mb-3">
        {/* Dot vs Line toggle */}
        <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
          <div className="inline-flex rounded-[11px] bg-surface border border-line p-1 gap-1">
            <button
              type="button"
              onClick={() => {
                setViewMode('dot');
                tone('tap');
              }}
              className={cx(
                'px-3 py-1 rounded-[8px] font-head font-bold text-[.82rem] transition-colors',
                viewMode === 'dot' ? 'bg-sig-amber text-[#1E1302]' : 'text-ink2 hover:text-ink'
              )}
            >
              ⚫ تمثيل بالنقاط (لويس)
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('line');
                tone('tap');
              }}
              className={cx(
                'px-3 py-1 rounded-[8px] font-head font-bold text-[.82rem] transition-colors',
                viewMode === 'line' ? 'bg-sig-amber text-[#1E1302]' : 'text-ink2 hover:text-ink'
              )}
            >
              ➖ تمثيل بالخطوط
            </button>
          </div>

          {shared >= mol.totalPairs && (
            <Tag tone="green">
              حول {mol.centralLabel}: {mol.centralOctet} e⁻ ✓
            </Tag>
          )}
        </div>

        <MoleculeSVG mol={mol} sharedCount={shared} viewMode={viewMode} />

        {/* Legend (crucial so students count lone pairs toward octet!) */}
        <div className="flex items-center justify-center gap-4 flex-wrap text-[.8rem] mt-2 pt-2 border-t border-line">
          <span className="inline-flex items-center gap-1.5 text-sig-amber-ink font-semibold">
            <span className="w-3 h-3 rounded-full bg-[#FCD34D] inline-block" />
            زوج مشترك رابط ({shared * 2} e⁻)
          </span>
          {mol.loneElectronsCentral > 0 && (
            <span className="inline-flex items-center gap-1.5 text-sig-cyan-ink font-semibold">
              <span className="w-3 h-3 rounded-full bg-[#38BDF8] inline-block" />
              أزواج حرة غير رابطة ({mol.loneElectronsCentral} e⁻ تُحسب ضمن الثمانية!)
            </span>
          )}
        </div>
      </div>

      {/* Phase A: Ask needed electrons */}
      {stage === 'need' && (
        <div className="space-y-2.5">
          <h3 className="font-head font-bold text-[1.02rem] text-center">{renderRich(mol.needPrompt)}</h3>
          <div className="grid grid-cols-4 gap-2">
            {mol.needOpts.map((n) => (
              <Button key={n} variant="ghost" onClick={() => answerNeed(n)}>
                <span className="font-mono text-[1.15rem]">{n}</span>
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Phase B: Share pairs interactively */}
      {stage === 'share' && (
        <Button variant="gold" block onClick={shareOne}>
          🤝 شارك زوج إلكترونات ({shared} / {mol.totalPairs})
        </Button>
      )}

      {/* Phase C: Bond count/type question */}
      {stage === 'bondQ' && (
        <div className="space-y-2.5">
          <h3 className="font-head font-bold text-[1.02rem]">{renderRich(mol.bondQ)}</h3>
          <div className="grid gap-2">
            {bondOrder.map((origIdx) => (
              <button key={origIdx} type="button" className="opt" onClick={() => answerBond(origIdx)}>
                <span className="flex-1">{mol.bondOpts[origIdx]}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {fb && <Feedback tone={fb.tone}>{fb.text}</Feedback>}

      {stage === 'roundDone' && (
        <Button variant="emerald" block className="mt-3" onClick={nextMol}>
          {mIdx < MOLECULES.length - 1 ? 'الجزيء التالي ◀' : 'إنهاء مختبر الجزيئات ✓'}
        </Button>
      )}
    </div>
  );
}
