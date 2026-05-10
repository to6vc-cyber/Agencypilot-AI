import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

export default function PremiumInput({ as = 'input', className, ...props }) {
  const Component = as;
  return <Component className={twMerge(clsx('input-field', className))} {...props} />;
}
