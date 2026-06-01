import { cn } from '../lib/cn.js';

// Lista de barras horizontales (CSS, sin librería). Cada item: { label, valor, sufijo }.
// El ancho es proporcional al valor máximo. Estética de ficha técnica.
export function BarList({ items, color = 'bg-accent', formato = (v) => v }) {
  const max = Math.max(1, ...items.map((i) => i.valor));
  if (items.length === 0) {
    return <p className="text-sm text-muted py-6 text-center">Sin datos en el periodo.</p>;
  }
  return (
    <div className="space-y-3">
      {items.map((it) => (
        <div key={it.label}>
          <div className="flex items-baseline justify-between mb-1">
            <span className="text-sm text-ink">{it.label}</span>
            <span className="font-mono text-sm text-ink">
              {formato(it.valor)}
              {it.sufijo && <span className="label-tech ml-1">{it.sufijo}</span>}
            </span>
          </div>
          <div className="h-2 bg-base border border-line overflow-hidden">
            <div
              className={cn('h-full transition-all duration-500', color)}
              style={{ width: `${(it.valor / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
