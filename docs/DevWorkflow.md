# 🚀 Development Workflow Guide

Comprehensive guide for developing, building, testing, and deploying the TetrAttack multiplayer Tetris game.

## 📋 Table of Contents

- [Quick Start](#quick-start)
- [Package Management](#package-management)  
- [Build Process](#build-process)
- [Development Server](#development-server)
- [Testing](#testing)
- [Debugging](#debugging)
- [Docker Deployment](#docker-deployment)
- [Module Management](#module-management)
- [Troubleshooting](#troubleshooting)
- [Project Structure](#project-structure)
- [Resources & Tools](#resources--tools)

---

## 🏁 Quick Start

### Using pnpm (Recommended)

```bash
# 1. Install pnpm globally (if not already installed)
npm install -g pnpm

# 2. Clone and setup
git clone <repository>
cd Tetris-GPT
pnpm install

# 3. Verify everything works
pnpm build    # Should succeed with TypeScript compilation
pnpm test     # Should show comprehensive test results

# 4. Start developing
pnpm dev      # Launch development server at http://localhost:3000
```

### Using npm (Traditional)

```bash
# 1. Clone and setup
git clone <repository>
cd Tetris-GPT
npm install

# 2. Verify everything works  
npm run build    # Should succeed with "tsc-alias completed"
npm test         # Should show test results

# 3. Start developing
npm run dev      # Launch development server
```

---

## 📦 Package Management

### pnpm vs npm Commands

| Task | pnpm (Recommended) | npm (Traditional) |
|------|-------------------|-------------------|
| Install dependencies | `pnpm install` | `npm install` |
| Add package | `pnpm add react-query` | `npm install react-query` |
| Add dev dependency | `pnpm add -D @types/node` | `npm install -D @types/node` |
| Remove package | `pnpm remove react-query` | `npm uninstall react-query` |
| Run script | `pnpm dev` | `npm run dev` |
| Run script (shorthand) | `pnpm build` | `npm run build` |

### Migration from npm to pnpm

```bash
# Step 1: Install pnpm
npm install -g pnpm

# Step 2: Remove npm artifacts  
rm -rf node_modules package-lock.json

# Step 3: Install with pnpm
pnpm install

# Step 4: Verify everything works
pnpm build && pnpm test
```

**⚠️ Important**: Never update dependencies directly in package.json. Always use `pnpm add` or `npm install`.

---

## 🔨 Build Process

### Development Build

```bash
# Using pnpm (recommended)
pnpm build

# Using npm
npm run build
```

**Build Pipeline:**
1. **TypeScript compilation** (`npx tsc`) - Compiles .ts files to .js
2. **Path alias resolution** (`npx tsc-alias`) - Resolves @shared, @engine imports
3. **Asset copying** (`npm run copy-assets`) - Copies static assets to dist/

### Clean Build

```bash
# Using pnpm (recommended)  
pnpm clean

# Using npm
npm run clean

# Manual clean build
rm -rf dist && pnpm build
```

Removes the `dist` folder for a fresh build without cached artifacts.

---

## 🖥️ Development Server

### Local Development Server

```bash
# Using pnpm (recommended)
pnpm dev

# Using npm  
npm run dev
```

- **URL**: `http://localhost:3000`
- **Features**: CORS enabled, hot reload, development optimizations
- **Access Game**: Navigate to `/frontend/web/` path

### Alternative Development Servers

```bash
# Live Server (install globally)
npm install -g live-server
live-server public/

# Or using pnpm
pnpm dlx live-server public/

# Serve package
npx serve public/
pnpm dlx serve public/
```

### Production Server

```bash
# Using pnpm
pnpm serve

# Using npm
npm run serve
```

- **URL**: `http://localhost:8081`  
- **Features**: Production optimizations, Nginx-like serving

---

# Moving static assets to build folder
If you are using a bundler like Webpack, configure it to copy index.html and other assets from public to dist during the build process.
webpack.config.js (example):

```javascript
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');

module.exports = {
    entry: './src/index.ts',
    module: {
        rules: [
            {
                test: /\.ts$/,
                use: 'ts-loader',
                exclude: /node_modules/,
            },
        ],
    },
    resolve: {
        extensions: ['.ts', '.js'],
    },
    output: {
        filename: 'bundle.js',
        path: path.resolve(__dirname, 'dist'),
    },
    plugins: [
        new HtmlWebpackPlugin({
            template: './public/index.html',
        }),
        new CopyWebpackPlugin({
            patterns: [
                { from: 'public/styles.css', to: 'styles.css' },
                { from: 'public/script.js', to: 'script.js' },
            ],
        }),
    ],
}; 
``` 

Build and serve your project:
Run the build command for your bundler to compile TypeScript and copy static assets to dist.
package.json (scripts):

```javascript
"scripts": {
    "build": "webpack --mode production",
    "start": "webpack serve --open"
}
```


## 🧪 Testing

### Running Tests

```bash
# Run all tests
pnpm test                    # or npm test
pnpm exec jest --verbose     # or npx jest --verbose

# Run specific test file
pnpm exec jest player.test.ts
pnpm exec jest tests/core/engine/game.test.ts

# Run tests matching pattern
pnpm test -- --testNamePattern="Player"
pnpm test -- --testNamePattern="EventBus"

# Watch mode (re-run on file changes)
pnpm test -- --watch

# Coverage report
pnpm test -- --coverage
```

### Test Organization

- **Total Tests**: 383+ comprehensive tests covering all game logic
- **Structure**: Tests mirror source structure (`tests/core/engine/`, `tests/shared/`)
- **Framework**: Jest with jsdom environment for browser simulation
- **Mocking**: Canvas operations mocked with `jest-canvas-mock`

---

## 🐛 Debugging

### VS Code Debug Configuration

Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Jest Tests",
      "type": "node",
      "request": "launch",
      "program": "${workspaceRoot}/node_modules/jest/bin/jest.js",
      "args": [
        "--runInBand",
        "-c", 
        "${workspaceFolder}/jest.config.js",
        "--verbose",
        "-i",
        "--no-cache"
      ],
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen"
    }
  ]
}
```

### Browser Debugging

Live Server sets up debug on port 9222. Run Edge/Chrome in debug mode and attach debugger through launch.json.

### Debugging Commands

```bash
# Clear TypeScript cache
npx tsc --build --clean

# Clear Jest cache  
npx jest --clearCache

# Verbose test output
pnpm test -- --verbose
```

---

## 🐳 Docker Deployment

### Production Deployment

```bash
# Build and start production container
docker-compose up --build -d

# Access the game
http://localhost:3000
# (Automatically redirects to http://localhost:3000/frontend/web/)
```

### Production Container Features:
- **Base**: Node.js 18 Alpine (builder) + Nginx Alpine (production)
- **Multi-stage build**: Optimized for production serving
- **Port**: 80 (mapped to 3000 on host)
- **Features**: GZIP compression, security headers, health checks

### Files Created
- `Dockerfile` - Production multi-stage build
- `Dockerfile.dev` - Development container with hot-reload
- `docker-compose.yml` - Orchestration for both production and development
- `.dockerignore` - Excludes unnecessary files from Docker context

### Production Deployment
The production container serves the built application via Nginx on port 80, with proper MIME types for JavaScript modules and compression enabled.

your-project/
├── src/
│   ├── components/
│   │   ├── Component1.ts
│   │   ├── Component2.ts
│   ├── services/
│   │   ├── Service1.ts
│   │   ├── Service2.ts
│   ├── models/
│   │   ├── Model1.ts
│   │   ├── Model2.ts
│   ├── utils/
│   │   ├── Utility1.ts
│   │   ├── Utility2.ts
│   ├── index.ts
│   └── app.ts
├── public/
│   ├── index.html
│   ├── styles.css
│   ├── script.js
├── tests/
│   ├── component-tests/
│   │   ├── Component1.test.ts
│   │   ├── Component2.test.ts
│   ├── service-tests/
│   │   ├── Service1.test.ts
│   │   ├── Service2.test.ts
├── dist/
├── node_modules/
├── .vscode/
│   ├── settings.json
│   ├── launch.json
│   ├── tasks.json
├── .gitignore
├── package.json
├── tsconfig.json
├── tsconfig.build.json
├── jest.config.js
└── README.md

**src** Contains your TypeScript source files.
**public** Contains your static files that are directly served to the client, including index.html. This **directory** may also include other static assets like CSS files, images, and client-side JavaScript files.
**dist** Contains the compiled output files (JavaScript, bundled assets, etc.) after the build process.
**node_modules** Contains the project dependencies.
**.vscode** Contains VS Code configuration files.
**.gitignore** Specifies files and directories to be ignored by Git.
**package.json** Contains metadata about the project, including dependencies and scripts.
**tsconfig.json** TypeScript configuration file.
**README.md**

### Development Deployment  

```bash
# Start development container with hot reload
docker-compose --profile dev up --build -d

# Access development server
http://localhost:3001
```

**Development Container Features:**
- **Base**: Node.js 18 Alpine  
- **Hot reload**: Volume mounting for live code changes
- **Port**: 3000 (mapped to 3001 on host)
- **Command**: `npm run dev`

### Container Management

```bash
# Container status
docker-compose ps

# View logs
docker-compose logs tetris-game
docker-compose logs -f tetris-game          # Follow logs in real-time

# Stop containers
docker-compose down                         # Stop containers
docker-compose down -v                      # Stop and remove volumes

# Health monitoring
docker inspect tetris-multiplayer --format='{{range .State.Health.Log}}{{.Output}}{{end}}'
docker stats tetris-multiplayer            # Resource usage
docker exec tetris-multiplayer ps aux      # Container processes

# Container shell access
docker exec -it tetris-multiplayer sh

# View container configuration
docker exec tetris-multiplayer cat /etc/nginx/conf.d/default.conf
docker exec tetris-multiplayer ls -la /usr/share/nginx/html/frontend/web/
```

### Manual Container Operations

```bash
# Build production image manually
docker build -t tetris-game .

# Run production container manually
docker run -p 3000:80 --name tetris-multiplayer tetris-game

# Build development image manually  
docker build -f Dockerfile.dev -t tetris-game-dev .

# Run development container manually
docker run -p 3001:3000 -v "$(pwd):/app" -v /app/node_modules --name tetris-dev tetris-game-dev
```
---

## 🔄 Module Management

### Reinstall Dependencies

```bash
# Using pnpm (recommended)
rm pnpm-lock.yaml
rm -rf node_modules
pnpm install

# Using npm
rm package-lock.json  
rm -rf node_modules
npm install

# Using yarn  
rm yarn.lock
rm -rf node_modules
yarn install
```

### Path Transformations

The project uses `tsc-alias` to transform TypeScript path aliases in compiled JavaScript:

1. **Configure paths** in `tsconfig.json`
2. **Run TypeScript compilation** (`tsc`)  
3. **Transform aliases** (`tsc-alias`)

```typescript
// TypeScript source (with path aliases)
import { Game } from '@engine/game';
import { constants } from '@shared/constants'; 
import { helpers } from '@utils/helpers';

// Compiled JavaScript (with resolved paths)
import { Game } from '../core/engine/game.js';
import { constants } from '../shared/constants.js';
import { helpers } from '../utils/helpers.js';
```

---

## 🔍 Troubleshooting

### Build Issues

```bash
# Clear TypeScript cache
npx tsc --build --clean

# Clean build
rm -rf dist
pnpm build

# Reinstall dependencies
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Test Issues

```bash
# Clear Jest cache
npx jest --clearCache

# Run tests with verbose output
pnpm test -- --verbose

# Run specific failing test
pnpm test tests/core/engine/player.test.ts
```

### Import Path Issues

All imports should use TypeScript path aliases:
- `@shared/*` → `src/shared/*`
- `@engine/*` → `src/core/engine/*` 
- `@frontend/*` → `src/frontend/*`
- `@backend/*` → `src/backend/*`
- `@utils/*` → `src/utils/*`

### Docker Issues

```bash
# Remove all containers and rebuild
docker-compose down -v
docker system prune -f
docker-compose up --build -d

# Check container health
docker-compose ps
docker-compose logs tetris-game

# Debug container filesystem
docker exec -it tetris-multiplayer sh
ls -la /usr/share/nginx/html/
```

---

## 🗂️ Project Structure

```
📦 Tetris-GPT/
├── 🎯 src/                      # Source code
│   ├── core/engine/             # Game engine components
│   │   ├── game.ts              # Main game orchestrator
│   │   ├── player.ts            # Player management  
│   │   ├── grid.ts              # Game board logic
│   │   ├── eventBus.ts          # Event system
│   │   ├── tetrimino.ts         # Tetrimino shapes/logic
│   │   ├── tetriminoQueue.ts    # Shared piece queue
│   │   └── botPlayer.ts         # AI bot logic
│   ├── shared/                  # Cross-platform utilities
│   │   ├── types.ts             # TypeScript interfaces
│   │   ├── constants.ts         # Game constants
│   │   └── validation.ts        # Data validation schemas
│   ├── frontend/web/            # Web frontend specific
│   │   └── main.ts              # Entry point
│   └── utils/                   # Pure utility functions
│       └── helpers.ts           # Helper functions
├── 🧪 tests/                    # Test files (mirrors src structure)
├── 📦 dist/                     # Build output (generated)
├── 🐳 docker/                   # Docker configuration  
├── 📋 docs/                     # Additional documentation
└── ⚙️ Configuration files        # package.json, tsconfig.json, etc.
```

### Key Architecture Patterns

- **Event-Driven Architecture**: Central EventBus for decoupled communication
- **TypeScript Path Aliases**: Clean imports using @ prefixes
- **Instance Mode p5.js**: Modular canvas rendering without global namespace pollution
- **Monorepo Structure**: Organized by functionality (core, shared, frontend)

---

## ⌨️ Keyboard Shortcuts

### VS Code Productivity
- **Cross-file search**: `Ctrl + Shift + F`
- **JSDoc annotation**: `Ctrl + Alt + D` (twice)  
- **Prettier format**: `Ctrl + Alt + P`
- **Command palette**: `Ctrl + Shift + P`

### Available Scripts

Check `package.json` for these scripts:

```json
{
  "scripts": {
    "build": "npx tsc && npx tsc-alias && npm run copy-assets",
    "dev": "npm run build && npx http-server dist/src -p 3000 -c-1 --cors", 
    "test": "jest",
    "clean": "node -e \"require('fs').rmSync('dist', {recursive:true, force:true})\"",
    "serve": "npx http-server dist/src -p 8081 -c-1 --cors -o -d false",
    "copy-assets": "node scripts/copy-assets.js",
    "version:patch": "npm version patch",
    "version:minor": "npm version minor",
    "version:major": "npm version major", 
    "version:beta": "npm version prerelease --preid=beta",
    "version:alpha": "npm version prerelease --preid=alpha"
  }
}
```

---

## 📚 Resources & Tools

### Documentation References
- [Markdown Cheat Sheet](https://www.markdownguide.org/cheat-sheet)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Jest Documentation](https://jestjs.io/docs/getting-started)

### Testing Resources  
- [Jest with TypeScript Guide](https://medium.com/swlh/jest-with-typescript-446ea996cc68)
- [VS Code Jest Debugging](https://www.basefactor.com/using-visual-studio-code-to-debug-jest-based-unit-tests)

### P5.js Resources
- [p5.js & TypeScript Example](https://codesandbox.io/s/p5js-with-typescript-8rgs6?file=/src/app.ts:0-6)
- [p5.js, TypeScript & Webpack Guide](https://dev.to/tendonnman/how-to-use-p5js-with-typescript-and-webpack-57ae)

### Game Access URLs
- **Development**: `http://localhost:3000/frontend/web/`
- **Production**: `http://localhost:8081/frontend/web/` 
- **Docker Production**: `http://localhost:3000/frontend/web/`
- **Docker Development**: `http://localhost:3001/frontend/web/`

---

## 🚨 Important Notes

- **Always use p5.js instance mode**, never global mode
- **Run tests before committing changes** 
- **Use TypeScript strict mode** for type safety
- **Follow existing code style and patterns**
- **Update documentation when adding new features**
- **Use pnpm for better performance** and disk efficiency
- **Never update dependencies directly in package.json** - always use package manager commands

---

*This development workflow guide is maintained alongside the codebase. Please keep it updated as the project evolves.*