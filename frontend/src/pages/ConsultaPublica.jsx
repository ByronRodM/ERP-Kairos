import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, CheckCircle2, Circle } from 'lucide-react';
import { Logo } from '../components/Logo.jsx';
import { Button } from '../components/Button.jsx';
import { Input } from '../components/Input.jsx';
import { Card } from '../components/Card.jsx';
import { ESTADO_REPARACION, fechaHora } from '../lib/format.js';

const ORDEN_ESTADOS = ['recibido', 'en_diagnostico', 'en_reparacion', 'listo', 'entregado'];

// Vista pública (sin login). El cliente consulta por número de orden o token (QR).
export default function ConsultaPublica() {
  const [params] = useSearchParams();
  const [clave, setClave] = useState(params.get('token') || '');
  const [orden, setOrden] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function buscar(valor) {
    const q = (valor ?? clave).trim();
    if (!q) return;
    setCargando(true);
    setError('');
    setOrden(null);
    try {
      const res = await fetch(`/api/publico/reparacion/${encodeURIComponent(q)}`);
      if (!res.ok) throw new Error('not found');
      setOrden(await res.json());
    } catch {
      setError('No encontramos ninguna orden con ese número.');
    } finally {
      setCargando(false);
    }
  }

  // Si llega por QR (con token en la URL), busca automáticamente.
  useEffect(() => {
    const token = params.get('token');
    if (token) buscar(token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const idxActual = orden ? ORDEN_ESTADOS.indexOf(orden.estado) : -1;

  return (
    <div className="min-h-screen bg-base flex flex-col items-center px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="flex justify-center mb-8">
          <Logo />
        </div>

        <Card className="p-6">
          <h1 className="font-display text-xl text-ink">Estado de tu reparación</h1>
          <p className="text-sm text-muted mt-1">
            Ingresa tu número de orden para ver el avance de tu equipo.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              buscar();
            }}
            className="mt-4 flex gap-2"
          >
            <div className="flex-1">
              <Input
                value={clave}
                onChange={(e) => setClave(e.target.value)}
                placeholder="REP-2026-0001"
                className="font-mono"
              />
            </div>
            <Button type="submit" loading={cargando}>
              <Search size={16} /> Buscar
            </Button>
          </form>

          {error && <p className="mt-4 text-sm text-danger">{error}</p>}
        </Card>

        {orden && (
          <Card className="mt-4 p-6 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <div className="label-tech">Orden</div>
                <div className="font-mono text-lg text-ink">{orden.numeroOrden}</div>
              </div>
              <div className="text-right">
                <div className="label-tech">Equipo</div>
                <div className="text-ink">
                  {orden.equipoTipo} {orden.equipoMarca} {orden.equipoModelo}
                </div>
              </div>
            </div>

            {/* Línea de tiempo de estados */}
            <div className="mt-6 space-y-1">
              {ORDEN_ESTADOS.map((estado, i) => {
                const alcanzado = i <= idxActual;
                const actual = i === idxActual;
                return (
                  <div key={estado} className="flex items-center gap-3 py-1.5">
                    {alcanzado ? (
                      <CheckCircle2 size={18} className="text-success shrink-0" />
                    ) : (
                      <Circle size={18} className="text-line shrink-0" />
                    )}
                    <span
                      className={
                        actual
                          ? 'text-accent font-medium'
                          : alcanzado
                            ? 'text-ink'
                            : 'text-muted'
                      }
                    >
                      {ESTADO_REPARACION[estado]}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 pt-4 border-t border-line label-tech">
              Ingresado: {fechaHora(orden.fechaIngreso)}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
