# Production-ready Dockerfile for Subscription Coupon Management System
# Multi-stage build for minimal image size

FROM node:18-alpine AS builder
WORKDIR /app

# Install build dependencies
RUN apk add --no-cache python3 make g++

# Copy package files
COPY package.json ./
RUN npm install --production

FROM node:18-alpine
WORKDIR /app

# Install runtime dependencies
RUN apk add --no-cache \
    mysql-client \
    bash \
    curl \
    nginx \
    && rm -rf /var/cache/apk/*

# Create non-root user
RUN addgroup -g 1001 -S nodejs \
    && adduser -S nodejs -u 1001

# Copy node modules from builder
COPY --from=builder /app/node_modules ./node_modules

# Copy application files
COPY --chown=nodejs:nodejs server.js ./
COPY --chown=nodejs:nodejs init-database.sql ./
COPY --chown=nodejs:nodejs test-data.sql ./
COPY --chown=nodejs:nodejs package.json ./

# Copy frontend files
COPY --chown=nodejs:nodejs qr-scanner.html /usr/share/nginx/html/
COPY --chown=nodejs:nodejs subscription-app.jsx /usr/share/nginx/html/
COPY --chown=nodejs:nodejs coupon-validator-with-camera.jsx /usr/share/nginx/html/

# Copy nginx config
COPY nginx.conf /etc/nginx/nginx.conf

# Copy and set permissions for entrypoint
COPY docker-entrypoint.sh /app/
RUN chmod +x /app/docker-entrypoint.sh

# Create log directory
RUN mkdir -p /app/logs && chown -R nodejs:nodejs /app/logs

# Expose ports
EXPOSE 80 3001

# Set environment variables
ENV NODE_ENV=production \
    DB_HOST=mysql \
    DB_USER=root \
    DB_NAME=subscription_system

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:3001/health || exit 1

# Don't run as root
USER nodejs

# Start application
ENTRYPOINT ["/app/docker-entrypoint.sh"]
