import { motion } from 'framer-motion';
import { GlowingScaleSVG } from '../labs/PhysicsBalanceScale';
import { registerExplainerScenes } from './explainerScenes';

const EX_CA = {
  L: [
    { f: 'Ca', st: '(s)', atoms: { Ca: 1 } },
    { f: 'O₂', st: '(g)', atoms: { O: 2 } },
  ],
  R: [{ f: 'CaO', st: '(s)', atoms: { Ca: 1, O: 1 } }],
};

const EX_H2O = {
  L: [
    { f: 'H₂', st: '(g)', atoms: { H: 2 } },
    { f: 'O₂', st: '(g)', atoms: { O: 2 } },
  ],
  R: [{ f: 'H₂O', st: '(l)', atoms: { H: 2, O: 1 } }],
};

/**
 * Registers all 4 World 2 SVG explainer scenes (S5, S6, S7, S8).
 * Imported once from engines/index.js.
 */
registerExplainerScenes({
  /* ---------- SESSION 5: Activity 1 Scale & Activity 2 Balloon ---------- */
  w2_mass_balloon: [
    {
      cap: '**نشاط (1) — قانون حفظ الكتلة:** عند تفاعل [[2H₂(g) + O₂(g) → 2H₂O(l)]]، نلاحظ أن **عدد ذرات كل عنصر** متساوٍ في الطرفين (4 هيدروجين + 2 أكسجين)، لذلك تبقى كفّتا الميزان متساويتين تماماً!',
      render: () => <GlowingScaleSVG eq={EX_H2O} coefs={[2, 1, 2]} leftCount={{ H: 4, O: 2 }} rightCount={{ H: 4, O: 2 }} allBal />,
    },
    {
      cap: '**نشاط (2) — بالون الخارصين وحمض الهيدروكلوريك:** عند إسقاط حبيبات الخارصين [[Zn(s)]] داخل حمض [[HCl(aq)]]، يتصاعد غاز الهيدروجين [[H₂(g)]] فينتفخ البالون — دليل قاطع على حدوث تفاعل كيميائي!',
      render: () => (
        <svg viewBox="0 0 580 215" className="w-full h-auto" role="img" aria-label="نشاط 2 انتفاخ البالون بغاز الهيدروجين">
          {/* Balloon inflating */}
          <motion.ellipse
            cx="290"
            cy="56"
            fill="rgba(245,158,11,.24)"
            stroke="#F59E0B"
            strokeWidth="2.4"
            initial={{ rx: 22, ry: 26 }}
            animate={{ rx: [24, 46, 42], ry: [28, 48, 44] }}
            transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 0.8 }}
          />
          <text x="290" y="61" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="14" fontWeight="800" fill="var(--amber-ink)">
            H₂(g)
          </text>
          {/* Conical flask */}
          <path d="M274 96 L274 124 L232 184 Q226 194 238 194 L342 194 Q354 194 348 184 L306 124 L306 96 Z" fill="var(--surface)" stroke="var(--line-strong)" strokeWidth="2.4" />
          <path d="M244 166 L236 184 Q233 190 242 190 L338 190 Q347 190 344 184 L336 166 Z" fill="rgba(56,189,248,.24)" />
          {/* Zn granules */}
          <circle cx="272" cy="183" r="5" fill="#94A3B8" />
          <circle cx="292" cy="184" r="5.5" fill="#94A3B8" />
          <circle cx="310" cy="182" r="4.5" fill="#94A3B8" />
          {/* Rising bubbles */}
          {[278, 290, 302].map((bx, i) => (
            <motion.circle
              key={i}
              cx={bx}
              r="3.5"
              fill="#FCD34D"
              initial={{ cy: 176, opacity: 0.9 }}
              animate={{ cy: [176, 98], opacity: [0.95, 0] }}
              transition={{ duration: 1.5, delay: i * 0.35, repeat: Infinity }}
            />
          ))}
          <text x="450" y="135" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="13" fontWeight="800" fill="var(--emerald-ink)" direction="ltr">
            Zn(s) + 2HCl(aq)
          </text>
          <text x="450" y="156" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="13" fontWeight="800" fill="var(--emerald-ink)" direction="ltr">
            → ZnCl₂(aq) + H₂(g)
          </text>
        </svg>
      ),
    },
    {
      cap: '**رموز الحالات الفيزيائية الأربع** تُكتب أسفل يمين كل صيغة: [[(s)]] صلب، [[(l)]] سائل، [[(g)]] غاز، و[[(aq)]] محلول مائي. وظروف التفاعل مثل التسخين [[Δ]] تُكتب **فوق السهم**.',
      render: () => (
        <svg viewBox="0 0 580 180" className="w-full h-auto" role="img" aria-label="الحالات الفيزيائية الأربع">
          {[
            ['(s)', 'مادة صلبة', 'مثل Zn(s)', '#F59E0B', 78],
            ['(l)', 'مادة سائلة', 'مثل H₂O(l)', '#38BDF8', 218],
            ['(g)', 'مادة غازية', 'مثل H₂(g)', '#A78BFA', 358],
            ['(aq)', 'محلول مائي', 'مثل HCl(aq)', '#10B981', 498],
          ].map(([sym, ar, ex, col, x]) => (
            <g key={sym} transform={`translate(${x - 60}, 28)`}>
              <rect width="120" height="122" rx="16" fill="var(--surface)" stroke={col} strokeWidth="2" />
              <text x="60" y="48" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="22" fontWeight="800" fill={col}>
                {sym}
              </text>
              <text x="60" y="80" textAnchor="middle" fontFamily="Cairo" fontSize="13.5" fontWeight="800" fill="var(--ink)">
                {ar}
              </text>
              <text x="60" y="104" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="11" fill="var(--ink2)">
                {ex}
              </text>
            </g>
          ))}
        </svg>
      ),
    },
  ],

  /* ---------- SESSION 6: Exact 4-frame balance explainer from reference ---------- */
  w2_balance: [
    {
      cap: '**مثال (1) من الكتاب:** [[Ca(s) + O₂(g) → CaO(s)]]. الكالسيوم متساوٍ (1=1)، لكن الأكسجين يساراً **2** ويميناً **1** فقط فالميزان مائل!',
      render: () => <GlowingScaleSVG eq={EX_CA} coefs={[1, 1, 1]} leftCount={{ Ca: 1, O: 2 }} rightCount={{ Ca: 1, O: 1 }} allBal={false} />,
    },
    {
      cap: 'نضع المعامل **2** قبل [[CaO]] ثم **2** قبل [[Ca]] (دون لمس الأرقام السفلية!) فيتوهّج الميزان بالأخضر ويتزن: [[2Ca(s) + O₂(g) → 2CaO(s)]].',
      render: () => <GlowingScaleSVG eq={EX_CA} coefs={[2, 1, 2]} leftCount={{ Ca: 2, O: 2 }} rightCount={{ Ca: 2, O: 2 }} allBal />,
    },
    {
      cap: '**مثال (2) من الكتاب:** [[K₂CO₃ + HNO₃ → KNO₃ + H₂O + CO₂]]. نبدأ بالذرة الأكبر غير H وO وهي **البوتاسيوم K (عدده 2)**، فنضع **2** قبل [[KNO₃]].',
      render: () => (
        <svg viewBox="0 0 580 205" className="w-full h-auto" role="img" aria-label="خطوة 1 من مثال 2">
          <rect x="20" y="16" width="540" height="58" rx="14" fill="var(--surface)" stroke="var(--line-strong)" strokeWidth="1.5" />
          <text x="290" y="52" textAnchor="middle" fontFamily="JetBrains Mono,monospace" fontSize="17" fontWeight="800" fill="var(--ink)" direction="ltr">
            K₂CO₃ + HNO₃ → 2KNO₃ + H₂O + CO₂
          </text>
          <g transform="translate(86,102)">
            <circle cx="0" cy="24" r="15" fill="#A855F7" stroke="#E9D5FF" strokeWidth="1.8" />
            <text x="0" y="29" textAnchor="middle" fill="#fff" fontFamily="JetBrains Mono" fontSize="12" fontWeight="800">K</text>
            <circle cx="34" cy="24" r="15" fill="#A855F7" stroke="#E9D5FF" strokeWidth="1.8" />
            <text x="34" y="29" textAnchor="middle" fill="#fff" fontFamily="JetBrains Mono" fontSize="12" fontWeight="800">K</text>
            <text x="17" y="58" textAnchor="middle" fontFamily="Cairo" fontSize="13.5" fontWeight="800" fill="var(--emerald-ink)">
              K: 2 = 2 ✓
            </text>
          </g>
          <g transform="translate(310,100)">
            <rect x="-15" y="4" width="235" height="60" rx="14" fill="var(--amber-bg)" stroke="var(--amber-line)" strokeWidth="1.6" />
            <text x="102" y="29" textAnchor="middle" fontFamily="Cairo" fontSize="13.5" fontWeight="800" fill="var(--amber-ink)">
              تنبيه: صار النيتروجين N = 2 يميناً
            </text>
            <text x="102" y="51" textAnchor="middle" fontFamily="IBM Plex Sans Arabic" fontSize="12.5" fontWeight="600" fill="var(--ink2)">
              الخطوة التالية ← نضع 2 قبل HNO₃
            </text>
          </g>
        </svg>
      ),
    },
    {
      cap: 'بوضع **2** قبل [[HNO₃]] تتزن جميع الذرات الخمس تلقائياً: **K:2**، **N:2**، **C:1**، **H:2**، و**O:9** في كل طرف!',
      render: () => (
        <svg viewBox="0 0 580 205" className="w-full h-auto" role="img" aria-label="اتزان مثال 2 الكامل">
          <rect x="20" y="16" width="540" height="58" rx="14" fill="var(--emerald-bg)" stroke="var(--emerald-line)" strokeWidth="1.8" />
          <text x="290" y="52" textAnchor="middle" fontFamily="JetBrains Mono,monospace" fontSize="17" fontWeight="800" fill="var(--emerald-ink)" direction="ltr">
            K₂CO₃ + 2HNO₃ → 2KNO₃ + H₂O + CO₂
          </text>
          {[
            ['K', '2=2', '#A855F7', 68],
            ['N', '2=2', '#818CF8', 179],
            ['C', '1=1', '#64748B', 290],
            ['H', '2=2', '#CBD5E1', 401],
            ['O', '9=9', '#38BDF8', 512],
          ].map(([sym, val, col, x]) => (
            <g key={sym}>
              <rect x={x - 46} y="100" width="92" height="76" rx="14" fill="var(--surface)" stroke="var(--emerald-line)" strokeWidth="1.5" />
              <circle cx={x} cy="126" r="14" fill={col} />
              <text x={x} y="131" textAnchor="middle" fill={sym === 'H' || sym === 'O' ? '#0F172A' : '#fff'} fontFamily="JetBrains Mono" fontSize="12" fontWeight="800">
                {sym}
              </text>
              <text x={x} y="162" textAnchor="middle" fill="var(--emerald-ink)" fontFamily="JetBrains Mono" fontSize="13" fontWeight="800">
                {val} ✓
              </text>
            </g>
          ))}
        </svg>
      ),
    },
  ],

  /* ---------- SESSION 7: Indicators 1 (Activities 3, 4, 5) ---------- */
  w2_ind1: [
    {
      cap: '**نشاط (3) — غاز وحرارة:** تفاعل [[Al + H₂SO₄]] يطلق فقاعات غاز الهيدروجين [[H₂]] ويرفع حرارة الأنبوب، لذا نمسكه بماسك خشبي.',
      render: () => (
        <svg viewBox="0 0 580 175" className="w-full h-auto" role="img" aria-label="دلالة الغاز والحرارة">
          <rect x="40" y="24" width="500" height="126" rx="18" fill="var(--amber-bg)" stroke="var(--amber-line)" strokeWidth="2" />
          <text x="290" y="72" textAnchor="middle" fontFamily="Cairo" fontSize="22" fontWeight="900" fill="var(--amber-ink)">
            🫧 انطلاق غاز H₂ + 🔥 ارتفاع الحرارة
          </text>
          <text x="290" y="114" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="15" fontWeight="800" fill="var(--ink)" direction="ltr">
            2Al(s) + 3H₂SO₄(aq) → Al₂(SO₄)₃(aq) + 3H₂(g)
          </text>
        </svg>
      ),
    },
    {
      cap: '**نشاط (4) — تغيّر اللون:** يتحوّل محلول اليود البني إلى **أزرق داكن/بنفسجي مسودّ** على الخبز (لوجود النشا)، بينما لا يتغيّر لونه على الحليب.',
      render: () => (
        <svg viewBox="0 0 580 175" className="w-full h-auto" role="img" aria-label="دلالة تغير اللون باليود">
          <rect x="40" y="24" width="235" height="126" rx="18" fill="var(--violet-bg)" stroke="var(--violet-line)" strokeWidth="2" />
          <text x="157" y="74" textAnchor="middle" fontFamily="Cairo" fontSize="19" fontWeight="900" fill="var(--ink)">
            🍞 خبز + يود
          </text>
          <text x="157" y="110" textAnchor="middle" fontFamily="Cairo" fontSize="14" fontWeight="800" fill="var(--violet-ink)">
            بنفسجي مسودّ ✓ تفاعل (نشا)
          </text>
          <rect x="305" y="24" width="235" height="126" rx="18" fill="var(--surface)" stroke="var(--line-strong)" strokeWidth="2" />
          <text x="422" y="74" textAnchor="middle" fontFamily="Cairo" fontSize="19" fontWeight="900" fill="var(--ink)">
            🥛 حليب + يود
          </text>
          <text x="422" y="110" textAnchor="middle" fontFamily="Cairo" fontSize="14" fontWeight="700" fill="var(--ink2)">
            يبقى بنيّاً ✗ لا تفاعل
          </text>
        </svg>
      ),
    },
    {
      cap: '**نشاط (5) — تشكّل راسب:** خلط محلولين شفافين [[AgNO₃(aq) + NaCl(aq)]] يكوّن **راسِباً أبيض غير ذائب** من كلوريد الفضة [[AgCl(s)]] يترسّب في القاع.',
      render: () => (
        <svg viewBox="0 0 580 175" className="w-full h-auto" role="img" aria-label="دلالة تشكل الراسب">
          <rect x="40" y="24" width="500" height="126" rx="18" fill="var(--emerald-bg)" stroke="var(--emerald-line)" strokeWidth="2" />
          <text x="290" y="72" textAnchor="middle" fontFamily="Cairo" fontSize="22" fontWeight="900" fill="var(--emerald-ink)">
            ❄️ تشكّل راسب أبيض AgCl(s)↓
          </text>
          <text x="290" y="114" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="15" fontWeight="800" fill="var(--ink)" direction="ltr">
            AgNO₃(aq) + NaCl(aq) → AgCl(s)↓ + NaNO₃(aq)
          </text>
        </svg>
      ),
    },
  ],

  /* ---------- SESSION 8: Indicators 2 (Activities 6 & 7) ---------- */
  w2_ind2: [
    {
      cap: '**نشاط (6) — الكاشف الطبيعي:** مغلي أوراق **الملفوف الأحمر** (البنفسجي) يتحوّل إلى **أحمر** في الحمض [[HCl]] و**أخضر** في القاعدة [[NaHCO₃]]!',
      render: () => (
        <svg viewBox="0 0 580 175" className="w-full h-auto" role="img" aria-label="ألوان كاشف الملفوف الأحمر">
          {[
            ['حمض HCl', 'أحمر ساطع', '#F43F5E', 110],
            ['كاشف متعادل', 'بنفسجي', '#8B5CF6', 290],
            ['قاعدة NaHCO₃', 'أخضر زمردي', '#10B981', 470],
          ].map(([title, colTxt, fill, x]) => (
            <g key={title} transform={`translate(${x - 78}, 26)`}>
              <rect width="156" height="122" rx="16" fill="var(--surface)" stroke={fill} strokeWidth="2.4" />
              <circle cx="78" cy="48" r="22" fill={fill} />
              <text x="78" y="92" textAnchor="middle" fontFamily="Cairo" fontSize="13.5" fontWeight="800" fill="var(--ink)">
                {title}
              </text>
              <text x="78" y="112" textAnchor="middle" fontFamily="Cairo" fontSize="12" fontWeight="700" fill={fill}>
                {colTxt}
              </text>
            </g>
          ))}
        </svg>
      ),
    },
    {
      cap: '**نشاط (7) — انبعاث الضوء:** ننظّف شريط المغنيسيوم [[Mg]] بورق الصنفرة لإزالة طبقة الأكسيد، ثم نشعله فيتوهّج بوميض أبيض ساطع مكوّناً [[2MgO(s)]].',
      render: () => (
        <svg viewBox="0 0 580 175" className="w-full h-auto" role="img" aria-label="وميض المغنيسيوم الساطع">
          <rect x="40" y="22" width="500" height="130" rx="18" fill="var(--amber-bg)" stroke="var(--amber-line)" strokeWidth="2" />
          <circle cx="115" cy="87" r="34" fill="#FEF08A" opacity="0.5" />
          <circle cx="115" cy="87" r="18" fill="#FFFFFF" />
          <text x="335" y="74" textAnchor="middle" fontFamily="Cairo" fontSize="20" fontWeight="900" fill="var(--amber-ink)">
            ✨ انبعاث ضوء وحرارة + رماد أبيض
          </text>
          <text x="335" y="114" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="16" fontWeight="800" fill="var(--ink)" direction="ltr">
            2Mg(s) + O₂(g) → 2MgO(s)
          </text>
        </svg>
      ),
    },
  ],
});
