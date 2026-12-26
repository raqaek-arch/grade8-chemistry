import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { getWorld, sessionLabel } from '../data';
import { useChemStore } from '../store/useChemStore';
import { useWorldTheme } from '../hooks/useWorldTheme';
import { getLockStatus } from '../lib/progression';
import { makeCode } from '../lib/utils';
import { awardBadge } from '../lib/rewards';
import { renderRich } from '../components/ui/RichText';
import TopHUD from '../components/layout/TopHUD';
import StudentCard from '../components/layout/StudentCard';
import LockedGateCard from '../components/layout/LockedGateCard';
import ClassroomCopyCard from '../components/layout/ClassroomCopyCard';
import Button from '../components/ui/Button';
import { Card, Tag, Stars } from '../components/ui/primitives';

/**
 * World Harvest page (#/w1/harvest, #/w2/harvest, #/w3/harvest):
 * - 3-point summary of the world
 * - Session completion breakdown
 * - Combined verification code (W1-ALL, W2-ALL, W3-ALL) + Copy for Classroom
 * - Metacognitive portfolio reflection
 */
export default function WorldHarvestPage() {
  const { wid } = useParams();
  const world = getWorld(wid);
  useWorldTheme(world?.id);

  const name = useChemStore((s) => s.name);
  const sessions = useChemStore((s) => s.sessions);
  const results = useChemStore((s) => s.results);
  const teacherOverride = useChemStore((s) => s.teacherOverride);
  const reflections = useChemStore((s) => s.reflections);
  const setReflection = useChemStore((s) => s.setReflection);

  const doneCount = world ? world.sessions.filter((s) => sessions[s.id]?.done).length : 0;
  const totalCount = world ? world.sessions.length : 0;
  const allDone = totalCount > 0 && doneCount === totalCount;

  useEffect(() => {
    if (world && allDone) awardBadge(world.harvest.badge);
  }, [world, allDone]);

  if (!world) {
    return (
      <div className="pb-16">
        <TopHUD title="العالم غير موجود" />
        <main className="max-w-[900px] mx-auto mt-6 px-3.5">
          <Card className="text-center">
            <Link to="/">
              <Button variant="gold">🗺️ العودة لبوابة الوحدة</Button>
            </Link>
          </Card>
        </main>
      </div>
    );
  }

  const h = world.harvest;
  const { locked, requiredSession } = getLockStatus({
    world,
    isHarvest: true,
    sessions,
    results,
    teacherOverride,
  });

  if (locked) {
    return (
      <div className="pb-16">
        <TopHUD title={h.title} subtitle={`${world.title} • ${world.lesson}`} homeTo="/" />
        <LockedGateCard targetTitle={h.title} requiredSession={requiredSession} />
      </div>
    );
  }

  const totalScore = world.sessions.reduce((acc, s) => acc + (results[s.id]?.score || 0), 0);
  const totalPossible = world.sessions.reduce((acc, s) => acc + (results[s.id]?.total || 0), 0);
  const code = makeCode(h.code, doneCount, totalCount, name, `${totalScore}/${totalPossible}`);
  const reflKey = `${world.id}:harvest`;

  return (
    <div className="pb-16">
      <StudentCard mode="prompt" open={!name} />
      <TopHUD title={h.title} subtitle={`${world.title} • ${world.lesson}`} homeTo="/" />

      <main className="max-w-[900px] mx-auto mt-3.5 px-3.5">
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <Tag tone="gold">
              {world.icon} {h.title}
            </Tag>
            <Tag tone={allDone ? 'green' : 'cyan'}>
              {doneCount} من {totalCount} حصص منجزة
            </Tag>
          </div>

          <h1 className="font-head font-extrabold text-[1.45rem] mb-2">ملخص أهم 3 أفكار في {world.title}</h1>
          <ol className="grid gap-2.5 my-4 list-none p-0">
            {h.summary.map((item, i) => (
              <li
                key={i}
                className="flex items-start gap-3 p-3.5 rounded-[14px] bg-surface2 border border-line"
              >
                <span className="w-7 h-7 rounded-full bg-sig-amber-bg border border-sig-amber-line text-sig-amber-ink font-head font-extrabold text-[.85rem] grid place-items-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <p className="text-[.95rem]">{renderRich(item)}</p>
              </li>
            ))}
          </ol>

          <h3 className="font-head font-bold text-[1.05rem] mt-5 mb-2">تقدّمك في حصص العالم</h3>
          <div className="grid gap-2 sm:grid-cols-2 mb-5">
            {world.sessions.map((s) => {
              const st = sessions[s.id];
              const res = results[s.id];
              return (
                <Link
                  key={s.id}
                  to={s.route}
                  className="flex items-center justify-between gap-2 p-3 rounded-[13px] bg-surface2 border border-line hover:border-sig-amber-line"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2
                      size={18}
                      className={st?.done ? 'text-sig-emerald-ink shrink-0' : 'text-ink3 shrink-0'}
                    />
                    <span className="truncate font-semibold text-[.92rem]">
                      {sessionLabel(s)}: {s.title}
                    </span>
                  </div>
                  {st?.done ? (
                    <div className="flex items-center gap-1.5 shrink-0">
                      {res && (
                        <span className="font-mono text-[.82rem] text-ink2 tabular-nums" dir="ltr">
                          {res.score}/{res.total}
                        </span>
                      )}
                      <Stars n={st.stars || 1} className="text-[.9rem]" />
                    </div>
                  ) : (
                    <span className="text-[.78rem] text-sig-amber-ink shrink-0">ابدأ ◀</span>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Copy card */}
          <div className="pt-4 border-t border-line">
            <ClassroomCopyCard
              icon={allDone ? '🏆' : '📋'}
              heading={allDone ? `أنجزت ${world.title} بالكامل!` : `تقرير ${world.title}`}
              worldTitle={`${world.title} (${world.lesson})`}
              sessionTitle={h.title}
              score={doneCount}
              total={totalCount}
              code={code}
              stars={allDone ? 3 : undefined}
              extraLines={
                totalPossible > 0 ? [`مجموع تذاكر الخروج: ${totalScore} من ${totalPossible}`] : []
              }
            />
          </div>

          {/* Reflection */}
          <div className="mt-5 pt-4 border-t border-line">
            <label className="block font-bold text-[.9rem] text-ink2 mb-1.5" htmlFor="harvest-refl">
              🪞 تأمّل لملف الإنجاز (اختياري): {h.reflection}
            </label>
            <textarea
              id="harvest-refl"
              value={reflections[reflKey] || ''}
              onChange={(e) => setReflection(reflKey, e.target.value)}
              placeholder="اكتب بكلماتك..."
            />
          </div>

          {/* Enrichment CTA & Portal link */}
          <div className="flex flex-wrap gap-2.5 mt-4">
            {world.enrichment && (
              <Link to={world.enrichment.route} className="flex-1 min-w-[200px]">
                <Button variant="violet" block>
                  <Sparkles size={17} />
                  {world.enrichment.icon} {world.enrichment.title}
                </Button>
              </Link>
            )}
            <Link to="/" className="flex-1 min-w-[180px]">
              <Button variant="ghost" block>
                🗺️ العودة لبوابة الوحدة
              </Button>
            </Link>
          </div>
        </Card>
      </main>
    </div>
  );
}
