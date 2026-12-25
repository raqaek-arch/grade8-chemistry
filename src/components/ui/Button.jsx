import { forwardRef } from 'react';
import { cx } from '../../lib/utils';

/**
 * Tactile Hybrid 3D buttons — exact recipes from the reference file.
 * variant: gold (primary Check/Next) | violet (Hint) | emerald (Complete/Copy) | ghost (secondary)
 * size:    md | sm | lg
 */
const BASE =
  'inline-flex items-center justify-center gap-2 rounded-[14px] font-head font-extrabold select-none ' +
  'transition-[transform,filter,border-bottom-width,opacity] duration-100 ' +
  'enabled:hover:brightness-105 enabled:active:translate-y-[2px] enabled:active:border-b-2 ' +
  'disabled:opacity-40 disabled:grayscale-[.3]';

const VARIANTS = {
  gold:
    'bg-gradient-to-b from-amber-300 to-amber-500 text-[#1E1302] border-[1.5px] border-[#FDE68A] ' +
    'border-b-4 border-b-amber-700 shadow-[0_6px_18px_rgba(245,158,11,.24)]',
  violet:
    'bg-gradient-to-b from-violet-400 to-violet-600 text-white border-[1.5px] border-[#C4B5FD] ' +
    'border-b-4 border-b-violet-900 shadow-[0_6px_18px_rgba(124,58,237,.25)]',
  emerald:
    'bg-gradient-to-b from-emerald-400 to-emerald-600 text-white border-[1.5px] border-[#6EE7B7] ' +
    'border-b-4 border-b-emerald-800 shadow-[0_6px_18px_rgba(16,185,129,.25)]',
  ghost: 'bg-surface2 text-ink border-[1.5px] border-line-strong border-b-4 border-b-edge',
};

const SIZES = {
  sm: 'min-h-9 px-3 py-1 text-[.82rem]',
  md: 'min-h-12 px-5 py-[11px] text-[.98rem]',
  lg: 'min-h-14 px-6 py-3 text-[1.05rem]',
};

const Button = forwardRef(function Button(
  { variant = 'gold', size = 'md', block = false, className = '', type = 'button', children, ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx(BASE, VARIANTS[variant], SIZES[size], block && 'w-full', className)}
      {...rest}
    >
      {children}
    </button>
  );
});

export default Button;
