import { cn } from '../lib/cn.js';
import { Loader2 } from 'lucide-react';

const variantes = {
  primary: 'bg-accent text-base hover:bg-accent-soft focus-visible:shadow-glow font-medium',
  ghost: 'bg-transparent text-ink hover:bg-elevated border border-line',
  danger: 'bg-danger/90 text-white hover:bg-danger',
  subtle: 'bg-elevated text-ink hover:bg-line',
};

export function Button({
  children,
  variant = 'primary',
  loading = false,
  disabled,
  className,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm',
        'transition-colors duration-150 outline-none',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variantes[variant],
        className,
      )}
      {...props}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  );
}
