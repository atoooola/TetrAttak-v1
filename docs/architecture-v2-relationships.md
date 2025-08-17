# TetrAtak V2 Architecture - Class Relationships and Data Flow

## System Overview Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT TIER                              │
├─────────────────────────────────────────────────────────────────┤
│  TetrAtakApp                                                    │
│    ├─ GameClient (prediction, rollback)                        │
│    ├─ GameRenderer (p5.js, sprites, effects)                   │
│    ├─ InputManager (keyboard, touch, gamepad)                  │
│    ├─ AudioManager (SFX, music, spatial)                       │
│    ├─ NetworkClient (WebSocket, compression)                   │
│    └─ UIManager (React, modals, navigation)                    │
└─────────────────────────────────────────────────────────────────┘
                                    │
                                 WSS │ JSON/Binary
                                    ▼
┌─────────────────────────────────────────────────────────────────┐
│                      SHARED CORE                                │
├─────────────────────────────────────────────────────────────────┤
│  GameEngine (physics, rules, scoring, events)                  │
│    ├─ PhysicsEngine (gravity, collision, movement)             │
│    ├─ RuleEngine (tetris rules, battle rules, validation)      │
│    ├─ ScoringEngine (points, combos, battle bonuses)          │
│    ├─ BonusManager (generation, effects, queues)              │
│    └─ EventBus (pub/sub, history, priority)                   │
│                                                                 │
│  Data Models                                                   │
│    ├─ GameState, PlayerState, EnhancedGrid                    │
│    ├─ Tetromino, EnhancedBlock, BonusSystem                   │
│    └─ NetworkProtocol, Events, Validation                     │
└─────────────────────────────────────────────────────────────────┘
                                    │
                                    │ Shared Logic
                                    ▼
┌─────────────────────────────────────────────────────────────────┐
│                       SERVER TIER                               │
├─────────────────────────────────────────────────────────────────┤
│  GameServer                                                     │
│    ├─ GameRoom (authoritative state, validation)               │
│    ├─ MatchmakingService (skill-based, queues)                │
│    ├─ BotManager (AI personalities, difficulty)               │
│    ├─ WebSocketServer (connections, broadcasting)             │
│    ├─ DatabaseService (persistence, caching)                  │
│    ├─ AntiCheatService (behavior, patterns, stats)           │
│    └─ AnalyticsService (metrics, monitoring, reports)         │
└─────────────────────────────────────────────────────────────────┘
```

## Class Relationship Diagram

### Core Game Engine Relationships

```typescript
// Central orchestrator
GameEngine
├── PhysicsEngine
│   ├── GravityManager
│   ├── CollisionDetector
│   └── MovementEngine
├── RuleEngine
│   ├── TetrisRuleSet
│   └── BattleRuleSet
├── ScoringEngine
│   ├── BaseScoringRules
│   ├── BattleScoringRules
│   └── ComboTracker
├── BonusManager
│   ├── BonusGenerator
│   ├── BonusProcessor
│   └── EffectManager
└── EventBus
    ├── EventDispatcher
    ├── EventHistory
    └── EventPriority

// Data flow relationships
GameState
├── players: Map<string, PlayerState>
├── sharedQueue: TetriminoQueue
├── events: GameEvent[]
└── settings: GameSettings

PlayerState
├── grid: EnhancedGrid
├── currentPiece: Tetromino
├── bonusQueue: BonusQueueSystem
├── activeEffects: ActiveEffect[]
└── connection: PlayerConnection
```

### Frontend Architecture Relationships

```typescript
// Client application structure
TetrAtakApp
├── GameClient
│   ├── GameEngine (shared)
│   ├── PredictionEngine
│   │   ├── InputHistory
│   │   └── StateInterpolator
│   └── NetworkClient
│       ├── MessageProcessor
│       ├── LatencyTracker
│       └── ReconnectManager
├── GameRenderer
│   ├── GridRenderer
│   ├── PieceRenderer
│   ├── BonusRenderer
│   ├── EffectRenderer
│   │   ├── ParticleSystem
│   │   └── AnimationPool
│   └── UIRenderer
├── InputManager
│   ├── KeyboardHandler
│   ├── TouchHandler
│   ├── GamepadHandler
│   └── InputBuffer
├── AudioManager
│   ├── SoundEffectPlayer
│   ├── MusicPlayer
│   └── SpatialAudio
└── UIManager
    ├── ScreenManager
    ├── ModalManager
    └── NotificationManager
```

### Backend Architecture Relationships

```typescript
// Server application structure
GameServer
├── rooms: Map<string, GameRoom>
├── players: Map<string, ServerPlayer>
├── MatchmakingService
│   ├── MatchmakingQueue
│   ├── SkillCalculator
│   └── RoomDatabase
├── BotManager
│   ├── BotPool
│   ├── BotInstance[]
│   │   ├── BotAIEngine
│   │   ├── BotInputGenerator
│   │   └── ReactionTimer
│   └── PersonalityManager
├── WebSocketServer
│   ├── PlayerConnection[]
│   ├── MessageProcessor
│   └── ConnectionRateLimiter
├── DatabaseService
│   ├── PlayerDatabase
│   ├── GameDatabase
│   └── RedisCache
├── AntiCheatService
│   ├── BehaviorAnalyzer
│   ├── StatisticalAnalyzer
│   └── PatternDetector
└── AnalyticsService
    ├── EventCollector
    ├── MetricCalculator
    └── ReportGenerator
```

## Data Flow Patterns

### 1. Input Processing Flow

```
Player Input → InputManager → InputBuffer → NetworkClient → WebSocket
                                                                 ↓
Server: WebSocket → MessageProcessor → InputValidator → GameRoom
                                                            ↓
GameRoom → ServerGameEngine → GameEngine → PhysicsEngine → State Update
                                                            ↓
State Update → StateDelta → WebSocket → Client → PredictionEngine
                                                      ↓
PredictionEngine → Rollback/Replay → GameRenderer → Visual Update
```

### 2. Bonus System Flow

```
Line Clear → BonusGenerator → Bonus[] → PlayerState.bonusQueue.captured
                                                     ↓
Player Uses Bonus → BonusProcessor → BonusEffect → Target Player
                                           ↓
BonusEffect → Target.bonusQueue.incoming → EffectManager → Apply Effect
                                                     ↓
Effect Applied → EventBus → Update UI → Visual/Audio Feedback
```

### 3. Network Synchronization Flow

```
Server Tick → GameRoom.tick() → ProcessInputs → UpdateGameState
                                                       ↓
UpdateGameState → StateDelta → Compression → WebSocket Broadcast
                                                       ↓
Client Receives → Decompression → PredictionEngine → State Validation
                                                       ↓
State Validation → Rollback (if needed) → Replay Inputs → Render Update
```

### 4. Bot AI Decision Flow

```
Game State → BotAIEngine → PositionEvaluator → Grid Analysis
                                                    ↓
Grid Analysis → Strategy Selection → MovePlanner → Move Options
                                                    ↓
Move Options → Decision Engine → BotInputGenerator → Input Commands
                                                    ↓
Input Commands → ReactionTimer → Delayed Execution → Game Engine
```

## Interface Dependencies

### Shared Interfaces (Core)

```typescript
// Core interfaces used across all layers
interface GameState {
  // Used by: GameEngine, GameClient, GameRoom
  // Dependencies: PlayerState, GameSettings, EventBus
}

interface PlayerState {
  // Used by: GameEngine, GameClient, ServerPlayer, BotInstance
  // Dependencies: EnhancedGrid, BonusQueueSystem, PlayerConnection
}

interface NetworkMessage {
  // Used by: NetworkClient, WebSocketServer, MessageProcessor
  // Dependencies: MessageType, compression utilities
}

interface GameEvent {
  // Used by: EventBus, GameEngine, AnalyticsService
  // Dependencies: EventType, event data structures
}
```

### Frontend-Specific Interfaces

```typescript
interface RenderState {
  // Used by: GameRenderer, UI components
  // Dependencies: GameState, visual effects, animations
}

interface InputEvent {
  // Used by: InputManager, PredictionEngine
  // Dependencies: input mapping, timing, player identification
}

interface UIState {
  // Used by: UIManager, React components
  // Dependencies: game state, navigation, modals
}
```

### Backend-Specific Interfaces

```typescript
interface ServerMetrics {
  // Used by: PerformanceMonitor, LoadBalancer, AnalyticsService
  // Dependencies: resource usage, performance data
}

interface ValidationResult {
  // Used by: InputValidator, AntiCheatService, SecurityMiddleware
  // Dependencies: validation rules, cheat detection patterns
}

interface RoomConfiguration {
  // Used by: GameRoom, MatchmakingService, BotManager
  // Dependencies: game settings, bot configuration, player limits
}
```

## Communication Protocols

### Client-Server Protocol

```typescript
// Message types and flow
enum MessageType {
  // Client → Server
  PLAYER_INPUT = 'PLAYER_INPUT',
  BONUS_USAGE = 'BONUS_USAGE',
  PLAYER_READY = 'PLAYER_READY',
  ROOM_SETTINGS = 'ROOM_SETTINGS',
  
  // Server → Client
  GAME_STATE_DELTA = 'GAME_STATE_DELTA',
  PLAYER_JOINED = 'PLAYER_JOINED',
  PLAYER_LEFT = 'PLAYER_LEFT',
  GAME_EVENT = 'GAME_EVENT',
  
  // Bidirectional
  PING = 'PING',
  PONG = 'PONG',
  ERROR = 'ERROR'
}

// Message structure
interface NetworkMessage {
  type: MessageType;
  timestamp: number;
  sequenceId: number;
  playerId: string;
  roomId?: string;
  data: any;
  compressed?: boolean;
}
```

### Event System Protocol

```typescript
// Event flow within application layers
enum EventPriority {
  CRITICAL = 1,    // Game-ending events
  HIGH = 2,        // State-changing events
  MEDIUM = 3,      // Scoring, effects
  LOW = 4          // UI updates, analytics
}

// Event listener registration
EventBus.subscribe(EventType.LINE_CLEAR, (event: GameEvent) => {
  // BonusManager generates bonuses
  // ScoringEngine calculates points
  // EffectRenderer creates visuals
  // AudioManager plays sounds
  // AnalyticsService records metrics
});
```

## Performance Considerations

### Memory Management

```typescript
// Object pooling for frequently created objects
class ObjectPool<T> {
  private pool: T[] = [];
  private createFn: () => T;
  private resetFn: (obj: T) => void;
  
  get(): T {
    return this.pool.pop() || this.createFn();
  }
  
  release(obj: T): void {
    this.resetFn(obj);
    this.pool.push(obj);
  }
}

// Usage in game engine
const tetriminoPool = new ObjectPool<Tetromino>(() => new Tetromino(), (t) => t.reset());
const particlePool = new ObjectPool<Particle>(() => new Particle(), (p) => p.reset());
```

### Update Scheduling

```typescript
// Priority-based update scheduling
class UpdateScheduler {
  private highPriority: Updatable[] = [];    // 60 FPS
  private mediumPriority: Updatable[] = [];  // 30 FPS
  private lowPriority: Updatable[] = [];     // 10 FPS
  
  scheduleUpdate(updatable: Updatable, priority: UpdatePriority): void {}
  
  update(deltaTime: number): void {
    // Update high priority every frame
    // Update medium priority every 2 frames
    // Update low priority every 6 frames
  }
}
```

This architecture provides:

- **Clear Separation**: Frontend/backend/shared responsibilities
- **Scalable Design**: Horizontal scaling, load balancing
- **Type Safety**: Comprehensive TypeScript interfaces
- **Performance**: Object pooling, priority scheduling, caching
- **Maintainability**: Modular design, clear dependencies
- **Extensibility**: Plugin-based systems, configurable components

<function_calls>
<invoke name="TodoWrite">
<parameter name="todos">[{"id": "1", "content": "Analyze current codebase structure", "status": "completed"}, {"id": "2", "content": "Design object class architecture based on v2 specs", "status": "completed"}, {"id": "3", "content": "Create frontend architecture diagram", "status": "completed"}, {"id": "4", "content": "Create backend architecture diagram", "status": "completed"}, {"id": "5", "content": "Define shared/common layer", "status": "completed"}, {"id": "6", "content": "Document class relationships and interfaces", "status": "completed"}]