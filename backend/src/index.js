import { crearApp } from './app.js';
import { env } from './config/env.js';
import { prisma } from './lib/prisma.js';

const app = crearApp();

const server = app.listen(env.port, '0.0.0.0', () => {
  console.log(`API Kairo's escuchando en http://0.0.0.0:${env.port}`);
});

async function apagar() {
  await prisma.$disconnect();
  server.close(() => process.exit(0));
}

process.on('SIGINT', apagar);
process.on('SIGTERM', apagar);
