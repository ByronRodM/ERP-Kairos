import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { useToast } from '../components/Toast.jsx';
import { Button } from '../components/Button.jsx';
import { Input, Select } from '../components/Input.jsx';
import { Modal } from '../components/Modal.jsx';
import { Table, THead, Th, TBody, Tr, Td, EmptyRow } from '../components/Table.jsx';
import { SkeletonRows } from '../components/Skeleton.jsx';
import { cn } from '../lib/cn.js';

const ROL_LABEL = { admin: 'Administrador', vendedor: 'Vendedor', tecnico: 'Técnico' };
const USUARIO_VACIO = { nombre: '', email: '', rol: 'vendedor', password: '' };

// --- Pestaña: Usuarios ---
function Usuarios() {
  const toast = useToast();
  const [usuarios, setUsuarios] = useState(null);
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(USUARIO_VACIO);
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    setUsuarios(await api.get('/usuarios'));
  }
  useEffect(() => {
    cargar().catch(() => setUsuarios([]));
  }, []);

  const set = (c) => (e) => setForm((f) => ({ ...f, [c]: e.target.value }));

  function abrirNuevo() {
    setEditando(null);
    setForm(USUARIO_VACIO);
    setModal(true);
  }
  function abrirEditar(u) {
    setEditando(u);
    setForm({ nombre: u.nombre, email: u.email, rol: u.rol, password: '' });
    setModal(true);
  }

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    try {
      if (editando) {
        const payload = { nombre: form.nombre, email: form.email, rol: form.rol };
        if (form.password) payload.password = form.password;
        await api.put(`/usuarios/${editando.id}`, payload);
        toast.success('Usuario actualizado');
      } else {
        await api.post('/usuarios', form);
        toast.success('Usuario creado');
      }
      setModal(false);
      cargar();
    } catch (err) {
      toast.error(err.message || 'No se pudo guardar');
    } finally {
      setGuardando(false);
    }
  }

  async function alternarActivo(u) {
    try {
      await api.put(`/usuarios/${u.id}`, { activo: !u.activo });
      cargar();
    } catch (err) {
      toast.error(err.message || 'No se pudo actualizar');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={abrirNuevo}>Nuevo usuario</Button>
      </div>
      {!usuarios ? (
        <SkeletonRows rows={4} />
      ) : (
        <Table>
          <THead>
            <Th>Nombre</Th>
            <Th>Correo</Th>
            <Th>Rol</Th>
            <Th>Estado</Th>
            <Th />
          </THead>
          <TBody>
            {usuarios.length === 0 ? (
              <EmptyRow colSpan={5}>Sin usuarios.</EmptyRow>
            ) : (
              usuarios.map((u) => (
                <Tr key={u.id}>
                  <Td className="text-ink">{u.nombre}</Td>
                  <Td className="text-muted">{u.email}</Td>
                  <Td className="text-muted">{ROL_LABEL[u.rol] || u.rol}</Td>
                  <Td>
                    <button
                      onClick={() => alternarActivo(u)}
                      className={cn(
                        'font-mono text-xs px-2 py-0.5 border',
                        u.activo
                          ? 'text-success border-success/40'
                          : 'text-muted border-line',
                      )}
                    >
                      {u.activo ? 'activo' : 'inactivo'}
                    </button>
                  </Td>
                  <Td className="text-right">
                    <button onClick={() => abrirEditar(u)} className="text-muted hover:text-accent text-sm">
                      Editar
                    </button>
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
        title={editando ? 'Editar usuario' : 'Nuevo usuario'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModal(false)}>Cancelar</Button>
            <Button type="submit" form="form-usuario" loading={guardando}>Guardar</Button>
          </>
        }
      >
        <form id="form-usuario" onSubmit={guardar} className="space-y-4">
          <Input label="Nombre" value={form.nombre} onChange={set('nombre')} required autoFocus />
          <Input label="Correo" type="email" value={form.email} onChange={set('email')} required />
          <Select label="Rol" value={form.rol} onChange={set('rol')}>
            <option value="admin">Administrador</option>
            <option value="vendedor">Vendedor</option>
            <option value="tecnico">Técnico</option>
          </Select>
          <Input
            label={editando ? 'Nueva contraseña (dejar vacío para no cambiar)' : 'Contraseña'}
            type="password"
            value={form.password}
            onChange={set('password')}
            required={!editando}
            minLength={6}
          />
        </form>
      </Modal>
    </div>
  );
}

// --- Pestaña: Parámetros del sistema ---
function Parametros() {
  const toast = useToast();
  const [config, setConfig] = useState(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    api.get('/configuracion').then(setConfig).catch(() => setConfig({}));
  }, []);

  const set = (c) => (e) => setConfig((f) => ({ ...f, [c]: e.target.value }));

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    try {
      const actualizado = await api.put('/configuracion', config);
      setConfig(actualizado);
      toast.success('Configuración guardada');
    } catch (err) {
      toast.error(err.message || 'No se pudo guardar');
    } finally {
      setGuardando(false);
    }
  }

  if (!config) return <SkeletonRows rows={4} />;

  return (
    <form onSubmit={guardar} className="space-y-6 max-w-xl">
      <section className="border border-line bg-surface p-5 space-y-4">
        <h3 className="label-tech">Datos de la empresa</h3>
        <Input label="Nombre" value={config.nombre_empresa || ''} onChange={set('nombre_empresa')} />
        <Input label="Dirección" value={config.direccion || ''} onChange={set('direccion')} />
        <Input label="Teléfono" value={config.telefono || ''} onChange={set('telefono')} />
      </section>

      <section className="border border-line bg-surface p-5 space-y-4">
        <h3 className="label-tech">Umbrales de alertas</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            label="Días para 'licencia por vencer'"
            type="number"
            min="1"
            value={config.dias_alerta_licencia || ''}
            onChange={set('dias_alerta_licencia')}
          />
          <Input
            label="Días para 'reparación atrasada'"
            type="number"
            min="1"
            value={config.dias_reparacion_estancada || ''}
            onChange={set('dias_reparacion_estancada')}
          />
        </div>
      </section>

      <Button type="submit" loading={guardando} className="w-full">
        Guardar cambios
      </Button>
    </form>
  );
}

export default function Configuracion() {
  const [tab, setTab] = useState('usuarios');

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h1 className="font-display text-2xl text-ink">Configuración</h1>

      {/* Pestañas */}
      <div className="flex gap-px border border-line w-fit">
        {[
          { id: 'usuarios', label: 'Usuarios' },
          { id: 'parametros', label: 'Parámetros' },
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

      {tab === 'usuarios' ? <Usuarios /> : <Parametros />}
    </div>
  );
}
