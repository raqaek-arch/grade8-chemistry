import { cx } from '../../lib/utils';

/**
 * Segmented glowing progress pills.
 * segments: array of 'done' | 'cur' | '' (or booleans)
 */
export default function ProgressRail({ segments = [], className = '', label = 'تقدم الحصة', onJump }) {
  if (!segments.length) return null;
  const doneCount = segments.filter((s) => s === 'done').length;
  return (
    <div
      className={cx('flex items-center gap-1.5', className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={segments.length}
      aria-valuenow={doneCount}
    >
      {segments.map((s, i) =>
        onJump && s === 'done' ? (
          <button
            key={i}
            type="button"
            className={cx('seg-pill', s)}
            onClick={() => onJump(i)}
            aria-label={`الانتقال إلى الخطوة ${i + 1}`}
          />
        ) : (
          <i key={i} className={cx('seg-pill', s)} />
        )
      )}
    </div>
  );
}
