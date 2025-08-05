# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Common Development Commands

### Building and Compilation
- `npm run build` - Compiles TypeScript source files and resolves path aliases
- `npx tsc` - Compiles TypeScript files to JavaScript in the `dist/` folder
- `npx tsc-alias` - Transforms relative path aliases after TypeScript compilation

### Testing
- `npm test` or `npx jest` - Runs all Jest tests
- `npx jest --verbose` - Runs tests with detailed output
- `npx jest --runInBand` - Runs tests serially (useful for debugging)

### Development Workflow
1. Make changes to TypeScript files in `src/`
2. Run `npm run build` to compile changes
3. Run `npm test` to ensure tests pass
4. Use VS Code debugger configurations for debugging tests or browser sessions

### Docker Commands
- `docker build -t tetris-game .` - Build production Docker image
- `docker run -p 3000:80 tetris-game` - Run production container on port 3000
- `docker-compose up` - Run production setup with docker-compose
- `docker-compose --profile dev up` - Run development setup with hot-reload
- `docker-compose down` - Stop and remove containers

## Project Architecture

### Core Architecture Pattern
This is a **TypeScript-based multiplayer Tetris game** using **p5.js in instance mode** for rendering. The architecture follows an **event-driven pattern** with these key components:

- **EventBus**: Central event system for decoupled communication between components
- **Game**: Orchestrator that manages multiple players, shared tetrimino queue, and game state
- **Player**: Individual player context with grid, tetrimino, input handling, and bot AI
- **TetriminoQueue**: Shared queue system providing tetrimino pieces to all players
- **Grid**: Game board logic for each player with line clearing and collision detection

### Key Design Patterns
- **Observer Pattern**: EventBus enables loose coupling between game components
- **Instance Mode**: p5.js is used in instance mode (not global) for better modularity
- **Multiplayer Architecture**: Supports 1-2 local human players + AI bot players
- **State Management**: Game state is centralized in the Game class with distributed player contexts

### Module Structure
```
src/
├── main.ts          # p5.js instance setup, menu/game screens, input handling
├── game.ts          # Game orchestrator, player management, event coordination
├── player.ts        # Individual player context and logic
├── eventBus.ts      # Central event system for inter-component communication
├── grid.ts          # Game board logic and rendering
├── tetrimino.ts     # Tetrimino piece logic and movement
├── tetriminoQueue.ts # Shared piece queue for all players
├── botPlayer.ts     # AI bot logic and decision making
├── bonusHandler.ts  # Attack/bonus system between players
└── constants.ts     # Game configuration and settings
```

### Path Aliases Configuration
The project uses TypeScript path mapping for clean imports:
- `src/*` → `src/*`
- `@tests/*` → `tests/*`
- `@components/*` → `src/components/*` (if used)
- `@services/*` → `src/services/*` (if used)
- `@models/*` → `src/models/*` (if used)
- `@utils/*` → `src/utils/*` (if used)

### Testing Setup
- **Framework**: Jest with TypeScript support via ts-jest
- **Environment**: jsdom for browser-like testing environment
- **Canvas Mocking**: jest-canvas-mock for p5.js canvas operations
- **Coverage**: Istanbul coverage reports generated in `coverage/` folder

### Build System
- **TypeScript**: Compiles ES2017 target with source maps
- **Module System**: ESNext modules for modern browser compatibility
- **Path Resolution**: tsc-alias resolves path aliases in compiled output
- **Output**: Compiled JavaScript goes to `dist/` folder

### Event System
The EventBus handles these key events:
- `cEventSwapGrid`: Swaps grids between players (attack mechanism)
- `cEventSendPlusTetrimino`: Sends special "+" piece to target player

### Multi-Player Features
- Supports 1-4 players (human + bot combinations)
- Shared tetrimino queue ensures fair piece distribution
- Attack system allows players to send penalties to opponents
- Score-based ranking system for determining attack targets

## Docker Deployment

### Container Architecture
- **Production**: Multi-stage build using Node.js for building and Nginx for serving
- **Development**: Node.js with http-server for hot development
- **Optimization**: Uses Alpine Linux for smaller image size
- **Security**: Includes security headers and health checks

### Files Created
- `Dockerfile` - Production multi-stage build
- `Dockerfile.dev` - Development container with hot-reload
- `docker-compose.yml` - Orchestration for both production and development
- `.dockerignore` - Excludes unnecessary files from Docker context

### Production Deployment
The production container serves the built application via Nginx on port 80, with proper MIME types for JavaScript modules and compression enabled.