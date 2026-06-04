import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Carga backend/.env por ruta absoluta, sin depender del directorio de trabajo.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  port: parseInt(process.env.BACKEND_PORT || '4000', 10),
  jwtSecret: process.env.JWT_SECRET || 'dev_secret_cambiar',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  hostLanIp: process.env.HOST_LAN_IP || 'localhost',
  publicPort: process.env.PUBLIC_PORT || '5173',
  // URL base pública completa (ej. https://kairos.trycloudflare.com) para el QR.
  // Si se define, tiene prioridad sobre HOST_LAN_IP/PUBLIC_PORT. Sin barra final.
  publicBaseUrl: (process.env.PUBLIC_BASE_URL || '').replace(/\/+$/, ''),
  nodeEnv: process.env.NODE_ENV || 'development',
};
