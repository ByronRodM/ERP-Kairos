// Formato de moneda en quetzales.
export function quetzales(valor) {
  const n = Number(valor) || 0;
  return new Intl.NumberFormat('es-GT', {
    style: 'currency',
    currency: 'GTQ',
    minimumFractionDigits: 2,
  }).format(n);
}

// Fecha legible corta (es-GT).
export function fechaCorta(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleDateString('es-GT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function fechaHora(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleString('es-GT', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Etiquetas legibles de los estados de reparación.
export const ESTADO_REPARACION = {
  recibido: 'Recibido',
  en_diagnostico: 'En diagnóstico',
  en_reparacion: 'En reparación',
  listo: 'Listo',
  entregado: 'Entregado',
};
