import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from '../stores/appStore';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
};

const colors = {
  success: 'border-l-emerald-500 bg-emerald-50 dark:bg-emerald-900/10',
  error: 'border-l-red-500 bg-red-50 dark:bg-red-900/10',
  info: 'border-l-blue-500 bg-blue-50 dark:bg-blue-900/10',
  warning: 'border-l-amber-500 bg-amber-50 dark:bg-amber-900/10',
};

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);
  const removeToast = useAppStore((s) => s.removeToast);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = icons[toast.type];
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-md border border-border dark:border-border-dark border-l-4 shadow-[0_4px_6px_rgba(0,0,0,0.07),0_10px_15px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_6px_rgba(0,0,0,0.4),0_10px_15px_rgba(0,0,0,0.3)] ${colors[toast.type]}`}
              role="alert"
              aria-live="assertive"
            >
              <Icon className="w-4 h-4 mt-0.5 shrink-0 text-muted dark:text-muted-dark" />
              <p className="text-sm text-text dark:text-text-dark flex-1">{toast.message}</p>
              <button
                onClick={() => removeToast(toast.id)}
                className="p-1 rounded-md text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer -m-1"
                aria-label="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
