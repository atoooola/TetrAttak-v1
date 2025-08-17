# TetrAtak - Multiplayer Tetris with Attack/Defense
## Part 1: Requirements and Core Design

**Version:** 1.0  
**Date:** August 16, 2025  
**Document Type:** Technical Specification - Part 1 of 4  

---

## Table of Contents - Part 1

1. [Project Overview](#1-project-overview)
2. [Functional Requirements](#2-functional-requirements)
3. [Non-Functional Requirements](#3-non-functional-requirements)
4. [System Architecture](#4-system-architecture)
5. [Data Models and Structures](#5-data-models-and-structures)

**Other Parts:**
- Part 2: Game Logic and Network Architecture (Sections 6-7)
- Part 3: User Interface and Bot AI (Sections 8-9)
- Part 4: Performance, Security, Testing & Implementation (Sections 10-14)

---

## 1. Project Overview

### 1.1 Product Vision

TetrAtak is a competitive multiplayer Tetris game featuring innovative attack/defense mechanics through a strategic bonus system. Players compete in rooms of 2-12 participants, using captured bonuses to attack opponents or defend themselves while maintaining classic Tetris gameplay with a retro gaming aesthetic.

### 1.2 Key Features

- **Multiplayer Support:** 2-12 players per game with local co-op (1-2 players per device)
- **Bonus System:** 10 unique attack/defense bonuses with strategic depth
- **Multiple Game Modes:** Survival, Score Attack, Classic Duel, and Race
- **AI Opponents:** Intelligent bots with adjustable difficulty
- **Real-time Competition:** <150ms latency with server-authoritative gameplay
- **Cross-Platform:** Web-based with mobile and desktop support

### 1.3 Target Audience

- **Primary:** Competitive Tetris players seeking multiplayer experiences
- **Secondary:** Casual puzzle game enthusiasts
- **Tertiary:** Esports communities and tournament organizers

---

## 2. Functional Requirements

### 2.1 Core Gameplay Mechanics

#### 2.1.1 Standard Tetris Rules
- **Grid Size:** 10×20 standard playing field
- **Piece System:** 7-piece bag randomization (I, O, T, S, Z, J, L) + special "+" shape
- **Controls:** Move, rotate, soft drop, hard drop, hold
- **Line Clearing:** Standard horizontal line completion
- **Gravity:** Progressive speed increase by level

**Special Piece System:**
- **"+" Shape:** Cross-shaped piece with 2 thickness units
- **Availability:** Only appears through bonus system, never in random generation
- **Properties:** 5 blocks arranged in cross pattern, each with thickness 2
- **Usage:** Provides strategic defensive capabilities when obtained

#### 2.1.2 Enhanced Block System
```typescript
interface EnhancedBlock {
  thickness: 1 | 2 | 3; // Number of line clears required
  durability: number;   // Current clears remaining
  color: BlockColor;
  effects?: BlockEffect[]; // Visual/audio effects
}
```

**Thickness Mechanics:**
- **Thickness 1:** Standard blocks, cleared in one line clear
- **Thickness 2:** Requires 2 line clears, becomes thickness 1 after first clear
- **Thickness 3:** Requires 3 line clears, decrements with each clear
- **Visual Indication:** Darker/brighter blocks indicate higher thickness

#### 2.1.3 Advanced Scoring System

**Base Scoring:**
```
Line Clear Scoring (× Level):
- Single: 100 points
- Double: 300 points  
- Triple: 500 points
- Tetris: 800 points

T-Spin Scoring (× Level):
- T-Spin Single: 800 points
- T-Spin Double: 1,200 points
- T-Spin Triple: 1,600 points

Perfect Clear Bonuses:
- PC Single: 800 points
- PC Double: 1,200 points
- PC Triple: 1,800 points
- PC Tetris: 2,000 points
```

**Combo System:**
- Combo n = n × 50 × Level
- Resets when no lines cleared

**Drop Bonuses:**
- Soft Drop: +1 point per cell
- Hard Drop: +2 points per cell

**Battle Bonuses:**
- Bonus Capture: +50 points
- Attack Bonus Usage: +100 points
- Defense Bonus Usage: +50 points
- Lines Sent: +50 points per line
- Lines Defended: +25 points per line

**Back-to-Back (B2B):**
- +50% score for consecutive Tetris or T-Spin actions
- Maintains until broken by Single/Double/Triple

### 2.2 Innovative Bonus System

#### 2.2.1 Bonus Generation Rules

**Generation Triggers:**
```typescript
const BONUS_GENERATION = {
  2: 1, // 2 lines cleared → 1 bonus
  3: 2, // 3 lines cleared → 2 bonuses  
  4: 3  // 4 lines cleared → 3 bonuses
};
```

**Spawning Mechanism:**
1. Bonuses spawn on existing blocks with weighted probability
2. Lower rows have higher spawn probability
3. Weight formula: `weight = (20 - y) + 1`
4. Multiple bonuses can spawn on same line clear

#### 2.2.2 Bonus Types and Effects

| Symbol | Name | Effect | Category | Probability | Color |
|--------|------|--------|----------|-------------|-------|
| (-) | Clear | Removes bottom line from target | Attack | 20% | Light Purple |
| (F) | Flush | Clears all lines from target | Attack | 5% | Light Purple |
| (A) | Add Line | Adds garbage line at bottom | Attack | 20% | Light Purple |
| (X) | Exchange | Swaps grids between two players | Attack | 5% | Light Purple |
| (+) | Plus Shape | Replaces hold piece with thick cross | Defense | 15% | Light Blue |
| (N) | Nuke | Removes 5 random blocks, thickens 5 others | Attack | 5% | Light Purple |
| (B) | Boost | +2 speed levels temporarily (10 seconds) | Attack | 10% | Light Purple |
| (S) | Slow | -2 speed levels temporarily (10 seconds) | Defense | 10% | Light Blue |
| (C) | Clear Bonuses | Removes all visible bonuses from target grid | Attack | 5% | Light Purple |
| (G) | Gravity | Compresses grid, removes floating blocks | Defense | 5% | Light Blue |

**Detailed Effect Specifications:**

**Clear (-) Bonus:**
```typescript
function applyClearBonus(targetGrid: GameGrid): BonusResult {
  const bottomLine = findBottomNonEmptyLine(targetGrid);
  if (bottomLine !== null) {
    clearLine(targetGrid, bottomLine);
    applyGravity(targetGrid);
    return { success: true, linesAffected: 1 };
  }
  return { success: false };
}
```

**Flush (F) Bonus:**
```typescript
function applyFlushBonus(targetGrid: GameGrid): BonusResult {
  const lineCount = countNonEmptyLines(targetGrid);
  clearAllLines(targetGrid);
  return { success: true, linesAffected: lineCount };
}
```

**Add Line (A) Bonus:**
```typescript
function applyAddLineBonus(targetGrid: GameGrid): BonusResult {
  const garbageLine = generateGarbageLine();
  insertLineAtBottom(targetGrid, garbageLine);
  shiftGridUp(targetGrid);
  return { success: true, linesAffected: 1 };
}
```

**Plus Shape (+) Bonus:**
```typescript
const PLUS_SHAPE_PATTERN = [
  [0, 1, 0],
  [1, 1, 1],
  [0, 1, 0]
];

function applyPlusShapeBonus(playerState: PlayerState): BonusResult {
  const plusPiece = createCustomPiece(PLUS_SHAPE_PATTERN, 2); // thickness 2
  // Replace current hold piece with plus shape
  playerState.holdPiece = plusPiece;
  playerState.canHold = true; // Allow immediate use
  return { success: true, message: 'Plus shape added to hold' };
}
```

**Nuke (N) Bonus:**
```typescript
function applyNukeBonus(targetGrid: GameGrid): BonusResult {
  const allBlocks = getAllBlockPositions(targetGrid);
  const toRemove = selectRandomBlocks(allBlocks, 5);
  const toThicken = selectRandomBlocks(allBlocks.filter(b => !toRemove.includes(b)), 5);
  
  removeBlocks(targetGrid, toRemove);
  thickenBlocks(targetGrid, toThicken);
  applyGravity(targetGrid);
  
  return { 
    success: true, 
    blocksAffected: toRemove.length + toThicken.length 
  };
}
```

#### 2.2.3 Bonus Queue System

**Capture Queue (Bottom of Screen):**
- FIFO queue storing infinite captured bonuses
- Display shows first 10 bonuses only
- Scrollable interface for viewing additional bonuses
- Click/tap to use bonus on self or select target

**Effect Queue (Left Side of Grid):**
- FIFO queue of infinite incoming effects
- Display shows first 12 effects only
- Applied every 3 seconds automatically
- Next bonus blinks to indicate timing
- Cannot be prevented once in queue

```typescript
interface BonusQueueSystem {
  capturedQueue: Bonus[];      // Infinite storage, display first 10
  incomingQueue: BonusEffect[]; // Infinite storage, display first 12
  nextApplicationTime: number;  // Timestamp for next effect
  displayLimit: {
    captured: 10;              // Max visible captured bonuses
    incoming: 12;              // Max visible incoming effects
  };
  applicationInterval: 3000;    // 3 seconds
}
```

### 2.3 Multiplayer Modes

#### 2.3.1 Survival (Battle Royale)
- **Objective:** Be the last player standing
- **Elimination:** Grid fills to top (Game Over)
- **Duration:** Variable (until 1 player remains)
- **Scoring:** Survival placement + accumulated score

#### 2.3.2 Score Attack
- **Objective:** Highest score within time/piece limit
- **Time Limit:** 2-10 minutes (configurable)
- **Piece Limit:** 100-500 pieces (alternative mode)
- **Winner:** Player with highest score at end

#### 2.3.3 Classic Duel
- **Format:** 1v1 or 2v2 teams
- **Objective:** Eliminate opponent(s)
- **Team Mode:** Shared bonus pools, coordinated attacks
- **Duration:** Until all opponents eliminated

#### 2.3.4 Race Mode
- **Objective:** First player to clear target number of lines
- **Line Targets:** 40, 60, 80, 100, or 120 lines (configurable)
- **Winner:** First to reach line goal
- **Strategy:** Speed vs. bonus usage for interference
- **Duration:** Typically 2-5 minutes depending on target

### 2.4 Room Management

#### 2.4.1 Matchmaking System
```typescript
interface MatchmakingRequest {
  playerId: string;
  preferredMode: GameMode;
  skillLevel?: number;
  maxWaitTime: number; // seconds
  allowBots: boolean;
}

interface MatchmakingResult {
  roomId: string;
  estimatedWaitTime: number;
  playersFound: number;
  botsAdded: number;
}
```

**Quick Match Algorithm:**
1. Search for rooms with open slots
2. Prioritize rooms with similar skill levels
3. Fall back to any available room after 30 seconds
4. Create new room if none available
5. Fill with bots if enabled and insufficient players

#### 2.4.2 Private Rooms
```typescript
interface PrivateRoom {
  code: string;        // 6-character alphanumeric
  hostId: string;
  settings: RoomSettings;
  password?: string;   // Optional password protection
  isLocked: boolean;   // Prevent new joins
}

interface RoomSettings {
  maxPlayers: number;          // 2-12
  gameMode: GameMode;
  timeLimit?: number;          // Score Attack
  pieceLimit?: number;         // Score Attack  
  targetLines?: number;        // Victory condition (RACE: 40/60/80/100/120)
  bonusFrequency: number;      // 0.0-2.0 multiplier
  allowBots: boolean;
  botDifficulty: BotDifficulty;
  speedLevel: number;          // Starting speed
}
```

### 2.5 Local Multiplayer

#### 2.5.1 Split-Screen Support
- **Layout:** Horizontal split for 2 players
- **Controls:** Separate key bindings per player
- **Display:** Each player has full feature set
- **Performance:** Maintain 60 FPS with dual rendering

#### 2.5.2 Control Schemes
```typescript
interface PlayerControls {
  moveLeft: KeyCode;
  moveRight: KeyCode;
  softDrop: KeyCode;
  hardDrop: KeyCode;
  rotateCW: KeyCode;
  rotateCCW: KeyCode;
  hold: KeyCode;
  useBonus: KeyCode;
}

const DEFAULT_P1_CONTROLS: PlayerControls = {
  moveLeft: 'KeyA',
  moveRight: 'KeyD', 
  softDrop: 'KeyS',
  hardDrop: 'Space',
  rotateCW: 'KeyW',
  rotateCCW: 'KeyQ',
  hold: 'KeyE',
  useBonus: 'KeyR'
};

const DEFAULT_P2_CONTROLS: PlayerControls = {
  moveLeft: 'ArrowLeft',
  moveRight: 'ArrowRight',
  softDrop: 'ArrowDown', 
  hardDrop: 'Enter',
  rotateCW: 'ArrowUp',
  rotateCCW: 'ShiftRight',
  hold: 'ControlRight',
  useBonus: 'AltRight'
};
```

---

## 3. Non-Functional Requirements

### 3.1 Performance Requirements

#### 3.1.1 Latency and Responsiveness
- **Network Latency:** <150ms round-trip time
- **Input Lag:** <16ms (1 frame at 60 FPS)
- **Frame Rate:** Consistent 60 FPS on target platforms
- **Server Tick Rate:** 10-20 Hz (50-100ms intervals)

#### 3.1.2 Scalability
- **Concurrent Rooms:** ≥100 rooms per server instance
- **Players per Room:** 2-12 players supported
- **Server Capacity:** 1,000+ concurrent players per region
- **Horizontal Scaling:** Stateless room architecture

#### 3.1.3 Resource Usage
```typescript
interface PerformanceTargets {
  // Client-side
  maxCPUUsage: 30;        // % of single core
  maxMemoryUsage: 512;    // MB
  maxBandwidth: 50;       // kbps per player
  
  // Server-side  
  roomMemoryFootprint: 10; // MB per room
  cpuPerRoom: 5;          // % utilization
  networkPerRoom: 100;    // kbps total
}
```

### 3.2 Reliability and Availability

#### 3.2.1 Connection Management
- **Reconnection Window:** 5-30 seconds
- **Disconnect Handling:** Auto-convert to bot after 30s
- **Connection Recovery:** Resume from last confirmed state
- **Graceful Degradation:** Continue with bots if players disconnect

#### 3.2.2 Error Handling
```typescript
interface ErrorRecovery {
  networkErrors: {
    timeout: 5000;        // ms before retry
    maxRetries: 3;
    backoffMultiplier: 2.0;
  };
  
  gameStateErrors: {
    enableRollback: true;
    maxRollbackFrames: 60; // 1 second at 60 FPS
    checksumValidation: true;
  };
  
  serverErrors: {
    automaticFailover: true;
    stateBackupInterval: 1000; // ms
    maxRecoveryTime: 10000;    // ms
  };
}
```

### 3.3 Security Requirements

#### 3.3.1 Anti-Cheat Measures
- **Server Authority:** All game state on server
- **Input Validation:** Strict bounds checking
- **Rate Limiting:** Prevent input flooding
- **State Verification:** Periodic checksum validation
- **Secure Communication:** WSS encryption

#### 3.3.2 Data Protection
```typescript
interface SecurityMeasures {
  encryption: {
    inTransit: 'TLS 1.3';
    webSockets: 'WSS';
    keyRotation: '24h';
  };
  
  validation: {
    inputSanitization: true;
    rateLimiting: {
      inputsPerSecond: 30;
      messagesPerMinute: 100;
    };
    checksumValidation: {
      interval: 5000; // ms
      tolerance: 3;   // allowed discrepancies
    };
  };
  
  monitoring: {
    suspiciousActivity: true;
    performanceMetrics: true;
    errorTracking: true;
  };
}
```

### 3.4 Compatibility and Accessibility

#### 3.4.1 Platform Support
- **Desktop Browsers:** Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Mobile Browsers:** Chrome Mobile 90+, Safari Mobile 14+
- **Input Methods:** Keyboard, touch, gamepad (future)
- **Screen Sizes:** 320px minimum width, responsive design

#### 3.4.2 Accessibility Features
```typescript
interface AccessibilityFeatures {
  visual: {
    colorBlindSupport: true;
    highContrastMode: true;
    fontSizeScaling: [0.8, 1.0, 1.2, 1.4];
    screenReaderSupport: true;
  };
  
  motor: {
    customKeyBindings: true;
    holdToRepeat: true;
    gestureAlternatives: true;
  };
  
  cognitive: {
    gameSpeedOptions: [0.5, 0.75, 1.0, 1.25, 1.5];
    simplifiedUI: true;
    tutorialMode: true;
  };
}
```

---

## 4. System Architecture

### 4.1 High-Level Architecture

```plantuml
@startuml TetrisArchitecture
!define RECTANGLE class

package "Client Tier" {
  [Web Browser] as WB
  [Game Client] as GC
  [Rendering Engine] as RE
  [Input Manager] as IM
  [Audio System] as AS
  [Network Client] as NC
  
  WB --> GC
  GC --> RE
  GC --> IM  
  GC --> AS
  GC --> NC
}

package "Application Tier" {
  [Load Balancer] as LB
  [Game Server] as GS
  [Room Manager] as RM
  [Matchmaking Service] as MS
  [Bot AI Service] as BAS
  
  LB --> GS
  GS --> RM
  GS --> MS
  GS --> BAS
}

package "Data Tier" {
  [Game State Cache] as GSC
  [Player Statistics] as PS
  [Configuration Store] as CS
  [Analytics DB] as ADB
  
  GS --> GSC
  GS --> PS
  GS --> CS
  GS --> ADB
}

package "Shared Logic" {
  [Game Engine Core] as GEC
  [Physics Engine] as PE
  [Scoring System] as SS
  [Bonus Manager] as BM
  
  GEC --> PE
  GEC --> SS
  GEC --> BM
}

NC <--> LB : WSS
GC --> GEC : Shared Code
GS --> GEC : Shared Code

cloud "CDN" {
  [Static Assets] as SA
  [Audio Files] as AF
  [Sprites/Textures] as ST
}

WB <-- SA
AS <-- AF  
RE <-- ST

@enduml
```

### 4.2 Client Architecture

#### 4.2.1 Game Loop Structure
```typescript
class GameClient {
  private renderLoop: AnimationFrameLoop;
  private networkLoop: IntervalLoop;
  private inputManager: InputManager;
  private renderer: GameRenderer;
  private audioSystem: AudioSystem;
  private networkClient: NetworkClient;
  
  constructor() {
    this.initializeSubsystems();
    this.setupEventHandlers();
  }
  
  start(): void {
    // 60 FPS render loop
    this.renderLoop = new AnimationFrameLoop(() => {
      this.update(16.67); // ~16.67ms per frame
      this.render();
    });
    
    // 20 Hz network loop  
    this.networkLoop = new IntervalLoop(() => {
      this.sendInputBatch();
      this.processNetworkMessages();
    }, 50);
    
    this.renderLoop.start();
    this.networkLoop.start();
  }
  
  update(deltaTime: number): void {
    this.inputManager.update();
    this.gameEngine.update(deltaTime);
    this.audioSystem.update();
    this.networkClient.update();
  }
  
  render(): void {
    this.renderer.clear();
    this.renderer.renderGame(this.gameEngine.getState());
    this.renderer.renderUI(this.uiState);
    this.renderer.present();
  }
}
```

#### 4.2.2 Client-Side Prediction
```typescript
class PredictiveGameEngine {
  private confirmedState: GameState;
  private predictedState: GameState;
  private inputHistory: InputEvent[] = [];
  private lastConfirmedTick: number = 0;
  
  applyInput(input: InputEvent): void {
    // Store input for potential rollback
    this.inputHistory.push(input);
    
    // Apply immediately for responsiveness
    this.predictedState = this.gameLogic.applyInput(this.predictedState, input);
    
    // Send to server
    this.networkClient.sendInput(input);
  }
  
  onServerUpdate(serverState: GameStateDelta): void {
    this.confirmedState = serverState.gameState;
    this.lastConfirmedTick = serverState.tickId;
    
    // Rollback and replay for correction
    this.rollbackAndReplay();
    
    // Clean up old inputs
    this.inputHistory = this.inputHistory.filter(
      input => input.tickId > this.lastConfirmedTick
    );
  }
  
  private rollbackAndReplay(): void {
    // Start from confirmed state
    this.predictedState = { ...this.confirmedState };
    
    // Re-apply unconfirmed inputs
    const unconfirmedInputs = this.inputHistory.filter(
      input => input.tickId > this.lastConfirmedTick
    );
    
    for (const input of unconfirmedInputs) {
      this.predictedState = this.gameLogic.applyInput(this.predictedState, input);
    }
  }
}
```

### 4.3 Server Architecture

#### 4.3.1 Room-Based Architecture
```typescript
class GameServer {
  private rooms: Map<string, GameRoom> = new Map();
  private playerConnections: Map<string, WebSocket> = new Map();
  private matchmakingQueue: MatchmakingQueue;
  private botManager: BotManager;
  
  onPlayerConnect(ws: WebSocket, playerId: string): void {
    this.playerConnections.set(playerId, ws);
    this.setupPlayerHandlers(ws, playerId);
  }
  
  onPlayerDisconnect(playerId: string): void {
    const room = this.findPlayerRoom(playerId);
    if (room) {
      room.handlePlayerDisconnect(playerId);
      this.scheduleReconnectionWindow(playerId, room);
    }
    this.playerConnections.delete(playerId);
  }
  
  createRoom(settings: RoomSettings): GameRoom {
    const roomId = generateRoomId();
    const room = new GameRoom(roomId, settings, this.botManager);
    this.rooms.set(roomId, room);
    
    // Start room tick loop
    room.start();
    
    return room;
  }
  
  tick(): void {
    // Update all active rooms
    for (const room of this.rooms.values()) {
      room.tick();
      
      // Clean up finished rooms
      if (room.isFinished() && room.canDestroy()) {
        this.rooms.delete(room.id);
        room.destroy();
      }
    }
    
    // Process matchmaking
    this.matchmakingQueue.process();
  }
}
```

#### 4.3.2 Room State Management
```typescript
class GameRoom {
  private id: string;
  private players: Map<string, PlayerState> = new Map();
  private gameEngine: ServerGameEngine;
  private settings: RoomSettings;
  private state: RoomState = RoomState.WAITING;
  private tickCount: number = 0;
  private lastTickTime: number = Date.now();
  
  tick(): void {
    const now = Date.now();
    const deltaTime = now - this.lastTickTime;
    
    if (deltaTime >= this.getTickInterval()) {
      this.processTick();
      this.lastTickTime = now;
      this.tickCount++;
    }
  }
  
  processTick(): void {
    // Process queued inputs
    this.processPlayerInputs();
    
    // Update game state
    this.gameEngine.update();
    
    // Apply bonus effects  
    this.processBonusEffects();
    
    // Check victory conditions
    this.checkVictoryConditions();
    
    // Send state update to clients
    this.broadcastStateDelta();
  }
  
  private processPlayerInputs(): void {
    for (const [playerId, player] of this.players) {
      const inputs = player.inputQueue.flush();
      for (const input of inputs) {
        this.gameEngine.applyPlayerInput(playerId, input);
      }
    }
  }
  
  private processBonusEffects(): void {
    for (const [playerId, player] of this.players) {
      if (this.shouldApplyNextBonus(player)) {
        const effect = player.bonusQueue.incoming.shift();
        if (effect) {
          this.gameEngine.applyBonusEffect(playerId, effect);
        }
      }
    }
  }
  
  private broadcastStateDelta(): void {
    const delta = this.gameEngine.generateStateDelta(this.tickCount);
    
    for (const [playerId, player] of this.players) {
      if (player.connection) {
        const playerDelta = this.filterDeltaForPlayer(delta, playerId);
        player.connection.send(JSON.stringify(playerDelta));
      }
    }
  }
}
```

---

## 5. Data Models and Structures

### 5.1 Core Game Data Models

#### 5.1.1 Block and Grid System
```typescript
interface GameBlock {
  id: string;              // Unique identifier
  position: Position;      // Grid coordinates
  color: BlockColor;       // Visual color
  thickness: number;       // 1-3, clears needed
  durability: number;      // Current clears remaining
  pieceId: string;        // Source tetromino ID
  placedAt: number;       // Timestamp
  effects: BlockEffect[]; // Visual/audio effects
}

interface Position {
  x: number; // 0-9 for standard grid
  y: number; // 0-19 for standard grid
}

enum BlockColor {
  CYAN = '#00FFFF',     // I piece
  YELLOW = '#FFFF00',   // O piece  
  PURPLE = '#800080',   // T piece
  GREEN = '#008000',    // S piece
  RED = '#FF0000',      // Z piece
  BLUE = '#0000FF',     // J piece
  ORANGE = '#FFA500',   // L piece
  GRAY = '#808080'      // Garbage/special
}

interface GameGrid {
  width: number;           // Default: 10
  height: number;          // Default: 20  
  blocks: GameBlock[][];   // 2D array [y][x]
  activeLines: Set<number>; // Lines with blocks
  bonusMarkers: Map<string, Position>; // Bonus spawn positions
  metadata: GridMetadata;
}

interface GridMetadata {
  totalBlocks: number;
  thickBlocks: number;
  highestLine: number;
  lowestLine: number;
  fullLines: number[];
}
```

#### 5.1.2 Tetromino System
```typescript
interface Tetromino {
  id: string;
  type: TetrominoType;
  position: Position;
  rotation: number;        // 0-3 (90° increments)
  blocks: RelativePosition[]; // Relative to position
  thickness: number;       // Base thickness for placed blocks
  color: BlockColor;
  isActive: boolean;
  spawnTime: number;
}

interface RelativePosition {
  x: number; // Relative to tetromino position
  y: number; // Relative to tetromino position
}

enum TetrominoType {
  I = 'I', // Line piece
  O = 'O', // Square piece
  T = 'T', // T-shaped piece
  S = 'S', // S-shaped piece
  Z = 'Z', // Z-shaped piece
  J = 'J', // J-shaped piece
  L = 'L', // L-shaped piece
  PLUS = 'PLUS' // Special bonus piece (cross shape, thickness 2)
}

// Tetromino definitions with rotation states
const TETROMINO_DEFINITIONS: Record<TetrominoType, RelativePosition[][]> = {
  [TetrominoType.I]: [
    [{ x: -1, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }], // 0°
    [{ x: 1, y: -1 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }], // 90°
    [{ x: -1, y: 1 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }], // 180°
    [{ x: 0, y: -1 }, { x: 0, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 }]  // 270°
  ],
  // ... other standard pieces
  [TetrominoType.PLUS]: [
    // Plus shape only has one rotation (symmetric)
    [{ x: 0, y: -1 }, { x: -1, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }]
  ]
};
```

### 5.2 Bonus System Data Models

#### 5.2.1 Bonus Definitions
```typescript
interface Bonus {
  id: string;
  type: BonusType;
  capturedAt: number; // timestamp
  position?: Position; // grid position when captured
  category: BonusCategory;
  color: BonusColor;
  symbol: string;
  name: string;
  probability: number;
}

enum BonusType {
  CLEAR = 'CLEAR',        // (-) Clear bottom line
  FLUSH = 'FLUSH',        // (F) Clear all lines
  ADD_LINE = 'ADD_LINE',  // (A) Add line at bottom
  EXCHANGE = 'EXCHANGE',  // (X) Exchange grids
  PLUS_SHAPE = 'PLUS_SHAPE', // (+) Replace hold with thick cross
  NUKE = 'NUKE',          // (N) Remove 5 random, thicken 5 others
  BOOST = 'BOOST',        // (B) +2 speed levels
  SLOW = 'SLOW',          // (S) -2 speed levels
  CLEAR_BONUSES = 'CLEAR_BONUSES', // (C) Remove target's visible bonuses
  GRAVITY = 'GRAVITY'     // (G) Compress grid, remove holes
}

enum BonusCategory {
  ATTACK = 'ATTACK',
  DEFENSE = 'DEFENSE'
}

enum BonusColor {
  LIGHT_PURPLE = '#DDA0DD',    // Attack bonuses
  LIGHT_BLUE = '#87CEEB'       // Defense bonuses
}

interface BonusDefinition {
  type: BonusType;
  symbol: string;
  name: string;
  description: string;
  category: BonusCategory;
  probability: number;  // 0.0-1.0 spawn weight
  color: BonusColor;
  duration?: number;    // For temporary effects (ms)
  canTargetSelf: boolean;
  requiresTarget: boolean;
}

const BONUS_DEFINITIONS: Record<BonusType, BonusDefinition> = {
  [BonusType.CLEAR]: {
    type: BonusType.CLEAR,
    symbol: '(-)',
    name: 'Clear',
    description: 'Removes bottom line from target',
    category: BonusCategory.ATTACK,
    probability: 0.20,
    color: BonusColor.LIGHT_PURPLE,
    canTargetSelf: false,
    requiresTarget: true
  },
  [BonusType.FLUSH]: {
    type: BonusType.FLUSH,
    symbol: '(F)',
    name: 'Flush',
    description: 'Clears all lines from target',
    category: BonusCategory.ATTACK,
    probability: 0.05,
    color: BonusColor.LIGHT_PURPLE,
    canTargetSelf: false,
    requiresTarget: true
  },
  [BonusType.ADD_LINE]: {
    type: BonusType.ADD_LINE,
    symbol: '(A)',
    name: 'Add Line',
    description: 'Adds garbage line at bottom',
    category: BonusCategory.ATTACK,
    probability: 0.20,
    color: BonusColor.LIGHT_PURPLE,
    canTargetSelf: false,
    requiresTarget: true
  },
  [BonusType.EXCHANGE]: {
    type: BonusType.EXCHANGE,
    symbol: '(X)',
    name: 'Exchange',
    description: 'Swaps grids between two players',
    category: BonusCategory.ATTACK,
    probability: 0.05,
    color: BonusColor.LIGHT_PURPLE,
    canTargetSelf: false,
    requiresTarget: true
  },
  [BonusType.PLUS_SHAPE]: {
    type: BonusType.PLUS_SHAPE,
    symbol: '(+)',
    name: 'Plus Shape',
    description: 'Replaces hold piece with thick cross',
    category: BonusCategory.DEFENSE,
    probability: 0.15,
    color: BonusColor.LIGHT_BLUE,
    canTargetSelf: true,
    requiresTarget: false,
    replacesHold: true
  },
  [BonusType.NUKE]: {
    type: BonusType.NUKE,
    symbol: '(N)',
    name: 'Nuke',
    description: 'Removes 5 random blocks, thickens 5 others',
    category: BonusCategory.ATTACK,
    probability: 0.05,
    color: BonusColor.LIGHT_PURPLE,
    canTargetSelf: false,
    requiresTarget: true
  },
  [BonusType.BOOST]: {
    type: BonusType.BOOST,
    symbol: '(B)',
    name: 'Boost',
    description: '+2 speed levels temporarily (10 seconds)',
    category: BonusCategory.ATTACK,
    probability: 0.10,
    color: BonusColor.LIGHT_PURPLE,
    duration: 10000,
    canTargetSelf: false,
    requiresTarget: true
  },
  [BonusType.SLOW]: {
    type: BonusType.SLOW,
    symbol: '(S)',
    name: 'Slow',
    description: '-2 speed levels temporarily (10 seconds)',
    category: BonusCategory.DEFENSE,
    probability: 0.10,
    color: BonusColor.LIGHT_BLUE,
    duration: 10000,
    canTargetSelf: true,
    requiresTarget: false
  },
  [BonusType.CLEAR_BONUSES]: {
    type: BonusType.CLEAR_BONUSES,
    symbol: '(C)',
    name: 'Clear Bonuses',
    description: 'Removes all visible bonuses from target grid',
    category: BonusCategory.ATTACK,
    probability: 0.05,
    color: BonusColor.LIGHT_PURPLE,
    canTargetSelf: false,
    requiresTarget: true
  },
  [BonusType.GRAVITY]: {
    type: BonusType.GRAVITY,
    symbol: '(G)',
    name: 'Gravity',
    description: 'Compresses grid, removes floating blocks',
    category: BonusCategory.DEFENSE,
    probability: 0.05,
    color: BonusColor.LIGHT_BLUE,
    canTargetSelf: true,
    requiresTarget: false
  }
};

interface BonusSpawnWeights {
  [BonusType.CLEAR]: 0.20;      // 20%
  [BonusType.FLUSH]: 0.05;      // 5%
  [BonusType.ADD_LINE]: 0.20;   // 20%
  [BonusType.EXCHANGE]: 0.05;   // 5%
  [BonusType.PLUS_SHAPE]: 0.15; // 15%
  [BonusType.NUKE]: 0.05;       // 5%
  [BonusType.BOOST]: 0.10;      // 10%
  [BonusType.SLOW]: 0.10;       // 10%
  [BonusType.CLEAR_BONUSES]: 0.05; // 5%
  [BonusType.GRAVITY]: 0.05;    // 5%
}

const DEFAULT_BONUS_WEIGHTS: BonusSpawnWeights = {
  [BonusType.CLEAR]: 0.20,
  [BonusType.FLUSH]: 0.05,
  [BonusType.ADD_LINE]: 0.20,
  [BonusType.EXCHANGE]: 0.05,
  [BonusType.PLUS_SHAPE]: 0.15,
  [BonusType.NUKE]: 0.05,
  [BonusType.BOOST]: 0.10,
  [BonusType.SLOW]: 0.10,
  [BonusType.CLEAR_BONUSES]: 0.05,
  [BonusType.GRAVITY]: 0.05
};
```

#### 5.2.2 Bonus Effects and Queue System
```typescript
interface BonusEffect {
  type: BonusType;
  targetPlayerId: string;
  appliedAt: number;
  duration?: number; // for temporary effects
  sourcePlayerId: string;
}

interface BonusQueue {
  captured: Bonus[]; // FIFO queue at bottom
  incoming: BonusEffect[]; // FIFO queue on left side
  nextApplicationTime: number;
}

interface BonusResult {
  success: boolean;
  linesAffected?: number;
  blocksAffected?: number;
  scoreAwarded?: number;
  message?: string;
}
```

### 5.3 Player State Management

#### 5.3.1 Comprehensive Player State
```typescript
interface PlayerState {
  // Identity
  id: string;
  name: string;
  isBot: boolean;
  isLocal: boolean;
  avatar?: string;
  
  // Game State
  grid: GameGrid;
  currentPiece: Tetromino | null;
  holdPiece: Tetromino | null;
  nextPieces: Tetromino[];     // 7-bag queue
  
  // Mechanics
  position: Position;          // Current piece position
  dropTime: number;           // Last drop timestamp
  lockDelay: number;          // Lock delay timer
  canHold: boolean;           // Hold availability
  
  // Bonus System
  bonusQueue: BonusQueueSystem;
  activeBonuses: ActiveBonus[];
  
  // Scoring and Statistics
  score: number;
  level: number;
  linesCleared: number;
  piecesPlaced: number;
  
  // Performance Metrics
  pps: number; // pieces per second
  lpm: number; // lines per minute
  
  // Battle Metrics
  linesSent: number;
  bonusesUsed: number;
  attacksReceived: number;
  linesDefended: number;
  
  // State Flags
  isAlive: boolean;
  isReady: boolean;
  lastInputTime: number;
  
  // Temporary Effects
  speedModifier: number; // from BOOST/SLOW bonuses
  effectEndTime: number;
  
  // Input State
  inputQueue: PlayerInput[];
  lastProcessedInput: number;
  
  // Connection
  connection?: WebSocket;
  latency: number;
  disconnectedAt?: number;
}

interface ActiveBonus {
  type: BonusType;
  appliedAt: number;
  duration: number;
  remainingTime: number;
  source: string; // playerId who applied it
}
```

### 5.4 Room and Game State Management

#### 5.4.1 Room State Structure
```typescript
interface Room {
  id: string;
  code?: string; // for private rooms
  isPrivate: boolean;
  
  // Settings
  maxPlayers: number; // 2-12
  gameMode: GameMode;
  settings: GameSettings;
  
  // Players
  players: Map<string, PlayerState>;
  spectators: Set<string>;
  hostId: string;
  
  // Game State
  state: RoomState;
  gameStartTime?: number;
  gameEndTime?: number;
  winner?: string;
  rankings: PlayerRanking[];
  
  // Network
  lastUpdateTime: number;
  tickCount: number;
  
  // Bots
  botManager: BotManager;
  activeBots: Set<string>;
}

interface PlayerRanking {
  playerId: string;
  rank: number;
  score: number;
  linesCleared: number;
  survivalTime: number;
  eliminatedAt?: number;
}

enum GameMode {
  SURVIVAL = 'SURVIVAL',     // Battle Royale
  SCORE_ATTACK = 'SCORE_ATTACK', // Timer/piece limit
  CLASSIC_DUEL = 'CLASSIC_DUEL', // 1v1 or 2v2
  RACE = 'RACE'              // First to clear target lines
}

enum RoomState {
  WAITING = 'WAITING',
  COUNTDOWN = 'COUNTDOWN',
  PLAYING = 'PLAYING',
  FINISHED = 'FINISHED',
  DISBANDED = 'DISBANDED'
}
```

#### 5.4.2 Game Configuration Models
```typescript
interface GameSettings {
  // Victory Conditions
  timeLimit?: number; // seconds for SCORE_ATTACK
  pieceLimit?: number; // pieces for SCORE_ATTACK
  targetLines?: number; // lines to win (RACE: 40/60/80/100/120)
  
  // Bonus Settings
  bonusFrequency: number; // 0.0-2.0 multiplier
  bonusSpawnWeight: BonusSpawnWeights;
  enableBonuses: boolean;
  
  // Bot Settings
  botDifficulty: BotDifficulty;
  fillWithBots: boolean;
  maxBots: number;
  
  // Game Mechanics
  startingLevel: number; // 1-15
  gravity: GravitySettings;
  lockDelay: number; // milliseconds
  
  // Network
  tickRate: number; // 10-20 Hz
  maxLatency: number; // 150ms default
  reconnectWindow: number; // 30 seconds
}

interface GravitySettings {
  baseSpeed: number; // blocks per second
  levelMultiplier: number; // speed increase per level
  maxSpeed: number; // cap on fall speed
  softDropMultiplier: number; // 2-20x
}

enum BotDifficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
  EXPERT = 'EXPERT'
}
```

### 5.5 Input and Network Models

#### 5.5.1 Input System
```typescript
interface PlayerInput {
  playerId: string;
  timestamp: number;
  sequenceId: number;
  actions: InputAction[];
}

interface InputAction {
  type: InputType;
  value?: any;
}

enum InputType {
  MOVE_LEFT = 'MOVE_LEFT',
  MOVE_RIGHT = 'MOVE_RIGHT',
  ROTATE_CW = 'ROTATE_CW',
  ROTATE_CCW = 'ROTATE_CCW',
  SOFT_DROP = 'SOFT_DROP',
  HARD_DROP = 'HARD_DROP',
  HOLD = 'HOLD',
  USE_BONUS = 'USE_BONUS' // value: { bonusIndex, targetPlayerId }
}

interface BonusUsageData {
  bonusIndex: number;
  targetPlayerId?: string;
}
```

#### 5.5.2 Network Protocol
```typescript
interface GameStateDelta {
  timestamp: number;
  tickId: number;
  roomId: string;
  
  // Player Updates (only changed data)
  playerUpdates: Map<string, Partial<PlayerState>>;
  
  // Events that occurred this tick
  events: GameEvent[];
  
  // Bonus Applications
  bonusApplications: BonusApplication[];
}

interface GameEvent {
  type: EventType;
  playerId: string;
  timestamp: number;
  data: any;
}

enum EventType {
  LINE_CLEAR = 'LINE_CLEAR',
  PIECE_PLACED = 'PIECE_PLACED',
  BONUS_CAPTURED = 'BONUS_CAPTURED',
  BONUS_USED = 'BONUS_USED',
  PLAYER_KO = 'PLAYER_KO',
  LEVEL_UP = 'LEVEL_UP',
  PERFECT_CLEAR = 'PERFECT_CLEAR',
  T_SPIN = 'T_SPIN',
  COMBO = 'COMBO'
}

interface BonusApplication {
  bonusType: BonusType;
  targetPlayerId: string;
  sourcePlayerId: string;
  timestamp: number;
  result: BonusResult;
}
```

---

**End of Part 1**

This concludes Part 1 of the TetrAtak specification, covering the foundational requirements, architecture, and data models. The document continues with:

- **Part 2:** Game Logic Implementation and Network Architecture (Sections 6-7)
- **Part 3:** User Interface Specification and Bot AI System (Sections 8-9)  
- **Part 4:** Performance, Security, Testing & Implementation (Sections 10-14)

Each part builds upon the previous sections to provide a complete development roadmap for the TetrAtak multiplayer Tetris game.