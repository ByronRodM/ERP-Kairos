import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useToast } from '../components/Toast.jsx';
import { Button } from '../components/Button.jsx';
import { Input } from '../components/Input.jsx';
import { Modal } from '../components/Modal.jsx';
import { Table, THead, Th, TBody, Tr, Td, EmptyRow } from '../components/Table.jsx';
import { SkeletonRows } from '../components/Skeleton.jsx';

const VACIO = { nombre: '', telefono: '', email: '', direccion: '', notas: '' };

export default function Clientes() {
  const navigate = useNavigate();
  const toast = useToast();
  const [clientes, setClientes] = useState(null);
  const [q, setQ] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [form, setForm] = useState(VACIO);
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    const params = q ? `?q=${encodeURIComponent(q)}` : '';
    setClientes(await api.get(`/clientes${params}`));
  }

  useEffect(() => {
    setClientes(null);
    const t = setTimeout(cargar, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    try {
      const payload = {
        nombre: form.nombre,
        telefono: form.telefono || undefined,
        email: form.email || undefined,
        direccion: form.direccion || undefined,
        notas: form.notas || undefined,
      };
      await api.post('/clientes', payload);
      toast.success('Cliente agregado');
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
        <h1 className="font-display text-2xl text-ink">Clientes</h1>
        <Button onClick={() => { setForm(VACIO); setModalAbierto(true); }}>Agregar cliente</Button>
      </div>

      <div className="max-w-md">
        <Input
          label="Buscar"
          placeholder="Nombre, teléfono o correo…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {!clientes ? (
        <SkeletonRows rows={6} />
      ) : (
        <Table>
          <THead>
            <Th>Nombre</Th>
            <Th>Teléfono</Th>
            <Th>Correo</Th>
          </THead>
          <TBody>
            {clientes.length === 0 ? (
              <EmptyRow colSpan={3}>No hay clientes que coincidan.</EmptyRow>
            ) : (
              clientes.map((c) => (
                <Tr key={c.id} onClick={() => navigate(`/clientes/${c.id}`)}>
                  <Td className="text-ink">{c.nombre}</Td>
                  <Td className="font-mono text-muted">{c.telefono || '—'}</Td>
                  <Td className="text-muted">{c.email || '—'}</Td>
                </Tr>
              ))
            )}
          </TBody>
        </Table>
      )}

      <Modal
        open={modalAbierto}
        onClose={() => setModalAbierto(false)}
        title="Nuevo cliente"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalAbierto(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="form-cliente" loading={guardando}>
              Guardar
            </Button>
          </>
        }
      >
        <form id="form-cliente" onSubmit={guardar} className="space-y-4">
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
      </Modal>
    </div>
  );
}
