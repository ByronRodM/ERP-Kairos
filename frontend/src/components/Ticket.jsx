import { quetzales, fechaHora } from '../lib/format.js';

const METODO = { efectivo: 'Efectivo', tarjeta: 'Tarjeta', transferencia: 'Transferencia' };

// Comprobante imprimible. Se muestra dentro de un Modal y se imprime con
// window.print(); los estilos `print:*` ocultan el resto de la app al imprimir.
export function Ticket({ venta }) {
  if (!venta) return null;
  return (
    <div
      id="ticket-imprimible"
      className="bg-white text-black font-mono text-[13px] leading-relaxed mx-auto p-5 w-[300px]"
    >
      <div className="text-center">
        <div className="font-bold text-base tracking-wide">MULTISERVICIOS KAIRO'S</div>
        <div className="text-[11px]">Agua Blanca, Jutiapa</div>
      </div>

      <div className="border-t border-dashed border-black my-2" />

      <div className="text-[11px]">
        <div className="flex justify-between">
          <span>Ticket</span>
          <span>#{String(venta.id).padStart(5, '0')}</span>
        </div>
        <div className="flex justify-between">
          <span>Fecha</span>
          <span>{fechaHora(venta.fecha)}</span>
        </div>
        {venta.cliente && (
          <div className="flex justify-between">
            <span>Cliente</span>
            <span>{venta.cliente.nombre}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>Atendió</span>
          <span>{venta.usuario?.nombre}</span>
        </div>
      </div>

      <div className="border-t border-dashed border-black my-2" />

      <table className="w-full">
        <thead>
          <tr className="text-[11px] text-left">
            <th className="font-normal">Cant</th>
            <th className="font-normal">Producto</th>
            <th className="font-normal text-right">Importe</th>
          </tr>
        </thead>
        <tbody>
          {venta.detalles?.map((d) => (
            <tr key={d.id} className="align-top">
              <td>{d.cantidad}</td>
              <td className="pr-1">{d.producto?.nombre}</td>
              <td className="text-right">{quetzales(d.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="border-t border-dashed border-black my-2" />

      <div className="text-[12px] space-y-0.5">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{quetzales(venta.subtotal)}</span>
        </div>
        {Number(venta.descuento) > 0 && (
          <div className="flex justify-between">
            <span>Descuento</span>
            <span>-{quetzales(venta.descuento)}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-[14px] mt-1">
          <span>TOTAL</span>
          <span>{quetzales(venta.total)}</span>
        </div>
        <div className="flex justify-between text-[11px]">
          <span>Pago</span>
          <span>{METODO[venta.metodoPago] || venta.metodoPago}</span>
        </div>
      </div>

      <div className="border-t border-dashed border-black my-2" />
      <div className="text-center text-[11px]">¡Gracias por su compra!</div>
    </div>
  );
}
