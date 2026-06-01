import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api } from '../lib/api.js';
import { useToast } from '../components/Toast.jsx';
import { DataField } from '../components/DataField.jsx';
import { StatusChip } from '../components/StatusChip.jsx';
import { Table, THead, Th, TBody, Tr, Td, EmptyRow } from '../components/Table.jsx';
import { Skeleton } from '../components/Skeleton.jsx';
import { quetzales, fechaCorta, ESTADO_REPARACION } from '../lib/format.js';

export default function FichaCliente() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [cliente, setCliente] = useState(null);

  useEffect(() => {
    api.get(`/clientes/${id}`).then(setCliente).catch(() => toast.error('No se pudo cargar el cliente'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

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
      <div>
        <button
          onClick={() => navigate('/clientes')}
          className="flex items-center gap-1 text-sm text-muted hover:text-ink mb-2"
        >
          <ArrowLeft size={14} /> Clientes
        </button>
        <h1 className="font-display text-2xl text-ink">{cliente.nombre}</h1>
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
    </div>
  );
}
