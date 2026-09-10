# Use Node.js 20 LTS Alpine image for minimal attack surface and lightweight container
FROM node:20-alpine

# Set working directory inside container
WORKDIR /app

# Copy package manifests
COPY package*.json ./

# Install production dependencies
RUN npm ci --only=production

# Copy application source code
COPY src/ ./src/

# Expose backend service port
EXPOSE 5000

# Set environment defaults
ENV NODE_ENV=production \
    PORT=5000

# Start production server
CMD ["npm", "start"]
