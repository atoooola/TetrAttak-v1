# TetrAtak V2 Architecture - Core Engine Classes

## Core Game Engine (Shared Layer)

### 1. Game State Management

```typescript
// Core game state controller
export class GameEngine {
  private ruleEngine: RuleEngine;
  private physicsEngine: PhysicsEngine;
  private scoringEngine: ScoringEngine;
  private bonusManager: BonusManager;
  private eventBus: EventBus;
  
  constructor(settings: GameSettings) {}
  
  update(deltaTime: number): void {}
  tick(): GameStateDelta {}
  applyInput(playerId: string, input: PlayerInput): InputResult {}
  getState(): GameState {}
  validateState(): boolean {}
}

// Physics and movement engine
export class PhysicsEngine {
  private gravity: GravityManager;
  private collision: CollisionDetector;
  private movement: MovementEngine;
  
  updatePiecePositions(deltaTime: number): void {}
  checkCollisions(piece: Tetromino, grid: GameGrid): CollisionResult {}
  applyGravity(players: PlayerState[]): void {}
  validateMovement(piece: Tetromino, direction: Movement): boolean {}
}

// Enhanced rule processing engine
export class RuleEngine {
  private tetrisRules: TetrisRuleSet;
  private battleRules: BattleRuleSet;
  
  validatePiecePlacement(piece: Tetromino, grid: GameGrid): boolean {}
  processLineClears(grid: GameGrid): LineClearResult {}
  checkVictoryConditions(players: PlayerState[], mode: GameMode): VictoryResult {}
  validateInput(input: PlayerInput, player: PlayerState): boolean {}
}
```

### 2. Enhanced Data Models

```typescript
// Core game state
export interface GameState {
  id: string;
  mode: GameMode;
  settings: GameSettings;
  players: Map<string, PlayerState>;
  sharedQueue: TetriminoQueue;
  roomState: RoomState;
  startTime: number;
  currentTick: number;
  events: GameEvent[];
}

// Enhanced player state with v2 features
export interface PlayerState {
  // Identity & Connection
  id: string;
  name: string;
  isBot: boolean;
  isLocal: boolean;
  connection?: WebSocket;
  latency: number;
  
  // Game Mechanics
  grid: EnhancedGrid;
  currentPiece: Tetromino | null;
  holdPiece: Tetromino | null;
  nextPieces: Tetromino[]; // 7-bag preview
  canHold: boolean;
  
  // Enhanced Bonus System
  bonusQueue: BonusQueueSystem;
  activeEffects: ActiveEffect[];
  
  // Scoring & Stats
  score: number;
  level: number;
  linesCleared: number;
  piecesPlaced: number;
  combos: number;
  backToBack: boolean;
  
  // Battle Metrics
  linesSent: number;
  linesReceived: number;
  bonusesUsed: number;
  attacksLanded: number;
  
  // State & Performance
  isAlive: boolean;
  isReady: boolean;
  pps: number; // pieces per second
  lpm: number; // lines per minute
  lastInputTime: number;
  
  // Temporary Effects
  speedModifier: number;
  effectEndTime: number;
}

// Enhanced grid with thickness system
export interface EnhancedGrid {
  width: number;
  height: number;
  blocks: EnhancedBlock[][];
  metadata: GridMetadata;
  bonusMarkers: Map<string, Position>;
  dangerLevel: number; // 0.0-1.0 based on height
}

// Enhanced block with thickness mechanics
export interface EnhancedBlock {
  id: string;
  position: Position;
  color: BlockColor;
  thickness: 1 | 2 | 3;
  durability: number;
  pieceId: string;
  placedAt: number;
  effects: BlockEffect[];
  bonusType?: BonusType;
}
```

### 3. Bonus System Architecture

```typescript
// Comprehensive bonus management
export class BonusManager {
  private generator: BonusGenerator;
  private processor: BonusProcessor;
  private effects: EffectManager;
  
  generateBonus(triggerEvent: LineClearEvent): Bonus[] {}
  captureBonus(playerId: string, bonus: Bonus): void {}
  useBonus(playerId: string, bonusIndex: number, targetId?: string): BonusResult {}
  processEffectQueues(players: PlayerState[]): void {}
  cleanupExpiredEffects(): void {}
}

// Bonus generation with weighted probability
export class BonusGenerator {
  private weights: BonusSpawnWeights;
  private rng: SeededRandom;
  
  generateFromLineClear(lines: number, grid: EnhancedGrid): Bonus[] {}
  selectBonusType(): BonusType {}
  placeBonusOnGrid(grid: EnhancedGrid): Position[] {}
  calculateSpawnWeight(position: Position): number {}
}

// Bonus effect processor
export class BonusProcessor {
  private effects: Map<BonusType, BonusEffect>;
  
  applyBonus(bonus: Bonus, target: PlayerState, source: PlayerState): BonusResult {}
  
  // Individual bonus implementations
  private applyClearBonus(target: EnhancedGrid): BonusResult {}
  private applyFlushBonus(target: EnhancedGrid): BonusResult {}
  private applyAddLineBonus(target: EnhancedGrid): BonusResult {}
  private applyExchangeBonus(player1: PlayerState, player2: PlayerState): BonusResult {}
  private applyPlusShapeBonus(target: PlayerState): BonusResult {}
  private applyNukeBonus(target: EnhancedGrid): BonusResult {}
  private applyBoostBonus(target: PlayerState): BonusResult {}
  private applySlowBonus(target: PlayerState): BonusResult {}
  private applyClearBonusesBonus(target: EnhancedGrid): BonusResult {}
  private applyGravityBonus(target: EnhancedGrid): BonusResult {}
}

// Queue system for bonuses
export interface BonusQueueSystem {
  captured: Bonus[]; // Bottom display - infinite with limit 10 visible
  incoming: BonusEffect[]; // Left display - infinite with limit 12 visible
  nextApplicationTime: number;
  displayLimits: {
    captured: 10;
    incoming: 12;
  };
}
```

### 4. Tetromino and Grid Systems

```typescript
// Enhanced tetromino with v2 features
export class EnhancedTetromino extends Tetromino {
  thickness: number;
  isSpecialPiece: boolean;
  effects: PieceEffect[];
  
  constructor(type: TetrominoType, thickness: number = 1) {}
  
  getBlocksAtRotation(rotation: number): RelativePosition[] {}
  canPlaceAt(position: Position, grid: EnhancedGrid): boolean {}
  applyWallKicks(grid: EnhancedGrid, rotation: number): Position | null {}
}

// Grid operations with thickness support
export class GridOperations {
  static checkLineClear(grid: EnhancedGrid, y: number): boolean {}
  static clearLine(grid: EnhancedGrid, y: number): number {}
  static applyGravity(grid: EnhancedGrid): number {}
  static addGarbageLine(grid: EnhancedGrid): boolean {}
  static compressGrid(grid: EnhancedGrid): number {}
  static findCompleteLines(grid: EnhancedGrid): number[] {}
  static countThickBlocks(grid: EnhancedGrid): number {}
  static getHighestLine(grid: EnhancedGrid): number {}
}

// 7-bag tetromino generation
export class TetriminoQueue {
  private bags: TetrominoType[][];
  private currentBag: TetrominoType[];
  private nextPieces: Tetromino[];
  private rng: SeededRandom;
  
  constructor(seed?: number) {}
  
  getNext(): Tetromino {}
  peek(count: number): Tetromino[] {}
  generateBag(): TetrominoType[] {}
  createSpecialPiece(type: TetrominoType, thickness: number): Tetromino {}
}
```

### 5. Event System

```typescript
// Centralized event bus
export class EventBus {
  private listeners: Map<EventType, EventListener[]>;
  private eventHistory: GameEvent[];
  
  subscribe(eventType: EventType, listener: EventListener): void {}
  unsubscribe(eventType: EventType, listener: EventListener): void {}
  emit(event: GameEvent): void {}
  getHistory(): GameEvent[] {}
  clearHistory(): void {}
}

// Game events with enhanced data
export interface GameEvent {
  id: string;
  type: EventType;
  playerId: string;
  timestamp: number;
  tick: number;
  data: EventData;
  priority: EventPriority;
}

export enum EventType {
  // Piece Events
  PIECE_SPAWNED = 'PIECE_SPAWNED',
  PIECE_MOVED = 'PIECE_MOVED',
  PIECE_ROTATED = 'PIECE_ROTATED',
  PIECE_LOCKED = 'PIECE_LOCKED',
  PIECE_HELD = 'PIECE_HELD',
  
  // Line Events
  LINE_CLEAR = 'LINE_CLEAR',
  MULTIPLE_LINES = 'MULTIPLE_LINES',
  TSPIN_DETECTED = 'TSPIN_DETECTED',
  PERFECT_CLEAR = 'PERFECT_CLEAR',
  
  // Bonus Events
  BONUS_GENERATED = 'BONUS_GENERATED',
  BONUS_CAPTURED = 'BONUS_CAPTURED',
  BONUS_USED = 'BONUS_USED',
  BONUS_EFFECT_APPLIED = 'BONUS_EFFECT_APPLIED',
  
  // Player Events
  PLAYER_LEVEL_UP = 'PLAYER_LEVEL_UP',
  PLAYER_KO = 'PLAYER_KO',
  PLAYER_TARGET_CHANGED = 'PLAYER_TARGET_CHANGED',
  
  // Game Events
  GAME_START = 'GAME_START',
  GAME_END = 'GAME_END',
  GAME_PAUSE = 'GAME_PAUSE',
  VICTORY_ACHIEVED = 'VICTORY_ACHIEVED'
}
```

### 6. Scoring System

```typescript
// Enhanced scoring with battle metrics
export class ScoringEngine {
  private baseScoring: BaseScoringRules;
  private battleScoring: BattleScoringRules;
  private comboTracker: ComboTracker;
  
  calculateScore(event: ScoringEvent, player: PlayerState): number {}
  updatePlayerScore(playerId: string, points: number): void {}
  getPlayerRanking(): PlayerRanking[] {}
  
  // Specific scoring methods
  calculateLineClearScore(lines: number, level: number, isTSpin: boolean): number {}
  calculateBattleBonus(action: BattleAction): number {}
  calculateComboBonus(combo: number, level: number): number {}
  calculatePerfectClearBonus(lines: number): number {}
}

// Battle-specific scoring rules
export class BattleScoringRules {
  static readonly BONUS_CAPTURE = 50;
  static readonly ATTACK_BONUS_USE = 100;
  static readonly DEFENSE_BONUS_USE = 50;
  static readonly LINES_SENT = 50; // per line
  static readonly LINES_DEFENDED = 25; // per line
  static readonly ELIMINATION_BONUS = 500;
  static readonly SURVIVAL_BONUS = 100; // per minute
}
```

This core architecture provides:
- **Shared Logic**: Consistent game rules across client/server
- **Event-Driven Design**: Loose coupling between components
- **Enhanced Features**: Thickness system, advanced bonuses, battle mechanics
- **Extensibility**: Easy to add new bonus types, game modes, scoring rules
- **Type Safety**: Comprehensive TypeScript interfaces
- **Performance**: Efficient data structures and algorithms

The core engine can be imported by both frontend and backend with platform-specific adapters.