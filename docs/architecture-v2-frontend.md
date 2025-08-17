# TetrAtak V2 Architecture - Frontend Classes

## Frontend Architecture (Client-Side)

### 1. Application Core

```typescript
// Main application orchestrator
export class TetrAtakApp {
  private gameClient: GameClient;
  private renderer: GameRenderer;
  private inputManager: InputManager;
  private audioManager: AudioManager;
  private networkClient: NetworkClient;
  private uiManager: UIManager;
  private settings: ClientSettings;
  
  constructor() {}
  
  async initialize(): Promise<void> {}
  start(): void {}
  shutdown(): void {}
  handleResize(): void {}
  handleVisibilityChange(): void {}
}

// Game client with prediction/rollback
export class GameClient {
  private gameEngine: GameEngine; // From shared core
  private predictionEngine: PredictionEngine;
  private inputBuffer: InputBuffer;
  private stateHistory: GameStateHistory;
  
  constructor(networkClient: NetworkClient) {}
  
  // Client-side prediction
  predictInput(input: PlayerInput): void {}
  rollbackAndReplay(serverState: GameStateDelta): void {}
  interpolateState(currentState: GameState, targetState: GameState): GameState {}
  
  // Game loop
  update(deltaTime: number): void {}
  render(): void {}
  
  // Network integration
  onServerUpdate(stateDelta: GameStateDelta): void {}
  sendInputBatch(): void {}
}
```

### 2. Rendering System

```typescript
// Main rendering engine with p5.js
export class GameRenderer {
  private p5Instance: p5;
  private gridRenderer: GridRenderer;
  private pieceRenderer: PieceRenderer;
  private bonusRenderer: BonusRenderer;
  private effectRenderer: EffectRenderer;
  private uiRenderer: UIRenderer;
  private camera: Camera2D;
  
  constructor(container: HTMLElement) {}
  
  render(gameState: GameState, uiState: UIState): void {}
  clear(): void {}
  resize(width: number, height: number): void {}
  
  // Performance optimization
  enableDirtyRegions(enabled: boolean): void {}
  getCachedSprite(key: string): Sprite {}
  invalidateCache(): void {}
}

// Grid rendering with thickness visualization
export class GridRenderer {
  private spriteCache: Map<string, Sprite>;
  private animationQueue: Animation[];
  
  renderGrid(grid: EnhancedGrid, viewport: Viewport): void {}
  renderBlocks(blocks: EnhancedBlock[][], offset: Position): void {}
  renderGhostPiece(piece: Tetromino, grid: EnhancedGrid): void {}
  renderGridBorder(width: number, height: number): void {}
  
  // Thickness visualization
  renderThicknessIndicator(block: EnhancedBlock): void {}
  getThicknessShade(thickness: number, durability: number): Color {}
  
  // Line clear animations
  animateLineClear(lines: number[], duration: number): void {}
  animateLineFlash(line: number): void {}
}

// Enhanced piece rendering
export class PieceRenderer {
  renderCurrentPiece(piece: Tetromino, position: Position): void {}
  renderHoldPiece(piece: Tetromino | null, size: number): void {}
  renderNextPieces(pieces: Tetromino[], count: number): void {}
  renderPiecePreview(piece: Tetromino, alpha: number): void {}
  
  // Special pieces
  renderPlusShape(position: Position, thickness: number): void {}
  renderThicknessBorder(blocks: RelativePosition[], thickness: number): void {}
  
  // Effects
  renderDropTrail(from: Position, to: Position): void {}
  renderLockingEffect(piece: Tetromino): void {}
}

// Bonus system visualization
export class BonusRenderer {
  renderBonusQueue(queue: BonusQueueSystem, position: Position): void {}
  renderCapturedBonuses(bonuses: Bonus[], maxVisible: number): void {}
  renderIncomingEffects(effects: BonusEffect[], maxVisible: number): void {}
  renderBonusIcon(bonus: Bonus, position: Position, size: number): void {}
  
  // Bonus effects on grid
  renderBonusMarkers(markers: Map<string, Position>): void {}
  renderBonusSpawnEffect(position: Position, bonusType: BonusType): void {}
  renderBonusUsageEffect(effect: BonusEffect): void {}
  
  // Queue animations
  animateBonusCapture(bonus: Bonus): void {}
  animateBonusUsage(bonusIndex: number): void {}
  animateEffectApplication(effect: BonusEffect): void {}
}

// Visual effects system
export class EffectRenderer {
  private particleSystem: ParticleSystem;
  private animationPool: AnimationPool;
  
  renderParticles(): void {}
  createExplosion(center: Position, intensity: number): void {}
  createLineClearEffect(lines: number[]): void {}
  createBonusEffect(type: BonusType, position: Position): void {}
  
  // Screen effects
  renderScreenShake(intensity: number): void {}
  renderScreenFlash(color: Color, duration: number): void {}
  renderVignette(intensity: number): void {}
}
```

### 3. Input Management

```typescript
// Comprehensive input management
export class InputManager {
  private keyboardHandler: KeyboardHandler;
  private gamepadHandler: GamepadHandler;
  private touchHandler: TouchHandler;
  private inputSettings: InputSettings[];
  private inputBuffer: InputBuffer;
  
  constructor() {}
  
  update(): void {}
  getPlayerInputs(playerId: string): PlayerInput[] {}
  setPlayerControls(playerId: string, controls: PlayerControls): void {}
  
  // Input validation and filtering
  validateInput(input: PlayerInput): boolean {}
  filterRepeats(inputs: PlayerInput[]): PlayerInput[] {}
  handleInputConflicts(p1Input: PlayerInput, p2Input: PlayerInput): void {}
}

// Keyboard input with customizable bindings
export class KeyboardHandler {
  private keyStates: Map<string, KeyState>;
  private keyBindings: Map<string, PlayerControls>;
  private repeatTimers: Map<string, number>;
  
  onKeyDown(event: KeyboardEvent): void {}
  onKeyUp(event: KeyboardEvent): void {}
  
  getInputsForPlayer(playerId: string): PlayerInput[] {}
  setControls(playerId: string, controls: PlayerControls): void {}
  
  // Auto-repeat for movement
  handleAutoRepeat(key: string, action: InputType): void {}
  resetRepeatTimer(key: string): void {}
}

// Touch input for mobile
export class TouchHandler {
  private touchAreas: Map<string, TouchArea>;
  private gestures: GestureRecognizer;
  private virtualButtons: VirtualButton[];
  
  onTouchStart(event: TouchEvent): void {}
  onTouchMove(event: TouchEvent): void {}
  onTouchEnd(event: TouchEvent): void {}
  
  // Virtual controls
  renderVirtualControls(): void {}
  createVirtualDPad(position: Position): VirtualButton[] {}
  createActionButtons(): VirtualButton[] {}
  
  // Gesture recognition
  recognizeSwipe(touches: Touch[]): SwipeGesture | null {}
  recognizeTap(touch: Touch): TapGesture | null {}
  recognizePinch(touches: Touch[]): PinchGesture | null {}
}

// Input buffering and batching
export class InputBuffer {
  private buffer: PlayerInput[];
  private batchSize: number;
  private batchInterval: number;
  
  addInput(input: PlayerInput): void {}
  getBatch(): PlayerInput[] {}
  clear(): void {}
  
  // Network optimization
  compressInputs(inputs: PlayerInput[]): CompressedInput {}
  decompressInputs(compressed: CompressedInput): PlayerInput[] {}
}
```

### 4. Network Client

```typescript
// WebSocket network client
export class NetworkClient {
  private socket: WebSocket;
  private connectionState: ConnectionState;
  private messageQueue: NetworkMessage[];
  private latencyTracker: LatencyTracker;
  private reconnectManager: ReconnectManager;
  
  constructor(serverUrl: string) {}
  
  connect(): Promise<void> {}
  disconnect(): void {}
  send(message: NetworkMessage): void {}
  
  // Message handling
  onMessage(data: string): void {}
  onOpen(): void {}
  onClose(): void {}
  onError(error: Event): void {}
  
  // Connection management
  isConnected(): boolean {}
  getLatency(): number {}
  scheduleReconnect(): void {}
}

// Message processing and validation
export class MessageProcessor {
  private validators: Map<MessageType, MessageValidator>;
  private handlers: Map<MessageType, MessageHandler>;
  
  processMessage(message: NetworkMessage): void {}
  validateMessage(message: NetworkMessage): boolean {}
  
  // Specific message handlers
  handleGameStateUpdate(data: GameStateDelta): void {}
  handlePlayerJoined(data: PlayerJoinedData): void {}
  handlePlayerLeft(data: PlayerLeftData): void {}
  handleBonusUpdate(data: BonusUpdateData): void {}
  handleGameEnd(data: GameEndData): void {}
}

// Connection quality and adaptation
export class LatencyTracker {
  private samples: number[];
  private packetLoss: number;
  private bandwidth: number;
  
  recordRoundTrip(timestamp: number): void {}
  getAverageLatency(): number {}
  getConnectionQuality(): ConnectionQuality {}
  
  // Adaptive quality
  shouldReduceQuality(): boolean {}
  getRecommendedTickRate(): number {}
  enableCompression(): boolean {}
}
```

### 5. Audio System

```typescript
// Audio management
export class AudioManager {
  private context: AudioContext;
  private soundEffects: Map<string, AudioBuffer>;
  private musicTracks: Map<string, AudioBuffer>;
  private masterVolume: number;
  private sfxVolume: number;
  private musicVolume: number;
  
  constructor() {}
  
  async initialize(): Promise<void> {}
  preloadSounds(soundList: string[]): Promise<void> {}
  
  // Sound effects
  playSound(name: string, volume?: number): void {}
  playSoundAtPosition(name: string, position: Position): void {}
  
  // Music
  playMusic(track: string, loop: boolean): void {}
  stopMusic(): void {}
  crossfadeMusic(newTrack: string, duration: number): void {}
  
  // Dynamic audio
  setMasterVolume(volume: number): void {}
  setSFXVolume(volume: number): void {}
  setMusicVolume(volume: number): void {}
}

// Sound effect definitions
export enum SoundEffect {
  PIECE_MOVE = 'piece_move',
  PIECE_ROTATE = 'piece_rotate',
  PIECE_LOCK = 'piece_lock',
  PIECE_HOLD = 'piece_hold',
  LINE_CLEAR = 'line_clear',
  TETRIS = 'tetris',
  TSPIN = 'tspin',
  PERFECT_CLEAR = 'perfect_clear',
  BONUS_CAPTURE = 'bonus_capture',
  BONUS_USE = 'bonus_use',
  ATTACK_SENT = 'attack_sent',
  ATTACK_RECEIVED = 'attack_received',
  LEVEL_UP = 'level_up',
  GAME_OVER = 'game_over',
  VICTORY = 'victory',
  WARNING = 'warning'
}
```

### 6. UI System

```typescript
// UI management with React integration
export class UIManager {
  private rootComponent: React.Component;
  private modalManager: ModalManager;
  private notificationManager: NotificationManager;
  private themeManager: ThemeManager;
  
  constructor(container: HTMLElement) {}
  
  render(uiState: UIState): void {}
  showModal(modal: ModalComponent): void {}
  hideModal(): void {}
  showNotification(notification: Notification): void {}
  
  // Navigation
  navigateToScreen(screen: ScreenType): void {}
  goBack(): void {}
  
  // State management
  updateUIState(updates: Partial<UIState>): void {}
  getUIState(): UIState {}
}

// Screen components
export abstract class BaseScreen extends React.Component<ScreenProps> {
  abstract render(): React.ReactNode;
  onEnter(): void {}
  onLeave(): void {}
  onUpdate(deltaTime: number): void {}
}

export class MainMenuScreen extends BaseScreen {
  render(): React.ReactNode {}
  onQuickMatch(): void {}
  onCreateRoom(): void {}
  onJoinRoom(): void {}
  onSettings(): void {}
}

export class GameScreen extends BaseScreen {
  private gameRenderer: GameRenderer;
  private playerUI: PlayerUIComponent[];
  
  render(): React.ReactNode {}
  renderGameArea(): React.ReactNode {}
  renderPlayerPanels(): React.ReactNode {}
  renderBonusQueues(): React.ReactNode {}
  renderScoreboard(): React.ReactNode {}
}

export class LobbyScreen extends BaseScreen {
  render(): React.ReactNode {}
  onPlayerReady(): void {}
  onGameSettings(): void {}
  onStartGame(): void {}
  onLeaveRoom(): void {}
}

// UI components
export interface PlayerUIComponent {
  playerId: string;
  position: 'main' | 'mini';
  showGrid: boolean;
  showNext: boolean;
  showHold: boolean;
  showScore: boolean;
  showBonuses: boolean;
}

export interface BonusQueueComponent {
  captured: React.ReactNode;
  incoming: React.ReactNode;
  onBonusClick: (index: number) => void;
  onTargetSelect: (playerId: string) => void;
}

export interface ScoreboardComponent {
  players: PlayerRanking[];
  gameMode: GameMode;
  timeRemaining?: number;
  targetLines?: number;
}
```

### 7. Client Prediction

```typescript
// Client-side prediction engine
export class PredictionEngine {
  private confirmedState: GameState;
  private predictedState: GameState;
  private inputHistory: InputHistory;
  private serverTickOffset: number;
  
  applyInputPrediction(input: PlayerInput): void {}
  rollbackToTick(tick: number): void {}
  replayInputs(fromTick: number): void {}
  
  // State interpolation
  interpolateStates(from: GameState, to: GameState, alpha: number): GameState {}
  smoothPlayerMovement(player: PlayerState, targetState: PlayerState): PlayerState {}
  
  // Validation
  validatePrediction(serverState: GameState): boolean {}
  calculateMisprediction(predicted: GameState, actual: GameState): MispredictionMetrics {}
}

// Input history management
export class InputHistory {
  private inputs: Map<number, PlayerInput[]>; // tick -> inputs
  private maxHistorySize: number;
  
  addInput(tick: number, input: PlayerInput): void {}
  getInputsFromTick(tick: number): PlayerInput[] {}
  clearOldInputs(oldestTick: number): void {}
  
  // Compression for network
  compressHistory(fromTick: number, toTick: number): CompressedInputHistory {}
  decompressHistory(compressed: CompressedInputHistory): Map<number, PlayerInput[]> {}
}
```

This frontend architecture provides:

- **Modular Design**: Clear separation of concerns
- **Performance**: Client-side prediction, sprite caching, dirty regions
- **Responsive**: Input buffering, auto-repeat, gesture recognition
- **Adaptive**: Quality scaling based on connection/performance
- **Extensible**: Plugin-based audio, customizable UI components
- **Cross-Platform**: Touch support, responsive design
- **Real-Time**: WebSocket integration, latency compensation