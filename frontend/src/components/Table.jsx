import { cn } from '../lib/cn.js';

// Tabla con estética de ficha técnica: encabezados mono, ángulos rectos,
// filas con hover sutil. Sin redondeo, coherente con el resto del sistema.
export function Table({ children, className }) {
  return (
    <div className={cn('border border-line bg-surface overflow-x-auto', className)}>
      <table className="w-full text-sm">{children}</table>
    </div>
  );
}

export function THead({ children }) {
  return (
    <thead className="border-b border-line">
      <tr>{children}</tr>
    </thead>
  );
}

export function Th({ children, className }) {
  return (
    <th
      className={cn(
        'label-tech text-left font-normal px-4 py-3 whitespace-nowrap',
        className,
      )}
    >
      {children}
    </th>
  );
}

export function TBody({ children }) {
  return <tbody className="divide-y divide-line">{children}</tbody>;
}

export function Tr({ children, onClick, className }) {
  return (
    <tr
      onClick={onClick}
      className={cn(
        onClick && 'cursor-pointer hover:bg-elevated/60 transition-colors',
        className,
      )}
    >
      {children}
    </tr>
  );
}

export function Td({ children, className }) {
  return <td className={cn('px-4 py-3 align-middle', className)}>{children}</td>;
}

// Fila de estado vacío que abarca toda la tabla.
export function EmptyRow({ colSpan, children }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-12 text-center text-muted">
        {children}
      </td>
    </tr>
  );
}
