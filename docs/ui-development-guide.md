# TETR-ATTACK UI Development Guide

This document explains the UI development setup, testing procedures, and architectural decisions for the TETR-ATTACK project.

## 📁 Project Architecture Overview

### Why is the UI Separate?

The TETR-ATTACK project follows a **modular architecture** where the UI is developed as a separate module from the core game engine. This separation provides several key benefits:

#### 1. **Technology Stack Isolation**
```
Tetris-Gpt/
├── src/
│   ├── game/              # Core Tetris game (p5.js, TypeScript)
│   │   ├── engine/        # Game logic, physics, mechanics
│   │   ├── players/       # Player management, AI bots
│   │   └── utils/         # Shared utilities
│   └── frontend/
│       └── ui/            # Modern React UI (separate stack)
│           ├── src/       # React components, Redux, animations
│           ├── package.json    # Independent dependencies
│           └── vite.config.ts  # Separate build system
```

- **Core Game**: Uses vanilla TypeScript with p5.js for rendering
- **UI Layer**: Uses React 18 + Redux Toolkit + Framer Motion for modern interface
- **Independent Evolution**: Each layer can be updated without affecting the other

#### 2. **Development Benefits**

| Aspect | Benefit |
|--------|---------|
| **Hot Reload** | UI changes reload instantly without restarting game engine |
| **Dependencies** | UI has its own package.json with React-specific dependencies |
| **Testing** | UI components can be tested in isolation |
| **Build Process** | Separate Vite build system optimized for React |
| **Team Collaboration** | Frontend and game developers can work independently |

#### 3. **Deployment Flexibility**
- UI can be deployed to CDN/static hosting
- Game engine can run on different servers
- Microservice-style architecture for scaling

#### 4. **Development Workflow Separation**
- **Game Development**: Focus on game mechanics, physics, AI
- **UI Development**: Focus on user experience, animations, responsive design
- **Integration**: Happens through well-defined Redux middleware

## 🏗️ UI Architecture

### Technology Stack

```yaml
Core Framework: React 18 with TypeScript
State Management: Redux Toolkit + RTK Query
Routing: React Router v6
Styling: Tailwind CSS with custom TETR.IO theme
Animations: Framer Motion
Build System: Vite
Testing: Vitest + React Testing Library
Graphics Integration: p5.js instance mode
```

### Project Structure

```
src/frontend/ui/
├── public/                 # Static assets
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── auth/          # Authentication components
│   │   ├── debug/         # Development tools
│   │   ├── game/          # Game-related UI
│   │   ├── layout/        # Layout components
│   │   └── ui/            # Generic UI components
│   ├── pages/             # Route-level components
│   ├── store/             # Redux store and slices
│   │   ├── api/           # RTK Query API definitions
│   │   ├── middleware/    # Custom middleware
│   │   └── slices/        # Redux state slices
│   ├── types/             # TypeScript type definitions
│   └── utils/             # Utility functions
├── package.json           # UI-specific dependencies
├── vite.config.ts         # Vite build configuration
├── tailwind.config.js     # Styling configuration
└── tsconfig.json          # TypeScript configuration
```

## 🚀 Development Setup

### Prerequisites

```bash
# Ensure you're in the UI directory
cd src/frontend/ui

# Node.js version (check .nvmrc if available)
node --version  # Should be v18+ for React 18
```

### Installation

```bash
# Install UI dependencies
npm install
# This installs:
# - React 18 + React DOM
# - Redux Toolkit + React-Redux
# - React Router
# - Framer Motion (animations)
# - Tailwind CSS (styling)
# - p5.js (game integration)
# - TypeScript + development tools

# Install Codux editor
Download & install Codux windows IDE #https://www.codux.com/download
npm install @wixc3/react-board       #Codux dependencies
npm install @wixc3/define-remix-app   #Remix app package

# Install Storybook
cd src/frontend/ui
npx storybook@latest init
npm install @storybook/react @storybook/addon-essentials

npm run storybook         # Start development server (http://localhost:6006)
npm run build-storybook   # Build static version

Access Storybook at: http://localhost:6006/



```

### Development Commands

#### **🔧 Core Development**

```bash
# Start development server with hot reload
  - npm run dev #to start the development server
  - npm run storybook #for component development

# Opens http://localhost:3001 to access vite development server
# Changes auto-reload without losing state

# Type checking (essential before commits)
npm run type-check
# Validates TypeScript across entire codebase

# Code quality checks
npm run lint              # Check for issues
npm run lint:fix          # Auto-fix issues
npm run format            # Format code with Prettier
```

#### Plus Codux for visual editing
  codux .         # Open visual editor


#### Storybook
To run Storybook manually, run npm run storybook. CTRL+C to stop.   
Wanna know more about Storybook? Check out https://storybook.js.org/   
Having trouble or want to chat? Join us at https://discord.gg/storybook/ 

http://localhost:6006/?path=/story/example-button--primary&onboarding=true


#### **🧪 Testing**

```bash
# Run test suite
npm test                  # Basic test runner
npm run test:ui           # Interactive test dashboard
npm run test:coverage     # Generate coverage report

# Test files are located alongside components:
# Button.tsx → Button.test.tsx
```

#### **🏗️ Building**

```bash
# Development build
npm run build
# 1. Compiles TypeScript (tsc)
# 2. Bundles with Vite
# 3. Outputs to dist/

# Preview production build
npm run preview
# Serves built files locally

# Bundle analysis
npm run analyze
# Shows bundle size breakdown
```

## 🧪 Testing Strategy

### 1. **Component Testing**
- **Framework**: Vitest + React Testing Library
- **Location**: Tests co-located with components (`*.test.tsx`)
- **Coverage**: UI components, user interactions, Redux integration

Example:
```typescript
// QuickStart.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { Provider } from 'react-redux'
import { QuickStart } from './QuickStart'
import { store } from '@/store'

test('renders quick start buttons', () => {
  render(
    <Provider store={store}>
      <QuickStart />
    </Provider>
  )
  
  expect(screen.getByText('1P Quick Start')).toBeInTheDocument()
  expect(screen.getByText('2P Quick Start')).toBeInTheDocument()
})
```

### 2. **Integration Testing**
- **Redux Store**: Test actions, reducers, middleware
- **API Integration**: Mock RTK Query endpoints
- **Navigation**: Test React Router integration

### 3. **Visual Testing**
- **Responsive Design**: Test breakpoints and mobile layouts
- **Animations**: Verify Framer Motion animations work correctly
- **Theme Consistency**: Ensure TETR.IO color palette is applied

### 4. **Game Integration Testing**
- **p5.js Canvas**: Test game canvas initialization
- **Redux Middleware**: Verify game engine communication
- **Debug Panel**: Test development tools functionality

## 🔗 Game Engine Integration

### How UI Connects to Game Engine

The UI communicates with the core game engine through **Redux middleware**:

```typescript
// Game Engine Middleware Flow
UI Action → Redux Store → Middleware → Game Engine → UI Update

// Example: Starting a game
1. User clicks "1P Quick Start"
2. Dispatch startQuickGame('single')
3. gameEngineMiddleware intercepts action
4. Calls gameInstance.start(1, config)
5. Game engine starts and emits events
6. Middleware updates Redux store
7. UI components re-render with new state
```

### Integration Points

```typescript
// src/store/middleware/gameEngineMiddleware.ts
export const gameEngineMiddleware: Middleware = (store) => {
  let gameInstance: GameInstance | null = null

  return (next) => (action) => {
    switch (action.type) {
      case 'game/startQuickGame':
        // Integrate with existing p5.js game
        gameInstance?.start(playerCount, config)
        break
      
      case 'debug/toggleDebugPanel':
        // Control game debug display
        gameInstance?.setDebugMode(enabled)
        break
    }
    
    return next(action)
  }
}
```

### Game Canvas Component

```typescript
// src/components/game/GameCanvas.tsx
export const GameCanvas: React.FC = ({ gameMode, playerCount }) => {
  useEffect(() => {
    // Initialize p5.js sketch
    const sketch = (p: p5) => {
      p.setup = () => {
        // Create canvas and initialize game
        const gameInstance = createGameInstance(p, gameMode, playerCount)
        
        // Register with Redux middleware
        dispatch(gameEngineActions.initialize(gameInstance))
      }
    }
    
    new p5(sketch, canvasRef.current)
  }, [gameMode, playerCount])
}
```

## 🎯 Why This Architecture?

### **Separation of Concerns**

| Component | Responsibility |
|-----------|---------------|
| **Core Game** | Game logic, physics, AI, rendering |
| **UI Layer** | User interface, navigation, settings |
| **Redux Store** | Shared state, API calls, persistence |
| **Middleware** | Communication bridge between layers |

### **Development Benefits**

1. **Independent Development**
   - Game developers work on mechanics
   - Frontend developers work on UX
   - Integration happens through defined interfaces

2. **Technology Flexibility**
   - Game uses p5.js for performance
   - UI uses React for rich interactions
   - Each can evolve independently

3. **Testing Isolation**
   - UI components tested without game complexity
   - Game logic tested without UI dependencies
   - Integration tests verify communication

4. **Deployment Options**
   - UI can be static (CDN deployment)
   - Game engine can run server-side
   - Offline mode possible

## 🚦 Development Workflow

### **Phase-Based Development**

The UI is being developed in phases to ensure systematic progress:

```mermaid
graph TD
    A[Phase 1: Foundation] --> B[Phase 2: Core UI]
    B --> C[Phase 3: Game Integration]
    C --> D[Phase 4: Advanced Features]
    D --> E[Phase 5: Production]
```

#### **Current Status: Phase 2 Complete ✅**

- ✅ Redux store with TypeScript
- ✅ TETR.IO-style vertical menu
- ✅ Animated UI components
- ✅ Debug panel system
- ✅ Game canvas integration
- ✅ Quick start functionality

#### **Next: Phase 3 - Game Integration**
- Connect to existing p5.js game engine
- Real-time state synchronization
- Multiplayer communication
- Settings integration

### **Development Process**

```bash
# 1. Start UI development server
cd src/frontend/ui
npm run dev

# 2. Make changes to React components
# 3. Changes auto-reload in browser
# 4. Test specific features

# 5. Before committing:
npm run type-check    # Verify TypeScript
npm run lint          # Check code quality
npm test              # Run test suite
npm run build         # Ensure production build works
```

## 🔍 Common Issues & Solutions

### **TypeScript Path Aliases**
```bash
# Problem: Cannot resolve '@/components/...'
# Solution: Check vite.config.ts and tsconfig.json paths

# vite.config.ts
resolve: {
  alias: {
    '@': path.resolve(__dirname, './src')
  }
}
```

### **Redux DevTools**
```bash
# Install Redux DevTools browser extension
# Available for Chrome, Firefox, Edge
# Provides time-travel debugging and state inspection
```

### **Hot Reload Issues**
```bash
# If hot reload stops working:
1. Check console for errors
2. Restart dev server: npm run dev
3. Clear browser cache
4. Check for TypeScript errors: npm run type-check
```

### **Animation Performance**
```bash
# If animations are choppy:
1. Check browser DevTools Performance tab
2. Reduce motion in debug panel
3. Use React.memo for expensive components
4. Optimize Framer Motion animations
```

## 🎮 Game Integration Roadmap

### **Phase 3: Connection to Existing Game**
1. Import existing Tetris game classes
2. Modify game to accept React/Redux integration
3. Implement real-time state synchronization
4. Add multiplayer event handling

### **Phase 4: Advanced Features**
1. Settings persistence and synchronization
2. User authentication and profiles  
3. Leaderboards and statistics
4. Real-time multiplayer lobby system

### **Phase 5: Production Optimization**
1. Bundle optimization and code splitting
2. Performance monitoring
3. Error tracking and logging
4. Deployment automation

## 📚 Additional Resources

- **React Documentation**: https://react.dev/
- **Redux Toolkit**: https://redux-toolkit.js.org/
- **Vite Documentation**: https://vitejs.dev/
- **Framer Motion**: https://www.framer.com/motion/
- **Tailwind CSS**: https://tailwindcss.com/

## 🤝 Contributing

When working on the UI:

1. **Follow TypeScript strict mode** - all code must be type-safe
2. **Use existing components** - check `/components/ui/` before creating new ones
3. **Follow TETR.IO design system** - use established colors and animations
4. **Test your changes** - run full test suite before committing
5. **Update documentation** - add JSDoc comments for public APIs

The modular architecture ensures your UI changes won't break the game engine, and vice versa!