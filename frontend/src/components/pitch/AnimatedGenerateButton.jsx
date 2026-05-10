import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import clsx from 'clsx';

export default function AnimatedGenerateButton({ loading, className, children = 'Generate Pitch', ...props }) {
  const isDisabled = loading || props.disabled;
  return (
    <motion.button
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={clsx(
        'relative inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 px-5 py-3 text-sm font-semibold text-black shadow-[0_18px_30px_rgba(255,213,74,0.25)] transition',
        isDisabled && 'opacity-70 cursor-not-allowed',
        className
      )}
      disabled={isDisabled}
      {...props}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <span className="spinner w-4 h-4" />
          Generating...
        </span>
      ) : (
        <>
          <Sparkles className="w-4 h-4" />
          {children}
        </>
      )}
      <span className="absolute inset-0 rounded-xl opacity-0 transition group-hover:opacity-100" />
    </motion.button>
  );
}
