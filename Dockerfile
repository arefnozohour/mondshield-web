# MondShield Web — Next.js 15 standalone on Node 20 (Linux).

# ---- deps ----
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# npm install (not `npm ci`): the lock is generated on Windows and doesn't carry the Linux-musl
# native bindings (@tailwindcss/oxide / lightningcss) + their @emnapi deps that this Alpine build
# needs, so the strict `npm ci` sync check fails. `npm install` resolves the correct platform deps.
RUN npm install --no-audit --no-fund

# ---- build ----
FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# NEXT_PUBLIC_* is inlined into the client bundle at build time. The browser calls the API
# directly, so this must be the URL the *browser* can reach the backend at (your server's public
# address), NOT an internal docker hostname. Passed as a build arg from compose.
ARG NEXT_PUBLIC_API_BASE_URL
ENV NEXT_PUBLIC_API_BASE_URL=${NEXT_PUBLIC_API_BASE_URL}
RUN npm run build

# ---- runtime ----
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
# Standalone output: a minimal server + only the deps it actually uses.
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
