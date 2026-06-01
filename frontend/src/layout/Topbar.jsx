import { LogOut, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const ROL_LABEL = { admin: 'Administrador', vendedor: 'Vendedor', tecnico: 'Técnico' };

export function Topbar({ onAbrirMenu }) {
  const { usuario, logout } = useAuth();
  return (
    <header className="h-14 shrink-0 border-b border-line bg-surface/80 backdrop-blur flex items-center justify-between px-4 sm:px-6 gap-4">
      {/* Botón de menú: solo en móvil */}
      <button
        onClick={onAbrirMenu}
        className="text-muted hover:text-ink lg:hidden"
        aria-label="Abrir menú"
      >
        <Menu size={20} />
      </button>

      <div className="flex items-center gap-4 ml-auto">
        <div className="text-right leading-tight">
          <div className="text-sm text-ink">{usuario?.nombre}</div>
          <div className="label-tech">{ROL_LABEL[usuario?.rol] || usuario?.rol}</div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 text-sm text-muted hover:text-danger transition-colors"
          title="Cerrar sesión"
        >
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
}
