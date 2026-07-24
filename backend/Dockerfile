# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files and install production dependencies
COPY package*.json ./
RUN npm ci --only=production

# Stage 2: Production runtime
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3001

# Create non-root user
RUN addgroup -g 1001 -S nodeapp
RUN adduser -S nodeuser -u 1001

# Copy dependencies from builder
COPY --from=builder /app/node_modules ./node_modules

# Copy app source code
COPY --chown=nodeuser:nodeapp . .

USER nodeuser

EXPOSE 3001

CMD ["node", "index.js"]
