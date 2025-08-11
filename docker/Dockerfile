# Use Node.js LTS version as base image
FROM node:18-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files first for better Docker layer caching
COPY package*.json ./

# Install ALL dependencies first (needed for build)
RUN npm install

# Copy source code
COPY . .

# Build the TypeScript application
RUN npm run build

# Clean up dev dependencies after build
RUN npm prune --omit=dev

# Production stage - use nginx to serve static files
FROM nginx:alpine AS production

# Copy built application from builder stage  
COPY --from=builder /app/dist/src /usr/share/nginx/html

# Create root index.html that properly imports the game
RUN printf '<!DOCTYPE html>\n<html lang="fr">\n<head>\n    <meta charset="UTF-8">\n    <title>Tetris Multijoueur racine2</title>\n    <script src="https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.4.0/p5.js"></script>\n    <script type="module">\n        import { sketch } from "./frontend/web/main.js";\n        new p5(sketch);\n    </script>\n</head>\n<body>\n</body>\n</html>' > /usr/share/nginx/html/index.html

# Create custom nginx configuration for SPA
RUN echo 'server { \
    listen 80; \
    server_name localhost; \
    root /usr/share/nginx/html; \
    index index.html; \
    \
    # Handle p5.js module imports \
    location ~* \\.js$ { \
        add_header Content-Type application/javascript; \
        expires 1y; \
        add_header Cache-Control "public, immutable"; \
    } \
    \
    # Handle TypeScript source maps \
    location ~* \\.js\\.map$ { \
        add_header Content-Type application/json; \
    } \
    \
    # Main route \
    location / { \
        try_files $uri $uri/ /index.html; \
    } \
    \
    # Security headers \
    add_header X-Frame-Options "SAMEORIGIN" always; \
    add_header X-Content-Type-Options "nosniff" always; \
    add_header X-XSS-Protection "1; mode=block" always; \
    \
    # GZIP compression \
    gzip on; \
    gzip_vary on; \
    gzip_min_length 1024; \
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json; \
}' > /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost/ || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]