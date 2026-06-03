import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { api } from '../lib/api.js';
import { useToast } from '../components/Toast.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { Button } from '../components/Button.jsx';
import { Input } from '../components/Input.jsx';
import { Modal } from '../components/Modal.jsx';
import { DataField } from '../components/DataField.jsx';
import { StatusChip } from '../components/StatusChip.jsx';
import { Table, THead, Th, TBody, Tr, Td, EmptyRow } from '../components/Table.jsx';
import { Skeleton } from '../components/Skeleton.jsx';
import { quetzales, fechaCorta } from '../lib/format.js';

export default function FichaCliente() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === 'admin';

  const [cliente, setCliente] = useState(null);
  const [editar, setEditar] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [form, setForm] = useState(null);
  const [guardando, setGuardando] = useState(false);

  function cargar() {
    api.get(`/clientes/${id}`).then(setCliente).catch(() => toast.error('No se pudo cargar el cliente'));
  }

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function abrirEditar() {
    setForm({
      nombre: cliente.nombre,
      telefono: cliente.telefono || '',
      email: cliente.email || '',
      direccion: cliente.direccion || '',
      notas: cliente.notas || '',
    });
    setEditar(true);
  }

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    try {
      await api.put(`/clientes/${id}`, {
        nombre: form.nombre,
        telefono: form.telefono || undefined,
        email: form.email || undefined,
        direccion: form.direccion || undefined,
        notas: form.notas || undefined,
      });
      toast.success('Cliente actualizado');
      setEditar(false);
      cargar();
    } catch (err) {
      toast.error(err.message || 'No se pudo guardar');
    } finally {
      setGuardando(false);
    }
  }

  async function eliminar() {
    setGuardando(true);
    try {
      await api.del(`/clientes/${id}`);
      toast.success('Cliente eliminado');
      navigate('/clientes');
    } catch (err) {
      toast.error(err.message || 'No se pudo eliminar');
      setConfirmar(false);
    } finally {
      setGuardando(false);
    }
  }

  if (!cliente) {
    return (
      <div className="max-w-5xl mx-auto space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <button
            onClick={() => navigate('/clientes')}
            className="flex items-center gap-1 text-sm text-muted hover:text-ink mb-2"
          >
            <ArrowLeft size={14} /> Clientes
          </button>
          <h1 className="font-display text-2xl text-ink">{cliente.nombre}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={abrirEditar}>
            <Pencil size={15} /> Editar
          </Button>
          {esAdmin && (
            <Button variant="ghost" onClick={() => setConfirmar(true)}>
              <Trash2 size={15} /> Eliminar
            </Button>
          )}
        </div>
      </div>

      {/* Datos de contacto */}
      <section className="border border-line bg-surface p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DataField label="Teléfono" mono value={cliente.telefono} />
        <DataField label="Correo" value={cliente.email} />
        <DataField label="Dirección" value={cliente.direccion} />
        <DataField label="Cliente desde" value={fechaCorta(cliente.createdAt)} />
        {cliente.notas && (
          <div className="sm:col-span-2 lg:col-span-4">
            <DataField label="Notas" value={cliente.notas} />
          </div>
        )}
      </section>

      {/* Reparaciones */}
      <section className="space-y-3">
        <h2 className="label-tech">Reparaciones ({cliente.ordenes.length})</h2>
        <Table>
          <THead>
            <Th>Orden</Th>
            <Th>Equipo</Th>
            <Th>Ingreso</Th>
            <Th>Estado</Th>
            <Th className="text-right">Costo</Th>
          </THead>
          <TBody>
            {cliente.ordenes.length === 0 ? (
              <EmptyRow colSpan={5}>Sin reparaciones.</EmptyRow>
            ) : (
              cliente.ordenes.map((o) => (
                <Tr key={o.id} onClick={() => navigate(`/reparaciones/${o.id}`)}>
                  <Td className="font-mono text-accent">{o.numeroOrden}</Td>
                  <Td className="text-ink">{o.equipoTipo} {o.equipoMarca}</Td>
                  <Td className="text-muted">{fechaCorta(o.fechaIngreso)}</Td>
                  <Td><StatusChip estado={o.estado} /></Td>
                  <Td className="text-right font-mono">{quetzales(o.costoTotal)}</Td>
                </Tr>
              ))
            )}
          </TBody>
        </Table>
      </section>

      {/* Compras */}
      <section className="space-y-3">
        <h2 className="label-tech">Compras ({cliente.ventas.length})</h2>
        <Table>
          <THead>
            <Th>Ticket</Th>
            <Th>Fecha</Th>
            <Th className="text-right">Artículos</Th>
            <Th className="text-right">Total</Th>
          </THead>
          <TBody>
            {cliente.ventas.length === 0 ? (
              <EmptyRow colSpan={4}>Sin compras.</EmptyRow>
            ) : (
              cliente.ventas.map((v) => (
                <Tr key={v.id}>
                  <Td className="font-mono text-muted">#{String(v.id).padStart(5, '0')}</Td>
                  <Td className="text-muted">{fechaCorta(v.fecha)}</Td>
                  <Td className="text-right font-mono">{v.detalles?.length ?? 0}</Td>
                  <Td className="text-right font-mono text-ink">{quetzales(v.total)}</Td>
                </Tr>
              ))
            )}
          </TBody>
        </Table>
      </section>

      {/* Licencias */}
      <section className="space-y-3">
        <h2 className="label-tech">Licencias ({cliente.licencias.length})</h2>
        <Table>
          <THead>
            <Th>Tipo</Th>
            <Th>Vence</Th>
            <Th>Estado</Th>
          </THead>
          <TBody>
            {cliente.licencias.length === 0 ? (
              <EmptyRow colSpan={3}>Sin licencias.</EmptyRow>
            ) : (
              cliente.licencias.map((l) => (
                <Tr key={l.id}>
                  <Td className="text-ink">{l.tipoLicencia?.nombre}</Td>
                  <Td className="text-muted">{fechaCorta(l.fechaVencimiento)}</Td>
                  <Td><StatusChip estado={l.estado} tipo="licencia" /></Td>
                </Tr>
              ))
            )}
          </TBody>
        </Table>
      </section>

      {/* Modal editar */}
      <Modal
        open={editar}
        onClose={() => setEditar(false)}
        title="Editar cliente"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditar(false)}>Cancelar</Button>
            <Button type="submit" form="form-editar-cliente" loading={guardando}>Guardar</Button>
          </>
        }
      >
        {form && (
          <form id="form-editar-cliente" onSubmit={guardar} className="space-y-4">
            <Input label="Nombre" value={form.nombre} onChange={set('nombre')} required autoFocus />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Teléfono" value={form.telefono} onChange={set('telefono')} className="font-mono" />
              <Input label="Correo" type="email" value={form.email} onChange={set('email')} />
            </div>
            <Input label="Dirección" value={form.direccion} onChange={set('direccion')} />
            <label className="block">
              <span className="label-tech mb-1.5 block">Notas</span>
              <textarea
                value={form.notas}
                onChange={set('notas')}
                rows={2}
                className="w-full rounded-lg bg-base border border-line px-3 py-2 text-sm text-ink placeholder:text-muted/60 outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/30 transition-colors resize-none"
              />
            </label>
          </form>
        )}
      </Modal>

      {/* Modal confirmar eliminación */}
      <Modal
        open={confirmar}
        onClose={() => setConfirmar(false)}
        title="Eliminar cliente"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmar(false)}>Cancelar</Button>
            <Button variant="danger" onClick={eliminar} loading={guardando}>Eliminar</Button>
          </>
        }
      >
        <p className="text-sm text-ink">
          ¿Seguro que deseas eliminar a <b>{cliente.nombre}</b>? Esta acción no se puede deshacer.
        </p>
        <p className="text-xs text-muted mt-2">
          Solo es posible eliminar clientes que no tengan compras, reparaciones ni licencias registradas.
        </p>
      </Modal>
    </div>
  );
}
