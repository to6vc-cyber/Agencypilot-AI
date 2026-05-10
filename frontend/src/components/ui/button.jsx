import { forwardRef } from 'react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

const base = 'inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-300/50 disabled:opacity-60 disabled:pointer-events-none';

const variants = {
  default: 'bg-gradient-to-br from-primary-400 to-primary-600 text-black shadow-[0_14px_30px_rgba(255,213,74,0.22)] hover:translate-y-[-1px] hover:shadow-[0_18px_36px_rgba(255,213,74,0.28)]',
  secondary: 'bg-white/5 text-white border border-white/10 hover:bg-white/10 hover:border-white/20',
  ghost: 'bg-transparent text-slate-300 hover:text-white hover:bg-white/5',
  outline: 'bg-transparent text-white border border-white/12 hover:border-white/25 hover:bg-white/5',
};

const sizes = {
  sm: 'h-9 px-3',
  md: 'h-11 px-5',
  lg: 'h-12 px-6 text-base',
};

export const Button = forwardRef(function Button({ className, variant = 'default', size = 'md', ...props }, ref) {
  return (
    <button
      ref={ref}
      className={twMerge(clsx(base, variants[variant], sizes[size], className))}
      {...props}
    />
  );
});
