FROM node:20-bookworm-slim

WORKDIR /app

# Instalar dependencias (incluye prisma para migraciones en el arranque)
COPY package.json package-lock.json* ./
RUN npm install

# Generar el cliente de Prisma
COPY prisma ./prisma
RUN npx prisma generate

# Código de la aplicación
COPY src ./src

EXPOSE 4000

# Aplica migraciones pendientes y arranca la API.
CMD ["sh", "-c", "npx prisma migrate deploy && node src/index.js"]
