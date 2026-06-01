import { cn } from '../lib/cn.js';

export function Card({ children, className, ...props }) {
  return (
    <div
      className={cn('rounded-card bg-surface border border-line shadow-card', className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className }) {
  return <div className={cn('px-5 py-4 border-b border-line', className)}>{children}</div>;
}

export function CardBody({ children, className }) {
  return <div className={cn('p-5', className)}>{children}</div>;
}
