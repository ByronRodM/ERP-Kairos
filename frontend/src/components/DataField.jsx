// Campo de "ficha técnica": etiqueta mono arriba, valor abajo.
export function DataField({ label, value, mono = false, children }) {
  return (
    <div>
      <div className="label-tech mb-1">{label}</div>
      <div className={mono ? 'font-mono text-ink' : 'text-ink'}>{children ?? value ?? '—'}</div>
    </div>
  );
}
