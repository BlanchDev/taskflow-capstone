
FROM node:26-bookworm-slim

# Package manager
RUN npm install -g npm@12.2.3

WORKDIR /app

# Workspace manifests
COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json
COPY packages/database/package.json ./packages/database/package.json
COPY packages/shared/package.json ./packages/shared/package.json

# Backend production dependencies
RUN npm ci --omit=dev \
    --workspace=@taskflow/api \
    --workspace=@taskflow/database \
    --include-workspace-root=false

# API source
COPY apps/api/tsconfig.json ./apps/api/tsconfig.json
COPY apps/api/src ./apps/api/src

# Database source
COPY packages/database/tsconfig.json ./packages/database/tsconfig.json
COPY packages/database/src ./packages/database/src
COPY packages/database/migrations ./packages/database/migrations

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

USER node

EXPOSE 3000

CMD ["node", "--import", "tsx", "apps/api/src/server.ts"]
