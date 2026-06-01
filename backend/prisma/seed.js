import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const hash = (p) => bcrypt.hashSync(p, 10);

async function main() {
  // --- Configuración del sistema ---
  const configuracion = [
    { clave: 'nombre_empresa', valor: "Multiservicios Kairo's" },
    { clave: 'direccion', valor: 'Agua Blanca, Jutiapa, Guatemala' },
    { clave: 'telefono', valor: '' },
    { clave: 'moneda', valor: 'GTQ' },
    { clave: 'dias_reparacion_estancada', valor: '3' },
    { clave: 'dias_alerta_licencia', valor: '7' },
  ];
  for (const c of configuracion) {
    await prisma.configuracion.upsert({
      where: { clave: c.clave },
      update: { valor: c.valor },
      create: c,
    });
  }

  // --- Categorías de producto (solo productos físicos; las licencias
  //     digitales se gestionan en su propio módulo, no en inventario) ---
  const categorias = ['Teléfonos', 'Accesorios', 'Herramientas'];
  for (const nombre of categorias) {
    await prisma.categoria.upsert({ where: { nombre }, update: {}, create: { nombre } });
  }

  // --- Usuarios (uno por rol) ---
  const usuarios = [
    { nombre: 'Administrador', email: 'admin@kairos.gt', rol: 'admin', password: 'admin123' },
    { nombre: 'Vendedor Demo', email: 'vendedor@kairos.gt', rol: 'vendedor', password: 'vendedor123' },
    { nombre: 'Técnico Demo', email: 'tecnico@kairos.gt', rol: 'tecnico', password: 'tecnico123' },
  ];
  for (const u of usuarios) {
    await prisma.usuario.upsert({
      where: { email: u.email },
      update: { nombre: u.nombre, rol: u.rol, activo: true },
      create: { nombre: u.nombre, email: u.email, rol: u.rol, passwordHash: hash(u.password) },
    });
  }

  // --- Tipos de licencia digital ---
  const tipos = [
    { nombre: 'Antivirus (1 año)', descripcion: 'Licencia anual de antivirus', duracionDias: 365, precio: 150 },
    { nombre: 'Microsoft Office 365 (1 año)', descripcion: 'Suscripción anual', duracionDias: 365, precio: 500 },
    { nombre: 'Herramienta de desbloqueo (30 días)', descripcion: 'Acceso mensual a herramienta', duracionDias: 30, precio: 200 },
  ];
  for (const t of tipos) {
    const existe = await prisma.tipoLicencia.findFirst({ where: { nombre: t.nombre } });
    if (!existe) await prisma.tipoLicencia.create({ data: t });
  }

  console.log('Seed completado: configuración, categorías, usuarios y tipos de licencia.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
