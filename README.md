# Multiservicios Kairo's: Sistema de Gestión

Sistema de información integral (ERP con módulo CRM y tablero de indicadores) para **Multiservicios Kairo's**, tienda de venta y reparación de tecnología móvil ubicada en Agua Blanca, Jutiapa, Guatemala.

Centraliza en una sola plataforma el inventario, el punto de venta, las órdenes de reparación, los clientes y las licencias digitales, reemplazando los procesos informales (papel, memoria y WhatsApp) por un flujo de datos único e integrado.

## Características

- **Inventario** — productos por categoría, control de stock y alertas de stock mínimo.
- **Punto de venta** — registro de ventas con descuento automático de inventario y ticket imprimible.
- **Reparaciones** — órdenes con número único, tablero por estado, bitácora, refacciones (que descuentan inventario) y **código QR** para consulta del cliente.
- **Clientes (CRM)** — ficha con historial unificado de compras, reparaciones y licencias.
- **Licencias digitales** — catálogo de tipos y control de vencimientos con alertas.
- **Reportes** — ingresos, ventas por categoría, rotación de inventario y reparaciones por estado.
- **Consulta pública** — el cliente escanea el QR de su orden y ve el estado de su equipo sin iniciar sesión.
- **Panel de alertas** — stock bajo, equipos listos sin entregar, reparaciones atrasadas y licencias por vencer.

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React (Vite) + Tailwind CSS, servido con Nginx |
| Backend | Node.js + Express + Prisma ORM |
| Base de datos | PostgreSQL 16 |
| Orquestación | Docker Compose |

## Requisitos

- [Docker](https://www.docker.com/)
- [Git](https://git-scm.com/)

## Puesta en marcha

```bash
# 1. Clonar el repositorio
git clone https://github.com/ByronRodM/ERP-Kairos.git
cd ERP-Kairos

# 2. Crear el archivo de entorno a partir de la plantilla
cp .env.example .env          # En PowerShell: Copy-Item .env.example .env

# 3. Construir y levantar todo
docker compose up -d --build
```

Luego abrir en el navegador: **http://localhost:5173**

La primera vez tarda unos minutos (descarga imágenes y compila). El backend aplica las migraciones y carga los datos iniciales automáticamente al arrancar.

### Comandos útiles

```bash
docker compose ps             # Estado de los contenedores
docker compose stop           # Detener (conserva datos)
docker compose start          # Reanudar
docker compose down           # Eliminar contenedores (conserva los datos)
docker compose down -v        # Eliminar contenedores y BORRAR los datos
```

## Usuarios de acceso para demo

| Rol | Correo | Contraseña |
|-----|--------|-----------|
| Administrador | `admin@kairos.gt` | `admin123` |
| Vendedor | `vendedor@kairos.gt` | `vendedor123` |
| Técnico | `tecnico@kairos.gt` | `tecnico123` |

## Consulta pública por QR (red local)

Para que un cliente consulte el estado de su reparación escaneando el QR desde su teléfono, ambos deben estar en la misma red WiFi. Antes de usarlo, indicar la IP local del equipo en la variable `HOST_LAN_IP` del archivo `.env` y reiniciar el backend.

## Estructura

```
KAIROS/
├─ docker-compose.yml
├─ .env.example
├─ backend/      # API REST (Node + Express + Prisma)
└─ frontend/     # SPA (React + Vite + Tailwind)
```

---

Proyecto académico — Universidad Mariano Gálvez de Guatemala, Campus Jutiapa.
Curso de Administración de Tecnologías de Información.
