import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { api } from '../lib/api.js';
import { Button } from '../components/Button.jsx';
import { Modal } from '../components/Modal.jsx';
import { Ticket } from '../components/Ticket.jsx';
import { Table, THead, Th, TBody, Tr, Td, EmptyRow } from '../components/Table.jsx';
import { SkeletonRows } from '../components/Skeleton.jsx';
import { quetzales, fechaHora } from '../lib/format.js';

export default function Ventas() {
  const navigate = useNavigate();
  const [ventas, setVentas] = useState(null);
  const [ticket, setTicket] = useState(null);

  useEffect(() => {
    api.get('/ventas').then(setVentas).catch(() => setVentas([]));
  }, []);

  async function verTicket(id) {
    try {
      const v = await api.get(`/ventas/${id}`);
      setTicket(v);
    } catch {
      /* noop */
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl text-ink">Ventas</h1>
        <Button onClick={() => navigate('/ventas/nueva')}>Nueva venta</Button>
      </div>

      {!ventas ? (
        <SkeletonRows rows={6} />
      ) : (
        <Table>
          <THead>
            <Th>Ticket</Th>
            <Th>Fecha</Th>
            <Th>Cliente</Th>
            <Th>Atendió</Th>
            <Th className="text-right">Total</Th>
            <Th />
          </THead>
          <TBody>
            {ventas.length === 0 ? (
              <EmptyRow colSpan={6}>Aún no hay ventas registradas.</EmptyRow>
            ) : (
              ventas.map((v) => (
                <Tr key={v.id}>
                  <Td className="font-mono text-muted">#{String(v.id).padStart(5, '0')}</Td>
                  <Td className="text-muted">{fechaHora(v.fecha)}</Td>
                  <Td className="text-ink">{v.cliente?.nombre || 'Sin cliente'}</Td>
                  <Td className="text-muted">{v.usuario?.nombre}</Td>
                  <Td className="text-right font-mono text-ink">{quetzales(v.total)}</Td>
                  <Td className="text-right">
                    <button
                      onClick={() => verTicket(v.id)}
                      className="text-muted hover:text-accent transition-colors"
                      title="Ver ticket"
                    >
                      <Printer size={16} />
                    </button>
                  </Td>
                </Tr>
              ))
            )}
          </TBody>
        </Table>
      )}

      <Modal
        open={!!ticket}
        onClose={() => setTicket(null)}
        title={`Ticket #${ticket ? String(ticket.id).padStart(5, '0') : ''}`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setTicket(null)}>
              Cerrar
            </Button>
            <Button onClick={() => window.print()}>
              <Printer size={16} /> Imprimir
            </Button>
          </>
        }
      >
        <Ticket venta={ticket} />
      </Modal>
    </div>
  );
}
