import { toChem } from '../../lib/utils';

/**
 * <Formula> — the ONLY way to render chemistry inside Arabic text.
 * Wraps content in <bdi dir="ltr"> so `MgCl₂`, `Na⁺`, `Al₂(SO₄)₃`,
 * `2Ca(s) + O₂(g) → 2CaO(s)` and `(+2) + (−1) + (−1) = 0` never reverse.
 *
 * variant: 'pill' (default) | 'plain' | 'glow'
 * auto:    convert ASCII (Al2(SO4)3, Na^+) to Unicode sub/superscripts
 */
export default function Formula({ children, variant = 'pill', auto = false, className = '', title, ...rest }) {
  const content = auto && typeof children === 'string' ? toChem(children) : children;
  const base = variant === 'plain' ? 'chem-plain' : variant === 'glow' ? 'chem-glow' : 'chem-f';
  return (
    <bdi dir="ltr" className={`${base} font-mono tabular-nums ${className}`} title={title} {...rest}>
      {content}
    </bdi>
  );
}

/** Shorthand used in JSX-heavy labs: <F>H₂O</F> */
export const F = Formula;
