import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // escucha en 0.0.0.0 para acceso por LAN (consulta pública / QR)
    port: 5173,
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
