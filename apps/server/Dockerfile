FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/server/package.json apps/server/
COPY apps/server/prisma apps/server/prisma

RUN npm ci --workspace=@reqo/shared --workspace=@reqo/server --include-workspace-root

COPY packages/shared packages/shared
COPY apps/server apps/server

RUN npx --workspace=@reqo/server prisma generate
RUN npm run build --workspace=@reqo/shared && npm run build --workspace=@reqo/server

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder /app/packages/shared/package.json ./packages/shared/
COPY --from=builder /app/apps/server/dist ./apps/server/dist
COPY --from=builder /app/apps/server/package.json ./apps/server/
COPY --from=builder /app/apps/server/prisma ./apps/server/prisma

EXPOSE 3001
CMD ["node", "apps/server/dist/index.js"]
