# CLAUDE.md
This file provides  guidance to Claude Code when working with full-stack web development using Node.js, TypeScript, JavaScript, P5.js, and Next.js.

## Core Development Philosophy

### KISS (Keep It Simple, Stupid)
Simplicity should be a key goal in design. Choose straightforward solutions over complex ones whenever possible.

### YAGNI (You Aren't Gonna Need It)
Avoid building functionality on speculation. Implement features only when they are needed.

### Design Principles
- **Dependency Inversion**: High-level modules should depend on abstractions, not low-level modules
- **Open/Closed Principle**: Software entities should be open for extension but closed for modification
- **Single Responsibility**: Each function, component, and module should have one clear purpose
- **Fail Fast**: Check for potential errors early and throw exceptions immediately when issues occur
- **Component Composition over Inheritance**: Prefer composing functionality over deep inheritance hierarchies

## 🤖 AI Assistant Guidelines

### Context Awareness
- When implementing features, always check existing patterns first
- Prefer composition over inheritance in all designs
- Use existing utilities before creating new ones
- Check for similar functionality in other domains/features

### Common Pitfalls to Avoid
- Creating duplicate functionality
- Overwriting existing tests
- Modifying core frameworks without explicit instruction
- Adding dependencies without checking existing alternatives

### Workflow Patterns
- Prefferably create tests BEFORE implementation (TDD)
- Use "think hard" for architecture decisions
- Break complex tasks into smaller, testable units
- Validate understanding before implementation

### Search Command Requirements
**CRITICAL**: Always use `rg` (ripgrep) instead of traditional `grep` and `find` commands:

```bash
# ❌ Don't use grep
grep -r "pattern" .

# ✅ Use rg instead
rg "pattern"

# ❌ Don't use find with name
find . -name "*.js"

# ✅ Use rg with file filtering
rg --files | rg "\.js$"
# or
rg --files -g "*.js"
```

**Enforcement Rules:**
```
(
    r"^grep\b(?!.*\|)",
    "Use 'rg' (ripgrep) instead of 'grep' for better performance and features",
),
(
    r"^find\s+\S+\s+-name\b",
    "Use 'rg --files | rg pattern' or 'rg --files -g pattern' instead of 'find -name' for better performance",
),
```


## 🧱 Code Structure & Modularity

### File and Function Limits
- **Never create a file longer than 500 lines of code**. Refactor by splitting into modules/components
- **Functions should be under 30 lines** with a single, clear responsibility
- **React Components should be under 150 lines** and represent a single UI concept
- **Custom hooks should be under 50 lines** and encapsulate a single piece of stateful logic
- **Line length should be max 100 characters** (ESLint/Prettier configuration)
- **Use proper Node.js version management** with `.nvmrc` file

### Project Architecture
Follow feature-based architecture with co-located tests and components. Use clear separation between Next.js app/pages, reusable components, custom hooks, utility functions, type definitions, and static assets. Group related functionality together and maintain consistent folder structure.

## 🎮 Current Project Context

This repository contains a **TypeScript-based multiplayer Tetris game** using **p5.js in instance mode** for rendering. The project demonstrates modern web development practices with game development patterns.

### Architecture Overview
The game follows an **event-driven architecture** with these core components:
- **EventBus**: Central event system enabling decoupled communication between game components
- **Game**: Main orchestrator managing multiple players, shared tetrimino queue, and overall game state
- **Player**: Individual player contexts with grid management, tetrimino handling, input processing, and AI logic
- **TetriminoQueue**: Shared queue system providing fair piece distribution to all players
- **Grid**: Game board logic for each player including line clearing and collision detection

### Key Features
- **Multiplayer Support**: 1-4 players with human and AI bot combinations
- **Shared Resources**: Common tetrimino queue ensures balanced gameplay
- **Attack System**: Players can send penalties to opponents via grid swapping and special pieces
- **AI Integration**: Bot players with decision-making algorithms
- **Event-Driven Design**: Loose coupling through centralized event management

### Technical Stack
- **TypeScript**: Strict typing with ES2017 target and path aliases
- **p5.js Instance Mode**: Modular canvas rendering without global namespace pollution
- **Jest**: Testing framework with jsdom environment and canvas mocking
- **Docker**: Multi-stage production builds with Nginx serving and development hot-reload
- **Path Mapping**: Clean imports using TypeScript path aliases for better code organization

### Development Workflow
The project uses `npm run build` for TypeScript compilation with path alias resolution, comprehensive Jest testing with `npm test`, and Docker-based deployment supporting both development and production environments.

## 🛠️ Development Environment
- Use **pnpm** for package management for better performance and disk efficiency
- Configure **ESLint + Prettier** for consistent code formatting
- Use **TypeScript strict mode** for type safety
- Set up proper **environment variable validation** with Zod schemas

## 📋 Style & Conventions

### Code Style
- **Line length**: 100 characters maximum
- **Quotes**: Single quotes for strings
- **Semicolons**: Always use semicolons
- **Trailing commas**: Use in multi-line structures
- **Always use TypeScript** for new files (prefer `.ts` and `.tsx`)
- **Use async/await** over Promise chains for better readability
- **Prefer `const` over `let`**, avoid `var` entirely

### Naming Conventions
- **Variables and functions**: `camelCase`
- **Components**: `PascalCase`
- **Files**: `kebab-case` for regular files, `PascalCase` for components
- **Constants**: `UPPER_SNAKE_CASE`
- **Type definitions**: `PascalCase`
- **Interfaces**: `PascalCase` (without `I` prefix)

### Documentation
Use JSDoc for documenting all public functions, components, and modules with proper parameter types, return values, and usage examples.

### Logging Strategy
**Backend**: Use structured logging with Winston for production applications with proper log levels and request correlation IDs.

**Frontend**: Use native browser mechanisms with structured log entries following this interface:
```typescript
interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  data?: any;
  url?: string;
  userAgent?: string; 
  userId?: string;
  sessionId?: string;
}
```

## 🧪 Testing Strategy

### Test-Driven Development (TDD)
Follow the TDD cycle: Write test first → Watch it fail → Write minimal code → Refactor → Repeat

### Testing Tools
- **Jest + React Testing Library** for frontend component and unit testing
- **Playwright/Cypress** for end-to-end testing
- **Chromatic/Percy** for visual regression testing

### Test Organization
- Keep test files next to the code they test (`.test.ts`, `.test.tsx`)
- Use `__tests__` folder for test utilities and global setup
- Aim for 80%+ code coverage, focusing on critical paths
- Test individual functions/components in isolation (unit tests)
- Test component interactions and API routes (integration tests)
- Test complete user workflows (end-to-end tests)

## 🚨 Error Handling

Create custom error classes for different error types (ValidationError, APIError) with proper status codes and messages. Implement proper error boundaries in React applications to catch and handle component errors gracefully. Use try-catch blocks in API routes with appropriate HTTP status codes and error responses.

## 🔧 Configuration Management

### Environment Variables
Use Zod schemas to validate environment variables at application startup. Create type-safe configuration objects that combine environment variables with application defaults. Separate configuration for different environments (development, production, test).

## 🏗️ Data Models and Validation
Use Zod schemas for runtime type validation and TypeScript type inference. Create separate schemas for create, update, and response operations. Integrate with React Hook Form for client-side form validation.

## 🎨 P5.js Integration
Create modular P5.js sketch classes with proper TypeScript typing. Use React wrapper components to integrate P5.js sketches into Next.js applications. Implement proper lifecycle management for canvas creation and cleanup.

## 🔄 Git Workflow

### Branch Strategy
- `main` - Production-ready code
- `develop` - Integration branch for features
- `feature/*` - New features
- `fix/*` - Bug fixes
- `docs/*` - Documentation updates
- `refactor/*` - Code refactoring
- `test/*` - Test additions or fixes

### Commit Messages
Use conventional commit format with clear, descriptive messages. Never include "claude code" or "written by claude" in commit messages.

## 🔍 Search Command Requirements

**CRITICAL**: Always use `rg` (ripgrep) instead of traditional `grep` and `find` commands for better performance and features.

## ⚠️ Important Notes

- **NEVER ASSUME OR GUESS** - When in doubt, ask for clarification
- **Always verify file paths and module names** before use
- **Test your code** - No feature is complete without tests
- **Document your decisions** - Future developers will thank you
- **Keep this document updated** when adding new patterns or dependencies

---

*This document is a living guide. Update it as the project evolves and new patterns emerge.*