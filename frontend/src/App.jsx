import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { AppLayout } from './layout/AppLayout.jsx';
import Login from './pages/Login.jsx';
import Inicio from './pages/Inicio.jsx';
import Inventario from './pages/Inventario.jsx';
import Ventas from './pages/Ventas.jsx';
import NuevaVenta from './pages/NuevaVenta.jsx';
import Reparaciones from './pages/Reparaciones.jsx';
import NuevaReparacion from './pages/NuevaReparacion.jsx';
import DetalleReparacion from './pages/DetalleReparacion.jsx';
import Clientes from './pages/Clientes.jsx';
import FichaCliente from './pages/FichaCliente.jsx';
import Licencias from './pages/Licencias.jsx';
import Reportes from './pages/Reportes.jsx';
import ConsultaPublica from './pages/ConsultaPublica.jsx';
import Placeholder from './pages/Placeholder.jsx';

export default function App() {
  return (
    <Routes>
      {/* Públicas */}
      <Route path="/login" element={<Login />} />
      <Route path="/consulta" element={<ConsultaPublica />} />

      {/* Internas (requieren sesión) */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Inicio />} />
        <Route path="/inventario" element={<Inventario />} />
        <Route path="/ventas" element={<Ventas />} />
        <Route path="/ventas/nueva" element={<NuevaVenta />} />
        <Route path="/reparaciones" element={<Reparaciones />} />
        <Route path="/reparaciones/nueva" element={<NuevaReparacion />} />
        <Route path="/reparaciones/:id" element={<DetalleReparacion />} />
        <Route path="/clientes" element={<Clientes />} />
        <Route path="/clientes/:id" element={<FichaCliente />} />
        <Route path="/licencias" element={<Licencias />} />
        <Route path="/licencias/nueva" element={<Licencias />} />
        <Route path="/reportes" element={<Reportes />} />
        <Route
          path="/configuracion"
          element={
            <ProtectedRoute roles={['admin']}>
              <Placeholder titulo="Configuración" />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}
