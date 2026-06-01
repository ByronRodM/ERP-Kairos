import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { Input } from '../components/Input.jsx';
import { BarList } from '../components/BarList.jsx';
import { Skeleton } from '../components/Skeleton.jsx';
import { Table, THead, Th, TBody, Tr, Td, EmptyRow } from '../components/Table.jsx';
import { quetzales, ESTADO_REPARACION } from '../lib/format.js';

function Panel({ titulo, children, className }) {
  return (
    <section className={`border border-line bg-surface p-5 ${className || ''}`}>
      <h2 className="label-tech mb-4">{titulo}</h2>
      {children}
    </section>
  );
}

export default function Reportes() {
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [data, setData] = useState(null);

  useEffect(() => {
    setData(null);
    const qs = new URLSearchParams();
    if (desde) qs.set('desde', desde);
    if (hasta) qs.set('hasta', hasta);
    const s = qs.toString() ? `?${qs.toString()}` : '';

    Promise.all([
      api.get(`/reportes/ingresos${s}`),
      api.get(`/reportes/ventas-por-categoria${s}`),
      api.get('/reportes/reparaciones-por-estado'),
      api.get('/reportes/rotacion-inventario?dias=30'),
    ])
      .then(([ingresos, categorias, estados, rotacion]) =>
        setData({ ingresos, categorias, estados, rotacion }),
      )
      .catch(() => setData({ ingresos: null, categorias: [], estados: [], rotacion: [] }));
  }, [desde, hasta]);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <h1 className="font-display text-2xl text-ink">Reportes</h1>
        <div className="flex items-end gap-3">
          <div className="w-40">
            <Input label="Desde" type="date" value={desde} onChange={(e) => setDesde(e.target.value)} />
          </div>
          <div className="w-40">
            <Input label="Hasta" type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} />
          </div>
        </div>
      </div>

      {!data ? (
        <div className="grid lg:grid-cols-3 gap-6">
          <Skeleton className="h-40 lg:col-span-1" />
          <Skeleton className="h-40 lg:col-span-2" />
        </div>
      ) : (
        <>
          {/* Ingresos: tres cifras grandes */}
          <div className="grid sm:grid-cols-3 gap-px bg-line border border-line">
            <div className="bg-surface p-5">
              <div className="label-tech">Ingresos por ventas</div>
              <div className="font-display text-3xl font-bold text-ink mt-2">
                {quetzales(data.ingresos?.ventas?.total)}
              </div>
              <div className="label-tech mt-1">{data.ingresos?.ventas?.cantidad ?? 0} ventas</div>
            </div>
            <div className="bg-surface p-5">
              <div className="label-tech">Ingresos por reparaciones</div>
              <div className="font-display text-3xl font-bold text-ink mt-2">
                {quetzales(data.ingresos?.reparaciones?.total)}
              </div>
              <div className="label-tech mt-1">
                {data.ingresos?.reparaciones?.cantidad ?? 0} entregadas
              </div>
            </div>
            <div className="bg-surface p-5">
              <div className="label-tech">Total general</div>
              <div className="font-display text-3xl font-bold text-accent mt-2">
                {quetzales(data.ingresos?.totalGeneral)}
              </div>
              <div className="label-tech mt-1">en el periodo</div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Ventas por categoría */}
            <Panel titulo="Ventas por categoría">
              <BarList
                items={(data.categorias || []).map((c) => ({
                  label: c.categoria,
                  valor: c.total,
                  sufijo: `${c.unidades} und`,
                }))}
                formato={quetzales}
              />
            </Panel>

            {/* Reparaciones por estado */}
            <Panel titulo="Reparaciones por estado">
              <BarList
                items={(data.estados || []).map((e) => ({
                  label: ESTADO_REPARACION[e.estado] || e.estado,
                  valor: e.cantidad,
                }))}
              />
            </Panel>
          </div>

          {/* Rotación de inventario (últimos 30 días) */}
          <Panel titulo="Rotación de inventario · últimos 30 días">
            <Table>
              <THead>
                <Th>Producto</Th>
                <Th>SKU</Th>
                <Th className="text-right">Vendidas</Th>
                <Th className="text-right">Stock actual</Th>
              </THead>
              <TBody>
                {(data.rotacion || []).length === 0 ? (
                  <EmptyRow colSpan={4}>Sin movimientos de salida en el periodo.</EmptyRow>
                ) : (
                  data.rotacion.map((r) => (
                    <Tr key={r.productoId}>
                      <Td className="text-ink">{r.producto}</Td>
                      <Td className="font-mono text-muted">{r.sku}</Td>
                      <Td className="text-right font-mono text-accent">{r.unidadesVendidas}</Td>
                      <Td className="text-right font-mono">{r.stockActual}</Td>
                    </Tr>
                  ))
                )}
              </TBody>
            </Table>
          </Panel>
        </>
      )}
    </div>
  );
}
