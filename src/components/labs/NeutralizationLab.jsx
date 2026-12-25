import { useState } from 'react';
import { motion } from 'framer-motion';
import { Droplets, Flame, RotateCcw } from 'lucide-react';
import { correct, wrong } from '../../lib/rewards';
import { tone } from '../../lib/sound';
import { fireConfetti } from '../../lib/confetti';
import Formula from '../ui/Formula';
import Button from '../ui/Button';
import { Feedback, Tag } from '../ui/primitives';

/**
 * World 3 Session 11 — Activity 6 Interactive Neutralization Lab:
 * 1) Add HCl drop-by-drop to NaOH (5 drops) until indicator turns neutral pink
 * 2) Evaporate the water by heating → sparkling cubic NaCl salt crystals remain!
 * 3) Answer quick conclusion check
 */
export default function NeutralizationLab({ ctx, onDone }) {
  const TARGET_DROPS = 5;
  const [drops, setDrops] = useState(0);
  const [evaporated, setEvaporated] = useState(false);
  const [solved, setSolved] = useState(false);
  const [fb, setFb] = useState(null);

  const neutralized = drops >= TARGET_DROPS;

  // Color transition from deep base violet/blue -> purple -> neutral pink
  const liquidColor =
    drops === 0
      ? '#38BDF8'
      : drops < 3
      ? '#6366F1'
      : drops < TARGET_DROPS
      ? '#A855F7'
      : '#F472B6';

  const addDrop = () => {
    if (neutralized) return;
    const next = drops + 1;
    setDrops(next);
    tone(next === TARGET_DROPS ? 'ok' : 'tap');
    if (next === TARGET_DROPS) {
      setFb({
        tone: 'ok',
        text: '🎯 وصلنا لنقطة **التعادل** (تغيّر لون الكاشف إلى الوردي)! الآن بخّر الماء بالتسخين لترى الملح الناتج.',
      });
    }
  };

  const evaporate = () => {
    if (!neutralized || evaporated) return;
    setEvaporated(true);
    tone('whoosh');
    setFb({
      tone: 'ok',
      text: '🧂 تبخّر الماء [[H₂O(g)]] وبقيت بلورات **ملح الطعام [[NaCl(s)]]** البيضاء في قاع الجفنة!',
    });
  };

  const checkQ = (ok) => {
    if (solved) return;
    if (ok) {
      correct(ctx.key('neut'), 18, true);
      fireConfetti();
      setSolved(true);
      setFb({
        tone: 'ok',
        text: 'ممتاز! تفاعل **التعادل**: حمض [[HCl]] + قاعدة [[NaOH]] ← ملح [[NaCl]] + ماء [[H₂O]].',
      });
      onDone();
    } else {
      wrong();
      setFb({ tone: 'bad', text: 'تذكّر ما بقي في الجفنة بعد التبخير: ملح الطعام والماء!' });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <Tag tone="gold">نشاط (6) من الكتاب المدرسي • تفاعل التعادل</Tag>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setDrops(0);
            setEvaporated(false);
            setFb(null);
            tone('tap');
          }}
        >
          <RotateCcw size={14} /> إعادة التجربة
        </Button>
      </div>

      {/* Animated SVG stage */}
      <div className="rounded-[18px] bg-surface2 border border-line p-4 text-center">
        <svg viewBox="0 0 420 210" className="w-full max-w-[420px] mx-auto h-auto" role="img" aria-label="تجربة التعادل والتبخير">
          {/* Dropper above flask */}
          {!evaporated && (
            <g transform="translate(198, 12)">
              <rect x="6" y="0" width="12" height="32" rx="4" fill="var(--surface)" stroke="var(--amber)" strokeWidth="2" />
              <polygon points="8,32 16,32 12,48" fill="var(--amber)" />
              <text x="64" y="24" fontFamily="JetBrains Mono" fontSize="12" fontWeight="800" fill="var(--amber-ink)">
                HCl(aq)
              </text>
            </g>
          )}

          {/* Falling drop */}
          {drops > 0 && !evaporated && (
            <motion.circle
              key={drops}
              cx="210"
              r="5"
              fill="#F43F5E"
              initial={{ cy: 62, opacity: 1 }}
              animate={{ cy: 132, opacity: 0 }}
              transition={{ duration: 0.45 }}
            />
          )}

          {/* Evaporating steam */}
          {evaporated &&
            [185, 210, 235].map((sx, i) => (
              <motion.path
                key={i}
                d={`M${sx} 118 Q${sx - 8} 96 ${sx} 76 Q${sx + 8} 56 ${sx} 36`}
                fill="none"
                stroke="#94A3B8"
                strokeWidth="2.5"
                strokeLinecap="round"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: [0, 0.7, 0], y: [-2, -22] }}
                transition={{ duration: 1.8, delay: i * 0.3, repeat: Infinity }}
              />
            ))}

          {/* Evaporating dish / beaker */}
          <path d="M135 110 L135 162 Q135 178 156 178 L264 178 Q285 178 285 162 L285 110" fill="var(--surface)" stroke="var(--line-strong)" strokeWidth="2.6" />

          {/* Liquid (disappears on evaporation) */}
          {!evaporated && (
            <motion.path
              d="M138 130 L138 161 Q138 175 156 175 L264 175 Q282 175 282 161 L282 130 Z"
              animate={{ fill: liquidColor }}
              transition={{ duration: 0.5 }}
              opacity="0.72"
            />
          )}

          {/* Salt crystals after evaporation */}
          {evaporated && (
            <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}>
              {[
                [168, 160], [186, 164], [202, 158], [218, 163], [236, 159], [250, 164], [194, 167], [228, 167],
              ].map(([cx, cy], i) => (
                <rect key={i} x={cx} y={cy} width="10" height="10" rx="2" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
              ))}
              <text x="210" y="148" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="13.5" fontWeight="800" fill="var(--emerald-ink)">
                NaCl(s) بلورات ملح بيضاء!
              </text>
            </motion.g>
          )}

          {/* Burner flame during evaporation */}
          {evaporated && (
            <path d="M210 182 Q222 196 210 206 Q198 196 210 182 Z" fill="#F59E0B" />
          )}

          <text x="210" y="202" textAnchor="middle" fontFamily="Cairo" fontSize="12" fontWeight="800" fill="var(--ink2)">
            {evaporated
              ? 'تبخّر الماء وبقيت بلورات كلوريد الصوديوم'
              : neutralized
              ? '✓ نقطة التعادل! المحلول وردي متعادل'
              : `قطرات HCl المضافة إلى NaOH: ${drops} / ${TARGET_DROPS}`}
          </text>
        </svg>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-2.5">
        <Button variant={neutralized ? 'emerald' : 'gold'} className="flex-1 min-w-[190px]" disabled={neutralized} onClick={addDrop}>
          <Droplets size={16} />
          {neutralized ? '✓ تم التعادل (5/5 قطرات)' : `أضف قطرة HCl (${drops}/${TARGET_DROPS})`}
        </Button>
        <Button variant={evaporated ? 'emerald' : 'violet'} className="flex-1 min-w-[190px]" disabled={!neutralized || evaporated} onClick={evaporate}>
          <Flame size={16} />
          {evaporated ? '✓ تم التبخير وظهرت البلورات' : '2) بخّر الماء بالتسخين'}
        </Button>
      </div>

      {evaporated && (
        <div className="pt-3 border-t border-line space-y-2.5">
          <h4 className="font-head font-bold text-[1rem]">ما ناتجا تفاعل التعادل بين الحمض والقاعدة؟</h4>
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" disabled={solved} className={`opt ${solved ? 'ok' : ''}`} onClick={() => checkQ(true)}>
              <span>
                ملح + ماء (<Formula>NaCl + H₂O</Formula>)
              </span>
            </button>
            <button type="button" disabled={solved} className="opt" onClick={() => checkQ(false)}>
              <span>غاز الهيدروجين وأكسيد فلز فقط</span>
            </button>
          </div>
        </div>
      )}

      {fb && <Feedback tone={fb.tone}>{fb.text}</Feedback>}
    </div>
  );
}
