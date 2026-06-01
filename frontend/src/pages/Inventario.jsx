import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { useToast } from '../components/Toast.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { Button } from '../components/Button.jsx';
import { Input, Select } from '../components/Input.jsx';
import { Modal } from '../components/Modal.jsx';
import { Table, THead, Th, TBody, Tr, Td, EmptyRow } from '../components/Table.jsx';
import { SkeletonRows } from '../components/Skeleton.jsx';
import { quetzales } from '../lib/format.js';
import { cn } from '../lib/cn.js';

const VACIO = {
  nombre: '',
  sku: '',
  categoriaId: '',
  precioCompra: '',
  precioVenta: '',
  stock: '',
  stockMinimo: '',
};

export default function Inventario() {
  const toast = useToast();
  const { usuario } = useAuth();
  const puedeEditar = usuario?.rol === 'admin' || usuario?.rol === 'vendedor';

  const [productos, setProductos] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [q, setQ] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [soloStockBajo, setSoloStockBajo] = useState(false);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null); // producto en edición o null
  const [form, setForm] = useState(VACIO);
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (categoriaId) params.set('categoriaId', categoriaId);
    if (soloStockBajo) params.set('stockBajo', 'true');
    const data = await api.get(`/productos?${params.toString()}`);
    setProductos(data);
  }

  useEffect(() => {
    api.get('/categorias').then(setCategorias).catch(() => {});
  }, []);

  // Recarga al cambiar filtros (búsqueda con pequeño debounce).
  useEffect(() => {
    setProductos(null);
    const t = setTimeout(cargar, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, categoriaId, soloStockBajo]);

  function abrirNuevo() {
    setEditando(null);
    setForm(VACIO);
    setModalAbierto(true);
  }

  function abrirEditar(p) {
    setEditando(p);
    setForm({
      nombre: p.nombre,
      sku: p.sku,
      categoriaId: String(p.categoriaId),
      precioCompra: String(p.precioCompra),
      precioVenta: String(p.precioVenta),
      stock: String(p.stock),
      stockMinimo: String(p.stockMinimo),
    });
    setModalAbierto(true);
  }

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    try {
      const payload = {
        nombre: form.nombre,
        sku: form.sku,
        categoriaId: Number(form.categoriaId),
        precioCompra: Number(form.precioCompra) || 0,
        precioVenta: Number(form.precioVenta) || 0,
        stock: Number(form.stock) || 0,
        stockMinimo: Number(form.stockMinimo) || 0,
      };
      if (editando) {
        await api.put(`/productos/${editando.id}`, payload);
        toast.success('Producto actualizado');
      } else {
        await api.post('/productos', payload);
        toast.success('Producto agregado');
      }
      setModalAbierto(false);
      cargar();
    } catch (err) {
      toast.error(err.message || 'No se pudo guardar');
    } finally {
      setGuardando(false);
    }
  }

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="font-display text-2xl text-ink">Inventario</h1>
        {puedeEditar && <Button onClick={abrirNuevo}>Agregar producto</Button>}
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]">
          <Input
            label="Buscar"
            placeholder="Nombre o SKU…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="w-48">
          <Select label="Categoría" value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)}>
            <option value="">Todas</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </Select>
        </div>
        <button
          onClick={() => setSoloStockBajo((v) => !v)}
          className={cn(
            'h-[38px] px-4 text-sm border transition-colors',
            soloStockBajo
              ? 'bg-danger/15 text-danger border-danger/40'
              : 'bg-base text-muted border-line hover:text-ink',
          )}
        >
          Solo stock bajo
        </button>
      </div>

      {/* Tabla */}
      {!productos ? (
        <SkeletonRows rows={6} />
      ) : (
        <Table>
          <THead>
            <Th>SKU</Th>
            <Th>Producto</Th>
            <Th>Categoría</Th>
            <Th className="text-right">Precio venta</Th>
            <Th className="text-right">Stock</Th>
          </THead>
          <TBody>
            {productos.length === 0 ? (
              <EmptyRow colSpan={5}>No hay productos que coincidan.</EmptyRow>
            ) : (
              productos.map((p) => {
                const bajo = p.stock <= p.stockMinimo;
                return (
                  <Tr key={p.id} onClick={puedeEditar ? () => abrirEditar(p) : undefined}>
                    <Td className="font-mono text-muted">{p.sku}</Td>
                    <Td className="text-ink">{p.nombre}</Td>
                    <Td className="text-muted">{p.categoria?.nombre}</Td>
                    <Td className="text-right font-mono">{quetzales(p.precioVenta)}</Td>
                    <Td className="text-right">
                      <span
                        className={cn(
                          'font-mono tabular-nums',
                          bajo ? 'text-danger' : 'text-ink',
                        )}
                      >
                        {p.stock}
                      </span>
                      <span className="label-tech ml-1">/ {p.stockMinimo}</span>
                    </Td>
                  </Tr>
                );
              })
            )}
          </TBody>
        </Table>
      )}

      {/* Modal crear/editar */}
      <Modal
        open={modalAbierto}
        onClose={() => setModalAbierto(false)}
        title={editando ? 'Editar producto' : 'Nuevo producto'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalAbierto(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="form-producto" loading={guardando}>
              Guardar
            </Button>
          </>
        }
      >
        <form id="form-producto" onSubmit={guardar} className="space-y-4">
          <Input label="Nombre" value={form.nombre} onChange={set('nombre')} required autoFocus />
          <div className="grid grid-cols-2 gap-4">
            <Input label="SKU" value={form.sku} onChange={set('sku')} required className="font-mono" />
            <Select label="Categoría" value={form.categoriaId} onChange={set('categoriaId')} required>
              <option value="">Seleccionar…</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Precio compra (Q)"
              type="number"
              min="0"
              step="0.01"
              value={form.precioCompra}
              onChange={set('precioCompra')}
            />
            <Input
              label="Precio venta (Q)"
              type="number"
              min="0"
              step="0.01"
              value={form.precioVenta}
              onChange={set('precioVenta')}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Stock"
              type="number"
              min="0"
              value={form.stock}
              onChange={set('stock')}
            />
            <Input
              label="Stock mínimo"
              type="number"
              min="0"
              value={form.stockMinimo}
              onChange={set('stockMinimo')}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
