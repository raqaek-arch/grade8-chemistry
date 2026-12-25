import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { AR_LET, shuffle, cx } from '../../lib/utils';
import { correct, wrong } from '../../lib/rewards';
import { MASTERY_GATE } from '../../lib/mastery';
import { useChemStore } from '../../store/useChemStore';
import { sessionLabel } from '../../data';
import { renderRich } from '../ui/RichText';
import ClassroomCopyCard, { CopyButton, formatClassroomText } from '../layout/ClassroomCopyCard';
import Button from '../ui/Button';
import { Feedback, Tag } from '../ui/primitives';

/**
 * Handles BOTH:
 *  - Spaced Retrieval Warm-up (`type === 'warmup'`, 3 Qs, no mastery gate)
 *  - Exit Ticket / Level Challenge (`type === 'exit'`, >= 70% first-try gate,
 *    verification code, ClassroomCopyCard, metacognitive reflection, Practice Mode replay)
 */
export default function ExitQuiz({ step, ctx, onDone }) {
  const isExit = step.type === 'exit' || !!step.exit;
  const gate = isExit ? step.gate ?? MASTERY_GATE : 0;

  const savedResult = useChemStore((s) => s.results[ctx.sid]);
  const sessionState = useChemStore((s) => s.sessions[ctx.sid]);
  const name = useChemStore((s) => s.name);
  const team = useChemStore((s) => s.team);
  const xp = useChemStore((s) => s.xp);
  const reflection = useChemStore((s) => s.reflections[ctx.sid] || '');
  const setReflection = useChemStore((s) => s.setReflection);

  const [run, setRun] = useState(0);
  const [mode, setMode] = useState(() => (isExit && sessionState?.done && savedResult ? 'saved' : 'quiz'));
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState(0);
  const [wrongSet, setWrongSet] = useState(() => new Set());
  const [answered, setAnswered] = useState(false);
  const [outcome, setOutcome] = useState(null);

  const items = useMemo(
    () => (step.items || []).map((it) => ({ it, order: shuffle(it.o.map((_, k) => k)) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ctx.sid, ctx.idx, run]
  );

  const restart = () => {
    setRun((r) => r + 1);
    setIdx(0);
    setScore(0);
    setTries(0);
    setWrongSet(new Set());
    setAnswered(false);
    setOutcome(null);
    setMode('quiz');
  };

  const cur = items[idx];

  const onPick = (origIdx) => {
    if (answered || !cur) return;
    const nextTries = tries + 1;
    setTries(nextTries);

    if (origIdx === 0) {
      const first = nextTries === 1;
      if (first) setScore((s) => s + 1);
      correct(ctx.key(`q${idx}`), isExit ? 12 : 6, first);
      setAnswered(true);
    } else {
      setWrongSet((prev) => new Set(prev).add(origIdx));
      wrong({ practice: isExit && sessionState?.done });
    }
  };

  const nextQ = () => {
    const finalScore = score;
    if (idx < items.length - 1) {
      setIdx((i) => i + 1);
      setTries(0);
      setWrongSet(new Set());
      setAnswered(false);
    } else {
      if (!isExit) {
        setMode('done');
        onDone();
      } else {
        const res = ctx.finish(finalScore, items.length, gate);
        setOutcome({ ...res, score: finalScore, total: items.length });
        setMode('done');
        if (res.passed) onDone();
      }
    }
  };

  // Already completed Exit Ticket — show saved Classroom copy card + Practice replay button
  if (mode === 'saved' && savedResult) {
    return (
      <div className="space-y-3">
        <Feedback tone="ok" className="text-center">
          <b className="block font-head text-[1.06rem] mb-1">
            🏆 أنهيت هذه التذكرة سابقاً: {savedResult.score} من {savedResult.total}
          </b>
          <div className="my-2">
            رمز النتيجة: <span className="code-chip">{savedResult.code}</span>
          </div>
          <CopyButton
            text={formatClassroomText({
              name,
              team,
              worldTitle: `${ctx.world.title} (${ctx.world.lesson})`,
              sessionTitle: savedResult.title,
              score: savedResult.score,
              total: savedResult.total,
              xp,
              code: savedResult.code,
              date: savedResult.date,
            })}
            className="mt-2"
          />
        </Feedback>

        <Button variant="ghost" block onClick={restart}>
          ↺ أعد المحاولة لتحسين الدرجة أو التدريب (بدون نقاط إضافية)
        </Button>

        {step.showWorldLinks && <WorldCompletionLinks world={ctx.world} />}
      </div>
    );
  }

  // Finished Warm-up or Exit Ticket
  if (mode === 'done') {
    if (!isExit) {
      return (
        <Feedback tone="ok" className="text-center">
          <div className="text-[1.9rem] leading-none mb-1">⚡</div>
          <b className="block font-head text-[1.05rem]">
            انتهى الإحماء: {score} من {items.length}
          </b>
          <span className="text-ink2 text-[.92rem]">ذاكرتك نشطة وجاهزة للدرس الجديد!</span>
        </Feedback>
      );
    }

    if (!outcome?.passed) {
      return (
        <div className="space-y-3">
          <Feedback tone="warn" className="text-center">
            <div className="text-[2rem] leading-none mb-1">💪</div>
            <b className="block font-head text-[1.08rem]">
              {outcome.score} من {outcome.total}
            </b>
            <p className="text-[.94rem] mt-1">
              تحتاج <b className="tabular-nums">{Math.round(gate * 100)}%</b> على الأقل من المحاولة الأولى لاجتياز الحصة.
              يمكنك مراجعة الخطوات أو إعادة التذكرة الآن.
            </p>
          </Feedback>
          <div className="flex gap-2.5 flex-wrap">
            <Button variant="ghost" className="flex-1" onClick={() => ctx.goToStep(0)}>
              مراجعة الحصة
            </Button>
            <Button variant="gold" className="flex-1" onClick={restart}>
              ↺ أعد التذكرة
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <ClassroomCopyCard
          heading={`أنهيت ${sessionLabel(ctx.session)}: ${ctx.session.title}!`}
          worldTitle={`${ctx.world.title} (${ctx.world.lesson})`}
          sessionTitle={`${sessionLabel(ctx.session)}: ${ctx.session.title}`}
          score={outcome.score}
          total={outcome.total}
          code={outcome.code}
          stars={outcome.stars}
          hints={outcome.hintsUsed}
        />

        {/* Optional Metacognitive Reflection */}
        <div className="pt-3 border-t border-line">
          <label className="block font-bold text-[.88rem] text-ink2 mb-1.5" htmlFor="exit-refl">
            🪞 سؤال تأمّل لملف الإنجاز (اختياري):{' '}
            {step.reflection || 'ما أهم فكرة تعلمتها اليوم، وما النقطة التي تودّ مراجعتها؟'}
          </label>
          <textarea
            id="exit-refl"
            value={reflection}
            onChange={(e) => setReflection(ctx.sid, e.target.value)}
            placeholder="اكتب بكلماتك..."
          />
        </div>

        {step.showWorldLinks && <WorldCompletionLinks world={ctx.world} />}
      </div>
    );
  }

  // Active quiz question
  return (
    <div>
      <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
        <Tag tone={isExit ? 'gold' : 'cyan'}>
          {isExit ? 'تذكرة الخروج' : 'إحماء استرجاعي'} • السؤال {idx + 1} من {items.length}
        </Tag>
        {isExit && <Tag tone="green">شرط الإتقان: {Math.round(gate * 100)}%</Tag>}
      </div>

      <h3 className="font-head font-bold text-[1.08rem] my-3">{renderRich(cur.it.q)}</h3>

      <div className="grid gap-2.5 my-3">
        {cur.order.map((origIdx, dispIdx) => {
          const isOk = answered && origIdx === 0;
          const isBad = wrongSet.has(origIdx);
          return (
            <button
              key={origIdx}
              type="button"
              disabled={answered || isBad}
              onClick={() => onPick(origIdx)}
              className={cx('opt', isOk && 'ok', isBad && 'bad shake')}
            >
              <span className="k">{AR_LET[dispIdx]}</span>
              <span className="flex-1">{renderRich(cur.it.o[origIdx])}</span>
            </button>
          );
        })}
      </div>

      {wrongSet.size > 0 && !answered && (
        <Feedback tone="bad">
          ليست هذه الإجابة. فكّر مجدداً{isExit ? ' (الدرجة تُحسب من المحاولة الأولى فقط، ولا تُخصم نقاطك)' : ''}.
        </Feedback>
      )}

      {answered && (
        <div className="space-y-2.5">
          <Feedback tone="ok">{cur.it.fb}</Feedback>
          <Button variant="gold" block onClick={nextQ}>
            {idx < items.length - 1 ? 'السؤال التالي ◀' : 'عرض النتيجة 🏆'}
          </Button>
        </div>
      )}
    </div>
  );
}

function WorldCompletionLinks({ world }) {
  return (
    <div className="p-4 rounded-[16px] bg-surface2 border border-line space-y-2.5">
      <p className="font-head font-bold text-[.96rem] text-center">
        ✨ خطوتك التالية في {world.title}:
      </p>
      <div className="flex flex-wrap gap-2.5">
        {world.enrichment && (
          <Link to={world.enrichment.route} className="flex-1 min-w-[200px]">
            <Button variant="violet" block>
              <Sparkles size={16} />
              {world.enrichment.icon} {world.enrichment.title}
            </Button>
          </Link>
        )}
        {world.harvest && (
          <Link to={world.harvest.route} className="flex-1 min-w-[200px]">
            <Button variant="emerald" block>
              🏆 {world.harvest.title} ({world.harvest.code})
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}
