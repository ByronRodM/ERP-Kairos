import { createContext, useContext, useEffect, useState } from 'react';
import { api, setToken, getToken } from '../lib/api.js';

const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  // Al montar, si hay token, recupera la sesión.
  useEffect(() => {
    async function init() {
      if (!getToken()) {
        setCargando(false);
        return;
      }
      try {
        const { usuario } = await api.get('/auth/me');
        setUsuario(usuario);
      } catch {
        setToken(null);
      } finally {
        setCargando(false);
      }
    }
    init();
  }, []);

  async function login(email, password) {
    const { token, usuario } = await api.post('/auth/login', { email, password });
    setToken(token);
    setUsuario(usuario);
    return usuario;
  }

  function logout() {
    setToken(null);
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, cargando, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
