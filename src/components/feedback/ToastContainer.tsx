import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useImpact } from '../../context/ImpactContext';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useImpact();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const iconMap = {
          success: <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />,
          error: <AlertCircle className="h-4 w-4 text-[#B95E55] shrink-0" />,
          warning: <AlertCircle className="h-4 w-4 text-[#C58B36] shrink-0" />,
          info: <Info className="h-4 w-4 text-[#5483A2] shrink-0" />,
        };
        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center justify-between gap-3 rounded-md border border-border bg-surface px-3.5 py-2.5 text-sm text-ink shadow-md transition-all duration-150"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {iconMap[toast.type]}
              <span className="text-xs sm:text-sm font-medium leading-snug">{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="text-ink-muted hover:text-ink p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="Fermer la notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
