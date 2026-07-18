FROM node:20-alpine AS base
RUN corepack enable

WORKDIR /app

COPY pnpm-workspace.yaml package.json ./
COPY packages ./packages
COPY apps/worker ./apps/worker

RUN pnpm install --frozen-lockfile --filter @prospectai/worker...

RUN pnpm --filter @prospectai/database generate
RUN pnpm --filter @prospectai/worker build

CMD ["node", "apps/worker/dist/index.js"]
