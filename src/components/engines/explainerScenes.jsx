import { motion } from 'framer-motion';

/* =====================================================================
   Animated SVG Explainer Scenes (Mayer's Segmenting & Contiguity)
   World 1 scenes built in Phase 2; World 2 & 3 scenes registered later.
   Scientific color language:
     Amber (#F59E0B/#FCD34D): metals, positive ions, donated e⁻
     Cyan  (#38BDF8): nonmetals, negative ions, lone pairs
     Gold  (#FCD34D): shared bonding pairs
     Emerald (#10B981/#34D399): stable / balanced / product
   ===================================================================== */

/** Helper: draw concentric shells + electrons around (cx, cy) */
function AtomSVG({ cx, cy, sym, shells, color = '#F59E0B', charge, valenceColor, slotAngle }) {
  const radii = shells.length === 1 ? [34] : shells.length === 2 ? [28, 46] : [24, 39, 54];
  return (
    <g>
      {radii.map((r, si) => {
        const count = shells[si];
        const isValence = si === shells.length - 1;
        const eFill = isValence && valenceColor ? valenceColor : isValence ? color : '#94A3B8';
        return (
          <g key={si}>
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={isValence ? color : 'var(--line-strong)'}
              strokeWidth={isValence ? 1.8 : 1.1}
              strokeOpacity={isValence ? 0.7 : 0.45}
            />
            {Array.from({ length: count }).map((_, ei) => {
              const ang = (ei / count) * Math.PI * 2 - Math.PI / 2;
              const ex = cx + r * Math.cos(ang);
              const ey = cy + r * Math.sin(ang);
              return (
                <circle
                  key={ei}
                  cx={ex}
                  cy={ey}
                  r={isValence ? 4.8 : 3.3}
                  fill={eFill}
                  stroke="var(--bg)"
                  strokeWidth="1"
                />
              );
            })}
          </g>
        );
      })}
      {/* Empty slot indicator for gaining atoms */}
      {typeof slotAngle === 'number' && (
        <circle
          cx={cx + radii[radii.length - 1] * Math.cos(slotAngle)}
          cy={cy + radii[radii.length - 1] * Math.sin(slotAngle)}
          r={5.5}
          fill="none"
          stroke="#FCD34D"
          strokeWidth="1.8"
          strokeDasharray="3 2"
        />
      )}
      <circle cx={cx} cy={cy} r={16} fill={color} fillOpacity="0.22" stroke={color} strokeWidth="2" />
      <text
        x={cx}
        y={cy + 5}
        textAnchor="middle"
        fontFamily="JetBrains Mono,monospace"
        fontSize="13.5"
        fontWeight="800"
        fill="var(--ink)"
      >
        {sym}
      </text>
      {charge && (
        <g transform={`translate(${cx + 42}, ${cy - 44})`}>
          <rect x="-18" y="-12" width="36" height="22" rx="8" fill={color} />
          <text
            x="0"
            y="3"
            textAnchor="middle"
            fontFamily="JetBrains Mono,monospace"
            fontSize="12"
            fontWeight="800"
            fill={color === '#F59E0B' ? '#1E1302' : '#082F49'}
          >
            {charge}
          </text>
        </g>
      )}
    </g>
  );
}

const SCENES = {
  /* ---------- WORLD 1, SESSION 2: Na + Cl → NaCl & Activity 1 Li + F → LiF ---------- */
  w1_ionic: [
    {
      cap: 'ذرة الصوديوم [[Na (2,8,1)]] لديها **إلكترون تكافؤ واحد** (كهرماني)، بينما الكلور [[Cl (2,8,7)]] لديه **7 إلكترونات** ويحتاج إلكتروناً واحداً فقط ليكمل الثمانية.',
      render: () => (
        <svg viewBox="0 0 580 210" className="w-full h-auto" role="img" aria-label="ذرتا الصوديوم والكلور قبل التفاعل">
          <AtomSVG cx={155} cy={95} sym="Na" shells={[2, 8, 1]} color="#F59E0B" />
          <AtomSVG cx={425} cy={95} sym="Cl" shells={[2, 8, 7]} color="#38BDF8" slotAngle={Math.PI} />
          <text x="155" y="178" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="13" fontWeight="700" fill="var(--amber-ink)">
            Na: 2, 8, 1
          </text>
          <text x="425" y="178" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="13" fontWeight="700" fill="var(--cyan-ink)">
            Cl: 2, 8, 7
          </text>
          <text x="290" y="102" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="22" fontWeight="800" fill="var(--ink2)">
            +
          </text>
        </svg>
      ),
    },
    {
      cap: '**انتقال الإلكترون:** تفقد ذرة [[Na]] إلكترونها الخارجي بسهولة وتمنحه إلى ذرة [[Cl]] ليكمل غلافها الأخير بـ 8 إلكترونات.',
      render: () => (
        <svg viewBox="0 0 580 210" className="w-full h-auto" role="img" aria-label="انتقال إلكترون من الصوديوم إلى الكلور">
          <AtomSVG cx={155} cy={95} sym="Na" shells={[2, 8]} color="#F59E0B" />
          <AtomSVG cx={425} cy={95} sym="Cl" shells={[2, 8, 7]} color="#38BDF8" slotAngle={Math.PI} />
          <path
            d="M 205 70 Q 290 20 368 92"
            fill="none"
            stroke="#FCD34D"
            strokeWidth="2.4"
            strokeDasharray="6 5"
          />
          <motion.circle
            r="7"
            fill="#FCD34D"
            stroke="#FFFBEB"
            strokeWidth="2"
            initial={{ cx: 205, cy: 70 }}
            animate={{ cx: [205, 290, 371], cy: [70, 34, 95] }}
            transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 0.6, ease: 'easeInOut' }}
          />
          <text x="290" y="24" textAnchor="middle" fontFamily="Cairo" fontSize="13" fontWeight="800" fill="var(--amber-ink)">
            انتقال 1 e⁻
          </text>
          <text x="155" y="178" textAnchor="middle" fontFamily="Cairo" fontSize="12.5" fontWeight="700" fill="var(--amber-ink)">
            يفقد 1 إلكترون
          </text>
          <text x="425" y="178" textAnchor="middle" fontFamily="Cairo" fontSize="12.5" fontWeight="700" fill="var(--cyan-ink)">
            يكتسب 1 إلكترون
          </text>
        </svg>
      ),
    },
    {
      cap: 'تتحول [[Na]] إلى أيون موجب [[Na⁺]] لأن [[11 p⁺ > 10 e⁻]]، وتتحول [[Cl]] إلى أيون سالب [[Cl⁻]]، فيتجاذبان كهربائياً مكوّنين **الرابطة الأيونية** في [[NaCl]]!',
      render: () => (
        <svg viewBox="0 0 580 210" className="w-full h-auto" role="img" aria-label="تجاذب الأيونين وتكون كلوريد الصوديوم">
          <AtomSVG cx={155} cy={95} sym="Na" shells={[2, 8]} color="#F59E0B" charge="1+" />
          <AtomSVG cx={425} cy={95} sym="Cl" shells={[2, 8, 8]} color="#38BDF8" charge="1−" />
          <line x1="220" y1="95" x2="352" y2="95" stroke="#10B981" strokeWidth="3" strokeDasharray="6 4" />
          <rect x="242" y="76" width="96" height="38" rx="12" fill="var(--emerald-bg)" stroke="var(--emerald)" strokeWidth="2" />
          <text x="290" y="100" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="16" fontWeight="800" fill="var(--emerald-ink)">
            NaCl ✓
          </text>
          <text x="155" y="178" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="12.5" fontWeight="700" fill="var(--amber-ink)">
            Na⁺ (2, 8) • 11p⁺ &gt; 10e⁻
          </text>
          <text x="425" y="178" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="12.5" fontWeight="700" fill="var(--cyan-ink)">
            Cl⁻ (2, 8, 8) • 17p⁺ &lt; 18e⁻
          </text>
        </svg>
      ),
    },
    {
      cap: '**نشاط (1) من الكتاب المدرسي:** بالمثل ينتقل إلكترون من الليثيوم [[Li (2,1)]] إلى الفلور [[F (2,7)]] ليتكوّن [[Li⁺]] (مستقر بإلكترونين مثل الهيليوم!) و[[F⁻ (2,8)]] ← [[LiF]].',
      render: () => (
        <svg viewBox="0 0 580 210" className="w-full h-auto" role="img" aria-label="نشاط 1 الليثيوم والفلور">
          <AtomSVG cx={155} cy={95} sym="Li" shells={[2]} color="#F59E0B" charge="1+" />
          <AtomSVG cx={425} cy={95} sym="F" shells={[2, 8]} color="#38BDF8" charge="1−" />
          <rect x="245" y="76" width="90" height="38" rx="12" fill="var(--emerald-bg)" stroke="var(--emerald)" strokeWidth="2" />
          <text x="290" y="100" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="16" fontWeight="800" fill="var(--emerald-ink)">
            LiF ✓
          </text>
          <text x="155" y="176" textAnchor="middle" fontFamily="Cairo" fontSize="12.5" fontWeight="700" fill="var(--amber-ink)">
            Li⁺ مستقر بـ 2e⁻ (مثل He)
          </text>
          <text x="425" y="176" textAnchor="middle" fontFamily="Cairo" fontSize="12.5" fontWeight="700" fill="var(--cyan-ink)">
            F⁻ مستقر بـ 8e⁻ (مثل Ne)
          </text>
        </svg>
      ),
    },
  ],

  /* ---------- WORLD 1, SESSION 3: Mg + 2Cl → MgCl₂ ---------- */
  w1_mgcl2: [
    {
      cap: '**مثال الكتاب المدرسي:** ذرة المغنيسيوم [[Mg (2,8,2)]] تريد فقد **إلكترونين**، لكن ذرة كلور واحدة [[Cl (2,8,7)]] لا تستطيع استقبال إلا إلكتروناً واحداً فقط!',
      render: () => (
        <svg viewBox="0 0 580 210" className="w-full h-auto" role="img" aria-label="ذرة المغنيسيوم مع ذرة كلور واحدة">
          <AtomSVG cx={190} cy={95} sym="Mg" shells={[2, 8, 2]} color="#F59E0B" />
          <AtomSVG cx={400} cy={95} sym="Cl" shells={[2, 8, 7]} color="#38BDF8" slotAngle={Math.PI} />
          <rect x="215" y="162" width="150" height="30" rx="10" fill="var(--red-bg)" stroke="var(--red-line)" strokeWidth="1.5" />
          <text x="290" y="182" textAnchor="middle" fontFamily="Cairo" fontSize="12.5" fontWeight="800" fill="var(--red-ink)">
            بقي إلكترون زائد عند Mg!
          </text>
        </svg>
      ),
    },
    {
      cap: 'الحل: تتفاعل ذرة [[Mg]] واحدة مع **ذرتَي كلور** [[2Cl]]، فتمنح إلكتروناً لكل ذرة كلور، وتستقر الذرات الثلاث معاً!',
      render: () => (
        <svg viewBox="0 0 580 210" className="w-full h-auto" role="img" aria-label="مغنيسيوم يمنح إلكترونين لذرتي كلور">
          <AtomSVG cx={105} cy={98} sym="Cl" shells={[2, 8, 7]} color="#38BDF8" slotAngle={0} />
          <AtomSVG cx={290} cy={98} sym="Mg" shells={[2, 8]} color="#F59E0B" />
          <AtomSVG cx={475} cy={98} sym="Cl" shells={[2, 8, 7]} color="#38BDF8" slotAngle={Math.PI} />
          <motion.circle
            r="6.5"
            fill="#FCD34D"
            initial={{ cx: 245, cy: 70 }}
            animate={{ cx: [245, 159], cy: [70, 98] }}
            transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 0.7 }}
          />
          <motion.circle
            r="6.5"
            fill="#FCD34D"
            initial={{ cx: 335, cy: 70 }}
            animate={{ cx: [335, 421], cy: [70, 98] }}
            transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 0.7 }}
          />
          <text x="200" y="54" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="12" fontWeight="800" fill="var(--amber-ink)">
            1 e⁻ ←
          </text>
          <text x="380" y="54" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="12" fontWeight="800" fill="var(--amber-ink)">
            → 1 e⁻
          </text>
        </svg>
      ),
    },
    {
      cap: 'نجمع الشحنات وفق **قاعدة التعادل**: [[(+2) + (−1) + (−1) = 0]]، فنكتب الصيغة [[MgCl₂]] — والرقم السفلي **2** يعني وجود ذرتَي كلور مع كل ذرة مغنيسيوم.',
      render: () => (
        <svg viewBox="0 0 580 210" className="w-full h-auto" role="img" aria-label="تعادل الشحنات وتكوين MgCl2">
          <g transform="translate(80, 26)">
            <rect width="106" height="62" rx="14" fill="var(--cyan-bg)" stroke="var(--cyan)" strokeWidth="2" />
            <text x="53" y="38" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="20" fontWeight="800" fill="var(--cyan-ink)">
              Cl⁻ (−1)
            </text>
          </g>
          <g transform="translate(232, 26)">
            <rect width="116" height="62" rx="14" fill="var(--amber-bg)" stroke="var(--amber)" strokeWidth="2" />
            <text x="58" y="38" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="20" fontWeight="800" fill="var(--amber-ink)">
              Mg²⁺ (+2)
            </text>
          </g>
          <g transform="translate(394, 26)">
            <rect width="106" height="62" rx="14" fill="var(--cyan-bg)" stroke="var(--cyan)" strokeWidth="2" />
            <text x="53" y="38" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="20" fontWeight="800" fill="var(--cyan-ink)">
              Cl⁻ (−1)
            </text>
          </g>
          <text x="290" y="126" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="17" fontWeight="800" fill="var(--ink)" direction="ltr">
            (+2) + (−1) + (−1) = 0
          </text>
          <rect x="215" y="144" width="150" height="44" rx="14" fill="var(--emerald-bg)" stroke="var(--emerald)" strokeWidth="2" />
          <text x="290" y="173" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="22" fontWeight="800" fill="var(--emerald-ink)">
            MgCl₂ ✓
          </text>
        </svg>
      ),
    },
  ],

  /* ---------- WORLD 1, SESSION 4: Single H₂ & Double O₂ Covalent Bonds ---------- */
  w1_covalent: [
    {
      cap: 'ذرتا الهيدروجين [[H]] كلّ منهما لافلز يمتلك إلكتروناً واحداً ويحتاج إلكتروناً ثانياً ليستقر (مثل الهيليوم). لا تستطيع إحداهما التنازل بالكامل، فتتشاركان!',
      render: () => (
        <svg viewBox="0 0 580 205" className="w-full h-auto" role="img" aria-label="ذرتا هيدروجين قبل المشاركة">
          <AtomSVG cx={190} cy={95} sym="H" shells={[1]} color="#38BDF8" />
          <AtomSVG cx={390} cy={95} sym="H" shells={[1]} color="#38BDF8" />
          <text x="290" y="102" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="22" fontWeight="800" fill="var(--ink2)">
            +
          </text>
          <text x="290" y="176" textAnchor="middle" fontFamily="Cairo" fontSize="13.5" fontWeight="700" fill="var(--ink2)">
            كل ذرة H تحتاج إلكتروناً واحداً لتستقر بـ 2 e⁻
          </text>
        </svg>
      ),
    },
    {
      cap: '**الرابطة التساهمية الأحادية** في [[H₂]]: تتشارك الذرتان **زوجاً واحداً** من الإلكترونات (ذهبي)، فنكتبها بالنقاط [[H:H]] أو بالخط [[H–H]].',
      render: () => (
        <svg viewBox="0 0 580 205" className="w-full h-auto" role="img" aria-label="الرابطة الأحادية في جزيء الهيدروجين">
          <circle cx="242" cy="94" r="52" fill="rgba(56,189,248,.07)" stroke="#38BDF8" strokeWidth="1.8" />
          <circle cx="338" cy="94" r="52" fill="rgba(56,189,248,.07)" stroke="#38BDF8" strokeWidth="1.8" />
          <circle cx="222" cy="94" r="18" fill="var(--cyan-bg)" stroke="#38BDF8" strokeWidth="2" />
          <text x="222" y="100" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="15" fontWeight="800" fill="var(--ink)">
            H
          </text>
          <circle cx="358" cy="94" r="18" fill="var(--cyan-bg)" stroke="#38BDF8" strokeWidth="2" />
          <text x="358" y="100" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="15" fontWeight="800" fill="var(--ink)">
            H
          </text>
          {/* Shared gold pair */}
          <rect x="278" y="72" width="24" height="44" rx="12" fill="rgba(252,211,77,.18)" stroke="#FCD34D" strokeWidth="1.5" />
          <circle cx="290" cy="85" r="5.5" fill="#FCD34D" />
          <circle cx="290" cy="103" r="5.5" fill="#FCD34D" />
          <rect x="205" y="158" width="170" height="32" rx="11" fill="var(--emerald-bg)" stroke="var(--emerald)" strokeWidth="1.5" />
          <text x="290" y="179" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="14.5" fontWeight="800" fill="var(--emerald-ink)">
            H : H  ≡  H – H
          </text>
        </svg>
      ),
    },
    {
      cap: '**الرابطة التساهمية الثنائية** في [[O₂]]: كل ذرة أكسجين [[O (2,6)]] تحتاج إلكترونين، فتتشارك الذرتان **زوجين ذهبيين** [[O=O]]، وتبقى **الأزواج الحرة السماوية** محسوبة ضمن الثمانية حول كل ذرة!',
      render: () => (
        <svg viewBox="0 0 580 215" className="w-full h-auto" role="img" aria-label="الرابطة الثنائية والأزواج الحرة في الأكسجين">
          <circle cx="235" cy="95" r="62" fill="rgba(56,189,248,.07)" stroke="#38BDF8" strokeWidth="1.8" />
          <circle cx="345" cy="95" r="62" fill="rgba(56,189,248,.07)" stroke="#38BDF8" strokeWidth="1.8" />
          <circle cx="212" cy="95" r="19" fill="var(--cyan-bg)" stroke="#38BDF8" strokeWidth="2" />
          <text x="212" y="101" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="16" fontWeight="800" fill="var(--ink)">
            O
          </text>
          <circle cx="368" cy="95" r="19" fill="var(--cyan-bg)" stroke="#38BDF8" strokeWidth="2" />
          <text x="368" y="101" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="16" fontWeight="800" fill="var(--ink)">
            O
          </text>
          {/* 2 shared gold pairs */}
          <rect x="271" y="62" width="38" height="66" rx="14" fill="rgba(252,211,77,.18)" stroke="#FCD34D" strokeWidth="1.6" />
          <circle cx="282" cy="78" r="5.2" fill="#FCD34D" />
          <circle cx="298" cy="78" r="5.2" fill="#FCD34D" />
          <circle cx="282" cy="112" r="5.2" fill="#FCD34D" />
          <circle cx="298" cy="112" r="5.2" fill="#FCD34D" />
          {/* Left O lone pairs (cyan) */}
          <circle cx="178" cy="72" r="4.8" fill="#38BDF8" />
          <circle cx="178" cy="86" r="4.8" fill="#38BDF8" />
          <circle cx="178" cy="108" r="4.8" fill="#38BDF8" />
          <circle cx="178" cy="122" r="4.8" fill="#38BDF8" />
          {/* Right O lone pairs (cyan) */}
          <circle cx="402" cy="72" r="4.8" fill="#38BDF8" />
          <circle cx="402" cy="86" r="4.8" fill="#38BDF8" />
          <circle cx="402" cy="108" r="4.8" fill="#38BDF8" />
          <circle cx="402" cy="122" r="4.8" fill="#38BDF8" />
          {/* Legend */}
          <circle cx="148" cy="186" r="5" fill="#FCD34D" />
          <text x="158" y="191" fontFamily="Cairo" fontSize="12" fontWeight="700" fill="var(--amber-ink)">
            زوجان مشتركان (O=O)
          </text>
          <circle cx="342" cy="186" r="5" fill="#38BDF8" />
          <text x="352" y="191" fontFamily="Cairo" fontSize="12" fontWeight="700" fill="var(--cyan-ink)">
            أزواج حرة غير رابطة (المجموع = 8)
          </text>
        </svg>
      ),
    },
  ],
};

/** Allow Phase 3 and Phase 4 modules to register additional scenes cleanly */
export function registerExplainerScenes(more) {
  Object.assign(SCENES, more);
}

export function getExplainerFrames(sceneId) {
  return SCENES[sceneId] || [];
}
