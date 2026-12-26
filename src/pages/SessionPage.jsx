import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock } from 'lucide-react';
import { getSession, sessionLabel, getSessionSteps } from '../data';
import { useChemStore } from '../store/useChemStore';
import { useWorldTheme } from '../hooks/useWorldTheme';
import { finishSession } from '../lib/mastery';
import { getLockStatus } from '../lib/progression';
import { renderRich } from '../components/ui/RichText';
import TopHUD from '../components/layout/TopHUD';
import FooterNav from '../components/layout/FooterNav';
import StudentCard from '../components/layout/StudentCard';
import LockedGateCard from '../components/layout/LockedGateCard';
import { CopyButton, formatClassroomText } from '../components/layout/ClassroomCopyCard';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import HintModal from '../components/ui/HintModal';
import { Card, Tag, Stars } from '../components/ui/primitives';
import { getEngine } from '../components/engines';
import { cx } from '../lib/utils';

/**
 * Unified Session Runner — serves EVERY direct Classroom link:
 *   #/w1/s2..s4, #/w1/ex, #/w2/s5..s8, #/w2/ex, #/w3/s9..s12, #/w3/task
 * Never locks out absent students. Shows a quick 5-second StudentCard if name is missing.
 */
export default function SessionPage() {
  const { wid, sid } = useParams();
  const found = getSession(wid, sid);
  useWorldTheme(found?.world?.id);

  const name = useChemStore((s) => s.name);
  const team = useChemStore((s) => s.team);
  const xp = useChemStore((s) => s.xp);
  const sessions = useChemStore((s) => s.sessions);
  const results = useChemStore((s) => s.results);
  const teacherOverride = useChemStore((s) => s.teacherOverride);
  const setStep = useChemStore((s) => s.setStep);
  const markStepDone = useChemStore((s) => s.markStepDone);
  const addHint = useChemStore((s) => s.addHint);
  const resetSession = useChemStore((s) => s.resetSession);

  // view: 'intro' | 'step'
  const [view, setView] = useState('intro');
  const [idx, setIdx] = useState(0);
  const [stepDone, setStepDone] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Reset local view when navigating to another session route
  useEffect(() => {
    setView('intro');
    setIdx(0);
    setStepDone(false);
    setHintOpen(false);
    window.scrollTo(0, 0);
  }, [wid, sid]);

  const session = found?.session;
  const world = found?.world;
  const steps = useMemo(() => getSessionSteps(session), [session]);
  const st = session ? sessions[session.id] || { step: 0, max: 0, done: false, hints: 0, stars: 0 } : null;
  const res = session ? results[session.id] : null;
  const videoBlocked =
    steps[0]?.type === 'video' && !st?.done && (st?.max || 0) < 1 && !teacherOverride;

  const openStep = useCallback(
    (targetIdx) => {
      if (!session || !steps.length) return;
      const curSt = useChemStore.getState().getSession(session.id);
      const isVideoLocked =
        steps[0]?.type === 'video' &&
        !curSt.done &&
        (curSt.max || 0) < 1 &&
        !useChemStore.getState().teacherOverride;
      const safeTarget = isVideoLocked ? 0 : targetIdx;
      const clamped = Math.max(0, Math.min(steps.length - 1, safeTarget));
      setIdx(clamped);
      setView('step');
      setStep(session.id, clamped);
      setStepDone(curSt.done || clamped < curSt.max);
      setHintOpen(false);
      window.scrollTo(0, 0);
    },
    [session, steps, setStep]
  );

  const handleStepDone = useCallback(() => {
    if (!session) return;
    setStepDone(true);
    markStepDone(session.id, idx);
  }, [session, idx, markStepDone]);

  if (!found) {
    return (
      <div className="pb-16">
        <TopHUD title="الحصة غير موجودة" />
        <main className="max-w-[900px] mx-auto mt-6 px-3.5">
          <Card className="text-center">
            <h2 className="font-head font-extrabold text-[1.35rem] mb-2">لم نجد هذه الحصة</h2>
            <p className="text-ink2 mb-4">تحقق من الرابط أو عد إلى بوابة الوحدة لاختيار الحصة.</p>
            <Link to="/">
              <Button variant="gold">🗺️ العودة لبوابة الوحدة</Button>
            </Link>
          </Card>
        </main>
      </div>
    );
  }

  const { locked, requiredSession } = getLockStatus({
    session,
    world,
    isEnrichment: found.isEnrichment,
    sessions,
    results,
    teacherOverride,
  });

  if (locked) {
    return (
      <div className="pb-16">
        <TopHUD
          title={`${sessionLabel(session)}: ${session.title}`}
          subtitle={`${world.title} • ${world.lesson}`}
          homeTo="/"
        />
        <LockedGateCard
          targetTitle={`${sessionLabel(session)}: ${session.title}`}
          requiredSession={requiredSession}
        />
      </div>
    );
  }

  const step = steps[idx];
  const isSingleStep = steps.length === 1;
  const segments = steps.map((_, i) => {
    if (view === 'step') return i < idx ? 'done' : i === idx ? 'cur' : '';
    return st.done || i < st.max ? 'done' : '';
  });

  const Engine = step ? getEngine(step.type) : null;
  const ctx = {
    world,
    session,
    sid: session.id,
    idx,
    key: (suffix = '') => `${session.id}:${idx}${suffix ? ':' + suffix : ''}`,
    openHint: () => setHintOpen(true),
    finish: (score, total, gate) => finishSession({ session, score, total, gate }),
    replay: st.done || idx < st.max,
    goToStep: openStep,
    goIntro: () => setView('intro'),
  };

  // Start immediately on single-step enrichment/task if student already has a name
  const startLabel = st.done
    ? '↺ مراجعة الحصة أو التدريب'
    : st.max > 0
    ? `▶ متابعة (${Math.min((st.step || 0) + 1, steps.length)} من ${steps.length})`
    : `🚀 ابدأ ${session.title}`;

  const onStart = () => {
    const startIdx = st.done ? 0 : Math.min(st.step || 0, steps.length - 1);
    openStep(startIdx);
  };

  return (
    <div className={view === 'step' ? 'pb-28' : 'pb-16'}>
      {/* Quick 5-second StudentCard prompt if name is missing */}
      <StudentCard mode="prompt" open={!name} />

      <TopHUD
        title={`${sessionLabel(session)}: ${session.title}`}
        subtitle={
          view === 'step'
            ? `${world.title} • الخطوة ${idx + 1} من ${steps.length}`
            : `${world.title} • ${world.lesson}`
        }
        segments={segments}
        onHome={view === 'step' ? () => setView('intro') : undefined}
        homeTo="/"
        onJump={view === 'step' ? openStep : undefined}
      />

      <main className="max-w-[900px] mx-auto mt-3.5 px-3.5">
        {view === 'intro' ? (
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <Tag tone="gold">
                {world.icon} {sessionLabel(session)} • {world.title}
              </Tag>
              {st.done ? (
                <Stars n={st.stars || 1} className="text-[1.2rem]" />
              ) : (
                <Tag tone="cyan">{steps.length} {steps.length === 1 ? 'مهمة' : 'خطوات'}</Tag>
              )}
            </div>

            <h1 className="font-head font-extrabold text-[1.45rem] mb-1.5">{session.title}</h1>
            <p className="text-ink2 text-[.95rem] mb-4">{renderRich(session.goals)}</p>

            {/* Step list */}
            {!isSingleStep && (
              <ul className="grid gap-2 my-4 list-none p-0">
                {steps.map((s, i) => {
                  const done = st.done || i < st.max;
                  const stepLocked = videoBlocked && i > 0;
                  return (
                    <li key={i}>
                      <button
                        type="button"
                        disabled={stepLocked}
                        onClick={() => openStep(i)}
                        className={cx(
                          'w-full text-start flex items-center gap-2.5 px-3.5 py-2.5 rounded-[13px] border text-[.94rem] font-medium transition-colors',
                          stepLocked
                            ? 'bg-surface2/60 border-line text-ink3 opacity-65 cursor-not-allowed'
                            : done
                            ? 'bg-sig-emerald-bg border-sig-emerald-line'
                            : 'bg-surface2 border-line hover:border-sig-amber-line'
                        )}
                      >
                        <span
                          className={cx(
                            'w-[26px] h-[26px] rounded-full grid place-items-center text-[.78rem] font-extrabold shrink-0 tabular-nums',
                            done ? 'bg-sig-emerald text-white' : 'bg-elev text-ink2'
                          )}
                        >
                          {stepLocked ? <Lock size={12} /> : done ? '✓' : i + 1}
                        </span>
                        <span className="flex-1">{renderRich(s.title)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="flex flex-wrap gap-2.5 mt-4">
              <Button variant="gold" className="flex-1 min-w-[200px]" onClick={onStart}>
                {startLabel}
              </Button>
              <Link to="/" className="shrink-0">
                <Button variant="ghost">🗺️ بوابة الوحدة</Button>
              </Link>
            </div>

            {/* Saved result banner */}
            {res && (
              <div className="fb ok mt-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span>
                    <b>نتيجتك المحفوظة:</b> {res.score} من {res.total}
                  </span>
                  <span className="code-chip">{res.code}</span>
                </div>
                <CopyButton
                  text={formatClassroomText({
                    name,
                    team,
                    worldTitle: `${world.title} (${world.lesson})`,
                    sessionTitle: res.title,
                    score: res.score,
                    total: res.total,
                    xp,
                    code: res.code,
                    date: res.date,
                  })}
                />
              </div>
            )}

            {(st.max > 0 || st.done) && (
              <div className="text-center mt-4">
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="text-[.84rem] text-sig-red-ink underline"
                >
                  إعادة تقدم هذه الحصة
                </button>
              </div>
            )}
          </Card>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${session.id}-${idx}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <Card>
                {!step.hideHeader && (
                  <div className="mb-3">
                    <h2 className="font-head font-extrabold text-[1.35rem] mb-1">{renderRich(step.title)}</h2>
                    {step.lead && <p className="text-ink2 text-[.95rem]">{renderRich(step.lead)}</p>}
                  </div>
                )}
                {Engine && <Engine step={step} ctx={ctx} onDone={handleStepDone} />}
              </Card>
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {view === 'step' && (
        <FooterNav
          onBack={() => (idx > 0 ? openStep(idx - 1) : setView('intro'))}
          backDisabled={false}
          showHint={!!step?.hints?.length}
          onHint={() => setHintOpen(true)}
          onNext={() => (idx < steps.length - 1 ? openStep(idx + 1) : setView('intro'))}
          nextDisabled={!stepDone}
          nextLabel={idx === steps.length - 1 ? 'العودة لصفحة الحصة ✓' : 'التالي ◀'}
        />
      )}

      <HintModal
        open={hintOpen}
        onClose={() => setHintOpen(false)}
        hints={step?.hints || []}
        onReveal={() => addHint(session.id)}
      />

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} labelledBy="rst-title">
        <h3 id="rst-title" className="font-head font-bold text-[1.08rem] mb-2">
          إعادة تقدم الحصة
        </h3>
        <p className="text-ink2 text-[.92rem] mb-4">
          سيُعاد تعيين خطوات هذه الحصة فقط مع الاحتفاظ بنقاطك وبياناتك في الحصص الأخرى.
        </p>
        <div className="flex gap-2.5">
          <Button variant="ghost" className="flex-1" onClick={() => setConfirmReset(false)}>
            إلغاء
          </Button>
          <Button
            variant="gold"
            className="flex-1"
            onClick={() => {
              resetSession(session.id);
              setConfirmReset(false);
            }}
          >
            نعم، أعد الحصة
          </Button>
        </div>
      </Modal>
    </div>
  );
}
