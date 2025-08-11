# 🐳 Docker Configuration for Tetris Game

This folder contains all Docker-related configuration files for the Tetris multiplayer game.

## 📁 Files Overview

- **`Dockerfile`** - Production container with nginx
- **`Dockerfile.dev`** - Development container with hot-reload
- **`docker-compose.yml`** - Multi-service orchestration
- **`build.sh`** - Build script for production
- **`dev.sh`** - Development environment script

## 🚀 Quick Start

### Production Build & Run
```bash
# From the docker folder
docker-compose up --build -d

# Or from project root
cd docker && docker-compose up --build -d

# Access game at: http://localhost:3000
```

### Development Environment
```bash
# From the docker folder
docker-compose --profile dev up --build -d

# Access at: http://localhost:3001
```

## 🏗️ Container Architecture

### Production Container (`Dockerfile`)
- **Multi-stage build**: Node.js builder + Nginx production
- **Build process**: TypeScript compilation + asset copying
- **Optimizations**: GZIP, security headers, caching
- **Port**: 80 (mapped to 3000)

### Development Container (`Dockerfile.dev`)
- **Hot reload**: Volume mounting for live updates
- **Full dev dependencies**: All npm packages available
- **Port**: 3000 (mapped to 3001)

## 📊 Container Details

**Project Name**: `tetrattack`

| Service | Image Base | Port | Purpose |
|---------|------------|------|---------|
| **tetris-game** | nginx:alpine | 3000→80 | Production serving |
| **tetris-dev** | node:18-alpine | 3001→3000 | Development with hot-reload |

## 🔧 Build Features

### Automated Asset Handling
- TypeScript compilation with path aliases
- Static asset copying (HTML files)
- Source map generation
- Production optimization

### Nginx Configuration
- ES6 module support with correct MIME types
- Game loads directly at root URL
- GZIP compression enabled
- Security headers included
- Health check endpoint

## 🛠️ Management Commands

### Container Operations
```bash
# Stop all services
docker-compose down

# View logs
docker-compose logs tetris-game

# Container status
docker-compose ps

# Rebuild without cache
docker-compose build --no-cache
```

### Cleanup
```bash
# Remove containers and images
docker-compose down --rmi all

# System cleanup
docker system prune -f
```

## 🎮 Game Access URLs

- **Production**: `http://localhost:3000` - Optimized nginx-served game
- **Development**: `http://localhost:3001` - Development server with hot-reload

## 📝 Configuration Notes

The Docker setup automatically handles:
- ✅ Modern folder structure (`src/shared/`, `src/core/engine/`, etc.)
- ✅ TypeScript path aliases (`@shared/*`, `@engine/*`)
- ✅ Static asset copying during build
- ✅ ES6 module imports in browser
- ✅ p5.js integration with proper module loading

## 🚨 Troubleshooting

### Common Issues

1. **Port conflicts**: Change ports in `docker-compose.yml`
2. **Build failures**: Run `docker-compose build --no-cache`
3. **File not found**: Check that `context: ..` points to project root

### Debug Commands
```bash
# Access container shell
docker exec -it tetris-multiplayer sh

# View nginx config
docker exec tetris-multiplayer cat /etc/nginx/conf.d/default.conf

# Check served files
docker exec tetris-multiplayer ls -la /usr/share/nginx/html/
```

---

*All Docker configurations are optimized for the modernized project structure with proper asset handling and ES6 module support.* 🎯