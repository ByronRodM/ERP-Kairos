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

const LIC_VACIA = { tipoLicenciaId: '', clienteId: '', claveIdentificador: '', fechaInicio: '', fechaVencimiento: '' };
const TIPO_VACIO = { nombre: '', descripcion: '', duracionDias: '', precio: '' };

// --- Pestaña: Licencias asignadas a clientes ---
function LicenciasAsignadas({ abrirAlInicio }) {
  const toast = useToast();
  const [licencias, setLicencias] = useState(null);
  const [filtro, setFiltro] = useState('');
  const [tipos, setTipos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(LIC_VACIA);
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

  // Si se llega desde "Registrar licencia" (Inicio), abrir el modal directo.
  useEffect(() => {
    if (abrirAlInicio) {
      setForm(LIC_VACIA);
      setModal(true);
    }
  }, [abrirAlInicio]);

  const set = (c) => (e) => setForm((f) => ({ ...f, [c]: e.target.value }));

  // Al elegir el tipo, autocompleta fechas: inicio = hoy, vencimiento = hoy + duración.
  // Las fechas quedan editables por si se necesita ajustar un caso especial.
  function elegirTipo(e) {
    const tipoLicenciaId = e.target.value;
    const tipo = tipos.find((t) => String(t.id) === tipoLicenciaId);
    if (!tipo) {
      setForm((f) => ({ ...f, tipoLicenciaId }));
      return;
    }
    const hoy = new Date();
    const vence = new Date(hoy);
    vence.setDate(vence.getDate() + tipo.duracionDias);
    const iso = (d) => d.toISOString().slice(0, 10);
    setForm((f) => ({
      ...f,
      tipoLicenciaId,
      fechaInicio: iso(hoy),
      fechaVencimiento: iso(vence),
    }));
  }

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
      setModal(false);
      setForm(LIC_VACIA);
      cargar();
    } catch (err) {
      toast.error(err.message || 'No se pudo guardar');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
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
        <Button onClick={() => { setForm(LIC_VACIA); setModal(true); }}>Registrar licencia</Button>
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

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title="Registrar licencia"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModal(false)}>Cancelar</Button>
            <Button type="submit" form="form-licencia" loading={guardando}>Guardar</Button>
          </>
        }
      >
        <form id="form-licencia" onSubmit={guardar} className="space-y-4">
          <Select label="Tipo de licencia" value={form.tipoLicenciaId} onChange={elegirTipo} required>
            <option value="">Seleccionar…</option>
            {tipos.map((t) => (
              <option key={t.id} value={t.id}>{t.nombre} — {quetzales(t.precio)}</option>
            ))}
          </Select>
          <Select label="Cliente" value={form.clienteId} onChange={set('clienteId')} required>
            <option value="">Seleccionar…</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </Select>
          <Input label="Clave / Identificador (opcional)" value={form.claveIdentificador} onChange={set('claveIdentificador')} className="font-mono" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Fecha inicio" type="date" value={form.fechaInicio} onChange={set('fechaInicio')} />
            <Input label="Fecha vencimiento" type="date" value={form.fechaVencimiento} onChange={set('fechaVencimiento')} />
          </div>
          <p className="text-xs text-muted">
            Las fechas se calculan al elegir el tipo de licencia. Puedes ajustarlas si lo necesitas.
          </p>
        </form>
      </Modal>
    </div>
  );
}

// --- Pestaña: Catálogo de tipos de licencia ---
function TiposLicencia() {
  const toast = useToast();
  const [tipos, setTipos] = useState(null);
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(TIPO_VACIO);
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    setTipos(await api.get('/licencias/tipos'));
  }
  useEffect(() => {
    cargar().catch(() => setTipos([]));
  }, []);

  const set = (c) => (e) => setForm((f) => ({ ...f, [c]: e.target.value }));

  function abrirNuevo() {
    setEditando(null);
    setForm(TIPO_VACIO);
    setModal(true);
  }
  function abrirEditar(t) {
    setEditando(t);
    setForm({ nombre: t.nombre, descripcion: t.descripcion || '', duracionDias: String(t.duracionDias), precio: String(t.precio) });
    setModal(true);
  }

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    try {
      const payload = {
        nombre: form.nombre,
        descripcion: form.descripcion || undefined,
        duracionDias: Number(form.duracionDias),
        precio: Number(form.precio) || 0,
      };
      if (editando) {
        await api.put(`/licencias/tipos/${editando.id}`, payload);
        toast.success('Tipo actualizado');
      } else {
        await api.post('/licencias/tipos', payload);
        toast.success('Tipo creado');
      }
      setModal(false);
      cargar();
    } catch (err) {
      toast.error(err.message || 'No se pudo guardar');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={abrirNuevo}>Nuevo tipo</Button>
      </div>

      {!tipos ? (
        <SkeletonRows rows={4} />
      ) : (
        <Table>
          <THead>
            <Th>Nombre</Th>
            <Th>Descripción</Th>
            <Th className="text-right">Duración</Th>
            <Th className="text-right">Precio</Th>
            <Th />
          </THead>
          <TBody>
            {tipos.length === 0 ? (
              <EmptyRow colSpan={5}>Sin tipos de licencia.</EmptyRow>
            ) : (
              tipos.map((t) => (
                <Tr key={t.id} onClick={() => abrirEditar(t)}>
                  <Td className="text-ink">{t.nombre}</Td>
                  <Td className="text-muted">{t.descripcion || '—'}</Td>
                  <Td className="text-right font-mono">{t.duracionDias} días</Td>
                  <Td className="text-right font-mono">{quetzales(t.precio)}</Td>
                  <Td className="text-right">
                    <span className="text-muted hover:text-accent text-sm">Editar</span>
                  </Td>
                </Tr>
              ))
            )}
          </TBody>
        </Table>
      )}

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title={editando ? 'Editar tipo de licencia' : 'Nuevo tipo de licencia'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModal(false)}>Cancelar</Button>
            <Button type="submit" form="form-tipo" loading={guardando}>Guardar</Button>
          </>
        }
      >
        <form id="form-tipo" onSubmit={guardar} className="space-y-4">
          <Input label="Nombre" value={form.nombre} onChange={set('nombre')} required autoFocus placeholder="Antivirus (1 año)" />
          <Input label="Descripción (opcional)" value={form.descripcion} onChange={set('descripcion')} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Duración (días)" type="number" min="1" value={form.duracionDias} onChange={set('duracionDias')} required placeholder="365" />
            <Input label="Precio (Q)" type="number" min="0" step="0.01" value={form.precio} onChange={set('precio')} placeholder="0.00" />
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function Licencias() {
  const location = useLocation();
  const llegaDeNueva = location.pathname.endsWith('/nueva');
  const [tab, setTab] = useState('licencias');

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h1 className="font-display text-2xl text-ink">Licencias</h1>

      {/* Pestañas */}
      <div className="flex gap-px border border-line w-fit">
        {[
          { id: 'licencias', label: 'Licencias' },
          { id: 'tipos', label: 'Tipos' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'px-4 py-2 text-sm transition-colors',
              tab === t.id ? 'bg-accent text-[#0E0E10]' : 'bg-surface text-muted hover:text-ink',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'licencias' ? <LicenciasAsignadas abrirAlInicio={llegaDeNueva} /> : <TiposLicencia />}
    </div>
  );
}
