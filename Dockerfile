# 1) Instalar dependencias
FROM oven/bun:1.2-alpine AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# 2) Compilar
FROM oven/bun:1.2-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN bun run build

# 3) Ejecutar solo lo necesario (salida "standalone" de Next)
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup -S alztest && adduser -S alztest -G alztest
COPY --from=builder --chown=alztest:alztest /app/.next/standalone ./
COPY --from=builder --chown=alztest:alztest /app/.next/static ./.next/static
COPY --from=builder --chown=alztest:alztest /app/public ./public
USER alztest

EXPOSE 3000
CMD ["node", "server.js"]
