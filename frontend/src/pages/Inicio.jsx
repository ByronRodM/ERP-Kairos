import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Skeleton } from '../components/Skeleton.jsx';
import { cn } from '../lib/cn.js';

// Acciones rápidas: el inicio está orientado a ACCIONES, no a métricas.
// `inicial` es la letra que se resalta en el color de acento (en lugar de un icono).
const ACCIONES = [
  { to: '/ventas/nueva', inicial: 'V', resto: 'enta', sub: 'Nueva', desc: 'Registrar una venta' },
  { to: '/reparaciones/nueva', inicial: 'R', resto: 'eparación', sub: 'Nueva', desc: 'Ingresar un equipo' },
  { to: '/clientes', inicial: 'C', resto: 'liente', sub: 'Buscar', desc: 'Ver fichas e historial' },
  { to: '/licencias/nueva', inicial: 'L', resto: 'icencia', sub: 'Registrar', desc: 'Asignar a un cliente' },
];

function BloqueAccion({ accion, indice, onClick }) {
  const { inicial, resto, sub, desc } = accion;
  return (
    <button
      onClick={onClick}
      className={cn(
        'group relative flex flex-col justify-between',
        'min-h-[180px] p-6 text-left',
        'bg-surface border border-line',
        'transition-colors duration-150',
        'hover:bg-accent hover:border-accent',
      )}
    >
      {/* Índice tipo ficha técnica */}
      <span className="label-tech self-end group-hover:text-[#0E0E10]/70">
        {String(indice + 1).padStart(2, '0')}
      </span>

      <div>
        <div className="label-tech mb-1 group-hover:text-[#0E0E10]/70">{sub}</div>
        <div className="font-display text-3xl font-bold leading-none text-ink group-hover:text-[#0E0E10]">
          <span className="text-accent group-hover:text-[#0E0E10]">{inicial}</span>
          {resto}
        </div>
        <div className="mt-2 text-sm text-muted group-hover:text-[#0E0E10]/80">{desc}</div>
      </div>
    </button>
  );
}

// Una fila de alerta: número grande en mono + descripción. Ocupa altura flexible.
function FilaAlerta({ cantidad, color, children }) {
  return (
    <div className="flex-1 flex items-center gap-4 px-5 py-4 lg:py-0">
      <span className={cn('font-mono text-4xl font-bold leading-none tabular-nums', color)}>
        {cantidad ?? 0}
      </span>
      <span className="text-sm text-muted">{children}</span>
    </div>
  );
}

export default function Inicio() {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [alertas, setAlertas] = useState(null);

  useEffect(() => {
    api
      .get('/reportes/alertas')
      .then(setAlertas)
      .catch(() =>
        setAlertas({ resumen: {}, stockBajo: [], licenciasPorVencer: [], reparacionesEstancadas: [] }),
      );
  }, []);

  const hora = new Date().getHours();
  const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches';

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <div className="label-tech">{saludo}</div>
        <h1 className="font-display text-3xl font-bold text-ink mt-1">
          {usuario?.nombre?.split(' ')[0]}
        </h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Acciones rápidas: bloques sólidos, esquinas rectas, hover de color completo */}
        <div className="lg:col-span-2 flex flex-col">
          <h2 className="label-tech mb-3">Acciones rápidas</h2>
          <div className="grid sm:grid-cols-2 gap-px bg-line border border-line">
            {ACCIONES.map((a, i) => (
              <BloqueAccion key={a.to} accion={a} indice={i} onClick={() => navigate(a.to)} />
            ))}
          </div>
        </div>

        {/* Panel de alertas: mismo estilo que los bloques (esquinas rectas), altura completa */}
        <div className="flex flex-col">
          <h2 className="label-tech mb-3">Alertas</h2>
          <div className="flex-1 flex flex-col divide-y divide-line bg-surface border border-line">
            {!alertas ? (
              <div className="flex-1 flex flex-col justify-center gap-3 p-5">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-8 w-2/3" />
                <Skeleton className="h-8 w-1/2" />
              </div>
            ) : (
              <>
                <FilaAlerta cantidad={alertas.resumen.stockBajo} color="text-danger">
                  productos con stock bajo
                </FilaAlerta>
                <FilaAlerta cantidad={alertas.resumen.listosSinEntregar} color="text-success">
                  equipos listos sin entregar
                </FilaAlerta>
                <FilaAlerta cantidad={alertas.resumen.reparacionesEstancadas} color="text-accent">
                  reparaciones atrasadas
                </FilaAlerta>
                <FilaAlerta cantidad={alertas.resumen.licenciasPorVencer} color="text-warn">
                  licencias por vencer
                </FilaAlerta>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
