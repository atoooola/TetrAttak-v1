#!/bin/bash

# 🏗️ Production Build Script for Tetris Game
# This script builds and runs the production Docker container

echo "🐳 Building TetrAttack Production Container..."

# Navigate to docker directory if not already there
cd "$(dirname "$0")"

# Stop any existing containers
echo "🛑 Stopping existing containers..."
docker-compose down

# Build and start production container
echo "🚀 Building and starting production container..."
docker-compose up --build -d

# Wait for container to be ready
echo "⏳ Waiting for container to be ready..."
sleep 10

# Check container status
echo "📊 Container status:"
docker-compose ps

# Test if the service is responding
echo "🧪 Testing service..."
if curl -f http://localhost:3000 >/dev/null 2>&1; then
    echo "✅ Production container is running successfully!"
    echo "🎮 Access the game at: http://localhost:3000"
else
    echo "❌ Container is not responding. Check logs:"
    docker-compose logs tetris-game
    exit 1
fi

echo ""
echo "🔧 Useful commands:"
echo "  View logs:     docker-compose logs tetris-game"
echo "  Stop service:  docker-compose down"
echo "  Container shell: docker exec -it tetris-multiplayer sh"