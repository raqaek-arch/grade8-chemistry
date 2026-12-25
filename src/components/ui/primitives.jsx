import { motion } from 'framer-motion';
import { cx } from '../../lib/utils';
import { renderRich } from './RichText';

/* ---------- Card ---------- */
export function Card({ className = '', children, ...rest }) {
  return (
    <section
      className={cx(
        'bg-surface border border-line-strong rounded-[18px] sm:rounded-[22px] shadow-card',
        'px-[15px] py-[18px] sm:px-6 sm:py-[26px] mb-4 min-w-0 max-w-full overflow-hidden',
        className
      )}
      {...rest}
    >
      {children}
    </section>
  );
}

/* ---------- Tag ---------- */
const TAGS = {
  cyan: 'bg-sig-cyan-bg text-sig-cyan-ink border-sig-cyan-line',
  gold: 'bg-sig-amber-bg text-sig-amber-ink border-sig-amber-line',
  green: 'bg-sig-emerald-bg text-sig-emerald-ink border-sig-emerald-line',
  violet: 'bg-sig-violet-bg text-sig-violet-ink border-sig-violet-line',
  red: 'bg-sig-red-bg text-sig-red-ink border-sig-red-line',
  neutral: 'bg-surface2 text-ink2 border-line',
  world: 'bg-world/15 text-world border-world/45',
};
export function Tag({ tone = 'cyan', className = '', children }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 px-[11px] py-1 rounded-full text-[.76rem] font-bold border whitespace-nowrap',
        TAGS[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/* ---------- Feedback (fb) ---------- */
export function Feedback({ tone = 'info', className = '', children }) {
  const cls = tone === 'ok' ? 'ok' : tone === 'bad' ? 'bad' : tone === 'warn' ? 'warn' : '';
  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className={cx('fb', cls, className)}
    >
      {typeof children === 'string' ? renderRich(children) : children}
    </motion.div>
  );
}

/* ---------- Stars ---------- */
export function Stars({ n = 0, className = '' }) {
  return (
    <span className={cx('text-sig-amber-light tracking-[2px] tabular-nums', className)} aria-label={`${n} من 3 نجوم`}>
      {'★'.repeat(n)}
      {'☆'.repeat(3 - n)}
    </span>
  );
}

/* ---------- Stat ---------- */
export function Stat({ value, label }) {
  return (
    <div className="bg-surface2 border border-line rounded-[14px] p-3 text-center">
      <b className="block font-mono text-[1.45rem] text-sig-amber-ink tabular-nums" dir="ltr">
        {value}
      </b>
      <span className="text-ink2 text-[.88rem]">{label}</span>
    </div>
  );
}
