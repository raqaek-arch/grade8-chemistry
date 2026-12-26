import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Sun, Moon, Volume2, VolumeX, House, Unlock } from 'lucide-react';
import { useChemStore, streakMultiplier } from '../../store/useChemStore';
import ProgressRail from './ProgressRail';
import TeacherOverrideModal from './TeacherOverrideModal';
import { tone } from '../../lib/sound';

function FlaskBadge({ onTap }) {
  return (
    <button
      type="button"
      onClick={onTap}
      className="flask-badge hidden min-[420px]:grid w-[38px] h-[38px] rounded-[12px] place-items-center shrink-0 cursor-pointer"
      aria-label="شعار المختبر"
      title="رحلة الكيميائي الصغير"
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 3h6M10 3v5.5L5.2 18a2 2 0 0 0 1.8 3h10a2 2 0 0 0 1.8-3L14 8.5V3" stroke="var(--amber-light)" />
        <path d="M7.5 14.5h9" stroke="var(--emerald-light)" />
      </svg>
    </button>
  );
}

const iconBtn =
  'w-9 h-9 rounded-[11px] bg-surface2 border border-line grid place-items-center shrink-0 text-ink2 ' +
  'transition-colors hover:border-sig-amber-line hover:text-ink';

/**
 * Floating glassmorphic HUD.
 * - homeTo: route for the back arrow (portal by default); onHome overrides it.
 * - segments: ProgressRail data (hidden < 720px)
 */
export default function TopHUD({ title, subtitle, segments, homeTo = '/', onHome, showHomeIcon = false, onJump }) {
  const xp = useChemStore((s) => s.xp);
  const streak = useChemStore((s) => s.streak);
  const theme = useChemStore((s) => s.theme);
  const sound = useChemStore((s) => s.sound);
  const teacherOverride = useChemStore((s) => s.teacherOverride);
  const toggleTheme = useChemStore((s) => s.toggleTheme);
  const toggleSound = useChemStore((s) => s.toggleSound);
  const mult = streakMultiplier(streak);

  const [teacherModalOpen, setTeacherModalOpen] = useState(false);
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef(null);

  const onFlaskTap = () => {
    tapCountRef.current += 1;
    clearTimeout(tapTimerRef.current);
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      tone('tap');
      setTeacherModalOpen(true);
      return;
    }
    tapTimerRef.current = setTimeout(() => {
      tapCountRef.current = 0;
    }, 2500);
  };

  const HomeIcon = showHomeIcon ? House : ArrowRight;
  const homeEl = onHome ? (
    <button type="button" className={iconBtn} onClick={onHome} aria-label="رجوع" title="رجوع">
      <HomeIcon size={18} strokeWidth={2.2} />
    </button>
  ) : (
    <Link to={homeTo} className={iconBtn} aria-label="بوابة الوحدة" title="بوابة الوحدة">
      <HomeIcon size={18} strokeWidth={2.2} />
    </Link>
  );

  return (
    <div className="sticky top-0 z-[60] px-3.5 pt-2.5 pb-1">
      <header className="glass-hud max-w-[940px] mx-auto rounded-[18px] px-3.5 py-[9px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {homeEl}
          <FlaskBadge onTap={onFlaskTap} />
          <div className="min-w-0">
            <span className="block font-head text-[1.02rem] font-extrabold leading-tight truncate">{title}</span>
            {subtitle && <span className="block text-[.74rem] text-ink2 leading-snug truncate">{subtitle}</span>}
          </div>
        </div>

        {segments?.length ? (
          <ProgressRail segments={segments} onJump={onJump} className="hidden min-[720px]:flex flex-1 max-w-[290px]" />
        ) : null}

        <div className="flex items-center gap-[7px] shrink-0">
          {teacherOverride && (
            <button
              type="button"
              onClick={() => setTeacherModalOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-[5px] rounded-[11px] font-head font-bold text-[.76rem] whitespace-nowrap bg-sig-violet-bg text-sig-violet-ink border border-sig-violet-line hover:brightness-110"
              title="وضع المعلم مفعّل — اضغط للإدارة"
            >
              <Unlock size={13} />
              <span className="hidden sm:inline">وضع المعلم</span>
            </button>
          )}

          <motion.span
            key={xp}
            initial={{ scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 18 }}
            className="inline-flex items-center gap-1 px-[11px] py-[5px] rounded-[11px] font-head font-extrabold text-[.84rem] tabular-nums whitespace-nowrap bg-sig-amber-bg text-sig-amber-ink border-[1.5px] border-sig-amber-line"
            title="نقاط الخبرة"
          >
            <span dir="ltr">{xp}</span> XP ⭐
          </motion.span>

          <AnimatePresence>
            {streak >= 2 && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="hidden sm:inline-flex items-center gap-1 px-[11px] py-[5px] rounded-[11px] font-head font-extrabold text-[.84rem] tabular-nums whitespace-nowrap bg-sig-orange-bg text-sig-orange-ink border-[1.5px] border-sig-orange-line"
                title="سلسلة الإجابات الصحيحة"
              >
                <span dir="ltr">{streak}</span> 🔥{mult > 1 && <span dir="ltr">×{mult}</span>}
              </motion.span>
            )}
          </AnimatePresence>

          <button
            type="button"
            className={iconBtn}
            onClick={() => {
              toggleSound();
              setTimeout(() => tone('tap'), 0);
            }}
            aria-label={sound ? 'كتم الصوت' : 'تشغيل الصوت'}
            title="الصوت"
          >
            {sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button
            type="button"
            className={iconBtn}
            onClick={toggleTheme}
            aria-label="تبديل الوضع الليلي / النهاري للبروجكتور"
            title={theme === 'dark' ? 'وضع البروجكتور النهاري' : 'الوضع الليلي'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>
      <TeacherOverrideModal open={teacherModalOpen} onClose={() => setTeacherModalOpen(false)} />
    </div>
  );
}
