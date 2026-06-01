FROM node:20-bookworm-slim

# Prisma requiere OpenSSL para su motor de consultas (no incluido en la imagen slim).
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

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

# Aplica migraciones, siembra catálogos/usuarios (idempotente) y arranca la API.
CMD ["sh", "-c", "npx prisma migrate deploy && node prisma/seed.js && node src/index.js"]
