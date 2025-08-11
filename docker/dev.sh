#!/bin/bash

# 🛠️ Development Environment Script for Tetris Game
# This script sets up the development Docker environment with hot-reload

echo "🐳 Starting TetrAttack Development Environment..."

# Navigate to docker directory if not already there
cd "$(dirname "$0")"

# Stop any existing containers
echo "🛑 Stopping existing containers..."
docker-compose down

# Build and start development container
echo "🚀 Building and starting development container..."
docker-compose --profile dev up --build -d

# Wait for container to be ready
echo "⏳ Waiting for development server to be ready..."
sleep 15

# Check container status
echo "📊 Container status:"
docker-compose ps

# Test if the service is responding
echo "🧪 Testing development service..."
if curl -f http://localhost:3001 >/dev/null 2>&1; then
    echo "✅ Development container is running successfully!"
    echo "🎮 Access the game at: http://localhost:3001"
    echo "🔄 Hot-reload is enabled - edit files and see changes instantly!"
else
    echo "❌ Development container is not responding. Check logs:"
    docker-compose logs tetris-dev
    exit 1
fi

echo ""
echo "🔧 Useful commands:"
echo "  View logs:      docker-compose logs tetris-dev"
echo "  Stop service:   docker-compose down"
echo "  Container shell: docker exec -it tetris-dev sh"
echo "  Follow logs:    docker-compose logs -f tetris-dev"