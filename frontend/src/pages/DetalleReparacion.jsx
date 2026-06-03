import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Printer, Plus, ArrowLeft, Trash2 } from 'lucide-react';
import { api } from '../lib/api.js';
import { useToast } from '../components/Toast.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { Button } from '../components/Button.jsx';
import { Select } from '../components/Input.jsx';
import { Modal } from '../components/Modal.jsx';
import { QR } from '../components/QR.jsx';
import { ComprobanteOrden } from '../components/ComprobanteOrden.jsx';
import { StatusChip } from '../components/StatusChip.jsx';
import { DataField } from '../components/DataField.jsx';
import { Table, THead, Th, TBody, Tr, Td, EmptyRow } from '../components/Table.jsx';
import { Skeleton } from '../components/Skeleton.jsx';
import { ESTADO_REPARACION, quetzales, fechaHora } from '../lib/format.js';

// Transiciones válidas desde cada estado (espejo de la regla del backend).
const SIGUIENTES = {
  recibido: ['en_diagnostico', 'en_reparacion'],
  en_diagnostico: ['en_reparacion', 'listo'],
  en_reparacion: ['listo'],
  listo: ['entregado'],
  entregado: [],
};

export default function DetalleReparacion() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { usuario } = useAuth();
  const puedeRefaccion = usuario?.rol === 'admin' || usuario?.rol === 'tecnico';
  const esAdmin = usuario?.rol === 'admin';

  const [orden, setOrden] = useState(null);
  const [imprimir, setImprimir] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  // Modal refacción
  const [modalRef, setModalRef] = useState(false);
  const [productos, setProductos] = useState([]);
  const [productoId, setProductoId] = useState('');
  const [cantidad, setCantidad] = useState('1');
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    const data = await api.get(`/reparaciones/${id}`);
    setOrden(data);
  }

  useEffect(() => {
    cargar().catch(() => toast.error('No se pudo cargar la orden'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function cambiarEstado(nuevo) {
    try {
      await api.post(`/reparaciones/${id}/estado`, { estado: nuevo });
      toast.success(`Estado: ${ESTADO_REPARACION[nuevo]}`);
      cargar();
    } catch (err) {
      toast.error(err.message || 'No se pudo cambiar el estado');
    }
  }

  async function abrirRefaccion() {
    const data = await api.get('/productos');
    setProductos(data.filter((p) => p.stock > 0));
    setProductoId('');
    setCantidad('1');
    setModalRef(true);
  }

  async function agregarRefaccion(e) {
    e.preventDefault();
    setGuardando(true);
    try {
      await api.post(`/reparaciones/${id}/refacciones`, {
        productoId: Number(productoId),
        cantidad: Number(cantidad),
      });
      toast.success('Refacción agregada');
      setModalRef(false);
      cargar();
    } catch (err) {
      toast.error(err.message || 'No se pudo agregar la refacción');
    } finally {
      setGuardando(false);
    }
  }

  async function eliminarOrden() {
    setEliminando(true);
    try {
      await api.del(`/reparaciones/${id}`);
      toast.success('Orden eliminada');
      navigate('/reparaciones');
    } catch (err) {
      toast.error(err.message || 'No se pudo eliminar la orden');
      setConfirmar(false);
    } finally {
      setEliminando(false);
    }
  }

  if (!orden) {
    return (
      <div className="max-w-5xl mx-auto space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const siguientes = SIGUIENTES[orden.estado] ?? [];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Cabecera */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <button
            onClick={() => navigate('/reparaciones')}
            className="flex items-center gap-1 text-sm text-muted hover:text-ink mb-2"
          >
            <ArrowLeft size={14} /> Reparaciones
          </button>
          <div className="flex items-center gap-3">
            <h1 className="font-mono text-2xl text-accent">{orden.numeroOrden}</h1>
            <StatusChip estado={orden.estado} />
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => setImprimir(true)}>
            <Printer size={16} /> Comprobante / QR
          </Button>
          {esAdmin && (
            <Button variant="ghost" onClick={() => setConfirmar(true)}>
              <Trash2 size={15} /> Eliminar
            </Button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Columna principal */}
        <div className="lg:col-span-2 space-y-6">
          {/* Datos equipo / cliente */}
          <section className="border border-line bg-surface p-5 grid sm:grid-cols-2 gap-4">
            <DataField label="Cliente" value={orden.cliente?.nombre} />
            <DataField label="Teléfono" value={orden.cliente?.telefono} />
            <DataField label="Equipo">
              {orden.equipoTipo} {orden.equipoMarca} {orden.equipoModelo}
            </DataField>
            <DataField label="IMEI / Serie" mono value={orden.imeiSerie} />
            <DataField label="Técnico" value={orden.tecnico?.nombre || 'Sin asignar'} />
            <DataField label="Ingreso" value={fechaHora(orden.fechaIngreso)} />
            <div className="sm:col-span-2">
              <DataField label="Falla reportada" value={orden.fallaReportada} />
            </div>
            {orden.diagnostico && (
              <div className="sm:col-span-2">
                <DataField label="Diagnóstico" value={orden.diagnostico} />
              </div>
            )}
          </section>

          {/* Refacciones */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="label-tech">Refacciones usadas</h2>
              {puedeRefaccion && orden.estado !== 'entregado' && (
                <button
                  onClick={abrirRefaccion}
                  className="flex items-center gap-1 text-sm text-accent hover:text-accent-soft"
                >
                  <Plus size={14} /> Agregar
                </button>
              )}
            </div>
            <Table>
              <THead>
                <Th>Producto</Th>
                <Th className="text-right">Cant.</Th>
                <Th className="text-right">P. unit.</Th>
                <Th className="text-right">Subtotal</Th>
              </THead>
              <TBody>
                {orden.refacciones.length === 0 ? (
                  <EmptyRow colSpan={4}>Sin refacciones registradas.</EmptyRow>
                ) : (
                  orden.refacciones.map((r) => (
                    <Tr key={r.id}>
                      <Td className="text-ink">{r.producto?.nombre}</Td>
                      <Td className="text-right font-mono">{r.cantidad}</Td>
                      <Td className="text-right font-mono">{quetzales(r.precioUnitario)}</Td>
                      <Td className="text-right font-mono">{quetzales(r.subtotal)}</Td>
                    </Tr>
                  ))
                )}
              </TBody>
            </Table>
          </section>

          {/* Línea de tiempo / bitácora */}
          <section className="space-y-3">
            <h2 className="label-tech">Bitácora</h2>
            <div className="border border-line bg-surface p-5 space-y-4">
              {orden.historial.map((h, i) => (
                <div key={h.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-accent mt-1" />
                    {i < orden.historial.length - 1 && (
                      <div className="w-px flex-1 bg-line mt-1" />
                    )}
                  </div>
                  <div className="pb-2">
                    <div className="text-sm text-ink">{ESTADO_REPARACION[h.estadoNuevo]}</div>
                    <div className="label-tech">
                      {fechaHora(h.createdAt)} · {h.usuario?.nombre}
                    </div>
                    {h.comentario && (
                      <div className="text-sm text-muted mt-0.5">{h.comentario}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Columna lateral: costo, estado, QR */}
        <div className="space-y-6">
          {/* Costo */}
          <section className="border border-line bg-surface p-5 space-y-2">
            <div className="flex justify-between text-sm text-muted">
              <span>Mano de obra</span>
              <span className="font-mono">{quetzales(orden.costoManoObra)}</span>
            </div>
            <div className="flex justify-between items-baseline border-t border-line pt-2">
              <span className="label-tech">Costo total</span>
              <span className="font-display text-2xl font-bold text-accent">
                {quetzales(orden.costoTotal)}
              </span>
            </div>
          </section>

          {/* Cambio de estado */}
          <section className="border border-line bg-surface p-5 space-y-3">
            <h2 className="label-tech">Cambiar estado</h2>
            {siguientes.length === 0 ? (
              <p className="text-sm text-muted">La orden ya fue entregada.</p>
            ) : (
              <div className="space-y-2">
                {siguientes.map((s) => (
                  <Button key={s} onClick={() => cambiarEstado(s)} className="w-full">
                    {ESTADO_REPARACION[s]}
                  </Button>
                ))}
              </div>
            )}
          </section>

          {/* QR */}
          <section className="border border-line bg-surface p-5 flex flex-col items-center gap-2">
            <h2 className="label-tech self-start">Consulta pública</h2>
            <QR value={orden.urlPublica} size={150} />
            <p className="text-xs text-muted text-center">
              El cliente escanea para ver el estado.
            </p>
          </section>
        </div>
      </div>

      {/* Modal: agregar refacción */}
      <Modal
        open={modalRef}
        onClose={() => setModalRef(false)}
        title="Agregar refacción"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalRef(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="form-refaccion" loading={guardando} disabled={!productoId}>
              Agregar
            </Button>
          </>
        }
      >
        <form id="form-refaccion" onSubmit={agregarRefaccion} className="space-y-4">
          <Select label="Producto" value={productoId} onChange={(e) => setProductoId(e.target.value)} required>
            <option value="">Seleccionar…</option>
            {productos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre} — {quetzales(p.precioVenta)} ({p.stock} en stock)
              </option>
            ))}
          </Select>
          <label className="block">
            <span className="label-tech mb-1.5 block">Cantidad</span>
            <input
              type="number"
              min="1"
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
              className="w-full rounded-lg bg-base border border-line px-3 py-2 text-sm text-ink outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/30 transition-colors"
            />
          </label>
          <p className="text-xs text-muted">
            Al agregar, se descuenta del inventario y se recalcula el costo total.
          </p>
        </form>
      </Modal>

      {/* Modal: comprobante imprimible con QR */}
      <Modal
        open={imprimir}
        onClose={() => setImprimir(false)}
        title="Comprobante de ingreso"
        footer={
          <>
            <Button variant="ghost" onClick={() => setImprimir(false)}>
              Cerrar
            </Button>
            <Button onClick={() => window.print()}>
              <Printer size={16} /> Imprimir
            </Button>
          </>
        }
      >
        <ComprobanteOrden orden={orden} />
      </Modal>

      {/* Modal: confirmar eliminación de la orden */}
      <Modal
        open={confirmar}
        onClose={() => setConfirmar(false)}
        title="Eliminar orden"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmar(false)}>Cancelar</Button>
            <Button variant="danger" onClick={eliminarOrden} loading={eliminando}>Eliminar</Button>
          </>
        }
      >
        <p className="text-sm text-ink">
          ¿Seguro que deseas eliminar la orden <b className="font-mono">{orden.numeroOrden}</b>?
          Se borrarán también sus refacciones y su bitácora. Esta acción no se puede deshacer.
        </p>
        <p className="text-xs text-muted mt-2">
          Nota: el inventario descontado por refacciones no se repone automáticamente.
        </p>
      </Modal>
    </div>
  );
}
