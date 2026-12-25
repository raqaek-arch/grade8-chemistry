import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Droplets, Zap, Search } from 'lucide-react';
import { correct, wrong } from '../../lib/rewards';
import { cx } from '../../lib/utils';
import { renderRich } from '../ui/RichText';
import ClassroomCopyCard from '../layout/ClassroomCopyCard';
import Button from '../ui/Button';
import { Feedback, Tag } from '../ui/primitives';

const SUBSTANCES = [
  {
    code: 'المادة A',
    mp: '801°C',
    soluble: 'تذوب في الماء',
    conduct: 'محلولها ومصهورها يوصلان الكهرباء',
    ans: 'ionic',
    identity: 'ملح الطعام [[NaCl]]',
    why: 'درجة انصهار مرتفعة جداً + محلولها يوصل الكهرباء بفضل الأيونات الحرة [[Na⁺]] و[[Cl⁻]] ← مركب **أيوني**!',
  },
  {
    code: 'المادة B',
    mp: '62°C',
    soluble: 'لا تذوب في الماء',
    conduct: 'لا توصل الكهرباء أبداً',
    ans: 'covalent',
    identity: 'شمع البرافين (مركب تساهمي)',
    why: 'درجة انصهار منخفضة + لا توصل الكهرباء لأنها تتكوّن من جزيئات متعادلة بلا أيونات ← مركب **تساهمي**!',
  },
  {
    code: 'المادة C',
    mp: '2852°C',
    soluble: 'لا تذوب في الماء',
    conduct: 'مصهورها يوصل الكهرباء بقوة',
    ans: 'ionic',
    identity: 'أكسيد المغنيسيوم [[MgO]]',
    why: 'انتبه للخدعة! حتى لو لم يذُب في الماء، درجة انصهاره العالية جداً (2852°C) وتوصيل **مصهوره** للكهرباء دليل قاطع أنه مركب **أيوني**!',
  },
  {
    code: 'المادة D',
    mp: '186°C',
    soluble: 'تذوب في الماء',
    conduct: 'محلولها لا يوصل الكهرباء',
    ans: 'covalent',
    identity: 'سكر المائدة (مركب تساهمي)',
    why: 'الذوبان وحده لا يكفي! السكر يذوب كجزيئات متعادلة لا تحمل شحنة، لذلك لا يوصل الكهرباء ← مركب **تساهمي**!',
  },
];

/**
 * World 1 Enrichment: 🔍 المحقق الخبير (W1-EX)
 * Classify 4 unknown substances by melting point, solubility, and conductivity,
 * plus preview HCl ionization for World 3.
 */
export default function DetectiveLab({ ctx, onDone }) {
  const [idx, setIdx] = useState(0);
  const [tries, setTries] = useState(0);
  const [score, setScore] = useState(0);
  const [solved, setSolved] = useState(false);
  const [fb, setFb] = useState(null);
  const [outcome, setOutcome] = useState(null);

  const cur = SUBSTANCES[idx];

  const pick = (choice) => {
    if (solved) return;
    const nextTries = tries + 1;
    setTries(nextTries);
    if (choice === cur.ans) {
      const first = nextTries === 1;
      if (first) setScore((s) => s + 1);
      correct(ctx.key(`det${idx}`), 15, first);
      setSolved(true);
      setFb({ tone: 'ok', text: `🔍 كشفت هويتها! **${cur.identity}** — ${cur.why}` });
    } else {
      wrong();
      setFb({
        tone: 'bad',
        text: 'توقّف وفكّر كمحقق! ركّز على **درجة الانصهار** و**التوصيل الكهربائي في المحلول أو المصهور**، وليس الذوبان وحده.',
      });
    }
  };

  const next = () => {
    if (idx < SUBSTANCES.length - 1) {
      setIdx((i) => i + 1);
      setTries(0);
      setSolved(false);
      setFb(null);
    } else {
      const res = ctx.finish(score, SUBSTANCES.length, 0);
      setOutcome({ ...res, score, total: SUBSTANCES.length });
      onDone();
    }
  };

  if (outcome) {
    return (
      <div className="space-y-4">
        <ClassroomCopyCard
          icon="🔍"
          heading="أنجزت مهمة المحقق الخبير!"
          worldTitle={`${ctx.world.title} (${ctx.world.lesson})`}
          sessionTitle="إثرائي: المحقق الخبير"
          score={outcome.score}
          total={outcome.total}
          code={outcome.code}
          stars={outcome.stars}
        />

        {/* World 3 preview note on HCl ionization */}
        <Feedback tone="info">
          <b className="block font-head mb-1">🔬 تشويق للعالم الثالث (متحف المركبات):</b>
          {renderRich(
            'غاز كلوريد الهيدروجين [[HCl]] رابطته **تساهمية** عندما يكون نقياً، لكنه عندما يذوب في الماء يتأيّن إلى [[H⁺]] و[[Cl⁻]] فيوصل الكهرباء! سنكتشف سر الحموض هذا في **العالم الثالث**.'
          )}
        </Feedback>

        <div className="flex flex-wrap gap-2.5">
          <Link to="/w1/harvest" className="flex-1 min-w-[180px]">
            <Button variant="emerald" block>
              🏆 حصاد عالم الروابط (W1-ALL)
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
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <Tag tone="violet">
          <Search size={14} /> القضية {idx + 1} من {SUBSTANCES.length}
        </Tag>
        <Button variant="violet" size="sm" onClick={ctx.openHint}>
          💡 تلميح
        </Button>
      </div>

      {/* Lab evidence dossier */}
      <div className="rounded-[18px] bg-surface2 border-[1.5px] border-line-strong p-5">
        <h3 className="font-head font-extrabold text-[1.25rem] text-center mb-3 text-sig-amber-ink">
          ملف المختبر: {cur.code}
        </h3>
        <div className="grid gap-2.5 sm:grid-cols-3">
          <div className="p-3.5 rounded-[14px] bg-surface border border-line text-center">
            <Flame className="mx-auto text-sig-amber-ink mb-1" size={22} />
            <span className="block text-[.78rem] text-ink2">درجة الانصهار</span>
            <b className="font-mono text-[1.15rem] text-ink" dir="ltr">
              {cur.mp}
            </b>
          </div>
          <div className="p-3.5 rounded-[14px] bg-surface border border-line text-center">
            <Droplets className="mx-auto text-sig-cyan-ink mb-1" size={22} />
            <span className="block text-[.78rem] text-ink2">الذوبان في الماء</span>
            <b className="text-[.94rem] text-ink">{cur.soluble}</b>
          </div>
          <div className="p-3.5 rounded-[14px] bg-surface border border-line text-center">
            <Zap className="mx-auto text-sig-emerald-ink mb-1" size={22} />
            <span className="block text-[.78rem] text-ink2">التوصيل الكهربائي</span>
            <b className="text-[.94rem] text-ink">{cur.conduct}</b>
          </div>
        </div>
      </div>

      <p className="font-head font-bold text-center text-[1rem]">ما نوع الرابطة الكيميائية في {cur.code}؟</p>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={solved}
          onClick={() => pick('ionic')}
          className={cx(
            'p-4 rounded-[16px] border-[1.5px] border-b-4 text-center font-head font-extrabold transition-all',
            'bg-sig-amber-bg border-sig-amber-line border-b-sig-amber-dark text-sig-amber-ink',
            'enabled:active:translate-y-[2px] enabled:active:border-b-2',
            solved && cur.ans === 'ionic' && 'ring-2 ring-sig-emerald'
          )}
        >
          <span className="block text-[1.4rem]">⚡</span>
          مركب أيوني
        </button>
        <button
          type="button"
          disabled={solved}
          onClick={() => pick('covalent')}
          className={cx(
            'p-4 rounded-[16px] border-[1.5px] border-b-4 text-center font-head font-extrabold transition-all',
            'bg-sig-cyan-bg border-sig-cyan-line border-b-sig-cyan-dark text-sig-cyan-ink',
            'enabled:active:translate-y-[2px] enabled:active:border-b-2',
            solved && cur.ans === 'covalent' && 'ring-2 ring-sig-emerald'
          )}
        >
          <span className="block text-[1.4rem]">🤝</span>
          مركب تساهمي
        </button>
      </div>

      {fb && <Feedback tone={fb.tone}>{fb.text}</Feedback>}

      {solved && (
        <Button variant="gold" block onClick={next}>
          {idx < SUBSTANCES.length - 1 ? 'المادة التالية ◀' : 'إصدار تقرير المحقق 🏆'}
        </Button>
      )}
    </div>
  );
}
