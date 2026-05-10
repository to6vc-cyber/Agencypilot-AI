import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Card } from '../ui/card';

export default function GlassCard({ className, ...props }) {
  return <Card className={twMerge(clsx('glass-card', className))} {...props} />;
}
