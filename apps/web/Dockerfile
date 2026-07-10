# syntax=docker/dockerfile:1
FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@9 --activate
WORKDIR /workspace

FROM base AS deps
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY apps/web/package.json apps/web/package.json
RUN pnpm install --frozen-lockfile

FROM deps AS build
ARG NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
COPY apps/web apps/web
RUN pnpm --filter @taskflow/web build

FROM base AS runner
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /workspace/apps/web/public ./public
COPY --from=build /workspace/apps/web/.next ./.next
COPY --from=build /workspace/apps/web/node_modules ./node_modules
COPY --from=build /workspace/apps/web/package.json ./package.json
EXPOSE 3000
CMD ["node_modules/.bin/next", "start", "-p", "3000"]
