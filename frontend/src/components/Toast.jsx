import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { cn } from '../lib/cn.js';

const ToastContext = createContext(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast debe usarse dentro de ToastProvider');
  return ctx;
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const show = useCallback(
    (mensaje, tipo = 'success') => {
      const id = Date.now() + Math.random();
      setToasts((t) => [...t, { id, mensaje, tipo }]);
      setTimeout(() => dismiss(id), 3500);
    },
    [dismiss],
  );

  const value = {
    success: (m) => show(m, 'success'),
    error: (m) => show(m, 'error'),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              'flex items-center gap-3 rounded-lg border px-4 py-3 shadow-card animate-fade-in',
              'bg-elevated',
              t.tipo === 'success' ? 'border-success/40' : 'border-danger/40',
            )}
          >
            {t.tipo === 'success' ? (
              <CheckCircle2 size={18} className="text-success shrink-0" />
            ) : (
              <AlertCircle size={18} className="text-danger shrink-0" />
            )}
            <span className="text-sm text-ink">{t.mensaje}</span>
            <button onClick={() => dismiss(t.id)} className="text-muted hover:text-ink">
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
