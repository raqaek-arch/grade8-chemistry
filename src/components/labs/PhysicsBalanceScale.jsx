import { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { gcdArr, cx } from '../../lib/utils';
import { correct, wrong } from '../../lib/rewards';
import { tone } from '../../lib/sound';
import { fireConfetti } from '../../lib/confetti';
import Formula from '../ui/Formula';
import Button from '../ui/Button';
import { Feedback, Tag } from '../ui/primitives';

export const EL_META = {
  Ca: { fill: '#F59E0B', stroke: '#FDE68A', txt: '#1E1302', ar: 'الكالسيوم' },
  Na: { fill: '#FB923C', stroke: '#FED7AA', txt: '#1E1302', ar: 'الصوديوم' },
  Zn: { fill: '#94A3B8', stroke: '#E2E8F0', txt: '#0F172A', ar: 'الخارصين' },
  K: { fill: '#A855F7', stroke: '#E9D5FF', txt: '#FFFFFF', ar: 'البوتاسيوم' },
  Al: { fill: '#F59E0B', stroke: '#FDE68A', txt: '#1E1302', ar: 'الألمنيوم' },
  Mg: { fill: '#FBBF24', stroke: '#FEF3C7', txt: '#1E1302', ar: 'المغنيسيوم' },
  O: { fill: '#38BDF8', stroke: '#BAE6FD', txt: '#082F49', ar: 'الأكسجين' },
  H: { fill: '#CBD5E1', stroke: '#F8FAFC', txt: '#0F172A', ar: 'الهيدروجين' },
  N: { fill: '#818CF8', stroke: '#E0E7FF', txt: '#FFFFFF', ar: 'النيتروجين' },
  Cl: { fill: '#2DD4BF', stroke: '#99F6E4', txt: '#042F2E', ar: 'الكلور' },
  C: { fill: '#64748B', stroke: '#CBD5E1', txt: '#FFFFFF', ar: 'الكربون' },
  S: { fill: '#FACC15', stroke: '#FEF08A', txt: '#1E1302', ar: 'الكبريت' },
};

export const elStyle = (sym) => EL_META[sym] || { fill: '#38BDF8', stroke: '#BAE6FD', txt: '#082F49', ar: sym };

function GlowAtoms({ terms, coefs, centerX, baseY }) {
  const balls = [];
  terms.forEach((t, i) => {
    const c = coefs[i];
    for (let rep = 0; rep < c; rep++) {
      Object.entries(t.atoms).forEach(([sym, cnt]) => {
        for (let k = 0; k < cnt; k++) balls.push(sym);
      });
    }
  });
  const total = balls.length;
  const r = total > 18 ? 8.2 : total > 13 ? 9.6 : total > 9 ? 11.4 : 13.8;
  const gap = r * 2 + 3.5;
  const perRow = Math.max(4, Math.min(7, Math.floor(138 / gap)));

  return (
    <g>
      {balls.slice(0, 28).map((sym, idx) => {
        const row = Math.floor(idx / perRow);
        const rowCount = Math.min(perRow, Math.min(total, 28) - row * perRow);
        const col = idx % perRow;
        const x = centerX + (col - (rowCount - 1) / 2) * gap;
        const y = baseY - r - 4 - row * (r * 1.85);
        const st = elStyle(sym);
        return (
          <motion.g
            key={`${idx}-${sym}`}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 22 }}
          >
            <circle cx={x} cy={y} r={r + 2} fill={st.fill} opacity=".18" />
            <circle cx={x} cy={y} r={r} fill={st.fill} stroke={st.stroke} strokeWidth="1.5" />
            <circle cx={x - r * 0.28} cy={y - r * 0.28} r={r * 0.24} fill="rgba(255,255,255,.42)" />
            <text
              x={x}
              y={y + r * 0.34}
              textAnchor="middle"
              fontFamily="JetBrains Mono,monospace"
              fontSize={r > 11 ? 10.5 : 8}
              fontWeight="800"
              fill={st.txt}
            >
              {sym}
            </text>
          </motion.g>
        );
      })}
    </g>
  );
}

/**
 * Reusable Glowing Scale SVG with Framer Motion spring beam tilt.
 * Mirrors hybridScaleSVG in w2_session2_balancing_hybrid.html.
 */
export function GlowingScaleSVG({ eq, coefs, leftCount, rightCount, allBal }) {
  const totalL = Object.values(leftCount).reduce((a, b) => a + b, 0);
  const totalR = Object.values(rightCount).reduce((a, b) => a + b, 0);
  let angle = 0;
  if (!allBal) {
    const diff = totalR - totalL;
    angle = diff === 0 ? -4.5 : Math.max(-11, Math.min(11, diff * 2.8));
  }
  const rad = (angle * Math.PI) / 180;
  const px = 290;
  const py = 68;
  const arm = 152;
  const drop = 86;
  const lx = px - arm * Math.cos(rad);
  const ly = py - arm * Math.sin(rad);
  const rx = px + arm * Math.cos(rad);
  const ry = py + arm * Math.sin(rad);

  const lSum = Object.entries(leftCount)
    .map(([k, v]) => `${k}:${v}`)
    .join(' | ');
  const rSum = Object.entries(rightCount)
    .map(([k, v]) => `${k}:${v}`)
    .join(' | ');
  const bColor = allBal ? 'var(--emerald)' : 'var(--amber)';
  const bBg = allBal ? 'var(--emerald-bg)' : 'var(--amber-bg)';
  const bTxt = allBal ? '✓ متزن' : 'غير متزن';

  const spring = { type: 'spring', stiffness: 120, damping: 9 };

  return (
    <svg viewBox="0 0 580 236" className="w-full max-w-[580px] mx-auto block h-auto" role="img" aria-label="ميزان المعادلة المتوهج">
      {/* Pillar & glowing base */}
      <polygon points="274,198 290,94 306,198" fill="var(--emerald-bg)" stroke={bColor} strokeWidth="2" />
      <rect x="234" y="198" width="112" height="12" rx="6" fill="var(--elev)" stroke={bColor} strokeWidth="1.8" />
      <ellipse cx="290" cy="212" rx="62" ry="4" fill={bColor} opacity=".22" />

      {/* Spring-tilting brass beam */}
      <motion.g
        style={{ originX: '290px', originY: '68px' }}
        animate={{ rotate: angle }}
        transition={spring}
      >
        <line x1={px - arm} y1={py} x2={px + arm} y2={py} stroke="var(--brass-dark)" strokeWidth="8" strokeLinecap="round" />
        <line x1={px - arm} y1={py} x2={px + arm} y2={py} stroke="var(--brass)" strokeWidth="4" strokeLinecap="round" />
        <polygon points="290,46 285,64 295,64" fill={bColor} />
      </motion.g>

      <circle cx={px} cy={py} r="9" fill="var(--surface)" stroke="var(--brass)" strokeWidth="2.5" />
      <circle cx={px} cy={py} r="4" fill={bColor} />

      {/* Top balance pill */}
      <rect x="247" y="10" width="86" height="28" rx="14" fill={bBg} stroke={bColor} strokeWidth="1.6" />
      <text x="290" y="29" textAnchor="middle" fontFamily="Cairo,sans-serif" fontSize="13" fontWeight="800" fill={bColor}>
        {bTxt}
      </text>

      {/* Left Pan: Reactants */}
      <motion.g animate={{ x: lx - (px - arm), y: ly - py }} transition={spring}>
        <line x1={px - arm} y1={py} x2={px - arm - 66} y2={py + drop} stroke="var(--brass)" strokeWidth="1.6" opacity=".8" />
        <line x1={px - arm} y1={py} x2={px - arm + 66} y2={py + drop} stroke="var(--brass)" strokeWidth="1.6" opacity=".8" />
        <GlowAtoms terms={eq.L} coefs={coefs.slice(0, eq.L.length)} centerX={px - arm} baseY={py + drop - 2} />
        <path
          d={`M${px - arm - 76} ${py + drop} L${px - arm + 76} ${py + drop} Q${px - arm + 60} ${py + drop + 18} ${px - arm} ${py + drop + 18} Q${px - arm - 60} ${py + drop + 18} ${px - arm - 76} ${py + drop} Z`}
          fill="var(--pan-fill)"
          stroke="var(--brass)"
          strokeWidth="2"
        />
        <text
          x={px - arm}
          y={py + drop + 12}
          textAnchor="middle"
          fontFamily="JetBrains Mono,monospace"
          fontSize={lSum.length > 16 ? 9 : 10.5}
          fontWeight="700"
          fill="var(--amber-ink)"
          direction="ltr"
        >
          {lSum}
        </text>
        <text x={px - arm} y={py + drop + 38} textAnchor="middle" fontFamily="Cairo,sans-serif" fontSize="12.5" fontWeight="800" fill="var(--ink)">
          المتفاعلات
        </text>
      </motion.g>

      {/* Right Pan: Products */}
      <motion.g animate={{ x: rx - (px + arm), y: ry - py }} transition={spring}>
        <line x1={px + arm} y1={py} x2={px + arm - 66} y2={py + drop} stroke="var(--brass)" strokeWidth="1.6" opacity=".8" />
        <line x1={px + arm} y1={py} x2={px + arm + 66} y2={py + drop} stroke="var(--brass)" strokeWidth="1.6" opacity=".8" />
        <GlowAtoms terms={eq.R} coefs={coefs.slice(eq.L.length)} centerX={px + arm} baseY={py + drop - 2} />
        <path
          d={`M${px + arm - 76} ${py + drop} L${px + arm + 76} ${py + drop} Q${px + arm + 60} ${py + drop + 18} ${px + arm} ${py + drop + 18} Q${px + arm - 60} ${py + drop + 18} ${px + arm - 76} ${py + drop} Z`}
          fill="var(--pan-fill)"
          stroke="var(--brass)"
          strokeWidth="2"
        />
        <text
          x={px + arm}
          y={py + drop + 12}
          textAnchor="middle"
          fontFamily="JetBrains Mono,monospace"
          fontSize={rSum.length > 16 ? 9 : 10.5}
          fontWeight="700"
          fill="var(--emerald-ink)"
          direction="ltr"
        >
          {rSum}
        </text>
        <text x={px + arm} y={py + drop + 38} textAnchor="middle" fontFamily="Cairo,sans-serif" fontSize="12.5" fontWeight="800" fill="var(--ink)">
          النواتج
        </text>
      </motion.g>
    </svg>
  );
}

const PILL_CLS = {
  metal: 'border-sig-amber-line shadow-[0_0_12px_rgba(245,158,11,.12)]',
  gas: 'border-sig-cyan-line shadow-[0_0_12px_rgba(56,189,248,.12)]',
  prod: 'border-sig-emerald-line shadow-[0_0_14px_rgba(16,185,129,.16)]',
};

/**
 * Interactive Physics Balance Scale Lab (W2S6, W2S7, W3S11):
 * - Framer Motion spring-tilting glowing scale
 * - Emerald/Red atom status cards
 * - 3D gold +/- buttons flanking monospace coefficient boxes + locked formula pills
 * - Pedagogical reminder bar + lowest-ratio check + Practice replay
 */
export default function PhysicsBalanceScale({ step, ctx, onDone }) {
  const rounds = step.rounds || [];
  const [rIdx, setRIdx] = useState(0);
  const [coefs, setCoefs] = useState(() =>
    rounds[0] ? Array(rounds[0].L.length + rounds[0].R.length).fill(1) : []
  );
  const [errs, setErrs] = useState(0);
  const [solvedFirst, setSolvedFirst] = useState(0);
  const [solvedRound, setSolvedRound] = useState(false);
  const [allDone, setAllDone] = useState(false);
  const [fb, setFb] = useState(null);

  const eq = rounds[rIdx];

  const countSide = (terms, offset) => {
    const map = {};
    terms.forEach((t, i) => {
      const c = coefs[offset + i] || 1;
      Object.entries(t.atoms).forEach(([sym, cnt]) => {
        map[sym] = (map[sym] || 0) + cnt * c;
      });
    });
    return map;
  };

  const resetRound = (nextIdx = rIdx) => {
    const target = rounds[nextIdx];
    setCoefs(Array(target.L.length + target.R.length).fill(1));
    setErrs(0);
    setSolvedRound(false);
    setFb(null);
  };

  if (allDone) {
    return (
      <div className="space-y-3">
        <Feedback tone="ok" className="text-center">
          <div className="text-[2.2rem] leading-none mb-1">⚗️</div>
          <b className="block font-head text-[1.1rem]">
            أنهيت موازنة {rounds.length === 1 ? 'المعادلة' : `المعادلات (${rounds.length})`} بنجاح!
          </b>
          <span className="text-ink2 text-[.92rem]">
            {solvedFirst} من {rounds.length} دون أي خطأ.
          </span>
        </Feedback>
        <Button
          variant="ghost"
          block
          onClick={() => {
            setRIdx(0);
            setSolvedFirst(0);
            setAllDone(false);
            resetRound(0);
          }}
        >
          ↺ تدرّب مرة أخرى (وضع التدريب)
        </Button>
      </div>
    );
  }

  if (!eq) return null;

  const leftC = countSide(eq.L, 0);
  const rightC = countSide(eq.R, eq.L.length);
  const allEls = [...new Set([...Object.keys(leftC), ...Object.keys(rightC)])];
  const allBal = allEls.every((e) => (leftC[e] || 0) === (rightC[e] || 0));

  const adjust = (k, delta) => {
    if (solvedRound) return;
    setCoefs((prev) => {
      const next = prev.slice();
      next[k] = Math.max(1, Math.min(8, next[k] + delta));
      return next;
    });
    setFb(null);
    tone('tap');
  };

  const check = () => {
    if (!allBal) {
      setErrs((e) => e + 1);
      wrong();
      const unbal = allEls.filter((e) => (leftC[e] || 0) !== (rightC[e] || 0)).join('، ');
      setFb({
        tone: 'bad',
        text: `الميزان غير متزن بعد! الذرات غير المتساوية: [[${unbal}]]. ابدأ بالذرة الأكبر عدداً (غير H وO).`,
      });
      return;
    }
    const g = gcdArr(coefs);
    if (g > 1) {
      setErrs((e) => e + 1);
      wrong();
      setFb({
        tone: 'warn',
        text: `الكفّتان متساويتان، لكن قسّم جميع المعاملات على **${g}** للحصول على أبسط نسبة!`,
      });
      return;
    }
    const first = errs === 0;
    if (first) setSolvedFirst((n) => n + 1);
    correct(ctx.key(`bal${rIdx}`), 18, first);
    fireConfetti();
    setSolvedRound(true);
    setFb({
      tone: 'ok',
      text: `⚖️ ممتاز! المعادلة موزونة بأبسط نسبة: [[${eq.ansStr}]]. ${eq.why || ''}`,
    });
  };

  const nextRound = () => {
    if (rIdx < rounds.length - 1) {
      const n = rIdx + 1;
      setRIdx(n);
      resetRound(n);
    } else {
      setAllDone(true);
      onDone();
    }
  };

  const renderTerm = (t, k) => (
    <div key={k} className="inline-flex items-center gap-1 sm:gap-1.5 max-w-full">
      <button
        type="button"
        className="pm3d !w-8 !h-8 sm:!w-[38px] sm:!h-[38px] !text-[1.1rem] sm:!text-[1.25rem]"
        disabled={solvedRound || coefs[k] <= 1}
        onClick={() => adjust(k, -1)}
        aria-label={`إنقاص معامل ${t.f}`}
      >
        −
      </button>
      <span className={cx('cbox !min-w-[36px] !h-[36px] sm:!min-w-[44px] sm:!h-[44px] !text-[1.08rem] sm:!text-[1.28rem]', coefs[k] > 1 && 'hi')}>{coefs[k]}</span>
      <button
        type="button"
        className="pm3d !w-8 !h-8 sm:!w-[38px] sm:!h-[38px] !text-[1.1rem] sm:!text-[1.25rem]"
        disabled={solvedRound || coefs[k] >= 8}
        onClick={() => adjust(k, 1)}
        aria-label={`زيادة معامل ${t.f}`}
      >
        +
      </button>
      <span
        className={cx(
          'px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-[12px] sm:rounded-[13px] font-mono font-extrabold text-[1rem] sm:text-[1.12rem] bg-surface border-[1.5px] border-line-strong text-ink tracking-tight whitespace-nowrap',
          PILL_CLS[t.cls]
        )}
      >
        {t.f}
        {t.st && <span className="text-[.72rem] sm:text-[.75rem] text-ink2 font-bold align-sub ml-0.5">{t.st}</span>}
      </span>
    </div>
  );

  return (
    <div>
      {/* Centered header matching the reference file */}
      <div className="text-center">
        <div className="flex items-center justify-between gap-2 mb-2">
          <Tag tone="gold">
            المعادلة {rIdx + 1} من {rounds.length}
          </Tag>
          <Button
            variant="ghost"
            size="sm"
            disabled={solvedRound}
            onClick={() => {
              resetRound(rIdx);
              tone('tap');
            }}
          >
            <RotateCcw size={14} /> إعادة ضبط
          </Button>
        </div>
        <h2 className="font-head font-extrabold text-[1.35rem] mb-1.5">{step.heading || step.title}</h2>
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[.84rem] font-semibold bg-surface2 text-ink2 border border-line mb-3.5">
          {eq.name}
        </div>
      </div>

      {/* Glowing scale stage */}
      <div
        className="rounded-[18px] border border-line px-2.5 pt-3 pb-1.5 mb-3.5"
        style={{
          background: 'radial-gradient(ellipse at 50% 45%, rgba(16,185,129,.08), transparent 68%), var(--surface2)',
        }}
      >
        <GlowingScaleSVG eq={eq} coefs={coefs} leftCount={leftC} rightCount={rightC} allBal={allBal} />
      </div>

      {/* Atom status cards */}
      <div className="flex flex-wrap justify-center gap-2.5 my-2.5">
        {allEls.map((e) => {
          const lv = leftC[e] || 0;
          const rv = rightC[e] || 0;
          const ok = lv === rv;
          const meta = elStyle(e);
          return (
            <div
              key={e}
              className={cx(
                'min-w-[140px] px-3.5 py-2 rounded-[13px] text-center border-[1.5px] transition-all',
                ok
                  ? 'bg-sig-emerald-bg border-sig-emerald-line shadow-[0_0_16px_rgba(16,185,129,.12)]'
                  : 'bg-sig-red-bg border-sig-red-line'
              )}
            >
              <div
                className={cx(
                  'font-mono font-extrabold text-[.98rem] flex items-center justify-center gap-1.5 tabular-nums',
                  ok ? 'text-sig-emerald-ink' : 'text-sig-red-ink'
                )}
                dir="ltr"
              >
                <span>
                  {e}: {lv} {ok ? '=' : '≠'} {rv}
                </span>
                <span>{ok ? '✓' : '✗'}</span>
              </div>
              <small className="block text-[.78rem] text-ink2 mt-0.5 font-semibold">
                {meta.ar} {ok ? 'متزن' : 'غير متزن'}
              </small>
            </div>
          );
        })}
      </div>

      {allBal && (
        <div className="text-center mb-2.5">
          <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full text-[.86rem] font-extrabold bg-sig-emerald-bg border-[1.5px] border-sig-emerald-line text-sig-emerald-ink">
            ✨ كفّتا الميزان متساويتان! ✨
          </span>
        </div>
      )}

      {/* Equation bar (strict LTR) */}
      <div
        className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 px-2 sm:px-3 py-3.5 sm:py-4 rounded-[18px] bg-eq-inset border border-line-strong my-2 max-w-full overflow-x-auto"
        dir="ltr"
      >
        {eq.L.map((t, i) => (
          <div key={`L${i}`} className="inline-flex items-center gap-2">
            {i > 0 && <span className="font-mono text-[1.35rem] font-extrabold text-sig-amber-ink">+</span>}
            {renderTerm(t, i)}
          </div>
        ))}

        <span className="inline-flex flex-col items-center leading-none font-mono text-[1.35rem] font-extrabold text-sig-amber-ink px-1">
          {eq.cond && <small className="text-[.68rem] font-body text-sig-amber-ink mb-0.5">{eq.cond}</small>}
          →
        </span>

        {eq.R.map((t, i) => (
          <div key={`R${i}`} className="inline-flex items-center gap-2">
            {i > 0 && <span className="font-mono text-[1.35rem] font-extrabold text-sig-amber-ink">+</span>}
            {renderTerm(t, eq.L.length + i)}
          </div>
        ))}
      </div>

      {/* Pedagogical reminder bar + Hint & Check */}
      <div className="flex items-center justify-between gap-2.5 flex-wrap px-3.5 py-3 rounded-[16px] bg-surface2 border border-line mt-3">
        <div className="flex-1 min-w-[220px] text-[.84rem] text-ink2 flex items-center gap-2">
          <span>💡</span>
          <span>
            <b>تذكير تربوي:</b> نغيّر المعاملات (الأرقام الكبيرة) فقط، ولا نلمس الأرقام السفلية للصيغ الكيميائية.
          </span>
        </div>
        <div className="flex gap-2 flex-wrap">
          {step.hints?.length > 0 && (
            <Button variant="violet" size="sm" className="min-h-[46px] px-4" onClick={ctx.openHint}>
              💡 تلميح
            </Button>
          )}
          <Button variant="gold" size="sm" className="min-h-[46px] px-5" disabled={solvedRound} onClick={check}>
            ✓ تحقّق من الموازنة
          </Button>
        </div>
      </div>

      {fb && <Feedback tone={fb.tone}>{fb.text}</Feedback>}

      {solvedRound && (
        <Button variant="emerald" block className="mt-3" onClick={nextRound}>
          {rIdx < rounds.length - 1 ? 'المعادلة التالية ◀' : 'إنهاء ورشة الموازنة ✓'}
        </Button>
      )}
    </div>
  );
}
