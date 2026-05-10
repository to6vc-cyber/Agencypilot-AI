import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

export function Badge({ className, ...props }) {
  return (
    <span
      className={twMerge(clsx('inline-flex items-center gap-2 rounded-full border border-primary-400/30 bg-primary-400/10 px-3 py-1 text-xs font-semibold text-white', className))}
      {...props}
    />
  );
}
