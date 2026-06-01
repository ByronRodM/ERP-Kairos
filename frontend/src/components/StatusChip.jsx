import { cn } from '../lib/cn.js';

// Mapa de estados de reparación a color semántico.
const REPARACION = {
  recibido: 'bg-info/15 text-info border-info/30',
  en_diagnostico: 'bg-warn/15 text-warn border-warn/30',
  en_reparacion: 'bg-accent/15 text-accent border-accent/30',
  listo: 'bg-success/15 text-success border-success/30',
  entregado: 'bg-muted/15 text-muted border-muted/30',
};

const LICENCIA = {
  activa: 'bg-success/15 text-success border-success/30',
  por_vencer: 'bg-warn/15 text-warn border-warn/30',
  vencida: 'bg-danger/15 text-danger border-danger/30',
};

export function StatusChip({ estado, tipo = 'reparacion', children }) {
  const mapa = tipo === 'licencia' ? LICENCIA : REPARACION;
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5',
        'font-mono text-[11px] uppercase tracking-wide',
        mapa[estado] || 'bg-elevated text-muted border-line',
      )}
    >
      {children || estado?.replace('_', ' ')}
    </span>
  );
}
