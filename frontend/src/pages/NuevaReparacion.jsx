import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useToast } from '../components/Toast.jsx';
import { Button } from '../components/Button.jsx';
import { Input, Select } from '../components/Input.jsx';

const VACIO = {
  clienteId: '',
  equipoTipo: '',
  equipoMarca: '',
  equipoModelo: '',
  imeiSerie: '',
  fallaReportada: '',
  accesoriosEntregados: '',
  costoManoObra: '',
  tecnicoId: '',
};

export default function NuevaReparacion() {
  const navigate = useNavigate();
  const toast = useToast();
  const [clientes, setClientes] = useState([]);
  const [tecnicos, setTecnicos] = useState([]);
  const [form, setForm] = useState(VACIO);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    api.get('/clientes').then(setClientes).catch(() => {});
    // Lista de técnicos (y admins) para asignar; endpoint abierto a autenticados.
    api.get('/usuarios/tecnicos').then(setTecnicos).catch(() => {});
  }, []);

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    try {
      const payload = {
        clienteId: Number(form.clienteId),
        equipoTipo: form.equipoTipo,
        equipoMarca: form.equipoMarca || undefined,
        equipoModelo: form.equipoModelo || undefined,
        imeiSerie: form.imeiSerie || undefined,
        fallaReportada: form.fallaReportada,
        accesoriosEntregados: form.accesoriosEntregados || undefined,
        costoManoObra: Number(form.costoManoObra) || 0,
        tecnicoId: form.tecnicoId ? Number(form.tecnicoId) : null,
      };
      const orden = await api.post('/reparaciones', payload);
      toast.success(`Orden ${orden.numeroOrden} creada`);
      navigate(`/reparaciones/${orden.id}`);
    } catch (err) {
      toast.error(err.message || 'No se pudo crear la orden');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="font-display text-2xl text-ink">Nueva reparación</h1>

      <form onSubmit={guardar} className="space-y-6">
        {/* Cliente */}
        <section className="border border-line bg-surface p-5 space-y-4">
          <h2 className="label-tech">Cliente</h2>
          <Select label="Cliente" value={form.clienteId} onChange={set('clienteId')} required>
            <option value="">Seleccionar…</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </Select>
          {clientes.length === 0 && (
            <p className="text-xs text-muted">
              No hay clientes registrados. Crea uno primero en el módulo Clientes.
            </p>
          )}
        </section>

        {/* Equipo */}
        <section className="border border-line bg-surface p-5 space-y-4">
          <h2 className="label-tech">Equipo</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Tipo de equipo" placeholder="Teléfono, laptop…" value={form.equipoTipo} onChange={set('equipoTipo')} required />
            <Input label="Marca" value={form.equipoMarca} onChange={set('equipoMarca')} />
            <Input label="Modelo" value={form.equipoModelo} onChange={set('equipoModelo')} />
            <Input label="IMEI / Serie" value={form.imeiSerie} onChange={set('imeiSerie')} className="font-mono" />
          </div>
          <Input label="Accesorios entregados" placeholder="Cargador, funda…" value={form.accesoriosEntregados} onChange={set('accesoriosEntregados')} />
        </section>

        {/* Falla y diagnóstico */}
        <section className="border border-line bg-surface p-5 space-y-4">
          <h2 className="label-tech">Falla reportada</h2>
          <label className="block">
            <span className="label-tech mb-1.5 block">Descripción de la falla</span>
            <textarea
              value={form.fallaReportada}
              onChange={set('fallaReportada')}
              required
              rows={3}
              placeholder="¿Qué problema reporta el cliente?"
              className="w-full rounded-lg bg-base border border-line px-3 py-2 text-sm text-ink placeholder:text-muted/60 outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/30 transition-colors resize-none"
            />
          </label>
          <div className="grid sm:grid-cols-2 gap-4">
            <Select label="Técnico asignado" value={form.tecnicoId} onChange={set('tecnicoId')}>
              <option value="">Asignar después</option>
              {tecnicos.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nombre}
                </option>
              ))}
            </Select>
            <Input label="Costo mano de obra (Q)" type="number" min="0" step="0.01" value={form.costoManoObra} onChange={set('costoManoObra')} placeholder="0.00" />
          </div>
        </section>

        <div className="flex justify-end gap-2">
          <Button variant="ghost" type="button" onClick={() => navigate('/reparaciones')}>
            Cancelar
          </Button>
          <Button type="submit" loading={guardando}>
            Crear orden
          </Button>
        </div>
      </form>
    </div>
  );
}
