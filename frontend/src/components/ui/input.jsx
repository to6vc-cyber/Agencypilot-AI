import { forwardRef } from 'react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

export const Input = forwardRef(function Input({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={twMerge(clsx('h-11 w-full rounded-xl border border-white/10 bg-black/50 px-4 text-sm text-white placeholder:text-slate-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition focus:border-primary-400/70 focus:ring-4 focus:ring-primary-400/20 focus:outline-none', className))}
      {...props}
    />
  );
});
