// Une clases condicionalmente (filtra falsy). Pequeño helper sin dependencias.
export function cn(...clases) {
  return clases.filter(Boolean).join(' ');
}
