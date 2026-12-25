import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { AR_LET, shuffle, cx } from '../../lib/utils';
import { correct, wrong } from '../../lib/rewards';
import { tone } from '../../lib/sound';
import { useChemStore } from '../../store/useChemStore';
import { renderRich } from '../ui/RichText';
import ClassroomCopyCard from '../layout/ClassroomCopyCard';
import Button from '../ui/Button';
import { Feedback, Tag } from '../ui/primitives';

const CASES = [
  {
    id: 'boil',
    claim: '«غليان الماء في الإبريق تفاعل كيميائي لأنه يُطلق فقاعات غازية وبخاراً!»',
    isTrue: false,
    refutations: [
      'ادعاء خاطئ؛ الدليل 1: البخار ما زال ماءً [[H₂O]] ولم تتكوّن مادة جديدة. الدليل 2: عند تبريد البخار يتكثف ويعود ماءً سائلاً (تغيّر فيزيائي عكوس).',
      'ادعاء خاطئ لأن الماء لا يغلي أبداً عند التسخين.',
      'ادعاء صحيح لأن أي فقاعات غاز تعني تفاعلاً كيميائياً دائماً.',
    ],
    fb: 'تفكير ناقد ممتاز! ليس كل فقاعة دلالة تفاعل كيميائي — يجب أن تنتج **مادة جديدة** تختلف في تركيبها الكيميائي.',
  },
  {
    id: 'h2o2',
    claim: '«لموازنة المعادلة [[H₂ + O₂ → H₂O]] يكفي أن نضع 2 أسفل O فتصبح [[H₂ + O₂ → H₂O₂]]!»',
    isTrue: false,
    refutations: [
      'ادعاء خاطئ؛ الدليل 1: تغيير الرقم السفلي يحوّل الماء الصالح للشرب [[H₂O]] إلى فوق أكسيد الهيدروجين [[H₂O₂]] (مادة مبيّضة خطرة). الدليل 2: الموازنة الصحيحة بتغيير المعاملات فقط: [[2H₂ + O₂ → 2H₂O]].',
      'ادعاء خاطئ لأن الأكسجين يجب حذفه من المعادلة تماماً.',
      'ادعاء صحيح لأن عدد الذرات صار متساوياً في الطرفين.',
    ],
    fb: 'أصبت الهدف! **قفل الأرقام السفلية** قاعدة ذهبية لأنها تحدّد هوية المادة نفسها.',
  },
  {
    id: 'milk',
    claim: '«تقطير محلول اليود على الحليب يثبت حدوث تفاعل كيميائي بسبب وجود النشا في الحليب.»',
    isTrue: false,
    refutations: [
      'ادعاء خاطئ؛ الدليل 1: بقي لون اليود بنيّاً على الحليب دون تغيّر لون. الدليل 2: النشا يوجد في الخبز الذي حوّل اليود إلى أزرق داكن/بنفسجي مسودّ (نشاط 4).',
      'ادعاء خاطئ لأن اليود لا يتفاعل مع أي غذاء.',
      'ادعاء صحيح لأن الحليب والخبز لهما التركيب نفسه.',
    ],
    fb: 'رائع! ربطت بين الملاحظة التجريبية (عدم تغيّر اللون) والتفسير العلمي (عدم وجود النشا في الحليب).',
  },
  {
    id: 'salt',
    claim: '«ذوبان ملح الطعام [[NaCl]] في الماء يشبه تفاعل [[AgNO₃ + NaCl]] لأن كليهما يحدث في محلول مائي!»',
    isTrue: false,
    refutations: [
      'ادعاء خاطئ؛ الدليل 1: ذوبان الملح تغيّر فيزيائي يمكن عكسه بتبخير الماء واستعادة [[NaCl]]. الدليل 2: تفاعل [[AgNO₃ + NaCl]] يُنتج مادة جديدة غير ذائبة هي الراسب الأبيض [[AgCl(s)]].',
      'ادعاء خاطئ لأن الملح لا يذوب في الماء.',
      'ادعاء صحيح لأن اختفاء الملح في الماء يعني تحوّله إلى مادة أخرى.',
    ],
    fb: 'تحليل علمي رفيع! ميّزت بدقة بين الذوبان الفيزيائي العكوس وبين تفاعل الترسيب الكيميائي.',
  },
];

/**
 * World 2 Enrichment: 🕵️ المفكر الناقد (W2-EX)
 * Step 1: 1-line student justification box (metacognitive prompt)
 * Step 2: Judge True/False
 * Step 3: Pick accurate 2-evidence refutation
 */
export default function CriticalThinkerLab({ ctx, onDone }) {
  const reflections = useChemStore((s) => s.reflections);
  const setReflection = useChemStore((s) => s.setReflection);

  const [idx, setIdx] = useState(0);
  const [stage, setStage] = useState('justify'); // 'justify' | 'judge' | 'refute' | 'roundDone' | 'allDone'
  const [tries, setTries] = useState(0);
  const [score, setScore] = useState(0);
  const [fb, setFb] = useState(null);
  const [outcome, setOutcome] = useState(null);

  const cur = CASES[idx];
  const noteKey = `w2ex:${cur.id}`;
  const studentNote = reflections[noteKey] || '';
  const order = useMemo(() => shuffle(cur.refutations.map((_, i) => i)), [cur.id]);

  const judge = (val) => {
    if (val === cur.isTrue) {
      tone('ok');
      setStage('refute');
      setFb({ tone: 'ok', text: 'حكمك صحيح — هذا الادعاء **خاطئ علمياً**! الآن اختر الدحض الأدق الذي يقدّم **دليلين علميين**:' });
    } else {
      setTries((t) => t + 1);
      wrong();
      setFb({ tone: 'bad', text: 'تمهّل وفكّر كعالم ناقد! هل نتجت مادة جديدة أم بقي التركيب كما هو؟ أعد الحكم.' });
    }
  };

  const pickRefute = (origIdx) => {
    const nextTries = tries + 1;
    setTries(nextTries);
    if (origIdx === 0) {
      const first = nextTries === 1;
      if (first) setScore((s) => s + 1);
      correct(ctx.key(`ct${idx}`), 16, first);
      setStage('roundDone');
      setFb({ tone: 'ok', text: cur.fb });
    } else {
      wrong();
      setFb({ tone: 'bad', text: 'ابحث عن الرد الذي يقدّم **دليلين علميين** دقيقين من الكتاب المدرسي.' });
    }
  };

  const next = () => {
    if (idx < CASES.length - 1) {
      setIdx((i) => i + 1);
      setStage('justify');
      setTries(0);
      setFb(null);
    } else {
      const res = ctx.finish(score, CASES.length, 0);
      setOutcome({ ...res, score, total: CASES.length });
      setStage('allDone');
      onDone();
    }
  };

  if (stage === 'allDone' && outcome) {
    return (
      <div className="space-y-4">
        <ClassroomCopyCard
          icon="🕵️"
          heading="أنجزت تحدي المفكر الناقد!"
          worldTitle={`${ctx.world.title} (${ctx.world.lesson})`}
          sessionTitle="إثرائي: المفكر الناقد"
          score={outcome.score}
          total={outcome.total}
          code={outcome.code}
          stars={outcome.stars}
        />
        <div className="flex flex-wrap gap-2.5">
          <Link to="/w2/harvest" className="flex-1 min-w-[180px]">
            <Button variant="emerald" block>
              🏆 حصاد عالم التفاعلات (W2-ALL)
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
          <ShieldAlert size={14} /> الادعاء {idx + 1} من {CASES.length}
        </Tag>
        {stepHasHints(ctx) && (
          <Button variant="violet" size="sm" onClick={ctx.openHint}>
            💡 تلميح
          </Button>
        )}
      </div>

      {/* Claim box */}
      <div className="p-5 rounded-[18px] bg-sig-amber-bg border-[1.5px] border-sig-amber-line text-center">
        <span className="block text-[.8rem] text-sig-amber-ink font-bold mb-1">ادعاء بحاجة لفحص ناقد:</span>
        <p className="font-head font-extrabold text-[1.12rem] leading-relaxed">{renderRich(cur.claim)}</p>
      </div>

      {/* Step 1: 1-line justification before judging */}
      {stage === 'justify' && (
        <div className="space-y-2.5">
          <label className="block font-head font-bold text-[.95rem]" htmlFor="ct-note">
            1) اكتب رأيك أو تبريرك في سطر واحد قبل الحكم:
          </label>
          <input
            id="ct-note"
            type="text"
            value={studentNote}
            onChange={(e) => setReflection(noteKey, e.target.value)}
            placeholder="مثال: أظن أنه خاطئ لأن..."
          />
          <Button
            variant="gold"
            block
            disabled={studentNote.trim().length < 4}
            onClick={() => {
              tone('tap');
              setStage('judge');
            }}
          >
            الانتقال للحكم (صحيح / خاطئ) ◀
          </Button>
        </div>
      )}

      {/* Step 2: True / False judgement */}
      {stage === 'judge' && (
        <div className="space-y-2.5">
          <p className="text-[.88rem] text-ink2">
            تبريرك المسجّل: <b className="text-ink">«{studentNote}»</b>
          </p>
          <h3 className="font-head font-bold text-[1.02rem] text-center">2) ما حكمك على هذا الادعاء؟</h3>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="emerald" onClick={() => judge(true)}>
              ✓ ادعاء صحيح علمياً
            </Button>
            <Button variant="gold" onClick={() => judge(false)}>
              ✗ ادعاء خاطئ علمياً
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Pick 2-evidence refutation */}
      {stage === 'refute' && (
        <div className="space-y-2.5">
          <h3 className="font-head font-bold text-[1rem]">3) اختر الدحض العلمي الأدق بدليلين:</h3>
          <div className="grid gap-2.5">
            {order.map((origIdx, dispIdx) => (
              <button key={origIdx} type="button" className="opt" onClick={() => pickRefute(origIdx)}>
                <span className="k">{AR_LET[dispIdx]}</span>
                <span className="flex-1 text-[.94rem]">{renderRich(cur.refutations[origIdx])}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {fb && <Feedback tone={fb.tone}>{fb.text}</Feedback>}

      {stage === 'roundDone' && (
        <Button variant="emerald" block onClick={next}>
          {idx < CASES.length - 1 ? 'الادعاء التالي ◀' : 'إصدار شهادة المفكر الناقد 🏆'}
        </Button>
      )}
    </div>
  );
}

function stepHasHints(ctx) {
  return !!ctx?.session?.steps?.[ctx.idx]?.hints?.length;
}
