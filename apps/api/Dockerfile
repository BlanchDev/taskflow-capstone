FROM node:24-bookworm-slim

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/package.json
COPY packages/database/package.json ./packages/database/package.json

RUN npm ci --omit=dev

COPY apps/api/tsconfig.json ./apps/api/tsconfig.json
COPY apps/api/src ./apps/api/src
COPY packages/database/tsconfig.json ./packages/database/tsconfig.json
COPY packages/database/src ./packages/database/src
COPY packages/database/migrations ./packages/database/migrations

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

USER node

EXPOSE 3000

CMD ["node", "--import", "tsx", "apps/api/src/server.ts"]