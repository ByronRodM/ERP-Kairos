import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Button } from '../components/Button.jsx';
import { Input } from '../components/Input.jsx';
import { Logo } from '../components/Logo.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.status === 401 ? 'Credenciales inválidas' : 'No se pudo iniciar sesión');
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-base">
      {/* Panel de marca */}
      <div className="hidden lg:flex flex-col items-start justify-between p-12 bg-surface border-r border-line">
        <Logo className="h-40" />
        <div>
          <h1 className="font-display text-4xl font-bold text-ink leading-tight">
            Servicio técnico y ventas,<br />
            <span className="text-accent">bajo control.</span>
          </h1>
          <p className="mt-4 text-muted max-w-sm">
            Inventario, reparaciones, clientes y licencias en un solo lugar.
          </p>
        </div>
        <div className="label-tech">Agua Blanca, Jutiapa · Guatemala</div>
      </div>

      {/* Formulario */}
      <div className="flex items-center justify-center p-6">
        <form onSubmit={onSubmit} className="w-full max-w-sm space-y-5">
          <div className="lg:hidden flex justify-center mb-10">
            <Logo className="h-28" />
          </div>
          <div>
            <h2 className="font-display text-2xl text-ink">Iniciar sesión</h2>
            <p className="text-sm text-muted mt-1">Ingresa con tu cuenta del sistema.</p>
          </div>

          <Input
            label="Correo"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="usuario@kairos.gt"
            required
            autoFocus
          />
          <Input
            label="Contraseña"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />

          {error && <p className="text-sm text-danger">{error}</p>}

          <Button type="submit" loading={cargando} className="w-full">
            Entrar
          </Button>
        </form>
      </div>
    </div>
  );
}
