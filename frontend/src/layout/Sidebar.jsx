import { NavLink } from 'react-router-dom';
import {
  LayoutGrid,
  Package,
  ShoppingCart,
  Wrench,
  Users,
  KeyRound,
  BarChart3,
  Settings,
  X,
} from 'lucide-react';
import { cn } from '../lib/cn.js';
import { Logo } from '../components/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';

// Navegación por módulo. `roles` undefined = visible para todos.
const MODULOS = [
  { to: '/', icon: LayoutGrid, label: 'Inicio', end: true },
  { to: '/inventario', icon: Package, label: 'Inventario' },
  { to: '/ventas', icon: ShoppingCart, label: 'Ventas' },
  { to: '/reparaciones', icon: Wrench, label: 'Reparaciones' },
  { to: '/clientes', icon: Users, label: 'Clientes' },
  { to: '/licencias', icon: KeyRound, label: 'Licencias' },
  { to: '/reportes', icon: BarChart3, label: 'Reportes' },
  { to: '/configuracion', icon: Settings, label: 'Configuración', roles: ['admin'] },
];

export function Sidebar({ abierto, onClose }) {
  const { usuario } = useAuth();
  const visibles = MODULOS.filter((m) => !m.roles || m.roles.includes(usuario?.rol));

  return (
    <>
      {/* Fondo oscuro en móvil cuando el panel está abierto */}
      {abierto && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}

      <aside
        className={cn(
          'bg-surface border-r border-line flex flex-col w-60 shrink-0',
          // Móvil: panel fijo deslizable; Escritorio: estático en el flujo.
          'fixed inset-y-0 left-0 z-40 transition-transform duration-200',
          'lg:static lg:translate-x-0',
          abierto ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="relative px-5 py-5 border-b border-line flex items-center justify-center">
          <Logo className="h-12" />
          {/* Cerrar: solo visible en móvil */}
          <button
            onClick={onClose}
            className="absolute right-4 text-muted hover:text-ink lg:hidden"
            aria-label="Cerrar menú"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {visibles.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2 text-sm transition-colors',
                  'border-l-2',
                  isActive
                    ? 'bg-elevated text-ink border-accent'
                    : 'text-muted border-transparent hover:text-ink hover:bg-elevated/50',
                )
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
