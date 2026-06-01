// Marca de la empresa. Usa el logo real (PNG 2:1, fondo transparente) en
// frontend/public/. La altura se controla con `className` (p. ej. "h-16").
// El contenedor decide la alineación (usar items-* en flex-col para no estirar).
export function Logo({ className = 'h-14' }) {
  return (
    <img
      src="/logo.png"
      alt="Multiservicios Kairo's"
      className={`w-auto max-w-full shrink-0 select-none ${className}`}
    />
  );
}
