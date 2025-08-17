# TetrAtak V2 Architecture - Backend Classes

## Backend Architecture (Server-Side)

### 1. Server Core

```typescript
// Main game server orchestrator
export class GameServer {
  private rooms: Map<string, GameRoom>;
  private players: Map<string, ServerPlayer>;
  private matchmaker: MatchmakingService;
  private botManager: BotManager;
  private websocketServer: WebSocketServer;
  private database: DatabaseService;
  private analytics: AnalyticsService;
  private antiCheat: AntiCheatService;
  
  constructor(config: ServerConfig) {}
  
  async start(): Promise<void> {}
  async shutdown(): Promise<void> {}
  
  // Core server loop
  tick(): void {}
  
  // Connection management
  onPlayerConnect(ws: WebSocket, playerId: string): void {}
  onPlayerDisconnect(playerId: string): void {}
  
  // Room management
  createRoom(settings: RoomSettings): GameRoom {}
  destroyRoom(roomId: string): void {}
  findRoom(criteria: RoomSearchCriteria): GameRoom | null {}
}

// Server configuration
export interface ServerConfig {
  port: number;
  tickRate: number; // 10-20 Hz
  maxRooms: number; // 100+ per instance
  maxPlayersPerRoom: number; // 12
  redis: RedisConfig;
  database: DatabaseConfig;
  analytics: AnalyticsConfig;
  antiCheat: AntiCheatConfig;
}
```

### 2. Room Management

```typescript
// Server-side game room
export class GameRoom {
  private id: string;
  private settings: RoomSettings;
  private players: Map<string, ServerPlayer>;
  private gameEngine: ServerGameEngine;
  private state: RoomState;
  private tickCount: number;
  private lastTickTime: number;
  private inputQueue: PriorityQueue<QueuedInput>;
  private botManager: RoomBotManager;
  
  constructor(id: string, settings: RoomSettings) {}
  
  // Room lifecycle
  start(): void {}
  tick(): void {}
  destroy(): void {}
  
  // Player management
  addPlayer(player: ServerPlayer): boolean {}
  removePlayer(playerId: string): void {}
  handlePlayerReconnect(playerId: string, ws: WebSocket): void {}
  
  // Game state management
  processInputs(): void {}
  updateGameState(): void {}
  broadcastStateDelta(): void {}
  
  // Victory conditions
  checkVictoryConditions(): VictoryResult | null {}
  endGame(result: GameResult): void {}
  
  // Performance monitoring
  getPerformanceMetrics(): RoomMetrics {}
  shouldOptimize(): boolean {}
}

// Server-side game engine with authority
export class ServerGameEngine extends GameEngine {
  private validator: InputValidator;
  private stateHistory: GameStateHistory;
  private checksumValidator: ChecksumValidator;
  
  constructor(settings: GameSettings) {
    super(settings);
  }
  
  // Server-authoritative methods
  validateAndApplyInput(playerId: string, input: PlayerInput): InputResult {}
  generateStateDelta(forTick: number): GameStateDelta {}
  rollbackToTick(tick: number): void {}
  
  // Anti-cheat integration
  validatePlayerState(player: PlayerState): ValidationResult {}
  detectAnomalies(player: PlayerState): AnomalyReport[] {}
  
  // State management
  createCheckpoint(): GameStateCheckpoint {}
  restoreFromCheckpoint(checkpoint: GameStateCheckpoint): void {}
  compressStateHistory(): void {}
}

// Input validation and processing
export class InputValidator {
  private rateLimiter: RateLimiter;
  private sequenceValidator: SequenceValidator;
  
  validateInput(input: PlayerInput, player: ServerPlayer): ValidationResult {}
  checkInputRate(playerId: string): boolean {}
  validateInputSequence(inputs: PlayerInput[]): boolean {}
  validateInputTiming(input: PlayerInput): boolean {}
  
  // Cheat detection
  detectSpeedHack(inputs: PlayerInput[]): boolean {}
  detectImpossibleInputs(input: PlayerInput, gameState: GameState): boolean {}
  detectPatternRecognition(inputs: PlayerInput[]): SuspiciousPattern[] {}
}
```

### 3. Networking Layer

```typescript
// WebSocket server with message handling
export class WebSocketServer {
  private server: ws.Server;
  private connections: Map<string, PlayerConnection>;
  private messageProcessor: MessageProcessor;
  private rateLimiter: ConnectionRateLimiter;
  
  constructor(port: number) {}
  
  start(): void {}
  stop(): void {}
  
  // Connection management
  handleConnection(ws: WebSocket, request: IncomingMessage): void {}
  handleDisconnection(playerId: string): void {}
  
  // Message broadcasting
  broadcast(message: NetworkMessage, excludePlayer?: string): void {}
  sendToPlayer(playerId: string, message: NetworkMessage): void {}
  sendToRoom(roomId: string, message: NetworkMessage): void {}
  
  // Performance optimization
  enableCompression(connection: PlayerConnection): void {}
  adaptiveQuality(connection: PlayerConnection): void {}
}

// Player connection management
export class PlayerConnection {
  private ws: WebSocket;
  private playerId: string;
  private latency: number;
  private connectionQuality: ConnectionQuality;
  private messageQueue: MessageQueue;
  private compressionEnabled: boolean;
  
  constructor(ws: WebSocket, playerId: string) {}
  
  send(message: NetworkMessage): void {}
  ping(): void {}
  updateLatency(roundTripTime: number): void {}
  
  // Quality management
  getConnectionQuality(): ConnectionQuality {}
  shouldEnableCompression(): boolean {}
  getAdaptiveTickRate(): number {}
  
  // Reliability
  handleReconnection(newWs: WebSocket): void {}
  queueMessage(message: NetworkMessage): void {}
  flushQueuedMessages(): void {}
}

// Message processing and routing
export class MessageProcessor {
  private handlers: Map<MessageType, MessageHandler>;
  private middleware: MessageMiddleware[];
  
  processMessage(playerId: string, message: NetworkMessage): void {}
  addHandler(type: MessageType, handler: MessageHandler): void {}
  addMiddleware(middleware: MessageMiddleware): void {}
  
  // Specific message handlers
  handlePlayerInput(playerId: string, data: PlayerInputData): void {}
  handleBonusUsage(playerId: string, data: BonusUsageData): void {}
  handlePlayerReady(playerId: string): void {}
  handleRoomSettings(playerId: string, data: RoomSettingsData): void {}
  handleDisconnection(playerId: string): void {}
}

// Message compression and optimization
export class MessageCompressor {
  static compressGameState(state: GameStateDelta): CompressedMessage {}
  static decompressGameState(compressed: CompressedMessage): GameStateDelta {}
  static compressInputBatch(inputs: PlayerInput[]): CompressedMessage {}
  static shouldCompress(message: NetworkMessage): boolean {}
}
```

### 4. Matchmaking System

```typescript
// Intelligent matchmaking service
export class MatchmakingService {
  private queue: MatchmakingQueue;
  private roomDatabase: RoomDatabase;
  private skillCalculator: SkillCalculator;
  private preferences: PlayerPreferences;
  
  constructor() {}
  
  // Queue management
  addToQueue(request: MatchmakingRequest): void {}
  removeFromQueue(playerId: string): void {}
  processQueue(): void {}
  
  // Room finding
  findSuitableRoom(request: MatchmakingRequest): GameRoom | null {}
  createNewRoom(request: MatchmakingRequest): GameRoom {}
  
  // Skill-based matching
  calculateSkillMatch(player1: PlayerProfile, player2: PlayerProfile): number {}
  getSkillRange(player: PlayerProfile, waitTime: number): SkillRange {}
  
  // Private rooms
  createPrivateRoom(hostId: string, settings: RoomSettings): PrivateRoom {}
  joinPrivateRoom(playerId: string, roomCode: string): JoinResult {}
}

// Matchmaking queue with priority
export class MatchmakingQueue {
  private players: PriorityQueue<QueuedPlayer>;
  private waitTimeThresholds: number[];
  
  add(player: QueuedPlayer): void {}
  remove(playerId: string): void {}
  getNextBatch(maxPlayers: number): QueuedPlayer[] {}
  
  // Priority calculation
  calculatePriority(player: QueuedPlayer): number {}
  adjustForWaitTime(player: QueuedPlayer): void {}
  
  // Analytics
  getAverageWaitTime(): number {}
  getQueueMetrics(): QueueMetrics {}
}

// Skill calculation and tracking
export class SkillCalculator {
  calculatePlayerSkill(stats: PlayerStats): SkillRating {}
  updateSkillAfterGame(playerId: string, result: GameResult): void {}
  getSkillTrend(playerId: string, days: number): SkillTrend {}
  
  // Rating algorithms
  calculateElo(winnerRating: number, loserRating: number): [number, number] {}
  calculateGlicko(ratings: PlayerRating[], results: GameResult[]): PlayerRating[] {}
  
  // Skill components
  calculateMechanicalSkill(stats: MechanicalStats): number {}
  calculateStrategicSkill(stats: StrategicStats): number {}
  calculateBattleSkill(stats: BattleStats): number {}
}
```

### 5. Bot Management

```typescript
// AI bot management system
export class BotManager {
  private bots: Map<string, BotInstance>;
  private botPool: BotPool;
  private personalities: BotPersonality[];
  private difficultySettings: Map<BotDifficulty, BotSettings>;
  
  constructor() {}
  
  // Bot lifecycle
  createBot(difficulty: BotDifficulty, personality?: BotPersonality): BotInstance {}
  destroyBot(botId: string): void {}
  
  // Room integration
  addBotToRoom(roomId: string, difficulty: BotDifficulty): BotInstance {}
  removeBotFromRoom(roomId: string, botId: string): void {}
  
  // Performance management
  optimizeBotPerformance(): void {}
  scaleBotDifficulty(room: GameRoom): void {}
}

// Individual bot instance
export class BotInstance {
  private id: string;
  private difficulty: BotDifficulty;
  private personality: BotPersonality;
  private aiEngine: BotAIEngine;
  private inputGenerator: BotInputGenerator;
  private reactionTimer: ReactionTimer;
  
  constructor(difficulty: BotDifficulty, personality: BotPersonality) {}
  
  // AI decision making
  calculateNextMove(gameState: GameState): BotDecision {}
  evaluatePosition(grid: EnhancedGrid, piece: Tetromino): PositionScore {}
  selectBonusTarget(availablePlayers: PlayerState[]): string | null {}
  
  // Human-like behavior
  simulateReactionTime(): number {}
  introduceErrors(): boolean {}
  adaptToOpponents(opponents: PlayerState[]): void {}
  
  // Performance scaling
  adjustDifficulty(newDifficulty: BotDifficulty): void {}
  updatePersonality(traits: Partial<BotPersonality>): void {}
}

// Bot AI engine with strategies
export class BotAIEngine {
  private evaluator: PositionEvaluator;
  private strategy: BotStrategy;
  private planner: MovePlanner;
  
  constructor(difficulty: BotDifficulty) {}
  
  // Position evaluation
  evaluateGrid(grid: EnhancedGrid): GridScore {}
  evaluatePlacement(piece: Tetromino, position: Position, grid: EnhancedGrid): PlacementScore {}
  
  // Strategy selection
  selectStrategy(gameState: GameState, playerState: PlayerState): BotStrategy {}
  adaptStrategy(currentStrategy: BotStrategy, opponents: PlayerState[]): BotStrategy {}
  
  // Decision making
  planMoves(piece: Tetromino, grid: EnhancedGrid, lookahead: number): MovePlan {}
  selectBestMove(options: MovePlan[]): MovePlan {}
  
  // Bonus strategy
  evaluateBonusUsage(bonus: Bonus, targets: PlayerState[]): BonusUsageScore {}
  prioritizeDefense(threats: ThreatAssessment[]): boolean {}
}
```

### 6. Data Management

```typescript
// Database service integration
export class DatabaseService {
  private connection: DatabaseConnection;
  private cache: RedisCache;
  private migrations: MigrationManager;
  
  constructor(config: DatabaseConfig) {}
  
  // Player data
  async getPlayer(playerId: string): Promise<PlayerProfile | null> {}
  async savePlayer(profile: PlayerProfile): Promise<void> {}
  async updatePlayerStats(playerId: string, stats: PlayerStats): Promise<void> {}
  
  // Game data
  async saveGameResult(result: GameResult): Promise<void> {}
  async getPlayerHistory(playerId: string, limit: number): Promise<GameResult[]> {}
  async getLeaderboard(timeframe: Timeframe): Promise<LeaderboardEntry[]> {}
  
  // Room persistence
  async saveRoomState(room: GameRoom): Promise<void> {}
  async loadRoomState(roomId: string): Promise<RoomState | null> {}
  
  // Analytics
  async recordEvent(event: AnalyticsEvent): Promise<void> {}
  async getAnalytics(query: AnalyticsQuery): Promise<AnalyticsResult> {}
}

// Redis caching for performance
export class RedisCache {
  private client: Redis;
  
  constructor(config: RedisConfig) {}
  
  // Player session caching
  async cachePlayerSession(playerId: string, session: PlayerSession): Promise<void> {}
  async getPlayerSession(playerId: string): Promise<PlayerSession | null> {}
  
  // Room state caching
  async cacheRoomState(roomId: string, state: RoomState): Promise<void> {}
  async getRoomState(roomId: string): Promise<RoomState | null> {}
  
  // Leaderboard caching
  async cacheLeaderboard(key: string, entries: LeaderboardEntry[]): Promise<void> {}
  async getLeaderboard(key: string): Promise<LeaderboardEntry[] | null> {}
  
  // Expiration management
  async setExpiration(key: string, seconds: number): Promise<void> {}
  async extendExpiration(key: string, seconds: number): Promise<void> {}
}
```

### 7. Security and Anti-Cheat

```typescript
// Comprehensive anti-cheat system
export class AntiCheatService {
  private behaviorAnalyzer: BehaviorAnalyzer;
  private statisticalAnalyzer: StatisticalAnalyzer;
  private patternDetector: PatternDetector;
  private actionLogger: ActionLogger;
  
  constructor() {}
  
  // Real-time monitoring
  analyzePlayerBehavior(playerId: string, actions: PlayerAction[]): SuspicionLevel {}
  detectAnomalies(playerId: string, performance: PerformanceMetrics): Anomaly[] {}
  
  // Statistical analysis
  analyzePerformanceConsistency(playerId: string): ConsistencyReport {}
  detectUnhumanPatterns(inputs: PlayerInput[]): PatternMatch[] {}
  
  // Action logging
  logSuspiciousActivity(playerId: string, activity: SuspiciousActivity): void {}
  generateCheatReport(playerId: string): CheatReport {}
  
  // Enforcement
  flagPlayer(playerId: string, reason: CheatReason): void {}
  banPlayer(playerId: string, duration: number, reason: string): void {}
  shadowBanPlayer(playerId: string): void {} // Only match with other flagged players
}

// Behavior analysis engine
export class BehaviorAnalyzer {
  analyzeInputTiming(inputs: PlayerInput[]): TimingAnalysis {}
  analyzeMovementPatterns(movements: Movement[]): MovementAnalysis {}
  analyzeReactionTimes(events: GameEvent[], inputs: PlayerInput[]): ReactionAnalysis {}
  
  // Human behavior modeling
  isHumanLikeVariation(values: number[]): boolean {}
  detectMacroUsage(inputs: PlayerInput[]): MacroDetection {}
  detectScriptedBehavior(actions: PlayerAction[]): ScriptDetection {}
}

// Rate limiting and DDoS protection
export class SecurityMiddleware {
  private rateLimiters: Map<string, RateLimiter>;
  private ipTracker: IPTracker;
  private requestValidator: RequestValidator;
  
  validateRequest(request: IncomingMessage): ValidationResult {}
  checkRateLimit(playerId: string, endpoint: string): boolean {}
  detectDDoS(requests: Request[]): DDoSDetection {}
  
  // IP-based protection
  trackIP(ip: string, action: string): void {}
  isIPBlacklisted(ip: string): boolean {}
  addToBlacklist(ip: string, duration: number): void {}
}
```

### 8. Analytics and Monitoring

```typescript
// Analytics service for game insights
export class AnalyticsService {
  private eventCollector: EventCollector;
  private metricCalculator: MetricCalculator;
  private reportGenerator: ReportGenerator;
  
  // Event tracking
  trackPlayerAction(playerId: string, action: PlayerAction): void {}
  trackGameEvent(event: GameEvent): void {}
  trackPerformanceMetric(metric: PerformanceMetric): void {}
  
  // Real-time metrics
  calculatePlayerMetrics(playerId: string): PlayerMetrics {}
  calculateRoomMetrics(roomId: string): RoomMetrics {}
  calculateServerMetrics(): ServerMetrics {}
  
  // Reporting
  generateDailyReport(): DailyReport {}
  generatePlayerReport(playerId: string): PlayerReport {}
  generateGameBalanceReport(): BalanceReport {}
}

// Performance monitoring
export class PerformanceMonitor {
  private metrics: PerformanceMetrics;
  private alertManager: AlertManager;
  
  // Server performance
  trackCPUUsage(): void {}
  trackMemoryUsage(): void {}
  trackNetworkLatency(): void {}
  trackTickRate(): void {}
  
  // Game performance
  trackRoomPerformance(room: GameRoom): void {}
  trackPlayerLatency(playerId: string, latency: number): void {}
  trackInputProcessingTime(processingTime: number): void {}
  
  // Alerting
  checkThresholds(): void {}
  sendAlert(alert: PerformanceAlert): void {}
  
  // Auto-scaling triggers
  shouldScaleUp(): boolean {}
  shouldScaleDown(): boolean {}
  getScalingRecommendation(): ScalingRecommendation {}
}
```

### 9. Load Balancing and Scaling

```typescript
// Load balancer for server instances
export class LoadBalancer {
  private servers: Map<string, ServerInstance>;
  private healthChecker: HealthChecker;
  private routingStrategy: RoutingStrategy;
  
  // Server management
  registerServer(server: ServerInstance): void {}
  deregisterServer(serverId: string): void {}
  getHealthyServers(): ServerInstance[] {}
  
  // Request routing
  routeConnection(request: ConnectionRequest): ServerInstance {}
  routeToLeastLoaded(): ServerInstance {}
  routeByRegion(region: string): ServerInstance {}
  
  // Health monitoring
  checkServerHealth(): void {}
  handleUnhealthyServer(serverId: string): void {}
  
  // Auto-scaling
  triggerScaleUp(): void {}
  triggerScaleDown(): void {}
  rebalanceLoad(): void {}
}

// Individual server instance
export class ServerInstance {
  private id: string;
  private capacity: ServerCapacity;
  private currentLoad: ServerLoad;
  private health: HealthStatus;
  
  // Capacity management
  canAcceptRoom(): boolean {}
  canAcceptPlayer(): boolean {}
  getCurrentUtilization(): number {}
  
  // Health reporting
  reportHealth(): HealthReport {}
  handleHealthCheck(): HealthCheckResult {}
  
  // Graceful shutdown
  initiateShutdown(): void {}
  migrateRooms(targetServer: ServerInstance): void {}
  waitForCompletion(): Promise<void> {}
}
```

This backend architecture provides:

- **Scalability**: Horizontal scaling, load balancing, auto-scaling
- **Authority**: Server-authoritative game state, input validation
- **Security**: Anti-cheat, rate limiting, DDoS protection
- **Performance**: Redis caching, connection pooling, optimization
- **Reliability**: Health monitoring, graceful degradation, failover
- **Analytics**: Real-time metrics, behavior analysis, reporting
- **Flexibility**: Modular design, configurable bot personalities
- **Monitoring**: Performance tracking, alerting, auto-scaling triggers

<function_calls>
<invoke name="TodoWrite">
<parameter name="todos">[{"id": "1", "content": "Analyze current codebase structure", "status": "completed"}, {"id": "2", "content": "Design object class architecture based on v2 specs", "status": "completed"}, {"id": "3", "content": "Create frontend architecture diagram", "status": "completed"}, {"id": "4", "content": "Create backend architecture diagram", "status": "completed"}, {"id": "5", "content": "Define shared/common layer", "status": "completed"}, {"id": "6", "content": "Document class relationships and interfaces", "status": "in_progress"}]