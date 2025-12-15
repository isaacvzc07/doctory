FROM node:22-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install ALL dependencies (need tsx for TypeScript)
RUN npm ci

# Copy application files
COPY server ./server
COPY shared ./shared
COPY tsconfig.json ./

# Expose port
EXPOSE 3001

# Set environment
ENV PORT=3001
ENV NODE_ENV=production

# Start the server
CMD ["npx", "tsx", "server/index.ts"]




