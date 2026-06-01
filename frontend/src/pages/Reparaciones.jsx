import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { Button } from '../components/Button.jsx';
import { Skeleton } from '../components/Skeleton.jsx';
import { ESTADO_REPARACION, fechaCorta } from '../lib/format.js';
import { cn } from '../lib/cn.js';

// Columnas del tablero, en el orden del flujo del taller.
const COLUMNAS = [
  { estado: 'recibido', acento: 'border-t-info' },
  { estado: 'en_diagnostico', acento: 'border-t-warn' },
  { estado: 'en_reparacion', acento: 'border-t-accent' },
  { estado: 'listo', acento: 'border-t-success' },
  { estado: 'entregado', acento: 'border-t-muted' },
];

function TarjetaOrden({ orden, onClick }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full text-left p-3 bg-elevated border border-line',
        'hover:border-accent/50 transition-colors',
      )}
    >
      <div className="font-mono text-xs text-accent">{orden.numeroOrden}</div>
      <div className="text-sm text-ink mt-1 truncate">
        {orden.equipoTipo} {orden.equipoMarca}
      </div>
      <div className="text-xs text-muted truncate">{orden.cliente?.nombre}</div>
      <div className="label-tech mt-2">{fechaCorta(orden.fechaIngreso)}</div>
    </button>
  );
}

export default function Reparaciones() {
  const navigate = useNavigate();
  const [ordenes, setOrdenes] = useState(null);

  useEffect(() => {
    api.get('/reparaciones').then(setOrdenes).catch(() => setOrdenes([]));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl text-ink">Reparaciones</h1>
        <Button onClick={() => navigate('/reparaciones/nueva')}>Nueva reparación</Button>
      </div>

      {/* Tablero Kanban: en pantallas grandes las 5 columnas se reparten el ancho
          (sin scroll); en pantallas chicas, scroll horizontal con ancho mínimo. */}
      <div className="flex lg:grid lg:grid-cols-5 gap-3 overflow-x-auto pb-2">
        {COLUMNAS.map((col) => {
          const items = ordenes?.filter((o) => o.estado === col.estado) ?? [];
          return (
            <div key={col.estado} className="w-60 shrink-0 lg:w-auto">
              <div
                className={cn(
                  'bg-surface border border-line border-t-2 p-3 mb-3 flex items-center justify-between',
                  col.acento,
                )}
              >
                <span className="text-sm text-ink">{ESTADO_REPARACION[col.estado]}</span>
                <span className="font-mono text-xs text-muted">
                  {ordenes ? items.length : '·'}
                </span>
              </div>

              <div className="space-y-2">
                {!ordenes ? (
                  <>
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-20 w-full" />
                  </>
                ) : items.length === 0 ? (
                  <div className="text-center text-xs text-muted py-6 border border-dashed border-line">
                    Sin órdenes
                  </div>
                ) : (
                  items.map((o) => (
                    <TarjetaOrden
                      key={o.id}
                      orden={o}
                      onClick={() => navigate(`/reparaciones/${o.id}`)}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
