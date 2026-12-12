# Stage 1: install exactly the packages listed in package-lock.json.
FROM node:24-slim AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# Stage 2: build the app. output: "standalone" collects just the files it needs to run in .next/standalone.
FROM node:24-slim AS builder
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Stage 3: the image that runs. It gets the built app only: no source code, no build tools, no secrets.
FROM node:24-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
# Run as the ordinary "node" user that the image provides, not as the all-powerful root user.
USER node
EXPOSE 3000
CMD ["node", "server.js"]