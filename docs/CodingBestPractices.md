# 🏗️ Coding Best Practices Guide

This document outlines the coding standards, patterns, and best practices for consistent implementation across the TetrAttack TypeScript/p5.js multiplayer Tetris project.

## 📋 Table of Contents

- [Philosophy & Principles](#philosophy--principles)
- [Code Structure & Organization](#code-structure--organization)
- [TypeScript Best Practices](#typescript-best-practices)
- [Documentation Standards](#documentation-standards)
- [Event-Driven Architecture](#event-driven-architecture)
- [Testing Patterns](#testing-patterns)
- [Error Handling](#error-handling)
- [Logging Management](#logging-management)
- [Performance Guidelines](#performance-guidelines)
- [P5.js Integration](#p5js-integration)
- [Git & Version Control](#git--version-control)

---

## 🎯 Philosophy & Principles

### KISS (Keep It Simple, Stupid)
Choose straightforward solutions over complex ones. Code should be easy to understand and maintain.

```typescript
// ✅ Good: Simple and clear
function isGameOver(player: Player): boolean {
  return player.grid.isTopRowFilled();
}

// ❌ Avoid: Over-engineered solution
function determineGameOverStateBasedOnGridAnalysis(player: Player): boolean {
  const analyzer = new GameStateAnalyzer();
  const result = analyzer.performTopRowAnalysis(player.grid);
  return result.terminationConditionMet;
}
```

### YAGNI (You Aren't Gonna Need It)
Implement features only when they are needed, not when you think you might need them.

```typescript
// ✅ Good: Only implement what's needed now
class Player {
  private score: number = 0;
  private level: number = 1;
  
  updateScore(points: number): void {
    this.score += points;
  }
}

// ❌ Avoid: Speculative features
class Player {
  private score: number = 0;
  private level: number = 1;
  private achievements: Achievement[] = []; // Not needed yet
  private socialConnections: Friend[] = []; // Not needed yet
  private customizations: Theme[] = []; // Not needed yet
}
```

### Single Responsibility Principle
Each function, class, and module should have one clear purpose.

```typescript
// ✅ Good: Single responsibility
class ScoreCalculator {
  calculateLinesScore(lines: number, level: number): number {
    const baseScore = lines * 100;
    const levelMultiplier = level * 1.2;
    return Math.floor(baseScore * levelMultiplier);
  }
}

// ❌ Avoid: Multiple responsibilities
class Player {
  calculateScore(lines: number): number { /* ... */ }
  renderGraphics(): void { /* ... */ }
  handleNetworking(): void { /* ... */ }
  playSound(): void { /* ... */ }
}
```

---

## 📁 Code Structure & Organization

### File Size Limits
- **Files**: Maximum 500 lines of code
- **Functions**: Maximum 30 lines with single responsibility
- **React Components**: Maximum 150 lines
- **Custom hooks**: Maximum 50 lines

### Project Architecture
```
src/
├── core/engine/          # Game logic and engine
│   ├── game.ts          # Main game orchestrator
│   ├── player.ts        # Player management
│   ├── grid.ts          # Game board logic
│   ├── eventBus.ts      # Event system
│   └── tetrimino.ts     # Tetrimino shapes/logic
├── shared/              # Shared utilities and types
│   ├── types.ts         # TypeScript interfaces
│   ├── constants.ts     # Game constants
│   └── validation.ts    # Data validation schemas
├── frontend/web/        # Web frontend specific
└── utils/               # Pure utility functions
```

### Naming Conventions
```typescript
// Variables and functions: camelCase
const playerScore = 1000;
function calculateBonus(): number { }

// Classes and Types: PascalCase
class EventBus { }
interface GameConfig { }
type TetriminoShape = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

// Files: kebab-case for utilities, PascalCase for components
// tetrimino-queue.ts, Player.ts

// Constants: UPPER_SNAKE_CASE
const MAX_PLAYERS = 4;
const DEFAULT_FRAME_RATE = 60;
```

---

## 🔷 TypeScript Best Practices

### Strict Typing
```typescript
// ✅ Good: Explicit types with strict typing
interface PlayerConfig {
  playerID: string;
  playerType: 'human' | 'bot';
  startLevel: number;
  inputSettings?: InputSettings;
}

function createPlayer(config: PlayerConfig): Player {
  return new Player(config);
}

// ❌ Avoid: Any types and loose typing
function createPlayer(config: any): any {
  return new Player(config);
}
```

### Type Guards and Validation
```typescript
// ✅ Good: Type guards for runtime safety
function isBot(player: Player): player is BotPlayer {
  return player.playerType === 'bot';
}

function processPlayer(player: Player): void {
  if (isBot(player)) {
    // TypeScript knows player is BotPlayer here
    player.makeAutomaticMove();
  }
}

// Runtime validation with Zod
import { z } from 'zod';

const GameConfigSchema = z.object({
  maxPlayersNb: z.number().min(1).max(4),
  frameRate: z.number().min(30).max(120),
  cellSize: z.number().positive()
});

type GameConfig = z.infer<typeof GameConfigSchema>;
```

### Utility Types and Generics
```typescript
// ✅ Good: Generic types for reusability
interface EventHandler<T = any> {
  eventName: string;
  callback: (data: T) => void;
}

class EventBus {
  subscribe<T>(eventName: string, callback: (data: T) => void): void {
    // Implementation
  }
}

// Utility types for common patterns
type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
type PlayerConfigOptional = Optional<PlayerConfig, 'startLevel'>;
```

---

## 📖 Documentation Standards

### JSDoc Comments
```typescript
/**
 * Calculates score based on cleared lines and current level
 * 
 * @param linesCleared - Number of lines cleared simultaneously (1-4)
 * @param currentLevel - Player's current level (affects multiplier)
 * @returns Calculated score points
 * 
 * @example
 * ```typescript
 * const score = calculateScore(4, 5); // Tetris at level 5
 * console.log(score); // 4000
 * ```
 */
function calculateScore(linesCleared: number, currentLevel: number): number {
  const baseScore = [0, 40, 100, 300, 1200][linesCleared] || 0;
  return baseScore * (currentLevel + 1);
}
```

### Class Documentation Pattern
```typescript
/**
 * EventBus Class
 * 
 * Central hub for event-driven communication across game components.
 * Enables decoupled architecture where components can react to events
 * without directly referencing the event emitter.
 * 
 * @example
 * ```typescript
 * const eventBus = new EventBus();
 * 
 * // Subscribe to events
 * eventBus.subscribe('LINES_CLEARED', (data) => {
 *   console.log(`${data.playerID} cleared ${data.lines} lines`);
 * });
 * 
 * // Emit events
 * eventBus.emit('LINES_CLEARED', { playerID: 1, lines: 2 });
 * ```
 */
export class EventBus {
  private _listeners: { [eventName: string]: Array<(...args: any[]) => void> };

  /**
   * Register a callback function for a specific event
   * Multiple callbacks can be registered for the same event
   * 
   * @param eventName - Name of the event to subscribe to
   * @param callback - Function to call when event is emitted
   */
  public subscribe(eventName: string, callback: (...args: any[]) => void): void {
    // Implementation
  }
}
```

---

## ⚡ Event-Driven Architecture

### Event Bus Pattern
Our game uses a centralized EventBus for decoupled communication:

```typescript
// ✅ Good: Event-driven communication
class Player {
  private eventBus: EventBus;

  clearLines(lines: number): void {
    // Clear the lines
    this.grid.clearLines(lines);
    
    // Emit event for other systems to react
    this.eventBus.emit('LINES_CLEARED', {
      playerID: this.id,
      lines,
      score: this.calculateScore(lines)
    });
  }
}

// Other systems listen independently
class ScoreDisplay {
  constructor(eventBus: EventBus) {
    eventBus.subscribe('LINES_CLEARED', (data) => {
      this.updateDisplay(data.score);
    });
  }
}
```

### Event Types and Consistency
```typescript
// ✅ Good: Typed events with consistent structure
export type GameEventType = 
  | 'LINES_CLEARED'
  | 'TETRIMINO_ADDED' 
  | 'GAME_OVER'
  | 'HOLD_TETRIMINO'
  | 'ATTACK_RECEIVED';

export interface GameEvent<T = any> {
  type: GameEventType;
  playerID: number;
  timestamp: number;
  data?: T;
}

// Usage with type safety
eventBus.emit<GameEvent<{ lines: number }>>('LINES_CLEARED', {
  type: 'LINES_CLEARED',
  playerID: this.id,
  timestamp: Date.now(),
  data: { lines: 2 }
});
```

---

## 🧪 Testing Patterns

### Test Structure and Organization
```typescript
/**
 * COMPREHENSIVE EVENTBUS CLASS UNIT TESTS
 * 
 * This test file provides complete coverage of the EventBus class functionality.
 * Tests follow the AAA pattern: Arrange, Act, Assert.
 */
describe('EventBus', () => {
  let eventBus: EventBus;
  
  beforeEach(() => {
    eventBus = new EventBus();
  });

  describe('subscribe method', () => {
    it('should register callback for new event', () => {
      // Arrange
      const callback = jest.fn();
      const eventName = 'TEST_EVENT';
      
      // Act
      eventBus.subscribe(eventName, callback);
      eventBus.emit(eventName, 'test data');
      
      // Assert
      expect(callback).toHaveBeenCalledWith('test data');
      expect(callback).toHaveBeenCalledTimes(1);
    });
  });

  describe('integration scenarios', () => {
    it('should handle complex event flow between game components', () => {
      // Test realistic game scenarios
      const scoreCallback = jest.fn();
      const effectsCallback = jest.fn();
      
      eventBus.subscribe('LINES_CLEARED', scoreCallback);
      eventBus.subscribe('LINES_CLEARED', effectsCallback);
      
      eventBus.emit('LINES_CLEARED', { playerID: 1, lines: 4 });
      
      expect(scoreCallback).toHaveBeenCalledWith({ playerID: 1, lines: 4 });
      expect(effectsCallback).toHaveBeenCalledWith({ playerID: 1, lines: 4 });
    });
  });
});
```

### Test-Driven Development Pattern
```typescript
// 1. Write failing test first
describe('ScoreCalculator', () => {
  it('should calculate correct score for tetris', () => {
    const calculator = new ScoreCalculator();
    const score = calculator.calculate(4, 1); // 4 lines, level 1
    expect(score).toBe(800); // Expected tetris score
  });
});

// 2. Write minimal implementation
class ScoreCalculator {
  calculate(lines: number, level: number): number {
    return lines * 200; // Simple implementation
  }
}

// 3. Refactor with proper implementation
class ScoreCalculator {
  calculate(lines: number, level: number): number {
    const baseScores = [0, 40, 100, 300, 1200];
    return baseScores[lines] * (level + 1);
  }
}
```

---

## 🛡️ Error Handling

### Custom Error Classes
```typescript
// ✅ Good: Custom error classes with context
export class GameError extends Error {
  constructor(
    message: string,
    public code: string,
    public playerID?: number
  ) {
    super(message);
    this.name = 'GameError';
  }
}

export class ValidationError extends GameError {
  constructor(field: string, value: any) {
    super(`Invalid ${field}: ${value}`, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

// Usage
function validatePlayerCount(count: number): void {
  if (count < 1 || count > 4) {
    throw new ValidationError('player count', count);
  }
}
```

### Error Boundaries and Graceful Degradation
```typescript
// ✅ Good: Safe error handling with fallbacks
class Grid {
  clearLines(): number {
    try {
      const clearedLines = this.identifyCompletedLines();
      this.removeLines(clearedLines);
      return clearedLines.length;
    } catch (error) {
      console.error('Error clearing lines:', error);
      // Graceful degradation - continue game
      return 0;
    }
  }

  private identifyCompletedLines(): number[] {
    // Fail fast on invalid state
    if (!this.cells || this.cells.length === 0) {
      throw new GameError('Grid not properly initialized', 'INVALID_GRID_STATE');
    }
    
    // Implementation
    return [];
  }
}
```

---

## 📋 Logging Management

### Logging Strategy Overview

The project uses a structured logging approach with different strategies for frontend and backend environments, following the logging interface defined in CLAUDE.md.

### Frontend Logging

Use native browser mechanisms with structured log entries:

```typescript
// ✅ Good: Structured logging interface
interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  sessionId: string;        // Required session identifier
  data?: any;
  url?: string;
  userAgent?: string;
  userId?: string;
}

type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal';

// Session information interface
interface SessionInfo {
  sessionId: string;
  startTime: string;
  userAgent: string;
  platform: string;
  gameVersion: string;
}

// Logger implementation
class GameLogger {
  private sessionInfo: SessionInfo;
  private userId?: string;

  constructor(userId?: string) {
    this.sessionInfo = this.createSessionInfo();
    this.userId = userId;
  }

  private createSessionInfo(): SessionInfo {
    return {
      sessionId: this.generateSessionId(),
      startTime: new Date().toISOString(),
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Node.js',
      platform: typeof window !== 'undefined' ? 'web' : 'server',
      gameVersion: '1.0.0-beta.1'
    };
  }

  private createLogEntry(level: LogLevel, message: string, data?: any): LogEntry {
    return {
      level,
      message,
      timestamp: new Date().toISOString(),
      sessionId: this.sessionInfo.sessionId,  // Required session ID
      data: {
        ...data,
        // Include minimal session context
        sessionStartTime: this.sessionInfo.startTime,
        platform: this.sessionInfo.platform,
        gameVersion: this.sessionInfo.gameVersion
      },
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      userAgent: this.sessionInfo.userAgent,
      userId: this.userId
    };
  }

  debug(message: string, data?: any): void {
    const entry = this.createLogEntry('debug', message, data);
    console.debug('[DEBUG]', entry);
  }

  info(message: string, data?: any): void {
    const entry = this.createLogEntry('info', message, data);
    console.info('[INFO]', entry);
  }

  warn(message: string, data?: any): void {
    const entry = this.createLogEntry('warn', message, data);
    console.warn('[WARN]', entry);
  }

  error(message: string, error?: Error, data?: any): void {
    const entry = this.createLogEntry('error', message, {
      ...data,
      error: error?.message,
      stack: error?.stack
    });
    console.error('[ERROR]', entry);
  }

  private generateSessionId(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    const userHash = this.userId ? this.userId.slice(-4) : 'anon';
    return `session-${timestamp}-${userHash}-${random}`;
  }

  // Get session information for debugging or analytics
  getSessionInfo(): SessionInfo {
    return { ...this.sessionInfo };
  }
}
```

### Game Event Logging

```typescript
// ✅ Good: Context-aware game event logging
class Player {
  private logger: GameLogger;
  private eventBus: EventBus;

  constructor(playerID: string, eventBus: EventBus) {
    this.logger = new GameLogger(playerID);
    this.eventBus = eventBus;
    this.setupEventLogging();
  }

  private setupEventLogging(): void {
    // Log significant game events
    this.eventBus.subscribe('LINES_CLEARED', (data) => {
      this.logger.info('Lines cleared', {
        playerID: data.playerID,
        linesCount: data.lines,
        score: data.score,
        level: this.level
      });
    });

    this.eventBus.subscribe('GAME_OVER', (data) => {
      this.logger.info('Game over', {
        playerID: data.playerID,
        finalScore: this.score,
        totalTime: this.getGameDuration(),
        reason: data.reason
      });
    });
  }

  clearLines(lines: number): void {
    try {
      this.logger.debug('Starting line clear operation', { lines });
      
      const clearedLines = this.grid.clearLines(lines);
      const score = this.calculateScore(clearedLines);
      
      this.logger.info('Lines cleared successfully', {
        requested: lines,
        actual: clearedLines,
        scoreEarned: score
      });

      this.eventBus.emit('LINES_CLEARED', {
        playerID: this.id,
        lines: clearedLines,
        score
      });
      
    } catch (error) {
      this.logger.error('Failed to clear lines', error, { requestedLines: lines });
      throw error;
    }
  }
}
```

### Performance Logging

```typescript
// ✅ Good: Performance monitoring with logging
class PerformanceLogger {
  private logger: GameLogger;
  private metrics: Map<string, number> = new Map();

  constructor() {
    this.logger = new GameLogger();
  }

  startTiming(operation: string): void {
    this.metrics.set(operation, performance.now());
  }

  endTiming(operation: string, threshold?: number): void {
    const startTime = this.metrics.get(operation);
    if (!startTime) return;

    const duration = performance.now() - startTime;
    this.metrics.delete(operation);

    if (threshold && duration > threshold) {
      this.logger.warn('Slow operation detected', {
        operation,
        duration: `${duration.toFixed(2)}ms`,
        threshold: `${threshold}ms`
      });
    } else {
      this.logger.debug('Operation completed', {
        operation,
        duration: `${duration.toFixed(2)}ms`
      });
    }
  }

  logFrameRate(): void {
    const fps = this.calculateCurrentFPS();
    
    if (fps < 30) {
      this.logger.warn('Low frame rate detected', { fps });
    } else if (fps < 50) {
      this.logger.info('Frame rate below target', { fps, target: 60 });
    }
  }

  private calculateCurrentFPS(): number {
    // Implementation to calculate current FPS
    return 60; // Placeholder
  }
}

// Usage in game loop
class Game {
  private perfLogger = new PerformanceLogger();

  update(): void {
    this.perfLogger.startTiming('game-update');
    
    // Game update logic
    this.updatePlayers();
    this.updateTetriminoQueue();
    this.processEvents();
    
    this.perfLogger.endTiming('game-update', 16); // 16ms = 60fps threshold
  }

  render(): void {
    this.perfLogger.startTiming('game-render');
    
    // Rendering logic
    this.renderPlayers();
    this.renderUI();
    
    this.perfLogger.endTiming('game-render', 16);
    this.perfLogger.logFrameRate();
  }
}
```

### Error Logging with Context

```typescript
// ✅ Good: Comprehensive error logging
class ErrorHandler {
  private logger: GameLogger;

  constructor() {
    this.logger = new GameLogger();
    this.setupGlobalErrorHandling();
  }

  private setupGlobalErrorHandling(): void {
    // Catch unhandled errors
    window.addEventListener('error', (event) => {
      this.logger.error('Unhandled error', event.error, {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno
      });
    });

    // Catch unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.logger.error('Unhandled promise rejection', 
        event.reason instanceof Error ? event.reason : new Error(event.reason), 
        {
          promise: event.promise
        }
      );
    });
  }

  logGameError(error: GameError, context?: any): void {
    this.logger.error(`Game Error: ${error.message}`, error, {
      code: error.code,
      playerID: error.playerID,
      context
    });
  }

  logValidationError(error: ValidationError, userInput?: any): void {
    this.logger.warn(`Validation Error: ${error.message}`, error, {
      userInput,
      field: error.field
    });
  }
}
```

### Debug Logging for Development

```typescript
// ✅ Good: Development vs Production logging
class Logger {
  private static instance: Logger;
  private isDevelopment: boolean;
  private gameLogger: GameLogger;

  private constructor() {
    this.isDevelopment = process.env.NODE_ENV === 'development';
    this.gameLogger = new GameLogger();
  }

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  // Development-only logging
  debugGrid(grid: Grid, playerID: string): void {
    if (!this.isDevelopment) return;

    this.gameLogger.debug('Grid state debug', {
      playerID,
      gridState: grid.getCells(),
      completedLines: grid.getCompletedLines(),
      height: grid.getHeight()
    });
  }

  debugTetrimino(tetrimino: Tetrimino, action: string): void {
    if (!this.isDevelopment) return;

    this.gameLogger.debug(`Tetrimino ${action}`, {
      shape: tetrimino.shape,
      position: tetrimino.position,
      rotation: tetrimino.rotation,
      color: tetrimino.color
    });
  }

  debugEventBus(eventName: string, data: any, listenersCount: number): void {
    if (!this.isDevelopment) return;

    this.gameLogger.debug('Event bus activity', {
      event: eventName,
      data,
      listenersCount,
      timestamp: Date.now()
    });
  }
}
```

### Backend Logging (Node.js/Winston)

```typescript
// ✅ Good: Winston configuration for backend services
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { 
    service: 'tetrattack-api',
    version: process.env.npm_package_version 
  },
  transports: [
    // Write all logs with importance level of 'error' or less to 'error.log'
    new winston.transports.File({ 
      filename: 'logs/error.log', 
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    
    // Write all logs with importance level of 'info' or less to 'combined.log'
    new winston.transports.File({ 
      filename: 'logs/combined.log',
      maxsize: 5242880, // 5MB
      maxFiles: 10
    })
  ]
});

// Development console logging
if (process.env.NODE_ENV === 'development') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

export { logger };
```

### Logging Best Practices

```typescript
// ✅ Good: Following logging best practices
class BestPracticesExample {
  private logger = Logger.getInstance();

  // 1. Use appropriate log levels
  handleUserAction(action: string): void {
    this.logger.debug('User action initiated', { action }); // Development info
    
    try {
      this.processAction(action);
      this.logger.info('User action completed', { action }); // Business event
    } catch (error) {
      this.logger.error('User action failed', error, { action }); // Error
    }
  }

  // 2. Include relevant context
  processGameState(gameState: GameState): void {
    this.logger.info('Processing game state', {
      playerCount: gameState.playersCount,
      activeScreen: gameState.activeScreen,
      totalScore: gameState.totalScore,
      gameId: gameState.id
    });
  }

  // 3. Don't log sensitive information
  handleLogin(credentials: LoginCredentials): void {
    // ❌ Never log passwords or sensitive data
    // this.logger.info('Login attempt', { credentials });
    
    // ✅ Log only safe information
    this.logger.info('Login attempt', {
      username: credentials.username,
      timestamp: Date.now(),
      userAgent: navigator.userAgent
    });
  }

  // 4. Use structured logging
  recordGameStatistics(player: Player): void {
    this.logger.info('Game statistics', {
      event: 'game_completed',
      playerID: player.id,
      stats: {
        finalScore: player.score,
        level: player.level,
        linesCleared: player.totalLinesCleared,
        gameTime: player.getGameDuration(),
        tetriminosPlaced: player.tetriminosPlaced
      },
      metadata: {
        gameVersion: '1.0.0-beta.1',
        platform: 'web',
        timestamp: Date.now()
      }
    });
  }
}
```

---

## 🚀 Performance Guidelines

### Efficient Event Handling
```typescript
// ✅ Good: Throttled event processing
class InputHandler {
  private lastMoveTime = 0;
  private readonly MOVE_THROTTLE = 100; // ms

  handleMove(direction: 'left' | 'right'): void {
    const now = Date.now();
    if (now - this.lastMoveTime < this.MOVE_THROTTLE) {
      return; // Throttle rapid inputs
    }
    
    this.lastMoveTime = now;
    this.processMove(direction);
  }
}
```

### Memory Management
```typescript
// ✅ Good: Proper cleanup and memory management
class Player {
  private eventBus: EventBus;
  private callbacks: Array<(...args: any[]) => void> = [];

  constructor(eventBus: EventBus) {
    this.eventBus = eventBus;
    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    const onLinesCleared = (data: any) => this.handleLinesCleared(data);
    this.callbacks.push(onLinesCleared);
    this.eventBus.subscribe('LINES_CLEARED', onLinesCleared);
  }

  destroy(): void {
    // Clean up event listeners to prevent memory leaks
    this.callbacks.forEach(callback => {
      this.eventBus.unsubscribe('LINES_CLEARED', callback);
    });
    this.callbacks = [];
  }
}
```

---

## 🎨 P5.js Integration

### Instance Mode Usage
```typescript
// ✅ Good: P5.js instance mode with TypeScript
import p5 from 'p5';

class GameRenderer {
  private p5Instance: p5;
  
  constructor(containerElement: HTMLElement) {
    const sketch = (p: p5) => {
      p.setup = () => {
        p.createCanvas(800, 600);
        p.frameRate(60);
      };

      p.draw = () => {
        p.background(220);
        this.renderGame(p);
      };
    };

    this.p5Instance = new p5(sketch, containerElement);
  }

  private renderGame(p: p5): void {
    // Render game elements using p5 instance
    p.fill(255, 0, 0);
    p.rect(100, 100, 50, 50);
  }

  destroy(): void {
    this.p5Instance.remove();
  }
}
```

### Canvas Optimization
```typescript
// ✅ Good: Efficient rendering with dirty checking
class GridRenderer {
  private lastRenderState: string = '';

  render(p: p5, grid: Grid): void {
    const currentState = grid.getStateHash();
    
    // Only re-render if state changed
    if (currentState === this.lastRenderState) {
      return;
    }

    this.lastRenderState = currentState;
    this.drawGrid(p, grid);
  }
}
```

---

## 🔧 Git & Version Control

### Commit Message Format
```bash
# ✅ Good: Conventional commit format
feat: add multiplayer attack system
fix: resolve tetrimino rotation bug in grid boundaries  
docs: update API documentation for EventBus
refactor: extract score calculation into utility class
test: add comprehensive EventBus integration tests

# ❌ Avoid: Vague or inconsistent messages
update stuff
fix bug
changes
```

### Branch Naming Strategy
```bash
# Feature branches
feature/multiplayer-attacks
feature/bot-ai-improvements

# Bug fixes  
fix/tetrimino-rotation-edge-case
fix/memory-leak-event-listeners

# Documentation
docs/coding-best-practices
docs/api-reference-update

# Refactoring
refactor/extract-score-calculator
refactor/simplify-grid-logic
```

---

## 🛠️ Development Environment

### Package Management with pnpm

This project uses pnpm for fast, efficient package management.

```bash
# Install pnpm (if not already installed)
npm install -g pnpm

# Install dependencies
pnpm install

# Add a package ***NEVER UPDATE DEPENDENCIES DIRECTLY IN PACKAGE.JSON***
# ALWAYS USE PNPM ADD
pnpm add react-query

# Add development dependency
pnpm add -D @types/node eslint prettier

# Remove a package
pnpm remove react-query

# Run scripts
pnpm dev
pnpm build
pnpm test
pnpm lint

# Install specific Node.js version (with nvm)
nvm use  # Uses version from .nvmrc
```

### Development Commands

```bash
# Development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:coverage

# Lint code with ESLint
pnpm lint

# Fix linting issues automatically
pnpm lint:fix

# Format code with Prettier
pnpm format

# Type checking
pnpm type-check

# Generate JSDoc documentation
pnpm docs:generate

# Analyze bundle size
pnpm analyze

## 📋 Style & Conventions

### ESLint Configuration

Comprehensive ESLint setup for TypeScript, React, and Node.js:

```javascript
// eslint.config.js (ESLint v9+ flat config)
import js from '@eslint/js';
import typescript from '@typescript-eslint/eslint-plugin';
import typescriptParser from '@typescript-eslint/parser';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import importPlugin from 'eslint-plugin-import';
import prettier from 'eslint-plugin-prettier';

export default [
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx,js,jsx}'],
    languageOptions: {
      parser: typescriptParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: {
          jsx: true,
        },
        project: './tsconfig.json',
      },
      globals: {
        console: 'readonly',
        process: 'readonly',
        Buffer: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        global: 'readonly',
        module: 'readonly',
        require: 'readonly',
      },
    },
    plugins: {
      '@typescript-eslint': typescript,
      react,
      'react-hooks': reactHooks,
      'jsx-a11y': jsxA11y,
      import: importPlugin,
      prettier,
    },
    rules: {
      // ESLint base rules
      'no-console': 'warn',
      'no-unused-vars': 'off', // Handled by TypeScript
      'prefer-const': 'error',
      'no-var': 'error',
      'object-shorthand': 'error',
      'prefer-template': 'error',

      // TypeScript rules
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-inferrable-types': 'error',
      '@typescript-eslint/prefer-nullish-coalescing': 'error',
      '@typescript-eslint/prefer-optional-chain': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',

      // React rules
      'react/react-in-jsx-scope': 'off', // Not needed with Next.js
      'react/prop-types': 'off', // We use TypeScript
      'react/jsx-uses-react': 'off',
      'react/jsx-uses-vars': 'error',
      'react/jsx-no-unused-vars': 'error',
      'react/jsx-key': 'error',
      'react/jsx-pascal-case': 'error',
      'react/jsx-no-duplicate-props': 'error',
      'react/jsx-boolean-value': ['error', 'never'],

      // React Hooks rules
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',

      // Accessibility rules
      'jsx-a11y/alt-text': 'error',
      'jsx-a11y/anchor-has-content': 'error',
      'jsx-a11y/aria-props': 'error',
      'jsx-a11y/aria-proptypes': 'error',
      'jsx-a11y/aria-unsupported-elements': 'error',
      'jsx-a11y/role-has-required-aria-props': 'error',

      // Import rules
      'import/no-unresolved': 'error',
      'import/named': 'error',
      'import/default': 'error',
      'import/namespace': 'error',
      'import/export': 'error',
      'import/no-duplicates': 'error',
      'import/order': [
        'error',
        {
          groups: [
            'builtin',
            'external',
            'internal',
            'parent',
            'sibling',
            'index',
          ],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],

      // Prettier integration
      'prettier/prettier': 'error',
    },
    settings: {
      react: {
        version: 'detect',
      },
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.json',
        },
      },
    },
  },
  {
    // Specific rules for test files
    files: ['**/*.test.{ts,tsx}', '**/__tests__/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      'no-console': 'off',
    },
  },
  {
    // Specific rules for configuration files
    files: ['*.config.{js,ts}', '*.config.*.{js,ts}'],
    rules: {
      'no-console': 'off',
      '@typescript-eslint/no-var-requires': 'off',
    },
  },
];
```

### JSDoc Documentation Standards

Use JSDoc for comprehensive API documentation:

```typescript
/**
 * @fileoverview User management utilities and API functions.
 * @author Development Team
 * @since 1.0.0
 */

/**
 * Configuration options for user creation.
 * @typedef {Object} CreateUserOptions
 * @property {string} email - User's email address
 * @property {string} name - User's full name
 * @property {string} [avatar] - Optional avatar URL
 * @property {'user'|'admin'} [role='user'] - User role
 */

/**
 * Calculate the discounted price for a product.
 * 
 * @function calculateDiscount
 * @param {number} price - Original price of the product
 * @param {number} discountPercent - Discount percentage (0-100)
 * @param {number} [minAmount=0.01] - Minimum allowed final price
 * @returns {number} Final price after applying discount
 * @throws {Error} Will throw an error if discount_percent is not between 0 and 100
 * 
 * @example
 * // Calculate 20% discount on $100 item
 * const finalPrice = calculateDiscount(100, 20, 1);
 * console.log(finalPrice); // 80
 * 
 * @example
 * // Handle minimum price constraint
 * const finalPrice = calculateDiscount(5, 90, 1);
 * console.log(finalPrice); // 1 (minimum enforced)
 * 
 * @since 1.0.0
 * @see {@link https://example.com/pricing-docs|Pricing Documentation}
 */
export function calculateDiscount(
  price: number,
  discountPercent: number,
  minAmount: number = 0.01
): number {
  if (discountPercent < 0 || discountPercent > 100) {
    throw new Error('Discount percent must be between 0 and 100');
  }
  
  const discounted = price * (1 - discountPercent / 100);
  return Math.max(discounted, minAmount);
}

/**
 * A reusable button component with multiple variants.
 * 
 * @component
 * @param {Object} props - Button component props
 * @param {React.ReactNode} props.children - Button content
 * @param {'primary'|'secondary'|'danger'} [props.variant='primary'] - Button variant style
 * @param {'small'|'medium'|'large'} [props.size='medium'] - Button size
 * @param {Function} [props.onClick] - Click handler function
 * @param {boolean} [props.disabled=false] - Whether button is disabled
 * @param {string} [props.className] - Additional CSS classes
 * @param {...*} [props.rest] - Additional props passed to button element
 * @returns {JSX.Element} JSX element representing the button
 * 
 * @example
 * // Basic usage
 * <Button variant="primary" size="large" onClick={handleClick}>
 *   Click me
 * </Button>
 * 
 * @example
 * // Disabled state
 * <Button disabled variant="secondary">
 *   Loading...
 * </Button>
 * 
 * @since 1.0.0
 */
interface ButtonProps {
  /** Button content */
  children: React.ReactNode;
  /** Button variant style */
  variant?: 'primary' | 'secondary' | 'danger';
  /** Button size */
  size?: 'small' | 'medium' | 'large';
  /** Click handler */
  onClick?: () => void;
  /** Whether button is disabled */
  disabled?: boolean;
  /** Additional CSS classes */
  className?: string;
}

export function Button({ 
  children, 
  variant = 'primary', 
  size = 'medium', 
  onClick, 
  disabled = false,
  className = '',
  ...rest
}: ButtonProps): JSX.Element {
  // Implementation here
}

/**
 * Custom hook for managing user authentication state.
 * 
 * @hook
 * @returns {Object} Authentication state and methods
 * @returns {User|null} returns.user - Current authenticated user
 * @returns {boolean} returns.isLoading - Loading state
 * @returns {boolean} returns.isAuthenticated - Authentication status
 * @returns {Function} returns.login - Login function
 * @returns {Function} returns.logout - Logout function
 * @returns {Function} returns.refresh - Refresh authentication function
 * 
 * @example
 * function MyComponent() {
 *   const { user, isLoading, login, logout } = useAuth();
 *   
 *   if (isLoading) return <div>Loading...</div>;
 *   
 *   return user ? (
 *     <button onClick={logout}>Logout {user.name}</button>
 *   ) : (
 *     <button onClick={() => login('email', 'password')}>Login</button>
 *   );
 * }
 * 
 * @since 1.0.0
 */
export function useAuth() {
  // Hook implementation
}

/**
 * API service for user management operations.
 * 
 * @namespace UserService
 * @since 1.0.0
 */
export const UserService = {
  /**
   * Fetch user by ID.
   * 
   * @async
   * @function UserService.getById
   * @param {string} userId - User ID to fetch
   * @returns {Promise<User>} Promise resolving to user data
   * @throws {APIError} When user is not found or request fails
   * 
   * @example
   * try {
   *   const user = await UserService.getById('123');
   *   console.log(user.name);
   * } catch (error) {
   *   console.error('Failed to fetch user:', error.message);
   * }
   */
  async getById(userId: string): Promise<User> {
    // Implementation
  },

  /**
   * Create a new user.
   * 
   * @async
   * @function UserService.create
   * @param {CreateUserOptions} userData - User data for creation
   * @returns {Promise<User>} Promise resolving to created user
   * @throws {ValidationError} When user data is invalid
   * @throws {APIError} When creation fails
   */
  async create(userData: CreateUserOptions): Promise<User> {
    // Implementation
  }
};
```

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

---

## 🎯 Code Review Checklist

### Before Committing
- [ ] **Single Responsibility**: Each function/class has one clear purpose
- [ ] **Type Safety**: All TypeScript types are explicit and strict
- [ ] **Documentation**: Public methods have JSDoc comments
- [ ] **Error Handling**: Proper error handling with custom error types
- [ ] **Testing**: Unit tests cover core functionality
- [ ] **Performance**: No obvious performance bottlenecks
- [ ] **Memory**: Event listeners and resources are properly cleaned up
- [ ] **Consistency**: Follows established patterns and naming conventions

### Pull Request Standards
- [ ] **Description**: Clear explanation of changes and motivation
- [ ] **Tests**: All tests pass and new functionality is tested
- [ ] **Documentation**: README/docs updated if needed
- [ ] **Breaking Changes**: Clearly documented if any
- [ ] **Size**: Focused changes, not trying to solve too many problems

---

## 📚 Resources and References

### TypeScript Resources
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Effective TypeScript](https://effectivetypescript.com/)

### Testing Resources
- [Jest Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)
- [Testing Trophy](https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications)

### Architecture Patterns
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Event-Driven Architecture](https://martinfowler.com/articles/201701-event-driven.html)

---

*This document is maintained alongside the codebase. Please update it as patterns evolve and new best practices emerge.*