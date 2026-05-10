import { useState, useEffect, useMemo, createContext, useContext, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

let globalToastId = 0;

const ICONS = { success: CheckCircle, error: AlertCircle, info: Info };

const STYLES = {
  success: 'border-accent-emerald/30 bg-accent-emerald/8 shadow-accent-emerald/5',
  error: 'border-accent-rose/30 bg-accent-rose/8 shadow-accent-rose/5',
  info: 'border-primary-500/30 bg-primary-500/8 shadow-primary-500/5',
};

const ICON_COLORS = {
  success: 'text-accent-emerald',
  error: 'text-accent-rose',
  info: 'text-primary-400',
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
    if (timers.current[id]) { clearTimeout(timers.current[id]); delete timers.current[id]; }
  }, []);

  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = ++globalToastId;
    setToasts(prev => [...prev.slice(-4), { id, message, type }]);
    timers.current[id] = setTimeout(() => removeToast(id), duration);
    return id;
  }, [removeToast]);

  const toast = useMemo(() => ({
    success: (msg, dur) => addToast(msg, 'success', dur),
    error: (msg, dur) => addToast(msg, 'error', dur),
    info: (msg, dur) => addToast(msg, 'info', dur),
  }), [addToast]);

  useEffect(() => {
    const activeTimers = timers.current;
    return () => { Object.values(activeTimers).forEach(clearTimeout); };
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
        <AnimatePresence mode="popLayout">
          {toasts.map(t => {
            const Icon = ICONS[t.type];
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className={`pointer-events-auto flex items-start gap-3 px-4 py-3.5 rounded-xl border backdrop-blur-xl shadow-xl ${STYLES[t.type]}`}
              >
                <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${ICON_COLORS[t.type]}`} />
                <p className="text-sm text-dark-200 flex-1 font-medium">{t.message}</p>
                <button onClick={() => removeToast(t.id)} className="text-dark-500 hover:text-dark-200 shrink-0 p-0.5 rounded hover:bg-white/[0.05] transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};
