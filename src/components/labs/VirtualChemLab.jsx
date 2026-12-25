import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Flame, Droplets, FlaskConical, Sparkles, Thermometer } from 'lucide-react';
import { shuffle, cx } from '../../lib/utils';
import { correct, wrong } from '../../lib/rewards';
import { tone } from '../../lib/sound';
import { fireConfetti } from '../../lib/confetti';
import { renderRich } from '../ui/RichText';
import Button from '../ui/Button';
import { Feedback, Tag } from '../ui/primitives';

/* =====================================================================
   VirtualChemLab — Interactive animated lab stations for World 2 & World 3:
     - act3_al_h2so4 : Al(s) + H₂SO₄(aq) in wooden clamp → bubbles + thermometer rises
     - act4_iodine   : Iodine drop on bread (dark purple/black) vs milk (unchanged)
     - act5_precip   : AgNO₃(aq) + NaCl(aq) → white insoluble precipitate AgCl(s)
     - act6_cabbage  : Red cabbage extract → RED in HCl, GREEN in NaHCO₃ + tea note
     - act7_mg_burn  : Sandpaper Mg ribbon + Bunsen flame → bright white flash + MgO
     - w3_act7_oxide : Burning sulfur (SO₂ acid oxide) vs Metal oxide (basic oxide)
   ===================================================================== */

const STATIONS = {
  act3_al_h2so4: {
    tag: 'نشاط (3) من الكتاب المدرسي',
    title: 'تفاعل الألمنيوم مع حمض الكبريتيك [[Al(s) + H₂SO₄(aq)]]',
    instruction: 'الأنبوب مثبت بماسك خشبي للسلامة. أضف شريط الألمنيوم إلى حمض الكبريتيك المخفف وراقب الفقاعات وميزان الحرارة.',
    actions: [{ id: 'drop', label: '🧪 أضف شريط الألمنيوم إلى الحمض', variant: 'gold' }],
    q: 'ما الدلالتان اللتان تثبتان حدوث تفاعل كيميائي في نشاط (3)؟',
    opts: [
      'تصاعد فقاعات غاز الهيدروجين [[H₂]] وارتفاع درجة حرارة الأنبوب (انطلاق حرارة)',
      'تجمّد المحلول وتكوّن راسب أسود',
      'تغيّر لون الزجاج فقط دون غاز أو حرارة',
    ],
    fb: 'أحسنت! نستخدم الماسك الخشبي لأن التفاعل **طارد للحرارة** ويُطلق غاز الهيدروجين [[H₂]].',
  },

  act4_iodine: {
    tag: 'نشاط (4) من الكتاب المدرسي',
    title: 'تأثير محلول اليود على الخبز والحليب',
    instruction: 'قطّر محلول اليود البني على **كلٍّ من الخبز والحليب** وقارن تغيّر اللون بينهما!',
    actions: [
      { id: 'bread', label: '🍞 قطّر اليود على قطعة الخبز', variant: 'gold' },
      { id: 'milk', label: '🥛 قطّر اليود على الحليب', variant: 'ghost' },
    ],
    requireAllActions: true,
    q: 'ماذا استنتجت من مقارنة قطعة الخبز مع الحليب بعد إضافة اليود؟',
    opts: [
      'تحوّل لون اليود إلى أزرق داكن/بنفسجي مسودّ على الخبز (دلالة تفاعل مع النشا)، بينما لم يتغير مع الحليب',
      'تحوّل الحليب إلى أزرق داكن والخبز لم يتغير',
      'لم يحدث تفاعل في أي منهما',
    ],
    fb: 'دقة ملاحظة ممتازة! تغيّر اللون على الخبز دلالة تفاعل كيميائي يكشف عن **النشا**، أما الحليب فلا يحتوي نشا.',
  },

  act5_precip: {
    tag: 'نشاط (5) من الكتاب المدرسي',
    title: 'تفاعل نترات الفضة مع ملح الطعام [[AgNO₃(aq) + NaCl(aq)]]',
    instruction: 'لدينا محلولان شفافان تماماً. اسكب محلول [[AgNO₃]] فوق محلول [[NaCl]] وراقب قاع الكأس.',
    actions: [{ id: 'pour', label: '💧 اسكب محلول AgNO₃ فوق NaCl', variant: 'gold' }],
    q: 'ما الدلالة الكيميائية الواضحة في قاع الكأس وما اسم المادة المتكوّنة؟',
    opts: [
      'تشكّل راسب أبيض غير ذائب هو كلوريد الفضة [[AgCl(s)]]',
      'تبخّر الماء بالكامل دون مادة جديدة',
      'انبعاث ضوء ساطع من الكأس',
    ],
    fb: 'ممتاز! تشكّل **الراسب الأبيض** [[AgCl(s)]] من محلولين شفافين دليل قاطع على حدوث تفاعل كيميائي.',
  },

  act6_cabbage: {
    tag: 'نشاط (6) من الكتاب المدرسي',
    title: 'الكاشف الطبيعي: مغلي أوراق الملفوف الأحمر',
    instruction: 'أضف عصير الملفوف الأحمر البنفسجي إلى كأس الحمض [[HCl]] وإلى كأس القاعدة [[NaHCO₃]] وراقب الألوان!',
    actions: [
      { id: 'acid', label: '🔴 أضف الكاشف إلى حمض HCl', variant: 'gold' },
      { id: 'base', label: '🟢 أضف الكاشف إلى بيكربونات الصوديوم NaHCO₃', variant: 'emerald' },
    ],
    requireAllActions: true,
    note: '☕ **أفكر (من الكتاب):** الشاي الأسود أيضاً كاشف طبيعي! عند عصر الليمون (حمض) عليه يصبح لونه أصفر فاتحاً.',
    q: 'كيف تغيّر لون كاشف الملفوف الأحمر في الوسطين الحمضي والقاعدي؟',
    opts: [
      'أحمر/وردي في الحمض [[HCl]]، وأخضر/أزرق مخضرّ في القاعدة [[NaHCO₃]]',
      'أخضر في الحمض وأحمر في القاعدة',
      'بقي بنفسجياً في الكأسين',
    ],
    fb: 'رائع! تغيّر لون الكاشف الطبيعي دلالة تفاعل كيميائي يميّز الحموض عن القواعد بأمان.',
  },

  act7_mg_burn: {
    tag: 'نشاط (7) من الكتاب المدرسي',
    title: 'احتراق شريط المغنيسيوم [[2Mg(s) + O₂(g) → 2MgO(s)]]',
    instruction: 'أولاً نظّف شريط المغنيسيوم بورق الصنفرة لإزالة طبقة الأكسيد الباهتة، ثم أشعله فوق لهب بنسن!',
    actions: [
      { id: 'sand', label: '🧽 1) نظّف الشريط بورق الصنفرة', variant: 'ghost' },
      { id: 'burn', label: '🔥 2) أشعل شريط المغنيسيوم باللهب', variant: 'gold', needs: 'sand' },
    ],
    requireAllActions: true,
    q: 'لماذا نظّفنا شريط المغنيسيوم بورق الصنفرة أولاً، وما دلالة التفاعل عند احتراقه؟',
    opts: [
      'لإزالة طبقة الأكسيد العازلة؛ والدلالة هي انبعاث وميض ضوئي أبيض ساطع وتكوّن مسحوق [[MgO]] الأبيض',
      'لجعله أثقل وزناً؛ والدلالة تكوّن راسب أزرق',
      'لتبريده فقط؛ ولا تنتج مادة جديدة',
    ],
    fb: 'ممتاز! انبعاث الضوء والحرارة وتكوّن مسحوق أبيض جديد [[MgO]] من أروع دلالات التفاعل الكيميائي.',
  },

  w3_act7_oxide: {
    tag: 'نشاط (7) — جناح الأكاسيد',
    title: 'مقارنة أكسيد اللافلز [[SO₂]] وأكسيد الفلز [[MgO]]',
    instruction: 'اختبر كلاً من غاز [[SO₂]] (من حرق الكبريت) ومحلول أكسيد المغنيسيوم [[MgO]] بورق دوار الشمس المبلّل بالماء.',
    actions: [
      { id: 'sulfur', label: '🔥 1) احرق الكبريت واختبر غاز SO₂ بورقة زرقاء مبللة', variant: 'gold' },
      { id: 'metal', label: '🧪 2) أذب أكسيد المغنيسيوم MgO واختبره بورقة حمراء', variant: 'emerald' },
    ],
    requireAllActions: true,
    q: 'كيف نفرّق بين الأكسيد الحمضي والأكسيد القاعدي باستخدام ورقة دوار الشمس المبللة؟',
    opts: [
      'أكسيد اللافلز [[SO₂]] يحوّل الزرقاء إلى حمراء (أكسيد حمضي)، وأكسيد الفلز [[MgO]] يحوّل الحمراء إلى زرقاء (أكسيد قاعدي)',
      'أكسيد الفلز يحوّل الزرقاء إلى حمراء دائماً',
      'الأكاسيد لا تؤثر في ورقة دوار الشمس أبداً',
    ],
    fb: 'قاعدة ذهبية: **أكسيد لافلز = حمضي** (يحمّر الزرقاء)، و**أكسيد فلز = قاعدي** (يزرّق الحمراء)!',
  },
};

function StationVisual({ id, doneActions }) {
  const has = (k) => doneActions.has(k);

  if (id === 'act3_al_h2so4') {
    const active = has('drop');
    return (
      <svg viewBox="0 0 420 200" className="w-full max-w-[420px] mx-auto h-auto" role="img" aria-label="تجربة الألمنيوم وحمض الكبريتيك">
        {/* Wooden clamp */}
        <rect x="64" y="64" width="110" height="16" rx="6" fill="#92400E" stroke="#D97706" strokeWidth="1.5" />
        <text x="115" y="56" textAnchor="middle" fontFamily="Cairo" fontSize="11" fill="var(--ink2)">
          ماسك خشبي
        </text>
        {/* Test tube */}
        <path d="M174 30 L174 150 Q174 176 200 176 Q226 176 226 150 L226 30" fill="var(--surface)" stroke="var(--line-strong)" strokeWidth="2.5" />
        {/* H2SO4 liquid */}
        <path d="M176 96 L176 149 Q176 173 200 173 Q224 173 224 149 L224 96 Z" fill="rgba(56,189,248,.22)" />
        {/* Al strip */}
        {active && (
          <motion.rect
            x="192"
            y="138"
            width="16"
            height="28"
            rx="3"
            fill="#CBD5E1"
            stroke="#F8FAFC"
            initial={{ y: -90 }}
            animate={{ y: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 14 }}
          />
        )}
        {/* Rising H2 bubbles */}
        {active &&
          [188, 200, 212, 195, 206].map((bx, i) => (
            <motion.circle
              key={i}
              cx={bx}
              r={3.5 + (i % 2)}
              fill="#FCD34D"
              initial={{ cy: 150, opacity: 0.9 }}
              animate={{ cy: [150, 50], opacity: [0.95, 0] }}
              transition={{ duration: 1.4, delay: i * 0.25, repeat: Infinity }}
            />
          ))}
        {/* Thermometer */}
        <g transform="translate(295, 28)">
          <rect x="14" y="0" width="16" height="118" rx="8" fill="var(--surface)" stroke="var(--line-strong)" strokeWidth="2" />
          <circle cx="22" cy="126" r="16" fill="#F43F5E" stroke="var(--line-strong)" strokeWidth="2" />
          <motion.rect
            x="18"
            width="8"
            rx="4"
            fill="#F43F5E"
            initial={{ y: 88, height: 34 }}
            animate={{ y: active ? 22 : 88, height: active ? 100 : 34 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
          <text x="64" y="45" fontFamily="JetBrains Mono" fontSize="16" fontWeight="800" fill={active ? '#FB7185' : 'var(--ink2)'}>
            {active ? '54°C 🔥' : '22°C'}
          </text>
          <text x="64" y="68" fontFamily="Cairo" fontSize="11.5" fill="var(--ink2)">
            {active ? 'طارد للحرارة!' : 'حرارة الغرفة'}
          </text>
        </g>
        {active && (
          <text x="200" y="22" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="12.5" fontWeight="800" fill="var(--amber-ink)">
            ↑ H₂(g) فقاعات غاز
          </text>
        )}
      </svg>
    );
  }

  if (id === 'act4_iodine') {
    const bread = has('bread');
    const milk = has('milk');
    return (
      <svg viewBox="0 0 420 190" className="w-full max-w-[420px] mx-auto h-auto" role="img" aria-label="اليود على الخبز والحليب">
        {/* Bread slice */}
        <g transform="translate(48, 42)">
          <rect width="128" height="92" rx="22" fill="#FDE68A" stroke="#D97706" strokeWidth="3" />
          <motion.circle
            cx="64"
            cy="46"
            r={bread ? 28 : 0}
            fill="#1E1B4B"
            initial={{ r: 0 }}
            animate={{ r: bread ? 28 : 0 }}
            transition={{ duration: 0.6 }}
          />
          <text x="64" y="118" textAnchor="middle" fontFamily="Cairo" fontSize="13" fontWeight="800" fill="var(--ink)">
            قطعة خبز (نشا)
          </text>
          <text x="64" y="136" textAnchor="middle" fontFamily="Cairo" fontSize="11.5" fontWeight="700" fill={bread ? 'var(--emerald-ink)' : 'var(--ink2)'}>
            {bread ? 'بنفسجي مسودّ ✓ تفاعل' : 'بانتظار قطرة اليود'}
          </text>
        </g>
        {/* Milk dish */}
        <g transform="translate(242, 42)">
          <ellipse cx="64" cy="48" rx="62" ry="38" fill="#F8FAFC" stroke="var(--line-strong)" strokeWidth="3" />
          <motion.circle
            cx="64"
            cy="48"
            r={milk ? 20 : 0}
            fill="#B45309"
            opacity="0.7"
            initial={{ r: 0 }}
            animate={{ r: milk ? 20 : 0 }}
            transition={{ duration: 0.6 }}
          />
          <text x="64" y="118" textAnchor="middle" fontFamily="Cairo" fontSize="13" fontWeight="800" fill="var(--ink)">
            طبق حليب
          </text>
          <text x="64" y="136" textAnchor="middle" fontFamily="Cairo" fontSize="11.5" fontWeight="700" fill={milk ? 'var(--amber-ink)' : 'var(--ink2)'}>
            {milk ? 'بقي بنيّاً (لا تفاعل)' : 'بانتظار قطرة اليود'}
          </text>
        </g>
      </svg>
    );
  }

  if (id === 'act5_precip') {
    const poured = has('pour');
    return (
      <svg viewBox="0 0 420 195" className="w-full max-w-[420px] mx-auto h-auto" role="img" aria-label="تكون راسب كلوريد الفضة الأبيض">
        {/* Beaker */}
        <path d="M145 48 L145 155 Q145 170 162 170 L258 170 Q275 170 275 155 L275 48" fill="var(--surface)" stroke="var(--line-strong)" strokeWidth="2.6" />
        {/* Clear NaCl solution */}
        <path d="M148 92 L148 154 Q148 167 162 167 L258 167 Q272 167 272 154 L272 92 Z" fill={poured ? 'rgba(226,232,240,.35)' : 'rgba(56,189,248,.16)'} />
        {/* Settling white precipitate AgCl(s) */}
        {poured && (
          <>
            <motion.rect
              x="150"
              width="120"
              rx="8"
              fill="#F8FAFC"
              stroke="#CBD5E1"
              initial={{ y: 95, height: 10, opacity: 0.4 }}
              animate={{ y: 146, height: 21, opacity: 0.96 }}
              transition={{ duration: 1.1, ease: 'easeOut' }}
            />
            {[168, 190, 212, 234, 252].map((px, i) => (
              <motion.circle
                key={i}
                cx={px}
                r="4"
                fill="#FFFFFF"
                initial={{ cy: 96, opacity: 1 }}
                animate={{ cy: 152, opacity: 0.85 }}
                transition={{ duration: 0.9, delay: i * 0.12 }}
              />
            ))}
          </>
        )}
        <text x="210" y="34" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="13.5" fontWeight="800" fill="var(--ink)" direction="ltr">
          {poured ? 'AgNO₃(aq) + NaCl(aq) → AgCl(s)↓ + NaNO₃(aq)' : 'NaCl(aq) محلول شفاف'}
        </text>
        <text x="210" y="189" textAnchor="middle" fontFamily="Cairo" fontSize="12" fontWeight="700" fill={poured ? 'var(--emerald-ink)' : 'var(--ink2)'}>
          {poured ? '✓ راسب أبيض كثيف AgCl(s) في القاع' : 'اسكب نترات الفضة لبدء التفاعل'}
        </text>
      </svg>
    );
  }

  if (id === 'act6_cabbage') {
    const acid = has('acid');
    const base = has('base');
    return (
      <svg viewBox="0 0 420 190" className="w-full max-w-[420px] mx-auto h-auto" role="img" aria-label="كاشف الملفوف الأحمر">
        {/* Beaker 1: HCl */}
        <g transform="translate(65, 36)">
          <path d="M0 10 L0 105 Q0 118 14 118 L94 118 Q108 118 108 105 L108 10" fill="var(--surface)" stroke="var(--line-strong)" strokeWidth="2.4" />
          <motion.path
            d="M3 45 L3 104 Q3 115 14 115 L94 115 Q105 115 105 104 L105 45 Z"
            animate={{ fill: acid ? '#F43F5E' : 'rgba(139,92,246,.35)' }}
            transition={{ duration: 0.6 }}
          />
          <text x="54" y="138" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="13" fontWeight="800" fill="var(--ink)">
            HCl (حمض)
          </text>
          <text x="54" y="154" textAnchor="middle" fontFamily="Cairo" fontSize="11.5" fontWeight="700" fill={acid ? '#FB7185' : 'var(--ink2)'}>
            {acid ? 'أحمر ساطع!' : 'بنفسجي قبل الإضافة'}
          </text>
        </g>
        {/* Beaker 2: NaHCO3 */}
        <g transform="translate(246, 36)">
          <path d="M0 10 L0 105 Q0 118 14 118 L94 118 Q108 118 108 105 L108 10" fill="var(--surface)" stroke="var(--line-strong)" strokeWidth="2.4" />
          <motion.path
            d="M3 45 L3 104 Q3 115 14 115 L94 115 Q105 115 105 104 L105 45 Z"
            animate={{ fill: base ? '#10B981' : 'rgba(139,92,246,.35)' }}
            transition={{ duration: 0.6 }}
          />
          <text x="54" y="138" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="13" fontWeight="800" fill="var(--ink)">
            NaHCO₃ (قاعدة)
          </text>
          <text x="54" y="154" textAnchor="middle" fontFamily="Cairo" fontSize="11.5" fontWeight="700" fill={base ? 'var(--emerald-ink)' : 'var(--ink2)'}>
            {base ? 'أخضر زمردي!' : 'بنفسجي قبل الإضافة'}
          </text>
        </g>
      </svg>
    );
  }

  if (id === 'act7_mg_burn') {
    const sanded = has('sand');
    const burned = has('burn');
    return (
      <svg viewBox="0 0 420 195" className="w-full max-w-[420px] mx-auto h-auto" role="img" aria-label="احتراق شريط المغنيسيوم">
        {/* Bunsen burner */}
        <rect x="196" y="132" width="28" height="44" rx="5" fill="#475569" stroke="var(--line-strong)" />
        <path d="M210 92 Q226 116 210 132 Q194 116 210 92 Z" fill="#38BDF8" opacity="0.85" />
        {/* Mg ribbon */}
        {!burned && (
          <rect
            x="160"
            y="72"
            width="100"
            height="12"
            rx="4"
            fill={sanded ? '#F1F5F9' : '#64748B'}
            stroke={sanded ? '#FFFFFF' : '#475569'}
            strokeWidth="2"
          />
        )}
        {/* Bright white flash + MgO ash */}
        {burned && (
          <>
            <motion.circle
              cx="210"
              cy="82"
              r="52"
              fill="#FEF08A"
              initial={{ scale: 0.3, opacity: 1 }}
              animate={{ scale: [0.9, 1.15, 0.95], opacity: [0.9, 0.55, 0.75] }}
              transition={{ duration: 1.4, repeat: Infinity }}
            />
            <circle cx="210" cy="82" r="22" fill="#FFFFFF" />
            <ellipse cx="210" cy="176" rx="46" ry="8" fill="#F8FAFC" stroke="#CBD5E1" />
          </>
        )}
        <text x="210" y="28" textAnchor="middle" fontFamily="Cairo" fontSize="13.5" fontWeight="800" fill={burned ? 'var(--amber-ink)' : 'var(--ink)'}>
          {burned
            ? '✨ وميض أبيض ساطع + مسحوق MgO الأبيض!'
            : sanded
            ? '✓ الشريط لامع ونظيف (أُزيلت طبقة الأكسيد) — جاهز للإشعال'
            : 'شريط Mg مغطّى بطبقة أكسيد رمادية باهتة'}
        </text>
      </svg>
    );
  }

  // w3_act7_oxide
  const sulfur = has('sulfur');
  const metal = has('metal');
  return (
    <svg viewBox="0 0 420 190" className="w-full max-w-[420px] mx-auto h-auto" role="img" aria-label="أكسيد حمضي مقابل أكسيد قاعدي">
      {/* Left: SO2 + blue litmus -> red */}
      <g transform="translate(55, 34)">
        <rect width="130" height="106" rx="16" fill="var(--surface)" stroke={sulfur ? '#F43F5E' : 'var(--line-strong)'} strokeWidth="2" />
        <text x="65" y="28" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="13" fontWeight="800" fill="var(--amber-ink)">
          S + O₂ → SO₂
        </text>
        <motion.rect
          x="45"
          y="44"
          width="40"
          height="46"
          rx="6"
          animate={{ fill: sulfur ? '#F43F5E' : '#38BDF8' }}
          transition={{ duration: 0.6 }}
        />
        <text x="65" y="130" textAnchor="middle" fontFamily="Cairo" fontSize="12" fontWeight="800" fill={sulfur ? '#FB7185' : 'var(--ink2)'}>
          {sulfur ? 'ورقة زرقاء ← حمراء (أكسيد حمضي)' : 'ورقة دوار شمس زرقاء مبللة'}
        </text>
      </g>
      {/* Right: MgO + red litmus -> blue */}
      <g transform="translate(235, 34)">
        <rect width="130" height="106" rx="16" fill="var(--surface)" stroke={metal ? '#38BDF8' : 'var(--line-strong)'} strokeWidth="2" />
        <text x="65" y="28" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="13" fontWeight="800" fill="var(--emerald-ink)">
          MgO + H₂O
        </text>
        <motion.rect
          x="45"
          y="44"
          width="40"
          height="46"
          rx="6"
          animate={{ fill: metal ? '#38BDF8' : '#F43F5E' }}
          transition={{ duration: 0.6 }}
        />
        <text x="65" y="130" textAnchor="middle" fontFamily="Cairo" fontSize="12" fontWeight="800" fill={metal ? 'var(--cyan-ink)' : 'var(--ink2)'}>
          {metal ? 'ورقة حمراء ← زرقاء (أكسيد قاعدي)' : 'ورقة دوار شمس حمراء مبللة'}
        </text>
      </g>
    </svg>
  );
}

export default function VirtualChemLab({ step, ctx, onDone }) {
  const stationIds = step.stations || ['act3_al_h2so4'];
  const [sIdx, setSIdx] = useState(0);
  const [doneActions, setDoneActions] = useState(() => new Set());
  const [solved, setSolved] = useState(false);
  const [tries, setTries] = useState(0);
  const [fb, setFb] = useState(null);
  const [allDone, setAllDone] = useState(false);

  const stId = stationIds[sIdx];
  const st = STATIONS[stId];
  const order = useMemo(() => shuffle(st.opts.map((_, i) => i)), [stId]);

  const readyForQ = st.requireAllActions
    ? st.actions.every((a) => doneActions.has(a.id))
    : doneActions.size > 0;

  const runAction = (act) => {
    if (act.needs && !doneActions.has(act.needs)) {
      tone('bad');
      setFb({ tone: 'warn', text: 'نفّذ الخطوة الأولى أولاً (تنظيف الشريط بورق الصنفرة) قبل الإشعال!' });
      return;
    }
    tone('whoosh');
    setFb(null);
    setDoneActions((prev) => new Set(prev).add(act.id));
  };

  const answer = (origIdx) => {
    if (solved) return;
    const nextTries = tries + 1;
    setTries(nextTries);
    if (origIdx === 0) {
      correct(ctx.key(`vl${sIdx}`), 15, nextTries === 1);
      fireConfetti();
      setSolved(true);
      setFb({ tone: 'ok', text: st.fb });
    } else {
      wrong();
      setFb({ tone: 'bad', text: 'راقب نتيجة التجربة على الشاشة بدقة وحاول مجدداً!' });
    }
  };

  const nextStation = () => {
    if (sIdx < stationIds.length - 1) {
      setSIdx((i) => i + 1);
      setDoneActions(new Set());
      setSolved(false);
      setTries(0);
      setFb(null);
    } else {
      setAllDone(true);
      onDone();
    }
  };

  if (allDone) {
    return (
      <div className="space-y-3">
        <Feedback tone="ok" className="text-center">
          <div className="text-[2.2rem] leading-none mb-1">🧪</div>
          <b className="block font-head text-[1.1rem]">أنجزت جميع محطات المختبر الافتراضي بنجاح!</b>
        </Feedback>
        <Button
          variant="ghost"
          block
          onClick={() => {
            setSIdx(0);
            setDoneActions(new Set());
            setSolved(false);
            setTries(0);
            setFb(null);
            setAllDone(false);
          }}
        >
          ↺ إعادة المحطات (وضع التدريب)
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <Tag tone="gold">
          <FlaskConical size={14} /> المحطة {sIdx + 1} من {stationIds.length} • {st.tag}
        </Tag>
        {step.hints?.length > 0 && (
          <Button variant="violet" size="sm" onClick={ctx.openHint}>
            💡 تلميح
          </Button>
        )}
      </div>

      <h3 className="font-head font-extrabold text-[1.12rem]">{renderRich(st.title)}</h3>
      <p className="text-ink2 text-[.92rem]">{renderRich(st.instruction)}</p>

      {/* Visual stage */}
      <div className="rounded-[18px] bg-surface2 border border-line p-3.5">
        <StationVisual id={stId} doneActions={doneActions} />
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2.5">
        {st.actions.map((a) => {
          const isDone = doneActions.has(a.id);
          return (
            <Button
              key={a.id}
              variant={isDone ? 'emerald' : a.variant || 'gold'}
              className="flex-1 min-w-[200px]"
              onClick={() => runAction(a)}
            >
              {isDone ? `✓ ${a.label}` : a.label}
            </Button>
          );
        })}
      </div>

      {readyForQ && st.note && <Feedback tone="info">{st.note}</Feedback>}

      {/* Observation check */}
      {readyForQ && (
        <div className="pt-2 border-t border-line space-y-2.5">
          <h4 className="font-head font-bold text-[1.02rem]">{renderRich(st.q)}</h4>
          <div className="grid gap-2">
            {order.map((origIdx) => (
              <button
                key={origIdx}
                type="button"
                disabled={solved}
                onClick={() => answer(origIdx)}
                className={cx('opt', solved && origIdx === 0 && 'ok')}
              >
                <span className="flex-1">{renderRich(st.opts[origIdx])}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {fb && <Feedback tone={fb.tone}>{fb.text}</Feedback>}

      {solved && (
        <Button variant="emerald" block onClick={nextStation}>
          {sIdx < stationIds.length - 1 ? 'المحطة التالية ◀' : 'إنهاء المختبر ✓'}
        </Button>
      )}
    </div>
  );
}
