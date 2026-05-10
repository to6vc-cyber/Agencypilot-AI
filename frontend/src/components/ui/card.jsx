import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

export function Card({ className, ...props }) {
  return (
    <div
      className={twMerge(clsx('rounded-2xl border border-white/10 bg-white/5 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-2xl', className))}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }) {
  return <div className={twMerge(clsx('px-6 pt-6', className))} {...props} />;
}

export function CardContent({ className, ...props }) {
  return <div className={twMerge(clsx('px-6 pb-6', className))} {...props} />;
}

export function CardFooter({ className, ...props }) {
  return <div className={twMerge(clsx('px-6 pb-6 pt-2', className))} {...props} />;
}
