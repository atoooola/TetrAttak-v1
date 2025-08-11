# 🛠️ Development Guide

This document contains detailed setup instructions and development workflows for TetrAttack contributors.

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Git
- VS Code (recommended)

## 🔧 Development Environment Setup

### VS Code Extensions (Recommended)

Install these extensions for the best development experience:

- [GitLens — Git supercharged](https://marketplace.visualstudio.com/items?itemName=eamodio.gitlens)
- [Prettier - Code formatter](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)
- [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)
- [GitHub Copilot](https://github.com/features/copilot)
- [JavaScript Booster](https://marketplace.visualstudio.com/items?itemName=sburg.vscode-javascript-booster)
- [Document This](https://marketplace.visualstudio.com/items?itemName=oouo-diogo-perdigao.docthis) - For JSDoc generation

### JSDoc Configuration

Generate JSDoc annotations with "Document This": `Ctrl+Alt+D + Ctrl+Alt+D`

## ⚙️ TypeScript Configuration

The project uses TypeScript with these key configurations:

```json
{
  "compilerOptions": {
    "allowJs": true,
    "checkJs": true,
    "target": "ES2017",
    "lib": ["ES2017"],
    "types": ["p5/global"]
  }
}
```

### Path Aliases

We use `tsc-alias` for path alias resolution after TypeScript compilation:

```json
{
  "tsc-alias": {
    "resolveFullPaths": true,
    "verbose": false
  }
}
```

## 🎨 P5.js Integration

**Important**: This project uses **p5.js in instance mode**, not global mode.

### Setup P5.js Types

```bash
npm install p5
npm install -D @types/p5
```

### Instance Mode Usage

```typescript
import p5 from 'p5';

const sketch = (p: p5) => {
  p.setup = () => {
    p.createCanvas(400, 400);
  };
  
  p.draw = () => {
    p.background(220);
  };
};

new p5(sketch);
```

**Resources:**
- [p5.js & TypeScript Example](https://codesandbox.io/s/p5js-with-typescript-8rgs6?file=/src/app.ts:0-6)
- [p5.js, TypeScript & Webpack Guide](https://dev.to/tendonnman/how-to-use-p5js-with-typescript-and-webpack-57ae)

## 🧪 Testing Setup

### Jest Configuration

The project uses Jest with TypeScript support:

```bash
npm install --save-dev typescript jest @types/jest ts-jest jsdom
npm install --save-dev jest-environment-jsdom jest-canvas-mock
```

### P5.js Testing Dependencies

For mocking canvas operations in tests:

```bash
npm install @mapbox/node-pre-gyp --save-dev
npm install jest-canvas-mock --save-dev
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests with verbose output
npx jest --verbose

# Run specific test file
npx jest player.test.ts
```

## 🔨 Build Process

### Development Build

```bash
npm run build
```

This runs:
1. TypeScript compilation (`npx tsc`)
2. Path alias resolution (`npx tsc-alias`)
3. Asset copying (`npm run copy-assets`)

### Development Server

```bash
npm run dev
```

Builds the project and serves it at `http://localhost:3000` with CORS enabled.

### Clean Build

```bash
npm run clean
```

Removes the `dist` folder for a fresh build.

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

## 💅 Code Style

### Prettier Configuration

Set Prettier as the default formatter in VS Code:

```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "[javascript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

**Keyboard shortcut**: `Ctrl+Alt+P`
**Ignore blocks**: `// prettier-ignore`

## 🔄 Module Management

### Reinstall Dependencies

To completely refresh node_modules:

```bash
# Remove existing installations
rm package-lock.json
rm -rf node_modules

# Fresh install
npm install
```

### Path Transformations

The project uses `tsc-alias` to transform TypeScript path aliases in compiled JavaScript:

1. Configure paths in `tsconfig.json`
2. Run `tsc` for compilation
3. Run `tsc-alias` for path transformation

## ⌨️ Keyboard Shortcuts

- **Cross-file search**: `Ctrl + Shift + F`
- **JSDoc annotation**: `Ctrl + Alt + D` (twice)
- **Prettier format**: `Ctrl + Alt + P`

## 📚 Useful Resources

### Markdown Reference
- [Markdown Cheat Sheet](https://www.markdownguide.org/cheat-sheet)

### Jest Testing
- [Jest with TypeScript Guide](https://medium.com/swlh/jest-with-typescript-446ea996cc68)
- [VS Code Jest Debugging](https://www.basefactor.com/using-visual-studio-code-to-debug-jest-based-unit-tests)

---

## 🗂️ Project Structure

```
src/
├── core/engine/          # Game engine components
├── shared/               # Shared utilities and types
├── frontend/web/         # Web frontend
└── utils/                # Helper functions

tests/                    # Test files mirror src structure
docker/                   # Docker configuration
docs/                     # Additional documentation
```

## 🚨 Important Notes

- Always use **p5.js instance mode**, never global mode
- Run tests before committing changes
- Use TypeScript strict mode for type safety
- Follow the existing code style and patterns
- Update documentation when adding new features

---

*This development guide is maintained alongside the codebase. Please keep it updated as the project evolves.*