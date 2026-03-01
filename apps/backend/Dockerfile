FROM node:20-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json* ./
COPY apps/backend/package.json ./apps/backend/
COPY packages/config/package.json ./packages/config/
COPY packages/typescript-config/package.json ./packages/typescript-config/
RUN npm ci

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build --workspace=@sattva/config
RUN npm run build --workspace=@sattva/backend
# Ensure dist was produced (fail build early if not)
RUN test -f /app/apps/backend/dist/main.js || (echo "Build did not produce dist/main.js" && exit 1)

FROM base AS runner
ENV NODE_ENV=production
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nestjs
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
COPY --from=builder /app/packages/config ./packages/config
COPY --from=builder /app/apps/backend/package.json ./apps/backend/
COPY --from=builder /app/apps/backend/dist ./apps/backend/dist
USER nestjs
WORKDIR /app/apps/backend
EXPOSE 8000
ENV PORT=8000
CMD ["node", "dist/main.js"]
