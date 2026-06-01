import { QR } from './QR.jsx';
import { fechaHora } from '../lib/format.js';

// Comprobante de ingreso imprimible que se entrega al cliente, con el QR
// que lleva a la consulta pública del estado de su equipo.
export function ComprobanteOrden({ orden }) {
  if (!orden) return null;
  return (
    <div
      id="ticket-imprimible"
      className="bg-white text-black font-mono text-[13px] leading-relaxed mx-auto p-5 w-[320px]"
    >
      <div className="text-center">
        <div className="font-bold text-base tracking-wide">MULTISERVICIOS KAIRO'S</div>
        <div className="text-[11px]">Comprobante de ingreso</div>
      </div>

      <div className="border-t border-dashed border-black my-2" />

      <div className="text-center">
        <div className="text-[11px]">Orden</div>
        <div className="font-bold text-lg">{orden.numeroOrden}</div>
      </div>

      <div className="border-t border-dashed border-black my-2" />

      <div className="text-[12px] space-y-0.5">
        <div className="flex justify-between">
          <span>Cliente</span>
          <span>{orden.cliente?.nombre}</span>
        </div>
        <div className="flex justify-between">
          <span>Equipo</span>
          <span>{orden.equipoTipo} {orden.equipoMarca}</span>
        </div>
        {orden.equipoModelo && (
          <div className="flex justify-between">
            <span>Modelo</span>
            <span>{orden.equipoModelo}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>Ingreso</span>
          <span>{fechaHora(orden.fechaIngreso)}</span>
        </div>
      </div>

      <div className="border-t border-dashed border-black my-2" />

      <div className="text-[11px]">
        <div className="font-bold">Falla reportada:</div>
        <div>{orden.fallaReportada}</div>
      </div>

      <div className="border-t border-dashed border-black my-2" />

      {/* QR a la consulta pública */}
      <div className="flex flex-col items-center gap-1 mt-1">
        <QR value={orden.urlPublica} size={140} />
        <div className="text-[10px] text-center mt-1">
          Escanea para ver el estado de tu equipo
        </div>
      </div>

      <div className="border-t border-dashed border-black my-2" />
      <div className="text-center text-[10px]">Conserva este comprobante</div>
    </div>
  );
}
