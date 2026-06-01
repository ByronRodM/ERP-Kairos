import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useToast } from '../components/Toast.jsx';
import { Button } from '../components/Button.jsx';
import { Input, Select } from '../components/Input.jsx';
import { Modal } from '../components/Modal.jsx';
import { StatusChip } from '../components/StatusChip.jsx';
import { Table, THead, Th, TBody, Tr, Td, EmptyRow } from '../components/Table.jsx';
import { SkeletonRows } from '../components/Skeleton.jsx';
import { quetzales, fechaCorta } from '../lib/format.js';
import { cn } from '../lib/cn.js';

const FILTROS = [
  { valor: '', label: 'Todas' },
  { valor: 'activa', label: 'Activas' },
  { valor: 'por_vencer', label: 'Por vencer' },
  { valor: 'vencida', label: 'Vencidas' },
];

const VACIO = { tipoLicenciaId: '', clienteId: '', claveIdentificador: '', fechaInicio: '', fechaVencimiento: '' };

export default function Licencias() {
  const toast = useToast();
  const location = useLocation();
  const [licencias, setLicencias] = useState(null);
  const [filtro, setFiltro] = useState('');
  const [tipos, setTipos] = useState([]);
  const [clientes, setClientes] = useState([]);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [form, setForm] = useState(VACIO);
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    const params = filtro ? `?estado=${filtro}` : '';
    setLicencias(await api.get(`/licencias${params}`));
  }

  useEffect(() => {
    api.get('/licencias/tipos').then(setTipos).catch(() => {});
    api.get('/clientes').then(setClientes).catch(() => {});
  }, []);

  useEffect(() => {
    setLicencias(null);
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtro]);

  // Si se llega desde "Nueva licencia" (Inicio), abrir el modal directo.
  useEffect(() => {
    if (location.pathname.endsWith('/nueva')) {
      setForm(VACIO);
      setModalAbierto(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    try {
      await api.post('/licencias', {
        tipoLicenciaId: Number(form.tipoLicenciaId),
        clienteId: Number(form.clienteId),
        claveIdentificador: form.claveIdentificador || undefined,
        fechaInicio: form.fechaInicio || undefined,
        fechaVencimiento: form.fechaVencimiento || undefined,
      });
      toast.success('Licencia registrada');
      setModalAbierto(false);
      setForm(VACIO);
      cargar();
    } catch (err) {
      toast.error(err.message || 'No se pudo guardar');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="font-display text-2xl text-ink">Licencias</h1>
        <Button onClick={() => { setForm(VACIO); setModalAbierto(true); }}>Nueva licencia</Button>
      </div>

      {/* Filtros por estado */}
      <div className="flex gap-px border border-line w-fit">
        {FILTROS.map((f) => (
          <button
            key={f.valor}
            onClick={() => setFiltro(f.valor)}
            className={cn(
              'px-4 py-2 text-sm transition-colors',
              filtro === f.valor ? 'bg-accent text-[#0E0E10]' : 'bg-surface text-muted hover:text-ink',
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {!licencias ? (
        <SkeletonRows rows={6} />
      ) : (
        <Table>
          <THead>
            <Th>Tipo</Th>
            <Th>Cliente</Th>
            <Th>Clave</Th>
            <Th>Vence</Th>
            <Th>Estado</Th>
          </THead>
          <TBody>
            {licencias.length === 0 ? (
              <EmptyRow colSpan={5}>No hay licencias que coincidan.</EmptyRow>
            ) : (
              licencias.map((l) => (
                <Tr key={l.id}>
                  <Td className="text-ink">{l.tipoLicencia?.nombre}</Td>
                  <Td className="text-muted">{l.cliente?.nombre}</Td>
                  <Td className="font-mono text-muted">{l.claveIdentificador || '—'}</Td>
                  <Td className="text-muted">{fechaCorta(l.fechaVencimiento)}</Td>
                  <Td><StatusChip estado={l.estado} tipo="licencia" /></Td>
                </Tr>
              ))
            )}
          </TBody>
        </Table>
      )}

      {/* Modal alta */}
      <Modal
        open={modalAbierto}
        onClose={() => setModalAbierto(false)}
        title="Nueva licencia"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalAbierto(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="form-licencia" loading={guardando}>
              Guardar
            </Button>
          </>
        }
      >
        <form id="form-licencia" onSubmit={guardar} className="space-y-4">
          <Select label="Tipo de licencia" value={form.tipoLicenciaId} onChange={set('tipoLicenciaId')} required>
            <option value="">Seleccionar…</option>
            {tipos.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nombre} — {quetzales(t.precio)}
              </option>
            ))}
          </Select>
          <Select label="Cliente" value={form.clienteId} onChange={set('clienteId')} required>
            <option value="">Seleccionar…</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </Select>
          <Input label="Clave / Identificador (opcional)" value={form.claveIdentificador} onChange={set('claveIdentificador')} className="font-mono" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Fecha inicio" type="date" value={form.fechaInicio} onChange={set('fechaInicio')} />
            <Input label="Fecha vencimiento" type="date" value={form.fechaVencimiento} onChange={set('fechaVencimiento')} />
          </div>
          <p className="text-xs text-muted">
            Si dejas las fechas vacías, se calculan automáticamente desde hoy según la duración del tipo de licencia.
          </p>
        </form>
      </Modal>
    </div>
  );
}
