# 🐳 Docker Quick Start

Docker files have been organized in the `/docker` folder for better project structure.

## 🚀 Quick Commands

### **Production Deployment**
```bash
cd docker
docker-compose up --build -d
```
**Access**: `http://localhost:3000`

### **Development Environment**  
```bash
cd docker
docker-compose --profile dev up --build -d
```
**Access**: `http://localhost:3001`

### **Helper Scripts**
```bash
# Production build with testing
./docker/build.sh

# Development environment
./docker/dev.sh
```

## 📁 Docker Configuration

All Docker-related files are in the `/docker` folder:

- **`Dockerfile`** - Production nginx container
- **`Dockerfile.dev`** - Development container with hot-reload
- **`docker-compose.yml`** - Multi-service orchestration
- **`README.md`** - Detailed Docker documentation
- **`build.sh`** & **`dev.sh`** - Helper scripts

## 📋 Container Details

| Service | URL | Description |
|---------|-----|-------------|
| **Production** | `http://localhost:3000` | Nginx-optimized game |
| **Development** | `http://localhost:3001` | Hot-reload dev server |

## 🔧 Management

```bash
cd docker

# Stop containers
docker-compose down

# View logs  
docker-compose logs tetris-game

# Container status
docker-compose ps
```

---

👉 **See `/docker/README.md` for complete documentation and troubleshooting.**