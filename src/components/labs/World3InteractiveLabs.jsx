import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CheckSquare, Square, Crown, Sparkles, FlaskConical } from 'lucide-react';
import { AR_LET, shuffle, cx } from '../../lib/utils';
import { correct, wrong } from '../../lib/rewards';
import { tone } from '../../lib/sound';
import { fireConfetti } from '../../lib/confetti';
import { useChemStore } from '../../store/useChemStore';
import Formula from '../ui/Formula';
import { renderRich } from '../ui/RichText';
import ClassroomCopyCard from '../layout/ClassroomCopyCard';
import Button from '../ui/Button';
import { Feedback, Tag } from '../ui/primitives';

/* =====================================================================
   1. IonizationAndUsesLab (S9 Acids, S10 Bases, S11 Salts uses, S12 Oxides)
   ===================================================================== */
export function IonizationAndUsesLab({ step, ctx, onDone }) {
  const ionQs = step.ionQs || [];
  const uses = step.uses || [];
  const [phase, setPhase] = useState(ionQs.length ? 'ion' : 'uses');
  const [qIdx, setQIdx] = useState(0);
  const [uIdx, setUIdx] = useState(0);
  const [solvedItem, setSolvedItem] = useState(false);
  const [fb, setFb] = useState(null);
  const [done, setDone] = useState(false);

  const curIon = ionQs[qIdx];
  const curUse = uses[uIdx];

  const ionOrder = useMemo(
    () => (curIon ? shuffle(curIon.opts.map((_, i) => i)) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [qIdx, phase]
  );

  const useChoices = useMemo(
    () => shuffle(uses.map((u) => ({ f: u.formula, use: u.use }))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ctx.sid, ctx.idx]
  );

  const pickIon = (origIdx) => {
    if (solvedItem) return;
    if (origIdx === 0) {
      correct(ctx.key(`ion${qIdx}`), 12, true);
      setSolvedItem(true);
      setFb({ tone: 'ok', text: curIon.fb });
    } else {
      wrong();
      setFb({ tone: 'bad', text: 'تذكّر: الحمض يتأيّن مُنتجاً [[H⁺]]، والقاعدة تتأيّن مُنتجةً [[OH⁻]]!' });
    }
  };

  const nextIon = () => {
    setSolvedItem(false);
    setFb(null);
    if (qIdx < ionQs.length - 1) setQIdx((i) => i + 1);
    else if (uses.length) setPhase('uses');
    else {
      setDone(true);
      onDone();
    }
  };

  const pickUse = (formula) => {
    if (solvedItem) return;
    if (formula === curUse.formula) {
      correct(ctx.key(`use${uIdx}`), 10, true);
      setSolvedItem(true);
      setFb({ tone: 'ok', text: `✓ صحيح! [[${curUse.formula}]] (${curUse.name}) يُستخدم في: ${curUse.use}.` });
    } else {
      wrong();
      setFb({ tone: 'bad', text: 'ليست هذه المادة — جرّب صيغة أخرى من الجدول!' });
    }
  };

  const nextUse = () => {
    setSolvedItem(false);
    setFb(null);
    if (uIdx < uses.length - 1) setUIdx((i) => i + 1);
    else {
      setDone(true);
      fireConfetti();
      onDone();
    }
  };

  if (done) {
    return (
      <div className="space-y-3">
        <Feedback tone="ok" className="text-center">
          <div className="text-[2rem] leading-none mb-1">🧬</div>
          <b className="block font-head text-[1.06rem]">أنجزت ورشة المعادلات والاستخدامات الحياتية!</b>
        </Feedback>
        {uses.length > 0 && (
          <div className="grid gap-2 sm:grid-cols-2">
            {uses.map((u) => (
              <div key={u.formula} className="p-3 rounded-[13px] bg-surface2 border border-line flex items-center justify-between gap-2">
                <div>
                  <b className="block font-head text-[.9rem]">{u.name}</b>
                  <span className="text-[.82rem] text-ink2">{u.use}</span>
                </div>
                <Formula>{u.formula}</Formula>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {phase === 'ion' && curIon && (
        <>
          <Tag tone="violet">
            باني المعادلات • {qIdx + 1} من {ionQs.length}
          </Tag>
          <h3 className="font-head font-bold text-[1.05rem]">{renderRich(curIon.q)}</h3>
          <div className="grid gap-2.5">
            {ionOrder.map((origIdx, dispIdx) => (
              <button
                key={origIdx}
                type="button"
                disabled={solvedItem}
                onClick={() => pickIon(origIdx)}
                className={cx('opt', solvedItem && origIdx === 0 && 'ok')}
              >
                <span className="k">{AR_LET[dispIdx]}</span>
                <span className="flex-1">{renderRich(curIon.opts[origIdx])}</span>
              </button>
            ))}
          </div>
          {fb && <Feedback tone={fb.tone}>{fb.text}</Feedback>}
          {solvedItem && (
            <Button variant="gold" block onClick={nextIon}>
              {qIdx < ionQs.length - 1 ? 'المعادلة التالية ◀' : uses.length ? 'الانتقال للاستخدامات الحياتية ◀' : 'تم ✓'}
            </Button>
          )}
        </>
      )}

      {phase === 'uses' && curUse && (
        <>
          <Tag tone="gold">
            الاستخدامات الحياتية • {uIdx + 1} من {uses.length}
          </Tag>
          <div className="p-4 rounded-[16px] bg-surface2 border border-line-strong text-center">
            <span className="block text-[.82rem] text-ink2 mb-1">أيّ مركب يُستخدم في:</span>
            <b className="font-head font-extrabold text-[1.15rem] text-sig-amber-ink">{curUse.use}</b>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {useChoices.map((ch) => (
              <Button
                key={ch.f}
                variant={solvedItem && ch.f === curUse.formula ? 'emerald' : 'ghost'}
                disabled={solvedItem}
                onClick={() => pickUse(ch.f)}
              >
                <Formula variant="plain" className="text-[1.1rem]">
                  {ch.f}
                </Formula>
              </Button>
            ))}
          </div>
          {fb && <Feedback tone={fb.tone}>{fb.text}</Feedback>}
          {solvedItem && (
            <Button variant="emerald" block onClick={nextUse}>
              {uIdx < uses.length - 1 ? 'المركب التالي ◀' : 'عرض جدول الملخص ✓'}
            </Button>
          )}
        </>
      )}
    </div>
  );
}

/* =====================================================================
   2. MaiBottlePuzzleLab — Resolve World 3 narrative (CaO, HCl, NaCl, NaOH)
   ===================================================================== */
const MAI_BOTTLES = [
  { formula: 'HCl', clue: 'يحوّل ورقة دوار الشمس الزرقاء إلى حمراء، ويتأيّن منتجاً [[H⁺]]', family: 'حمض' },
  { formula: 'NaOH', clue: 'يحوّل ورقة دوار الشمس الحمراء إلى زرقاء، وملمسه صابوني وينتج [[OH⁻]]', family: 'قاعدة' },
  { formula: 'NaCl', clue: 'ينتج من تفاعل التعادل بين [[HCl]] و[[NaOH]] ولا يغيّر لون دوار الشمس', family: 'ملح' },
  { formula: 'CaO', clue: 'مركب من فلز الكالسيوم مع الأكسجين فقط (أكسيد قاعدي)', family: 'أكسيد' },
];
const FAMILIES = ['حمض', 'قاعدة', 'ملح', 'أكسيد'];

export function MaiBottlePuzzleLab({ ctx, onDone }) {
  const [matched, setMatched] = useState({});
  const [active, setActive] = useState(0);
  const [fb, setFb] = useState(null);

  const cur = MAI_BOTTLES[active];
  const allSolved = Object.keys(matched).length === MAI_BOTTLES.length;

  const pickFamily = (fam) => {
    if (matched[cur.formula]) return;
    if (fam === cur.family) {
      correct(ctx.key(`mai${active}`), 12, true);
      const next = { ...matched, [cur.formula]: fam };
      setMatched(next);
      setFb({ tone: 'ok', text: `✓ ساعدت مي! القارورة [[${cur.formula}]] هي **${fam}**.` });
      if (Object.keys(next).length === MAI_BOTTLES.length) {
        fireConfetti();
        onDone();
      } else {
        const nextUn = MAI_BOTTLES.findIndex((b) => !next[b.formula]);
        if (nextUn >= 0) setActive(nextUn);
      }
    } else {
      wrong();
      setFb({ tone: 'bad', text: 'اقرأ دليل المختبر تحت القارورة بعناية وحاول مجدداً!' });
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-[16px] bg-sig-violet-bg border border-sig-violet-line flex items-start gap-3">
        <FlaskConical size={24} className="text-sig-violet-ink shrink-0 mt-0.5" />
        <p className="text-[.94rem]">
          <b>مهمة مي (عضوة لجنة المختبر):</b> سقطت ملصقات 4 قوارير في مختبر المدرسة! ساعد مي في تصنيف القوارير الأربع (<Formula>CaO</Formula>، <Formula>HCl</Formula>، <Formula>NaCl</Formula>، <Formula>NaOH</Formula>) إلى عائلاتها الصحيحة.
        </p>
      </div>

      {/* 4 bottles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {MAI_BOTTLES.map((b, i) => {
          const done = !!matched[b.formula];
          return (
            <button
              key={b.formula}
              type="button"
              onClick={() => {
                setActive(i);
                tone('tap');
              }}
              className={cx(
                'p-3.5 rounded-[16px] border-[1.5px] text-center transition-all',
                done
                  ? 'bg-sig-emerald-bg border-sig-emerald-line'
                  : active === i
                  ? 'bg-sig-amber-bg border-sig-amber-line'
                  : 'bg-surface2 border-line-strong'
              )}
            >
              <div className="text-[1.6rem]">🧪</div>
              <Formula className="mt-1">{b.formula}</Formula>
              <span className="block text-[.8rem] font-bold mt-1.5 text-ink2">
                {done ? `✓ ${matched[b.formula]}` : active === i ? 'قيد التصنيف' : 'اضغط للاختيار'}
              </span>
            </button>
          );
        })}
      </div>

      {!allSolved ? (
        <div className="p-4 rounded-[16px] bg-surface2 border border-line space-y-3">
          <p className="text-[.94rem]">
            <b>دليل القارورة <Formula>{cur.formula}</Formula>:</b> {renderRich(cur.clue)}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {FAMILIES.map((f) => (
              <Button key={f} variant="gold" size="sm" onClick={() => pickFamily(f)}>
                {f}
              </Button>
            ))}
          </div>
        </div>
      ) : (
        <Feedback tone="ok" className="text-center">
          🎉 <b>شكراً لك من مي!</b> تم تصنيف قوارير المختبر الأربع وترتيبها بأمان في متحف المركبات.
        </Feedback>
      )}

      {fb && !allSolved && <Feedback tone={fb.tone}>{fb.text}</Feedback>}
    </div>
  );
}

/* =====================================================================
   3. ConceptMapLab — Interactive 4-family comparison map (Session 12)
   ===================================================================== */
const MAP_NODES = [
  {
    family: 'الحموض',
    color: 'border-sig-red-line bg-sig-red-bg',
    prompt: 'ما الأيون المميّز وأثر ورقة دوار الشمس في الحموض (مثل [[HCl]])؟',
    ans: 'ينتج [[H⁺]] ويحوّل الزرقاء ← حمراء',
    opts: ['ينتج [[H⁺]] ويحوّل الزرقاء ← حمراء', 'ينتج [[OH⁻]] ويحوّل الحمراء ← زرقاء', 'مركب مع الأكسجين فقط'],
  },
  {
    family: 'القواعد',
    color: 'border-sig-cyan-line bg-sig-cyan-bg',
    prompt: 'ما الأيون المميّز وأثر ورقة دوار الشمس في القواعد (مثل [[NaOH]])؟',
    ans: 'ينتج [[OH⁻]] ويحوّل الحمراء ← زرقاء',
    opts: ['ينتج [[OH⁻]] ويحوّل الحمراء ← زرقاء', 'ينتج [[H⁺]] ويحوّل الزرقاء ← حمراء', 'ينتج من التبخر فقط'],
  },
  {
    family: 'الأملاح',
    color: 'border-sig-emerald-line bg-sig-emerald-bg',
    prompt: 'كيف يتكوّن الملح (مثل [[NaCl]])؟',
    ans: 'ينتج من تفاعل التعادل (حمض + قاعدة → ملح + ماء)',
    opts: ['ينتج من تفاعل التعادل (حمض + قاعدة → ملح + ماء)', 'يتكوّن من عنصر واحد فقط', 'يحوّل دوار الشمس إلى أسود'],
  },
  {
    family: 'الأكاسيد',
    color: 'border-sig-amber-line bg-sig-amber-bg',
    prompt: 'ما نوعا الأكاسيد حسب العنصر المتحد مع الأكسجين؟',
    ans: 'أكاسيد لافلزات حمضية [[SO₂]] وأكاسيد فلزات قاعدية [[CaO]]',
    opts: ['أكاسيد لافلزات حمضية [[SO₂]] وأكاسيد فلزات قاعدية [[CaO]]', 'جميع الأكاسيد حمضية فقط', 'جميع الأكاسيد غازات لا تتفاعل'],
  },
];

export function ConceptMapLab({ ctx, onDone }) {
  const [filled, setFilled] = useState({});
  const [active, setActive] = useState(0);
  const [fb, setFb] = useState(null);

  const cur = MAP_NODES[active];
  const order = useMemo(() => shuffle(cur.opts.map((_, i) => i)), [active]);
  const allFilled = Object.keys(filled).length === MAP_NODES.length;

  const choose = (origIdx) => {
    if (filled[active]) return;
    if (origIdx === 0) {
      correct(ctx.key(`cm${active}`), 10, true);
      const next = { ...filled, [active]: cur.ans };
      setFilled(next);
      setFb({ tone: 'ok', text: `✓ اكتمل فرع **${cur.family}** في خريطة المفاهيم!` });
      if (Object.keys(next).length === MAP_NODES.length) {
        fireConfetti();
        onDone();
      } else {
        const nextIdx = MAP_NODES.findIndex((_, i) => !next[i]);
        if (nextIdx >= 0) setActive(nextIdx);
      }
    } else {
      wrong();
      setFb({ tone: 'bad', text: 'اختر الوصف العلمي الأدق لهذه العائلة.' });
    }
  };

  return (
    <div className="space-y-4">
      {/* Visual root node */}
      <div className="text-center">
        <span className="inline-block px-5 py-2 rounded-[14px] bg-sig-violet-bg border-[1.5px] border-sig-violet-line font-head font-extrabold text-[1.06rem] text-sig-violet-ink">
          🏛️ أنواع المركبات الكيميائية الأربع
        </span>
      </div>

      {/* 4 branches */}
      <div className="grid gap-2.5 sm:grid-cols-2">
        {MAP_NODES.map((n, i) => {
          const val = filled[i];
          return (
            <button
              key={n.family}
              type="button"
              onClick={() => {
                setActive(i);
                tone('tap');
              }}
              className={cx(
                'p-4 rounded-[16px] border-[1.5px] text-start transition-all',
                val ? n.color : active === i ? 'bg-surface border-sig-amber-line' : 'bg-surface2 border-line-strong'
              )}
            >
              <b className="block font-head font-extrabold text-[1.02rem] mb-1">
                {val ? '✓ ' : `${i + 1}) `}
                {n.family}
              </b>
              <p className="text-[.86rem] text-ink2">
                {val ? renderRich(val) : 'اضغط لإكمال هذا الفرع في الخريطة...'}
              </p>
            </button>
          );
        })}
      </div>

      {!allFilled && (
        <div className="p-4 rounded-[16px] bg-surface2 border border-line space-y-2.5">
          <h4 className="font-head font-bold text-[.98rem]">{renderRich(cur.prompt)}</h4>
          <div className="grid gap-2">
            {order.map((origIdx, dispIdx) => (
              <button key={origIdx} type="button" className="opt" onClick={() => choose(origIdx)}>
                <span className="k">{AR_LET[dispIdx]}</span>
                <span className="flex-1 text-[.92rem]">{renderRich(cur.opts[origIdx])}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {fb && <Feedback tone={fb.tone}>{fb.text}</Feedback>}
    </div>
  );
}

/* =====================================================================
   4. PerformanceTaskLab — Bloom's Create ("مهمة عالم المختبر" W3-TASK)
   Design a safe home test using red cabbage juice to identify 3 unknown liquids
   ===================================================================== */
const RUBRIC = [
  'اخترت كاشفاً طبيعياً آمناً (عصير الملفوف الأحمر) دون تذوّق السوائل المجهولة.',
  'حدّدت الألوان المتوقعة بدقة: أحمر/وردي للحمض، أخضر للقاعدة، بنفسجي للمتعادل.',
  'استخدمت 3 أكواب نظيفة منفصلة ومقداراً متساوياً من الكاشف للعدل في التجربة (ضبط المتغيرات).',
  'التزمت بقواعد السلامة المنزلية وإشراف أحد الوالدين وتنظيف المكان بعد الانتهاء.',
];

export function PerformanceTaskLab({ ctx, onDone }) {
  const savedPlan = useChemStore((s) => s.reflections['w3task:plan'] || '');
  const setReflection = useChemStore((s) => s.setReflection);

  const [acidColor, setAcidColor] = useState('');
  const [baseColor, setBaseColor] = useState('');
  const [neutralColor, setNeutralColor] = useState('');
  const [rubric, setRubric] = useState(() => new Set());
  const [submitted, setSubmitted] = useState(null);
  const [err, setErr] = useState(null);

  const toggleRubric = (i) => {
    tone('tap');
    setRubric((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const submitTask = () => {
    if (acidColor !== 'red' || baseColor !== 'green' || neutralColor !== 'purple') {
      wrong();
      setErr('تحقّق من ألوان كاشف الملفوف الأحمر المتوقعة: أحمر في الحمض، أخضر في القاعدة، وبنفسجي في المتعادل!');
      return;
    }
    if (savedPlan.trim().length < 15) {
      tone('bad');
      setErr('اكتب خطوات تجربتك المنزلية الآمنة (جملتان قصيرتان على الأقل) قبل التسليم.');
      return;
    }
    if (rubric.size < RUBRIC.length) {
      tone('bad');
      setErr('راجِع جميع معايير سلم التقدير الذاتي (4/4) وتأكّد من تحققها في خطتك.');
      return;
    }

    setErr(null);
    correct(ctx.key('task'), 30, true);
    const res = ctx.finish(4, 4, 0);
    setSubmitted(res);
    onDone();
  };

  if (submitted) {
    return (
      <div className="space-y-4">
        <ClassroomCopyCard
          icon="👑"
          heading="أنجزت مهمة عالم المختبر بنجاح!"
          worldTitle={`${ctx.world.title} (${ctx.world.lesson})`}
          sessionTitle="مهمة الأداء: عالم المختبر (كاشف الملفوف الأحمر)"
          score={4}
          total={4}
          code={submitted.code}
          stars={3}
          extraLines={[
            'الألوان المتوقعة: حمضي=أحمر | قاعدي=أخضر | متعادل=بنفسجي',
            `خطة الطالب: ${savedPlan.trim()}`,
          ]}
        />
        <div className="flex flex-wrap gap-2.5">
          <Link to="/w3/harvest" className="flex-1 min-w-[200px]">
            <Button variant="emerald" block>
              <Sparkles size={16} /> 🏛️ الحصاد النهائي للوحدة (W3-ALL)
            </Button>
          </Link>
          <Link to="/" className="flex-1 min-w-[160px]">
            <Button variant="ghost" block>
              🗺️ بوابة الوحدة
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-[16px] bg-sig-violet-bg border border-sig-violet-line flex items-start gap-3">
        <Crown size={24} className="text-sig-amber-ink shrink-0 mt-0.5" />
        <p className="text-[.94rem] leading-relaxed">
          <b>التحدي الإبداعي (مستوى الابتكار):</b> لديك في المنزل 3 أكواب شفافة تحتوي سوائل مجهولة (حمضي مثل الليمون/الخل، قاعدي مثل محلول كربونات الصوديوم، ومتعادل مثل الماء). صمّم خطة اختبار آمنة باستخدام <b>عصير الملفوف الأحمر</b> للتمييز بينها!
        </p>
      </div>

      {/* Step 1: Predict colors */}
      <div className="p-4 rounded-[16px] bg-surface2 border border-line space-y-3">
        <b className="block font-head text-[.98rem]">1) حدّد اللون المتوقع لعصير الملفوف الأحمر في كل سائل:</b>
        {[
          { label: 'السائل الحمضي (مثل الليمون/الخل):', val: acidColor, set: setAcidColor },
          { label: 'السائل القاعدي (مثل كربونات الصوديوم):', val: baseColor, set: setBaseColor },
          { label: 'السائل المتعادل (مثل الماء النقي):', val: neutralColor, set: setNeutralColor },
        ].map((row) => (
          <div key={row.label} className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[.9rem] font-semibold">{row.label}</span>
            <div className="flex gap-1.5">
              {[
                { id: 'red', label: '🔴 أحمر/وردي' },
                { id: 'green', label: '🟢 أخضر' },
                { id: 'purple', label: '🟣 بنفسجي' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    row.set(opt.id);
                    tone('tap');
                  }}
                  className={cx(
                    'px-2.5 py-1.5 rounded-[10px] text-[.82rem] font-bold border transition-colors',
                    row.val === opt.id
                      ? 'bg-sig-amber text-[#1E1302] border-sig-amber-light'
                      : 'bg-surface border-line text-ink2 hover:text-ink'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Step 2: Plan textarea */}
      <div>
        <label className="block font-head font-bold text-[.96rem] mb-1.5" htmlFor="pt-plan">
          2) اكتب خطوات تجربتك المنزلية الآمنة (المواد + الخطوات + قواعد السلامة):
        </label>
        <textarea
          id="pt-plan"
          value={savedPlan}
          onChange={(e) => setReflection('w3task:plan', e.target.value)}
          placeholder="1) أغلي أوراق الملفوف الأحمر وأصفّي العصير البنفسجي بعد أن يبرد. 2) أضع كمية متساوية في 3 أكواب..."
        />
      </div>

      {/* Step 3: Self-assessment Rubric */}
      <div className="space-y-2">
        <b className="block font-head text-[.96rem]">3) سلم التقدير الذاتي (تحقّق من خطتك قبل التسليم):</b>
        {RUBRIC.map((r, i) => {
          const on = rubric.has(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => toggleRubric(i)}
              className={cx(
                'w-full text-start flex items-center gap-2.5 p-3 rounded-[13px] border text-[.9rem]',
                on ? 'bg-sig-emerald-bg border-sig-emerald-line' : 'bg-surface2 border-line'
              )}
            >
              {on ? <CheckSquare size={19} className="text-sig-emerald-ink shrink-0" /> : <Square size={19} className="text-ink3 shrink-0" />}
              <span>{r}</span>
            </button>
          );
        })}
      </div>

      {err && <Feedback tone="bad">{err}</Feedback>}

      <Button variant="gold" block onClick={submitTask}>
        👑 تسليم خطة عالم المختبر وإصدار رمز Classroom
      </Button>
    </div>
  );
}
