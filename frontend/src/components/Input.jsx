import { forwardRef } from 'react';
import { cn } from '../lib/cn.js';

export const Input = forwardRef(function Input({ label, className, id, ...props }, ref) {
  return (
    <label className="block">
      {label && <span className="label-tech mb-1.5 block">{label}</span>}
      <input
        ref={ref}
        id={id}
        className={cn(
          'w-full rounded-lg bg-base border border-line px-3 py-2 text-sm text-ink',
          'placeholder:text-muted/60 outline-none',
          'focus:border-accent/60 focus:ring-1 focus:ring-accent/30 transition-colors',
          className,
        )}
        {...props}
      />
    </label>
  );
});

export function Select({ label, children, className, ...props }) {
  return (
    <label className="block">
      {label && <span className="label-tech mb-1.5 block">{label}</span>}
      <select
        className={cn(
          'w-full rounded-lg bg-base border border-line px-3 py-2 text-sm text-ink',
          'outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/30 transition-colors',
          className,
        )}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}
