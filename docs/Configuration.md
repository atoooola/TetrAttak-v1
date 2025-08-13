# 🛠️ Development Guide

This document contains detailed setup instructions and development workflows for TetrAttack contributors.

## 📋 Prerequisites

- Node.js 18+ 
- Git
- VS Code (recommended)

## 🔧 Development Environment Setup

### Package Manager Installation

**Install pnpm (Recommended)**

pnpm is faster and more efficient than npm, providing better disk space usage and dependency management:

```bash
# Install pnpm globally using npm
npm install -g pnpm

# Alternative: Using PowerShell (Windows)
iwr https://get.pnpm.io/install.ps1 -useb | iex

# Alternative: Using Scoop (Windows)
scoop install pnpm

# Alternative: Using Chocolatey (Windows)
choco install pnpm

# Verify installation
pnpm --version
```

**Alternative Package Managers:**
- `npm` (comes with Node.js) - Standard package manager
- `yarn` - Alternative with good performance

For this project, **pnpm is strongly recommended** for better dependency management and faster installations.

## Install riggrep & grep 
rg (or grep) are used by claude code
Both grep and rg (ripgrep) are text search tools, but rg (ripgrep) is a Modern replacement for grep, designed for code search
Install them  using "Chocolatey" on powershell as admin 
```bash
choco install ripgrep
```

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

### JSDoc Configuration

```javascript
// jsdoc.config.js
module.exports = {
  source: {
    include: ['./src'],
      includePattern: '\\.(js|ts|tsx)$',
    exclude: [
      'node_modules/',
      'dist/',
      '**/*.test.ts',
      '**/*.test.tsx'
    ]
  },
  opts: {
    destination: './docs/api/',
    recurse: true,
    readme: './README.md'
  },
  plugins: [
    'plugins/markdown',
    'node_modules/jsdoc-typescript-plugin'
  ],
  templates: {
    cleverLinks: false,
    monospaceLinks: false
  },
  markdown: {
    parser: 'gfm'
  }
};
```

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
# Using pnpm (recommended)
pnpm add p5
pnpm add -D @types/p5

# Using npm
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
# Using pnpm (recommended)
pnpm add -D typescript jest @types/jest ts-jest jsdom
pnpm add -D jest-environment-jsdom jest-canvas-mock

# Using npm
npm install --save-dev typescript jest @types/jest ts-jest jsdom
npm install --save-dev jest-environment-jsdom jest-canvas-mock
```

### P5.js Testing Dependencies

For mocking canvas operations in tests:

```bash
# Using pnpm (recommended)
pnpm add -D @mapbox/node-pre-gyp jest-canvas-mock

# Using npm
npm install @mapbox/node-pre-gyp --save-dev
npm install jest-canvas-mock --save-dev
```


```

