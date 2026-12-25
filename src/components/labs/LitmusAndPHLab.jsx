import { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Flame, Droplets } from 'lucide-react';
import { cx } from '../../lib/utils';
import { correct, wrong } from '../../lib/rewards';
import { tone } from '../../lib/sound';
import { fireConfetti } from '../../lib/confetti';
import Formula from '../ui/Formula';
import { renderRich } from '../ui/RichText';
import Button from '../ui/Button';
import { Feedback, Tag } from '../ui/primitives';

/**
 * Interactive Litmus, Conductivity & Metal-Acid Lab for World 3:
 *  - mode="acids" (Session 9): Activities 1 (Lemon, HCl, Water + Guava Vitamin C), 2 (Conductivity), 3 (Mg + HCl pop test)
 *  - mode="bases" (Session 10): Activities 4 (Ash solution, NaOH, Water + safety/properties), 5 (Conductivity)
 */
export default function LitmusAndPHLab({ step, ctx, onDone }) {
  const isAcids = step.mode !== 'bases';

  // Station 1: Litmus paper tests
  const samples = isAcids
    ? [
        { id: 'lemon', name: 'عصير الليمون', sub: 'حمض الستريك (طبيعي)', startColor: '#38BDF8', endColor: '#F43F5E', result: 'الزرقاء ← حمراء (حمضي)', isAcid: true },
        { id: 'hcl', name: 'حمض الهيدروكلوريك', sub: 'HCl(aq)', startColor: '#38BDF8', endColor: '#F43F5E', result: 'الزرقاء ← حمراء (حمضي قوي)', isAcid: true },
        { id: 'water', name: 'ماء مقطر نقي', sub: 'H₂O(l)', startColor: '#38BDF8', endColor: '#38BDF8', result: 'لا يتغيّر اللون (متعادل)', isAcid: false },
      ]
    : [
        { id: 'ash', name: 'محلول رماد الخشب', sub: 'قاعدة طبيعية', startColor: '#F43F5E', endColor: '#38BDF8', result: 'الحمراء ← زرقاء (قاعدي)', isBase: true },
        { id: 'naoh', name: 'هيدروكسيد الصوديوم', sub: 'NaOH(aq)', startColor: '#F43F5E', endColor: '#38BDF8', result: 'الحمراء ← زرقاء (قاعدي قوي)', isBase: true },
        { id: 'water', name: 'ماء مقطر نقي', sub: 'H₂O(l)', startColor: '#F43F5E', endColor: '#F43F5E', result: 'لا يتغيّر اللون (متعادل)', isBase: false },
      ];

  const [tab, setTab] = useState(0); // 0: Litmus, 1: Conductivity, 2: Mg+HCl (acids only)
  const [tested, setTested] = useState(() => new Set());
  const [circuitOn, setCircuitOn] = useState(false);
  const [mgDropped, setMgDropped] = useState(false);
  const [popTested, setPopTested] = useState(false);
  const [checkSolved, setCheckSolved] = useState(false);
  const [fb, setFb] = useState(null);

  const totalTabs = isAcids ? 3 : 2;
  const litmusDone = tested.size === samples.length;
  const condDone = circuitOn;
  const popDone = !isAcids || (mgDropped && popTested);
  const allExperimentsDone = litmusDone && condDone && popDone;

  const dip = (id) => {
    tone('whoosh');
    setTested((prev) => new Set(prev).add(id));
  };

  const answerSummary = (ok) => {
    if (checkSolved) return;
    if (ok) {
      correct(ctx.key('litmus'), 18, true);
      fireConfetti();
      setCheckSolved(true);
      setFb({
        tone: 'ok',
        text: isAcids
          ? 'ممتاز! الحموض تحوّل ورقة دوار الشمس الزرقاء إلى حمراء، وتوصل الكهرباء لوجود أيونات حرة، وتتفاعل مع الفلزات مطلقةً غاز [[H₂]].'
          : 'ممتاز! القواعد تحوّل ورقة دوار الشمس الحمراء إلى زرقاء، ومحاليلها توصل الكهرباء، ولها ملمس صابوني وطعم مرّ كاوٍ.',
      });
      onDone();
    } else {
      wrong();
      setFb({ tone: 'bad', text: 'راجع نتائج الأنشطة بالأعلى: لون ورقة دوار الشمس وإضاءة المصباح الكهربائي!' });
    }
  };

  return (
    <div className="space-y-4">
      {/* Station tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setTab(0);
            tone('tap');
          }}
          className={cx(
            'flex-1 min-w-[130px] px-3 py-2.5 rounded-[13px] border-[1.5px] font-head font-bold text-[.86rem] transition-colors',
            tab === 0
              ? 'bg-sig-amber-bg border-sig-amber-line text-sig-amber-ink'
              : litmusDone
              ? 'bg-sig-emerald-bg border-sig-emerald-line text-sig-emerald-ink'
              : 'bg-surface2 border-line text-ink2'
          )}
        >
          {litmusDone ? '✓ ' : '1) '}ورقة دوار الشمس ({isAcids ? 'نشاط 1' : 'نشاط 4'})
        </button>

        <button
          type="button"
          onClick={() => {
            setTab(1);
            tone('tap');
          }}
          className={cx(
            'flex-1 min-w-[130px] px-3 py-2.5 rounded-[13px] border-[1.5px] font-head font-bold text-[.86rem] transition-colors',
            tab === 1
              ? 'bg-sig-amber-bg border-sig-amber-line text-sig-amber-ink'
              : condDone
              ? 'bg-sig-emerald-bg border-sig-emerald-line text-sig-emerald-ink'
              : 'bg-surface2 border-line text-ink2'
          )}
        >
          {condDone ? '✓ ' : '2) '}التوصيل الكهربائي ({isAcids ? 'نشاط 2' : 'نشاط 5'})
        </button>

        {isAcids && (
          <button
            type="button"
            onClick={() => {
              setTab(2);
              tone('tap');
            }}
            className={cx(
              'flex-1 min-w-[130px] px-3 py-2.5 rounded-[13px] border-[1.5px] font-head font-bold text-[.86rem] transition-colors',
              tab === 2
                ? 'bg-sig-amber-bg border-sig-amber-line text-sig-amber-ink'
                : popDone
                ? 'bg-sig-emerald-bg border-sig-emerald-line text-sig-emerald-ink'
                : 'bg-surface2 border-line text-ink2'
            )}
          >
            {popDone ? '✓ ' : '3) '}تفاعل <Formula variant="plain">Mg + HCl</Formula> (نشاط 3)
          </button>
        )}
      </div>

      {/* TAB 0: Litmus Paper */}
      {tab === 0 && (
        <div className="space-y-3">
          <p className="text-ink2 text-[.92rem]">
            اضغط على كل كأس لغمس ورقة دوار الشمس{' '}
            <b className={isAcids ? 'text-sig-cyan-ink' : 'text-sig-red-ink'}>
              {isAcids ? 'الزرقاء' : 'الحمراء'}
            </b>{' '}
            فيها وملاحظة تغيّر اللون:
          </p>

          <div className="grid gap-3 sm:grid-cols-3">
            {samples.map((s) => {
              const dipped = tested.has(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => dip(s.id)}
                  className={cx(
                    'p-4 rounded-[16px] border-[1.5px] text-center transition-all hover:border-sig-amber-line',
                    dipped ? 'bg-surface border-sig-emerald-line' : 'bg-surface2 border-line-strong'
                  )}
                >
                  <svg viewBox="0 0 120 110" className="w-28 mx-auto h-auto mb-2" role="img" aria-label={s.name}>
                    {/* Litmus strip dipping */}
                    <motion.rect
                      x="50"
                      width="20"
                      height="56"
                      rx="4"
                      initial={{ y: 4, fill: s.startColor }}
                      animate={{ y: dipped ? 28 : 6, fill: dipped ? s.endColor : s.startColor }}
                      transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                    />
                    {/* Beaker */}
                    <path d="M22 46 L22 94 Q22 104 32 104 L88 104 Q98 104 98 94 L98 46" fill="none" stroke="var(--line-strong)" strokeWidth="2.5" />
                    <path d="M25 68 L25 93 Q25 101 32 101 L88 101 Q95 101 95 93 L95 68 Z" fill="rgba(56,189,248,.16)" />
                  </svg>
                  <b className="block font-head text-[.96rem]">{s.name}</b>
                  <span className="block text-[.78rem] text-ink2 font-mono" dir="ltr">
                    {s.sub}
                  </span>
                  <span className="block mt-2 text-[.8rem] font-bold text-sig-amber-ink">
                    {dipped ? s.result : '👆 اضغط للغمس'}
                  </span>
                </button>
              );
            })}
          </div>

          {isAcids ? (
            <Feedback tone="info">
              🍈 <b>معلومة من الكتاب المدرسي:</b> ثمرة <b>الجوافة</b> غنية جداً بفيتامين C (حمض الأسكوربيك) بنسبة تفوق الليمون والبرتقال!
            </Feedback>
          ) : (
            <Feedback tone="warn">
              🧼 <b>خصائص القواعد والسلامة:</b> للقواعد طعم مرّ وملمس صابوني زلق وبعضها كاوٍ وحارق للجلد مثل <Formula>NaOH</Formula>، لذا <b>يُمنع تذوق أو لمس المواد المخبرية</b>!
            </Feedback>
          )}
        </div>
      )}

      {/* TAB 1: Electrical Conductivity */}
      {tab === 1 && (
        <div className="space-y-3 text-center">
          <div className="rounded-[18px] bg-surface2 border border-line p-4">
            <svg viewBox="0 0 420 190" className="w-full max-w-[420px] mx-auto h-auto" role="img" aria-label="دارة التوصيل الكهربائي">
              {/* Wires */}
              <path d="M100 45 L100 110 L170 110 L170 140" fill="none" stroke="var(--amber)" strokeWidth="3" />
              <path d="M320 45 L320 110 L250 110 L250 140" fill="none" stroke="var(--cyan)" strokeWidth="3" />
              <line x1="100" y1="45" x2="188" y2="45" stroke="var(--amber)" strokeWidth="3" />
              <line x1="232" y1="45" x2="320" y2="45" stroke="var(--cyan)" strokeWidth="3" />
              {/* Bulb */}
              {circuitOn && (
                <motion.circle
                  cx="210"
                  cy="45"
                  r="34"
                  fill="#FCD34D"
                  initial={{ opacity: 0.3, scale: 0.7 }}
                  animate={{ opacity: [0.45, 0.75, 0.45], scale: [0.95, 1.08, 0.95] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              )}
              <circle cx="210" cy="45" r="20" fill={circuitOn ? '#FEF08A' : 'var(--surface)'} stroke="var(--amber)" strokeWidth="2.4" />
              <text x="210" y="50" textAnchor="middle" fontFamily="Cairo" fontSize="13" fontWeight="800" fill={circuitOn ? '#1E1302' : 'var(--ink2)'}>
                {circuitOn ? '💡' : 'مطفأ'}
              </text>
              {/* Beaker with solution */}
              <path d="M145 100 L145 168 Q145 178 158 178 L262 178 Q275 178 275 168 L275 100" fill="var(--surface)" stroke="var(--line-strong)" strokeWidth="2.4" />
              <path d="M148 122 L148 166 Q148 175 158 175 L262 175 Q272 175 272 166 L272 122 Z" fill={isAcids ? 'rgba(244,63,94,.2)' : 'rgba(56,189,248,.22)'} />
              {/* Electrodes */}
              <rect x="166" y="128" width="8" height="38" rx="2" fill="#94A3B8" />
              <rect x="246" y="128" width="8" height="38" rx="2" fill="#94A3B8" />
              {/* Free ions */}
              <text x="210" y="156" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="13" fontWeight="800" fill="var(--ink)" direction="ltr">
                {isAcids ? 'H⁺   Cl⁻' : 'Na⁺   OH⁻'}
              </text>
            </svg>
            <p className="text-[.9rem] text-ink2 mt-2">
              المحلول المختبر: <Formula>{isAcids ? 'HCl(aq)' : 'NaOH(aq)'}</Formula>
            </p>
          </div>

          <Button
            variant={circuitOn ? 'emerald' : 'gold'}
            block
            onClick={() => {
              setCircuitOn(true);
              tone('ok');
            }}
          >
            <Zap size={17} />
            {circuitOn
              ? `✓ أضاء المصباح بقوة! محاليل ${isAcids ? 'الحموض' : 'القواعد'} توصل الكهرباء`
              : 'أغلق الدارة الكهربائية لاختبار التوصيل'}
          </Button>
        </div>
      )}

      {/* TAB 2: Mg + HCl + Pop Test (Acids only) */}
      {isAcids && tab === 2 && (
        <div className="space-y-3 text-center">
          <div className="rounded-[18px] bg-surface2 border border-line p-4">
            <svg viewBox="0 0 420 190" className="w-full max-w-[420px] mx-auto h-auto" role="img" aria-label="تفاعل المغنيسيوم مع حمض الهيدروكلوريك واختبار الفرقعة">
              <path d="M180 44 L180 150 Q180 172 210 172 Q240 172 240 150 L240 44" fill="var(--surface)" stroke="var(--line-strong)" strokeWidth="2.5" />
              <path d="M183 105 L183 149 Q183 169 210 169 Q237 169 237 149 L237 105 Z" fill="rgba(244,63,94,.2)" />
              {mgDropped && (
                <>
                  <rect x="198" y="146" width="24" height="10" rx="3" fill="#E2E8F0" />
                  {[196, 210, 224].map((bx, i) => (
                    <motion.circle
                      key={i}
                      cx={bx}
                      r="4"
                      fill="#FCD34D"
                      initial={{ cy: 146, opacity: 0.9 }}
                      animate={{ cy: [146, 54], opacity: [0.95, 0] }}
                      transition={{ duration: 1.3, delay: i * 0.3, repeat: Infinity }}
                    />
                  ))}
                </>
              )}
              {popTested && (
                <motion.g initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                  <circle cx="210" cy="34" r="24" fill="#F59E0B" opacity="0.35" />
                  <text x="210" y="39" textAnchor="middle" fontFamily="Cairo" fontSize="14" fontWeight="900" fill="var(--amber-ink)">
                    💥 POP! فرقعة
                  </text>
                </motion.g>
              )}
              <text x="330" y="128" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="12.5" fontWeight="800" fill="var(--emerald-ink)" direction="ltr">
                Mg + 2HCl → MgCl₂ + H₂↑
              </text>
            </svg>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button
              variant={mgDropped ? 'emerald' : 'gold'}
              className="flex-1 min-w-[180px]"
              onClick={() => {
                setMgDropped(true);
                tone('whoosh');
              }}
            >
              <Droplets size={16} /> 1) أضف شريط Mg إلى HCl
            </Button>
            <Button
              variant={popTested ? 'emerald' : 'violet'}
              className="flex-1 min-w-[180px]"
              disabled={!mgDropped}
              onClick={() => {
                setPopTested(true);
                tone('pop');
              }}
            >
              <Flame size={16} /> 2) قرّب عود ثقاب مشتعلاً (اختبار الفرقعة)
            </Button>
          </div>
          {popTested && (
            <Feedback tone="ok">
              💥 صوت الفرقعة مع لهب أزرق خفيف يثبت أن الغاز المتصاعد هو <b>غاز الهيدروجين</b> <Formula>H₂</Formula>! (نُنفّذه بإشراف المعلم فقط).
            </Feedback>
          )}
        </div>
      )}

      {/* Final synthesis question once all tabs are completed */}
      {allExperimentsDone ? (
        <div className="pt-3 border-t border-line space-y-2.5">
          <Tag tone="green">✓ أنهيت جميع تجارب المختبر ({totalTabs}/{totalTabs})</Tag>
          <h4 className="font-head font-bold text-[1rem]">
            سؤال الاستنتاج: أيّ عبارة تلخّص نتائج تجاربك في مختبر {isAcids ? 'الحموض' : 'القواعد'} بدقة؟
          </h4>
          <div className="grid gap-2">
            <button
              type="button"
              disabled={checkSolved}
              className={cx('opt', checkSolved && 'ok')}
              onClick={() => answerSummary(true)}
            >
              <span>
                {isAcids
                  ? 'الحموض تحوّل دوار الشمس الزرقاء إلى حمراء، توصل الكهرباء، وتتفاعل مع الفلزات مطلقةً H₂.'
                  : 'القواعد تحوّل دوار الشمس الحمراء إلى زرقاء، ومحاليلها المائية توصل الكهرباء.'}
              </span>
            </button>
            <button
              type="button"
              disabled={checkSolved}
              className="opt"
              onClick={() => answerSummary(false)}
            >
              <span>
                {isAcids
                  ? 'الحموض لا توصل الكهرباء ولا تغيّر لون ورقة دوار الشمس.'
                  : 'القواعد تحوّل دوار الشمس الزرقاء إلى حمراء ولا توصل الكهرباء.'}
              </span>
            </button>
          </div>
        </div>
      ) : (
        <p className="text-center text-ink2 text-[.86rem]">
          أكمل جميع التبويبات بالأعلى ({(litmusDone ? 1 : 0) + (condDone ? 1 : 0) + (isAcids && popDone ? 1 : 0)} من {totalTabs}) لفتح سؤال الاستنتاج.
        </p>
      )}

      {fb && <Feedback tone={fb.tone}>{fb.text}</Feedback>}
    </div>
  );
}
