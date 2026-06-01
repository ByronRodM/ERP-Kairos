import { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Minus, Trash2, Printer } from 'lucide-react';
import { api } from '../lib/api.js';
import { useToast } from '../components/Toast.jsx';
import { Button } from '../components/Button.jsx';
import { Input, Select } from '../components/Input.jsx';
import { Modal } from '../components/Modal.jsx';
import { Ticket } from '../components/Ticket.jsx';
import { quetzales } from '../lib/format.js';
import { cn } from '../lib/cn.js';

export default function NuevaVenta() {
  const toast = useToast();
  const [q, setQ] = useState('');
  const [resultados, setResultados] = useState([]);
  const [carrito, setCarrito] = useState([]); // { id, nombre, sku, precioVenta, stock, cantidad }
  const [clientes, setClientes] = useState([]);
  const [clienteId, setClienteId] = useState('');
  const [descuento, setDescuento] = useState('');
  const [metodoPago, setMetodoPago] = useState('efectivo');
  const [cobrando, setCobrando] = useState(false);
  const [ventaHecha, setVentaHecha] = useState(null);
  const buscadorRef = useRef(null);

  useEffect(() => {
    api.get('/clientes').then(setClientes).catch(() => {});
  }, []);

  // Buscar productos (debounce). Solo se sugieren productos con stock.
  useEffect(() => {
    if (!q.trim()) {
      setResultados([]);
      return;
    }
    const t = setTimeout(async () => {
      try {
        const data = await api.get(`/productos?q=${encodeURIComponent(q)}`);
        setResultados(data.filter((p) => p.stock > 0));
      } catch {
        setResultados([]);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  function agregar(producto) {
    setCarrito((c) => {
      const existe = c.find((x) => x.id === producto.id);
      if (existe) {
        if (existe.cantidad >= producto.stock) {
          toast.error(`Solo hay ${producto.stock} en stock`);
          return c;
        }
        return c.map((x) => (x.id === producto.id ? { ...x, cantidad: x.cantidad + 1 } : x));
      }
      return [...c, { ...producto, cantidad: 1 }];
    });
    setQ('');
    setResultados([]);
    buscadorRef.current?.focus();
  }

  function cambiarCantidad(id, delta) {
    setCarrito((c) =>
      c
        .map((x) => {
          if (x.id !== id) return x;
          const nueva = x.cantidad + delta;
          if (nueva > x.stock) {
            toast.error(`Solo hay ${x.stock} en stock`);
            return x;
          }
          return { ...x, cantidad: nueva };
        })
        .filter((x) => x.cantidad > 0),
    );
  }

  function quitar(id) {
    setCarrito((c) => c.filter((x) => x.id !== id));
  }

  const subtotal = useMemo(
    () => carrito.reduce((s, x) => s + Number(x.precioVenta) * x.cantidad, 0),
    [carrito],
  );
  const descuentoNum = Math.min(Number(descuento) || 0, subtotal);
  const total = subtotal - descuentoNum;

  async function cobrar() {
    if (carrito.length === 0) return;
    setCobrando(true);
    try {
      const venta = await api.post('/ventas', {
        clienteId: clienteId ? Number(clienteId) : null,
        metodoPago,
        descuento: descuentoNum,
        items: carrito.map((x) => ({ productoId: x.id, cantidad: x.cantidad })),
      });
      const completa = await api.get(`/ventas/${venta.id}`);
      setVentaHecha(completa);
      toast.success('Venta registrada');
      // Limpiar para la siguiente venta.
      setCarrito([]);
      setDescuento('');
      setClienteId('');
      setMetodoPago('efectivo');
    } catch (err) {
      toast.error(err.message || 'No se pudo completar la venta');
    } finally {
      setCobrando(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="font-display text-2xl text-ink mb-6">Nueva venta</h1>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Buscador + carrito (izquierda) */}
        <div className="lg:col-span-3 space-y-4">
          <div className="relative">
            <Input
              ref={buscadorRef}
              label="Agregar producto"
              placeholder="Buscar por nombre o SKU…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              autoFocus
            />
            {resultados.length > 0 && (
              <div className="absolute z-20 mt-1 w-full bg-elevated border border-line shadow-card max-h-64 overflow-auto">
                {resultados.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => agregar(p)}
                    className="flex items-center justify-between w-full px-4 py-2.5 text-left hover:bg-accent hover:text-[#0E0E10] transition-colors group"
                  >
                    <span>
                      <span className="text-ink group-hover:text-[#0E0E10]">{p.nombre}</span>
                      <span className="font-mono text-xs text-muted group-hover:text-[#0E0E10]/70 ml-2">
                        {p.sku}
                      </span>
                    </span>
                    <span className="font-mono text-sm">
                      {quetzales(p.precioVenta)}
                      <span className="label-tech ml-2 group-hover:text-[#0E0E10]/70">
                        {p.stock} und
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Carrito */}
          <div className="border border-line bg-surface">
            {carrito.length === 0 ? (
              <div className="px-4 py-16 text-center text-muted text-sm">
                Busca productos arriba para agregarlos a la venta.
              </div>
            ) : (
              <div className="divide-y divide-line">
                {carrito.map((x) => (
                  <div key={x.id} className="flex items-center gap-3 px-4 py-3">
                    <div className="flex-1 min-w-0">
                      <div className="text-ink truncate">{x.nombre}</div>
                      <div className="font-mono text-xs text-muted">
                        {quetzales(x.precioVenta)} c/u
                      </div>
                    </div>
                    <div className="flex items-center border border-line">
                      <button
                        onClick={() => cambiarCantidad(x.id, -1)}
                        className="px-2 py-1 text-muted hover:text-ink hover:bg-elevated"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="px-3 font-mono tabular-nums text-ink">{x.cantidad}</span>
                      <button
                        onClick={() => cambiarCantidad(x.id, 1)}
                        className="px-2 py-1 text-muted hover:text-ink hover:bg-elevated"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className="w-24 text-right font-mono text-ink">
                      {quetzales(Number(x.precioVenta) * x.cantidad)}
                    </div>
                    <button
                      onClick={() => quitar(x.id)}
                      className="text-muted hover:text-danger transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Resumen y cobro (derecha) */}
        <div className="lg:col-span-2">
          <div className="border border-line bg-surface p-5 space-y-4 sticky top-2">
            <Select label="Cliente" value={clienteId} onChange={(e) => setClienteId(e.target.value)}>
              <option value="">Sin cliente</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </Select>

            <Select label="Método de pago" value={metodoPago} onChange={(e) => setMetodoPago(e.target.value)}>
              <option value="efectivo">Efectivo</option>
              <option value="tarjeta">Tarjeta</option>
              <option value="transferencia">Transferencia</option>
            </Select>

            <Input
              label="Descuento (Q)"
              type="number"
              min="0"
              step="0.01"
              value={descuento}
              onChange={(e) => setDescuento(e.target.value)}
              placeholder="0.00"
            />

            <div className="border-t border-line pt-4 space-y-1.5">
              <div className="flex justify-between text-sm text-muted">
                <span>Subtotal</span>
                <span className="font-mono">{quetzales(subtotal)}</span>
              </div>
              {descuentoNum > 0 && (
                <div className="flex justify-between text-sm text-muted">
                  <span>Descuento</span>
                  <span className="font-mono">-{quetzales(descuentoNum)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-1">
                <span className="label-tech">Total</span>
                <span className="font-display text-3xl font-bold text-accent">
                  {quetzales(total)}
                </span>
              </div>
            </div>

            <Button
              onClick={cobrar}
              loading={cobrando}
              disabled={carrito.length === 0}
              className="w-full"
            >
              Cobrar
            </Button>
          </div>
        </div>
      </div>

      {/* Ticket tras la venta */}
      <Modal
        open={!!ventaHecha}
        onClose={() => setVentaHecha(null)}
        title="Venta completada"
        footer={
          <>
            <Button variant="ghost" onClick={() => setVentaHecha(null)}>
              Cerrar
            </Button>
            <Button onClick={() => window.print()}>
              <Printer size={16} /> Imprimir
            </Button>
          </>
        }
      >
        <Ticket venta={ventaHecha} />
      </Modal>
    </div>
  );
}
