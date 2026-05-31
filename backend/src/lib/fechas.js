// Calcula el estado de una licencia según su vencimiento.
//  vencida    -> fechaVencimiento ya pasó
//  por_vencer -> vence dentro de `diasAlerta` días (por defecto 7)
//  activa     -> el resto
export function estadoPorVencimiento(fechaVencimiento, diasAlerta = 7) {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const vence = new Date(fechaVencimiento);
  vence.setHours(0, 0, 0, 0);
  const msPorDia = 24 * 60 * 60 * 1000;
  const dias = Math.round((vence - hoy) / msPorDia);
  if (dias < 0) return 'vencida';
  if (dias <= diasAlerta) return 'por_vencer';
  return 'activa';
}

// Suma días a una fecha y devuelve un nuevo Date.
export function sumarDias(fecha, dias) {
  const d = new Date(fecha);
  d.setDate(d.getDate() + dias);
  return d;
}
