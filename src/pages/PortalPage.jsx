import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Award, CheckCircle2, ChevronLeft, Copy, KeyRound, Lock, Sparkles, Unlock } from 'lucide-react';
import { UNIT, WORLDS, ALL_SESSIONS, sessionLabel, getSessionSteps } from '../data';
import { BADGES, BADGE_ORDER } from '../data/badges';
import { useChemStore } from '../store/useChemStore';
import { getLockStatus } from '../lib/progression';
import { copyText, shareUrl, cx } from '../lib/utils';
import { tone } from '../lib/sound';
import { toast } from '../store/useToastStore';
import TopHUD from '../components/layout/TopHUD';
import StudentCard from '../components/layout/StudentCard';
import TeacherOverrideModal from '../components/layout/TeacherOverrideModal';
import { Card, Tag, Stars } from '../components/ui/primitives';
import { renderRich } from '../components/ui/RichText';

const WORLD_ACCENT = {
  w1: {
    border: 'border-sig-cyan-line',
    bg: 'bg-sig-cyan-bg',
    ink: 'text-sig-cyan-ink',
    tag: 'cyan',
  },
  w2: {
    border: 'border-sig-amber-line',
    bg: 'bg-sig-amber-bg',
    ink: 'text-sig-amber-ink',
    tag: 'gold',
  },
  w3: {
    border: 'border-sig-violet-line',
    bg: 'bg-sig-violet-bg',
    ink: 'text-sig-violet-ink',
    tag: 'violet',
  },
};

export default function PortalPage() {
  const sessions = useChemStore((s) => s.sessions);
  const badges = useChemStore((s) => s.badges);
  const results = useChemStore((s) => s.results);
  const teacherOverride = useChemStore((s) => s.teacherOverride);
  const [teacherOpen, setTeacherOpen] = useState(false);

  const doneCount = ALL_SESSIONS.filter((s) => sessions[s.id]?.done).length;
  const segments = ALL_SESSIONS.map((s) =>
    sessions[s.id]?.done ? 'done' : sessions[s.id]?.max > 0 ? 'cur' : ''
  );

  const onCopyLink = async (e, route, title) => {
    e.preventDefault();
    e.stopPropagation();
    const ok = await copyText(shareUrl(route));
    if (ok) {
      tone('tap');
      toast(`🔗 تم نسخ رابط «${title}» لـ Classroom`, 'info', 2000);
    }
  };

  return (
    <div className="pb-16">
      <TopHUD
        title={UNIT.title}
        subtitle={`${UNIT.subtitle} • ${doneCount}/${ALL_SESSIONS.length} حصص`}
        segments={segments}
        showHomeIcon
      />

      <main className="max-w-[900px] mx-auto mt-3.5 px-3.5">
        {/* Hero & Student Card */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <Tag tone="gold">🧪 {UNIT.grade}</Tag>
            <Tag tone="green">
              {doneCount} من {ALL_SESSIONS.length} حصص منجزة
            </Tag>
          </div>
          <h1 className="font-head font-black text-[1.6rem] sm:text-[1.85rem] mb-1">{UNIT.title}</h1>
          <p className="text-ink2 text-[.95rem] mb-4">
            الوحدة: <b className="text-ink">{UNIT.subtitle}</b> — افتح أي حصة مباشرةً أو انسخ رابطها لإرساله في Google Classroom.
          </p>
          <div className="pt-3 border-t border-line">
            <StudentCard mode="inline" />
          </div>
        </Card>

        {/* Worlds */}
        {WORLDS.map((w, wi) => {
          const ac = WORLD_ACCENT[w.id];
          const wDone = w.sessions.filter((s) => sessions[s.id]?.done).length;
          return (
            <motion.div
              key={w.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: wi * 0.06, duration: 0.25 }}
            >
              <Card>
                <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cx(
                        'w-11 h-11 rounded-[14px] grid place-items-center text-[1.4rem] border-[1.5px] shrink-0',
                        ac.bg,
                        ac.border
                      )}
                      aria-hidden="true"
                    >
                      {w.icon}
                    </span>
                    <div>
                      <Tag tone={ac.tag} className="mb-1">
                        العالم {w.num} • {w.lesson}
                      </Tag>
                      <h2 className="font-head font-extrabold text-[1.32rem]">{w.title}</h2>
                    </div>
                  </div>
                  <Tag tone={wDone === w.sessions.length ? 'green' : 'neutral'}>
                    {wDone}/{w.sessions.length} حصص
                  </Tag>
                </div>

                <p className="text-ink2 text-[.92rem] mb-4">{w.tagline}</p>

                {/* Session cards */}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {w.sessions.map((s) => {
                    const st = sessions[s.id];
                    const done = !!st?.done;
                    const started = !done && st?.max > 0;
                    const res = results[s.id];
                    const totalSteps = getSessionSteps(s).length;
                    const { locked, requiredSession } = getLockStatus({
                      session: s,
                      world: w,
                      sessions,
                      results,
                      teacherOverride,
                    });

                    const cardInner = (
                      <>
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="font-head font-extrabold text-[.82rem] text-ink2 flex items-center gap-1.5">
                              <span>{sessionLabel(s)}</span>
                              {s.videoUrl && <span title="يتضمن فيديو تمهيد">🎬</span>}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {locked ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[.72rem] font-head font-bold bg-surface border border-line text-ink3">
                                  <Lock size={11} />
                                  مقفلة
                                </span>
                              ) : done ? (
                                <Stars n={st.stars || 1} className="text-[.95rem]" />
                              ) : started ? (
                                <Tag tone="gold">قيد التقدم</Tag>
                              ) : (
                                <span className="text-[.75rem] text-ink3 font-mono" dir="ltr">
                                  {s.code}
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={(e) => onCopyLink(e, s.route, `${sessionLabel(s)}: ${s.title}`)}
                                className="w-7 h-7 rounded-[8px] bg-surface border border-line grid place-items-center text-ink2 hover:text-ink hover:border-sig-amber-line"
                                title="نسخ رابط الحصة لـ Google Classroom"
                                aria-label={`نسخ رابط ${s.title}`}
                              >
                                <Copy size={13} />
                              </button>
                            </div>
                          </div>
                          <h3 className="font-head font-extrabold text-[1.06rem] mb-1 flex items-center gap-1.5">
                            {done && <CheckCircle2 size={17} className="text-sig-emerald-ink shrink-0" />}
                            <span>{s.title}</span>
                          </h3>
                          <p className="text-ink2 text-[.84rem] line-clamp-2">{renderRich(s.goals)}</p>
                        </div>

                        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-line text-[.82rem] font-head font-bold">
                          {locked ? (
                            <span className="inline-flex items-center gap-1.5 text-[.78rem] text-ink3">
                              🔒 أكمل الحصة السابقة أولاً
                            </span>
                          ) : (
                            <>
                              <span className={done ? 'text-sig-emerald-ink' : 'text-sig-amber-ink'}>
                                {done
                                  ? `مكتملة (${res ? `${res.score}/${res.total}` : '✓'}) • تدريب`
                                  : started
                                  ? `متابعة (الخطوة ${(st.step || 0) + 1}/${totalSteps})`
                                  : 'ابدأ الحصة'}
                              </span>
                              <ChevronLeft
                                size={16}
                                className="text-ink2 transition-transform group-hover:-translate-x-1"
                              />
                            </>
                          )}
                        </div>
                      </>
                    );

                    if (locked) {
                      return (
                        <div
                          key={s.id}
                          aria-disabled="true"
                          title={
                            requiredSession
                              ? `أكمل ${sessionLabel(requiredSession)}: ${requiredSession.title} أولاً`
                              : 'أكمل الحصة السابقة أولاً'
                          }
                          className="relative flex flex-col justify-between p-4 rounded-[16px] border-[1.5px] bg-surface2/70 border-line opacity-70 cursor-not-allowed select-none"
                        >
                          {cardInner}
                        </div>
                      );
                    }

                    return (
                      <Link
                        key={s.id}
                        to={s.route}
                        className={cx(
                          'group relative flex flex-col justify-between p-4 rounded-[16px] border-[1.5px] transition-all',
                          'hover:-translate-y-0.5 hover:border-sig-amber-line',
                          done
                            ? 'bg-sig-emerald-bg border-sig-emerald-line'
                            : 'bg-surface2 border-line-strong'
                        )}
                      >
                        {cardInner}
                      </Link>
                    );
                  })}
                </div>

                {/* Enrichment + Harvest row */}
                <div className="grid gap-2.5 sm:grid-cols-2 mt-3">
                  {w.enrichment && (() => {
                    const enrLock = getLockStatus({
                      session: w.enrichment,
                      world: w,
                      isEnrichment: true,
                      sessions,
                      results,
                      teacherOverride,
                    });
                    if (enrLock.locked) {
                      return (
                        <div
                          aria-disabled="true"
                          title={
                            enrLock.requiredSession
                              ? `أكمل ${sessionLabel(enrLock.requiredSession)}: ${enrLock.requiredSession.title} أولاً`
                              : 'أكمل الحصة السابقة أولاً'
                          }
                          className="flex items-center justify-between gap-2 px-4 py-3 rounded-[14px] border-[1.5px] bg-surface2/70 border-line opacity-70 cursor-not-allowed select-none"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-[1.35rem] grayscale">{w.enrichment.icon}</span>
                            <div className="min-w-0">
                              <b className="block font-head text-[.94rem] truncate">{w.enrichment.title}</b>
                              <span className="block text-[.75rem] text-ink3">🔒 أكمل الحصة السابقة أولاً</span>
                            </div>
                          </div>
                          <Lock size={15} className="text-ink3 shrink-0" />
                        </div>
                      );
                    }
                    return (
                      <Link
                        to={w.enrichment.route}
                        className={cx(
                          'flex items-center justify-between gap-2 px-4 py-3 rounded-[14px] border-[1.5px] transition-colors',
                          sessions[w.enrichment.id]?.done
                            ? 'bg-sig-emerald-bg border-sig-emerald-line'
                            : 'bg-sig-violet-bg border-sig-violet-line hover:brightness-110'
                        )}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-[1.35rem]">{w.enrichment.icon}</span>
                          <div className="min-w-0">
                            <b className="block font-head text-[.94rem] truncate">{w.enrichment.title}</b>
                            <span className="block text-[.76rem] text-ink2">
                              {w.enrichment.optional ? 'نشاط إثرائي اختياري' : 'مهمة الأداء الختامية'}
                            </span>
                          </div>
                        </div>
                        <ChevronLeft size={16} className="text-ink2 shrink-0" />
                      </Link>
                    );
                  })()}

                  {(() => {
                    const harvLock = getLockStatus({
                      world: w,
                      isHarvest: true,
                      sessions,
                      results,
                      teacherOverride,
                    });
                    if (harvLock.locked) {
                      return (
                        <div
                          aria-disabled="true"
                          title={
                            harvLock.requiredSession
                              ? `أكمل ${sessionLabel(harvLock.requiredSession)}: ${harvLock.requiredSession.title} أولاً`
                              : 'أكمل الحصة السابقة أولاً'
                          }
                          className="flex items-center justify-between gap-2 px-4 py-3 rounded-[14px] border-[1.5px] bg-surface2/70 border-line opacity-70 cursor-not-allowed select-none"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Sparkles size={20} className="text-ink3 shrink-0" />
                            <div className="min-w-0">
                              <b className="block font-head text-[.94rem] truncate">{w.harvest.title}</b>
                              <span className="block text-[.75rem] text-ink3">🔒 أكمل الحصة السابقة أولاً</span>
                            </div>
                          </div>
                          <Lock size={15} className="text-ink3 shrink-0" />
                        </div>
                      );
                    }
                    return (
                      <Link
                        to={w.harvest.route}
                        className={cx(
                          'flex items-center justify-between gap-2 px-4 py-3 rounded-[14px] border-[1.5px] transition-colors',
                          badges[w.harvest.badge]
                            ? 'bg-sig-emerald-bg border-sig-emerald-line'
                            : 'bg-surface2 border-line-strong hover:border-sig-amber-line'
                        )}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Sparkles size={20} className="text-sig-amber-ink shrink-0" />
                          <div className="min-w-0">
                            <b className="block font-head text-[.94rem] truncate">{w.harvest.title}</b>
                            <span className="block text-[.76rem] text-ink2">ملخص + رمز {w.harvest.code}</span>
                          </div>
                        </div>
                        <ChevronLeft size={16} className="text-ink2 shrink-0" />
                      </Link>
                    );
                  })()}
                </div>
              </Card>
            </motion.div>
          );
        })}

        {/* Badges shelf */}
        <Card>
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="font-head font-extrabold text-[1.1rem] flex items-center gap-2">
              <Award size={20} className="text-sig-amber-ink" />
              <span>لوحة الشارات</span>
            </h3>
            <Tag tone="gold">
              {Object.keys(badges).length} / {BADGE_ORDER.length}
            </Tag>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(138px,1fr))] gap-2.5">
            {BADGE_ORDER.map((k) => {
              const b = BADGES[k];
              const on = !!badges[k];
              return (
                <div
                  key={k}
                  className={cx(
                    'p-3 rounded-[16px] border-[1.5px] text-center transition-opacity',
                    on
                      ? 'bg-sig-amber-bg border-sig-amber-line opacity-100'
                      : 'bg-surface2 border-line opacity-50'
                  )}
                >
                  <div className="text-[1.65rem] leading-tight">{on ? b.ic : '🔒'}</div>
                  <b className="block font-head text-[.88rem] mt-1">{b.title}</b>
                  <small className="block text-[.72rem] text-ink2 mt-0.5">
                    {on ? badges[k] : b.secret ? 'شارة سرية' : b.desc}
                  </small>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Discreet Teacher Override trigger */}
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => setTeacherOpen(true)}
            className={cx(
              'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[.8rem] font-head font-bold border transition-colors',
              teacherOverride
                ? 'bg-sig-violet-bg border-sig-violet-line text-sig-violet-ink'
                : 'bg-surface/60 border-line text-ink3 hover:text-ink hover:border-line-strong'
            )}
          >
            {teacherOverride ? <Unlock size={13} /> : <KeyRound size={13} />}
            <span>{teacherOverride ? 'وضع المعلم مفعّل (اضغط للإدارة)' : 'وضع المعلم'}</span>
          </button>
        </div>
      </main>

      <TeacherOverrideModal open={teacherOpen} onClose={() => setTeacherOpen(false)} />
    </div>
  );
}
