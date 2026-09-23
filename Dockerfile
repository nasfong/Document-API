# syntax=docker/dockerfile:1

# React Router 8 refuses Node < 22.22 (see CLAUDE.md).
ARG NODE_VERSION=22.22-alpine

# ---- deps: full install, needed to build ----------------------------------
FROM node:${NODE_VERSION} AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---- build: compile MDX + client/server bundles ---------------------------
FROM node:${NODE_VERSION} AS build
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---- prod-deps: runtime dependencies only ---------------------------------
FROM node:${NODE_VERSION} AS prod-deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# ---- runner ---------------------------------------------------------------
FROM node:${NODE_VERSION} AS runner
WORKDIR /app

ENV NODE_ENV=production \
    PORT=3000

# dumb-init reaps zombies and forwards SIGTERM so the server shuts down cleanly.
RUN apk add --no-cache dumb-init

COPY --chown=node:node package.json ./
COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules
# Content is bundled at build time (import.meta.glob eager) — ./build is all
# the runtime needs; no content/ or app/ sources are copied.
COPY --from=build --chown=node:node /app/build ./build

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "./node_modules/.bin/react-router-serve", "./build/server/index.js"]
