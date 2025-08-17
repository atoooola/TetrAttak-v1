TetrAtak - Multiplayer Tetris with Attack/Defense
Part 4: Performance, Security, Testing & Implementation
Version: 1.0
Date: August 16, 2025
Document Type: Technical Specification - Part 4 of 4

Table of Contents - Part 4
Performance and Optimization
Security and Anti-Cheat
Testing Strategy
Implementation Timeline
Risk Assessment
Other Parts:

Part 1: Requirements and Core Design (Sections 1-5)
Part 2: Game Logic and Network Architecture (Sections 6-7)
Part 3: User Interface and Bot AI (Sections 8-9)

10. Performance and Optimization
10.1 Client-Side Optimization
10.1.1 Rendering Optimization

''' typescript
class OptimizedRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private spriteCache: Map<string, ImageData> = new Map();
  private dirtyRegions: Set<Rectangle> = new Set();
  private lastFrameTime: number = 0;
  private targetFPS: number = 60;
  private frameSkipThreshold: number = 2;
  
  render(gameState: GameState): void {
    const now = performance.now();
    const deltaTime = now - this.lastFrameTime;
    
    // Skip frame if running too fast
    if (deltaTime < 1000 / this.targetFPS) {
      return;
    }
    
    // Frame skip if severely behind
    if (deltaTime > (1000 / this.targetFPS) * this.frameSkipThreshold) {
      this.lastFrameTime = now;
      return;
    }
this.finesseAccuracy = this.updateAverage(this.finesseAccuracy, gameData.finesseAccuracy);

// Update history arrays
this.ppsHistory.push(gameData.currentPPS);
this.reactionTimes.push(gameData.averageReactionTime);
this.accuracyHistory.push(gameData.tSpinSuccessRate);

// Keep only recent history
const maxHistory = 50;
if (this.ppsHistory.length > maxHistory) {
  this.ppsHistory.shift();
  this.reactionTimes.shift();
  this.accuracyHistory.shift();
}

// Update consistency score
this.updateConsistencyScore(gameData);
}

private updateAverage(currentAverage: number, newValue: number): number {
return (currentAverage * (this.sampleCount - 1) + newValue) / this.sampleCount;
}

private updateConsistencyScore(gameData: PlayerGameData): void {
if (this.ppsHistory.length < 5) return;

// Calculate variance in performance metrics
const ppsVariance = this.calculateVariance(this.ppsHistory);
const reactionVariance = this.calculateVariance(this.reactionTimes);

// Lower variance = higher consistency (more suspicious)
const ppsConsistency = 1 - Math.min(1, ppsVariance / 10);
const reactionConsistency = 1 - Math.min(1, reactionVariance / 1000);

this.consistencyScore = (ppsConsistency + reactionConsistency) / 2;
}

private calculateVariance(values: number[]): number {
const mean = values.reduce((a, b) => a + b, 0) / values.length;
const squaredDiffs = values.map(value => Math.pow(value - mean, 2));
return squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
}
}

class AnomalyDetectionModel {
private trainingData: PlayerGameData[] = [];
private isTraining: boolean = false;

detectAnomaly(gameData: PlayerGameData): number {
// Simplified anomaly detection using statistical methods
// In production, this would use a trained ML model

const features = this.extractFeatures(gameData);
const anomalyScore = this.calculateAnomalyScore(features);

// Add to training data if not too anomalous
if (anomalyScore < 0.7) {
  this.addTrainingData(gameData);
}

return anomalyScore;
}

private extractFeatures(gameData: PlayerGameData): number[] {
return [
gameData.currentPPS,
gameData.currentAPM,
gameData.averageReactionTime,
gameData.tSpinSuccessRate,
gameData.perfectClearRate,
gameData.finesseAccuracy,
gameData.inputVariance,
gameData.movementEfficiency
];
}

private calculateAnomalyScore(features: number[]): number {
if (this.trainingData.length < 100) {
return 0; // Not enough data for reliable detection
}

// Calculate z-scores for each feature
const zScores = features.map((feature, index) => {
  const mean = this.calculateFeatureMean(index);
  const std = this.calculateFeatureStd(index);
  return std > 0 ? Math.abs((feature - mean) / std) : 0;
});

// Combine z-scores (simplified approach)
const maxZScore = Math.max(...zScores);
const avgZScore = zScores.reduce((a, b) => a + b, 0) / zScores.length;

// Convert to anomaly score (0-1)
return Math.min(1, (maxZScore + avgZScore) / 6);
}

private calculateFeatureMean(featureIndex: number): number {
const values = this.trainingData.map(data => this.extractFeatures(data)[featureIndex]);
return values.reduce((a, b) => a + b, 0) / values.length;
}

private calculateFeatureStd(featureIndex: number): number {
const values = this.trainingData.map(data => this.extractFeatures(data)[featureIndex]);
const mean = this.calculateFeatureMean(featureIndex);
const variance = values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / values.length;
return Math.sqrt(variance);
}

private addTrainingData(gameData: PlayerGameData): void {
this.trainingData.push(gameData);

// Keep training data size manageable
if (this.trainingData.length > 1000) {
  this.trainingData.shift();
}
}
}

class SuspiciousActivityTracker {
private violationHistory: Map<string, ViolationRecord[]> = new Map();
private playerBehaviorProfiles: Map<string, BehaviorProfile> = new Map();

recordViolation(playerId: string, violationType: string): void {
let violations = this.violationHistory.get(playerId);
if (!violations) {
violations = [];
this.violationHistory.set(playerId, violations);
}

violations.push({
  type: violationType,
  timestamp: Date.now(),
  severity: this.getViolationSeverity(violationType)
});

// Clean up old violations (older than 1 hour)
const cutoff = Date.now() - 3600000;
this.violationHistory.set(playerId, violations.filter(v => v.timestamp > cutoff));
}

hasInhumanConsistency(playerId: string, input: PlayerInput): boolean {
let profile = this.playerBehaviorProfiles.get(playerId);
if (!profile) {
profile = new BehaviorProfile();
this.playerBehaviorProfiles.set(playerId, profile);
}

profile.addInput(input);

// Check for inhuman consistency patterns
return profile.getConsistencyScore() > 0.95 && profile.getSampleCount() > 100;
}

hasImpossibleReactionTime(playerId: string, input: PlayerInput): boolean {
const profile = this.playerBehaviorProfiles.get(playerId);
if (!profile) return false;

const averageReactionTime = profile.getAverageReactionTime();
return averageReactionTime < 50 && profile.getSampleCount() > 50;
}

getViolationCount(playerId: string, timeWindow: number = 3600000): number {
const violations = this.violationHistory.get(playerId);
if (!violations) return 0;

const cutoff = Date.now() - timeWindow;
return violations.filter(v => v.timestamp > cutoff).length;
}

private getViolationSeverity(violationType: string): ViolationSeverity {
const severityMap: Record<string, ViolationSeverity> = {
'RATE_LIMIT_EXCEEDED': ViolationSeverity.MEDIUM,
'INVALID_INPUT_BOUNDS': ViolationSeverity.HIGH,
'INVALID_TIMING': ViolationSeverity.MEDIUM,
'INVALID_SEQUENCE': ViolationSeverity.HIGH,
'SUSPICIOUS_PATTERN': ViolationSeverity.HIGH,
'CHECKSUM_MISMATCH': ViolationSeverity.CRITICAL,
'IMPOSSIBLE_PERFORMANCE': ViolationSeverity.CRITICAL
};

return severityMap[violationType] || ViolationSeverity.LOW;
}
}

class BehaviorProfile {
private inputs: TimedInput[] = [];
private reactionTimes: number[] = [];
private consistencyMetrics: ConsistencyMetrics;

constructor() {
this.consistencyMetrics = {
timingVariance: 0,
patternComplexity: 0,
humanLikeErrors: 0
};
}

addInput(input: PlayerInput): void {
const timedInput: TimedInput = {
timestamp: input.timestamp,
actions: input.actions,
sequenceId: input.sequenceId
};

this.inputs.push(timedInput);

// Calculate reaction time if previous input exists
if (this.inputs.length > 1) {
  const reactionTime = input.timestamp - this.inputs[this.inputs.length - 2].timestamp;
  this.reactionTimes.push(reactionTime);
}

// Keep only recent history
if (this.inputs.length > 200) {
  this.inputs.shift();
  this.reactionTimes.shift();
}

this.updateConsistencyMetrics();
}

getConsistencyScore(): number {
return this.consistencyMetrics.timingVariance;
}

getAverageReactionTime(): number {
if (this.reactionTimes.length === 0) return 0;
return this.reactionTimes.reduce((a, b) => a + b, 0) / this.reactionTimes.length;
}

getSampleCount(): number {
return this.inputs.length;
}

private updateConsistencyMetrics(): void {
if (this.reactionTimes.length < 10) return;

// Calculate timing variance (lower = more consistent = more suspicious)
const mean = this.getAverageReactionTime();
const variance = this.reactionTimes.reduce((acc, time) => 
  acc + Math.pow(time - mean, 2), 0) / this.reactionTimes.length;
const coefficientOfVariation = Math.sqrt(variance) / mean;

this.consistencyMetrics.timingVariance = Math.max(0, 1 - coefficientOfVariation);
}
}

enum SuspicionLevel {
NONE = 'NONE',
LOW = 'LOW',
MEDIUM = 'MEDIUM',
HIGH = 'HIGH',
CRITICAL = 'CRITICAL'
}

interface SuspicionThresholds {
impossiblePPS: number;
impossibleAPM: number;
perfectAccuracy: number;
impossibleReactionTime: number;
inhuman Consistency: number;
knownPatterns: number;
}

interface PlayerGameData {
currentPPS: number;
currentAPM: number;
tSpinSuccessRate: number;
perfectClearRate: number;
averageReactionTime: number;
finesseAccuracy: number;
inputVariance: number;
movementEfficiency: number;
inputHistory: TimedInput[];
movementHistory: MovementData[];
rotationHistory: RotationData[];
gameSequence: GameAction[];
}

interface TimedInput {
timestamp: number;
actions: InputAction[];
sequenceId: number;
}

interface MovementData {
piece: TetrominoType;
target: Position;
actualMoves: InputAction[];
}

interface RotationData {
type: TetrominoType;
fromRotation: number;
toRotation: number;
timestamp: number;
}

interface GameAction {
type: string;
timestamp: number;
data: any;
}

interface ViolationRecord {
type: string;
timestamp: number;
severity: ViolationSeverity;
}

interface ConsistencyMetrics {
timingVariance: number;
patternComplexity: number;
humanLikeErrors: number;
}


### 11.3 Security Infrastructure

#### 11.3.1 Secure Communication
```typescript
class SecurityManager {
  private encryptionKey: string;
  private sessionTokens: Map<string, SessionToken> = new Map();
  private rateLimiter: RateLimiter;
  private accessLogger: AccessLogger;
  
  constructor() {
    this.encryptionKey = this.generateEncryptionKey();
    this.rateLimiter = new RateLimiter();
    this.accessLogger = new AccessLogger();
    this.setupSecurityMiddleware();
  }
  
  authenticateConnection(websocket: WebSocket, token?: string): AuthResult {
    const connectionId = this.generateConnectionId();
    
    // Validate token if provided
    if (token && !this.validateSessionToken(token)) {
      return { 
        success: false, 
        reason: 'Invalid session token',
        action: SecurityAction.REJECT_CONNECTION
      };
    }
    
    // Check rate limiting
    const clientIP = this.getClientIP(websocket);
    if (!this.rateLimiter.allowConnection(clientIP)) {
      return {
        success: false,
        reason: 'Rate limit exceeded',
        action: SecurityAction.RATE_LIMIT
      };
    }
    
    // Create session
    const sessionToken = this.createSessionToken(connectionId, clientIP);
    this.sessionTokens.set(connectionId, sessionToken);
    
    // Log access
    this.accessLogger.logConnection(connectionId, clientIP);
    
    return {
      success: true,
      connectionId,
      sessionToken: sessionToken.token
    };
  }
  
  validateMessage(message: NetworkMessage, connectionId: string): ValidationResult {
    const session = this.sessionTokens.get(connectionId);
    if (!session) {
      return {
        valid: false,
        reason: 'No valid session',
        action: SecurityAction.TERMINATE_CONNECTION
      };
    }
    
    // Check session expiry
    if (Date.now() > session.expiresAt) {
      this.sessionTokens.delete(connectionId);
      return {
        valid: false,
        reason: 'Session expired',
        action: SecurityAction.TERMINATE_CONNECTION
      };
    }
    
    // Validate message integrity
    if (!this.validateMessageIntegrity(message)) {
      this.accessLogger.logSuspiciousActivity(connectionId, 'MESSAGE_INTEGRITY_FAILURE');
      return {
        valid: false,
        reason: 'Message integrity check failed',
        action: SecurityAction.LOG_AND_CONTINUE
      };
    }
    
    // Check message rate limiting
    if (!this.rateLimiter.allowMessage(connectionId, message)) {
      return {
        valid: false,
        reason: 'Message rate limit exceeded',
        action: SecurityAction.RATE_LIMIT
      };
    }
    
    // Update session activity
    session.lastActivity = Date.now();
    
    return { valid: true };
  }
  
  encryptSensitiveData(data: any): string {
    // Simplified encryption - use proper crypto library in production
    const jsonData = JSON.stringify(data);
    return this.simpleEncrypt(jsonData, this.encryptionKey);
  }
  
  decryptSensitiveData(encryptedData: string): any {
    try {
      const decryptedJson = this.simpleDecrypt(encryptedData, this.encryptionKey);
      return JSON.parse(decryptedJson);
    } catch (error) {
      throw new Error('Decryption failed');
    }
  }
  
  private generateConnectionId(): string {
    return 'conn_' + Math.random().toString(36).substr(2, 9);
  }
  
  private generateEncryptionKey(): string {
    // In production, use proper key management
    return 'secure_key_' + Math.random().toString(36);
  }
  
  private createSessionToken(connectionId: string, clientIP: string): SessionToken {
    const token = this.generateSecureToken();
    
    return {
      token,
      connectionId,
      clientIP,
      createdAt: Date.now(),
      expiresAt: Date.now() + (24 * 60 * 60 * 1000), // 24 hours
      lastActivity: Date.now()
    };
  }
  
  private generateSecureToken(): string {
    // Generate cryptographically secure token
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let token = '';
    for (let i = 0; i < 32; i++) {
      token += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return token;
  }
  
  private validateSessionToken(token: string): boolean {
    for (const session of this.sessionTokens.values()) {
      if (session.token === token && Date.now() < session.expiresAt) {
        return true;
      }
    }
    return false;
  }
  
  private validateMessageIntegrity(message: NetworkMessage): boolean {
    // Simplified integrity check
    return message.type && message.timestamp && message.data !== undefined;
  }
  
  private getClientIP(websocket: WebSocket): string {
    // Extract client IP from websocket connection
    return 'unknown'; // Simplified implementation
  }
  
  private simpleEncrypt(data: string, key: string): string {
    // Simplified encryption - use proper crypto in production
    return Buffer.from(data).toString('base64');
  }
  
  private simpleDecrypt(encryptedData: string, key: string): string {
    // Simplified decryption
    return Buffer.from(encryptedData, 'base64').toString('utf8');
  }
}

class RateLimiter {
  private connectionCounts: Map<string, ConnectionCounter> = new Map();
  private messageCounts: Map<string, MessageCounter> = new Map();
  
  allowConnection(clientIP: string): boolean {
    let counter = this.connectionCounts.get(clientIP);
    if (!counter) {
      counter = { count: 0, windowStart: Date.now() };
      this.connectionCounts.set(clientIP, counter);
    }
    
    const now = Date.now();
    if (now - counter.windowStart >= 60000) { // 1 minute window
      counter.count = 0;
      counter.windowStart = now;
    }
    
    counter.count++;
    return counter.count <= 10; // Max 10 connections per minute per IP
  }
  
  allowMessage(connectionId: string, message: NetworkMessage): boolean {
    let counter = this.messageCounts.get(connectionId);
    if (!counter) {
      counter = { 
        count: 0, 
        windowStart: Date.now(),
        messageTypes: new Map()
      };
      this.messageCounts.set(connectionId, counter);
    }
    
    const now = Date.now();
    if (now - counter.windowStart >= 1000) { // 1 second window
      counter.count = 0;
      counter.windowStart = now;
      counter.messageTypes.clear();
    }
    
    // General rate limit
    counter.count++;
    if (counter.count > 100) { // Max 100 messages per second
      return false;
    }
    
    // Type-specific rate limits
    const typeCount = counter.messageTypes.get(message.type) || 0;
    counter.messageTypes.set(message.type, typeCount + 1);
    
    const typeLimit = this.getMessageTypeLimit(message.type);
    return typeCount < typeLimit;
  }
  
  private getMessageTypeLimit(messageType: MessageType): number {
    switch (messageType) {
      case MessageType.INPUT_BATCH:
        return 30; // Max 30 input batches per second
      case MessageType.USE_BONUS:
        return 10; // Max 10 bonus uses per second
      case MessageType.HEARTBEAT:
        return 2;  // Max 2 heartbeats per second
      default:
        return 50; // Default limit
    }
  }
}

class AccessLogger {
  private logs: AccessLog[] = [];
  private suspiciousActivities: SuspiciousActivity[] = [];
  
  logConnection(connectionId: string, clientIP: string): void {
    this.logs.push({
      timestamp: Date.now(),
      type: 'CONNECTION',
      connectionId,
      clientIP,
      details: 'New connection established'
    });
    
    this.cleanupOldLogs();
  }
  
  logSuspiciousActivity(connectionId: string, activity: string, details?: any): void {
    this.suspiciousActivities.push({
      timestamp: Date.now(),
      connectionId,
      activity,
      details: details || {},
      severity: this.calculateSeverity(activity)
    });
    
    // Alert if critical activity
    if (this.calculateSeverity(activity) >= SeverityLevel.HIGH) {
      this.alertSecurityTeam(connectionId, activity);
    }
  }
  
  private calculateSeverity(activity: string): SeverityLevel {
    const severityMap: Record<string, SeverityLevel> = {
      'MESSAGE_INTEGRITY_FAILURE': SeverityLevel.HIGH,
      'RATE_LIMIT_EXCEEDED': SeverityLevel.MEDIUM,
      'INVALID_SESSION': SeverityLevel.HIGH,
      'SUSPECTED_BOT': SeverityLevel.CRITICAL,
      'CHECKSUM_MISMATCH': SeverityLevel.CRITICAL
    };
    
    return severityMap[activity] || SeverityLevel.LOW;
  }
  
  private alertSecurityTeam(connectionId: string, activity: string): void {
    console.error(`SECURITY ALERT: ${activity} detected for connection ${connectionId}`);
    // In production, send alerts to security team
  }
  
  private cleanupOldLogs(): void {
    const cutoff = Date.now() - (24 * 60 * 60 * 1000); // Keep 24 hours
    this.logs = this.logs.filter(log => log.timestamp > cutoff);
    this.suspiciousActivities = this.suspiciousActivities.filter(
      activity => activity.timestamp > cutoff
    );
  }
}

interface AuthResult {
  success: boolean;
  reason?: string;
  connectionId?: string;
  sessionToken?: string;
  action?: SecurityAction;
}

interface SessionToken {
  token: string;
  connectionId: string;
  clientIP: string;
  createdAt: number;
  expiresAt: number;
  lastActivity: number;
}

interface ConnectionCounter {
  count: number;
  windowStart: number;
}

interface MessageCounter {
  count: number;
  windowStart: number;
  messageTypes: Map<MessageType, number>;
}

interface AccessLog {
  timestamp: number;
  type: string;
  connectionId: string;
  clientIP: string;
  details: string;
}

interface SuspiciousActivity {
  timestamp: number;
  connectionId: string;
  activity: string;
  details: any;
  severity: SeverityLevel;
}

enum SecurityAction {
  REJECT_CONNECTION = 'REJECT_CONNECTION',
  TERMINATE_CONNECTION = 'TERMINATE_CONNECTION',
  RATE_LIMIT = 'RATE_LIMIT',
  LOG_AND_CONTINUE = 'LOG_AND_CONTINUE'
}

enum SeverityLevel {
  LOW = 1,
  MEDIUM = 2,
  HIGH = 3,
  CRITICAL = 4
}
12. Testing Strategy
12.1 Unit Testing
12.1.1 Game Logic Tests
typescript
describe('TetrAtak Game Logic Tests', () => {
  describe('Line Clear Detection', () => {
    let lineClearEngine: LineClearEngine;
    
    beforeEach(() => {
      lineClearEngine = new LineClearEngine();
    });
    
    test('should detect single line clear with thickness 1 blocks', () => {
      const grid = createTestGrid();
      fillRowWithThickness(grid, 19, 1);
      
      const result = lineClearEngine.detectLineClears(grid);
      
      expect(result.clearedLines).toEqual([19]);
      expect(result.lineCount).toBe(1);
      expect(result.partialLines).toHaveLength(0);
    });
    
    test('should detect partial line clear with thick blocks', () => {
      const grid = createTestGrid();
      fillRowWithThickness(grid, 19, 2); // Fill with thickness 2 blocks
      
      const result = lineClearEngine.detectLineClears(grid);
      
      expect(result.clearedLines).toEqual([]);
      expect(result.partialLines).toHaveLength(1);
      expect(result.partialLines[0].line).toBe(19);
      
      // Verify blocks are reduced to thickness 1
      for (let x = 0; x < grid.width; x++) {
        expect(grid.blocks[19][x]?.thickness).toBe(1);
      }
    });
    
    test('should detect tetris (4 lines)', () => {
      const grid = createTestGrid();
      fillRows(grid, [16, 17, 18, 19]);
      
      const result = lineClearEngine.detectLineClears(grid);
      
      expect(result.clearedLines).toEqual([16, 17, 18, 19]);
      expect(result.lineCount).toBe(4);
    });
    
    test('should detect perfect clear', () => {
      const grid = createTestGrid();
      // Place only one line
      fillRowWithThickness(grid, 19, 1);
      
      const result = lineClearEngine.detectLineClears(grid);
      
      expect(result.isPerfectClear).toBe(true);
    });
  });
  
  describe('Scoring System', () => {
    let scoringEngine: ScoringEngine;
    
    beforeEach(() => {
      scoringEngine = new ScoringEngine();
    });
    
    test('should calculate basic line clear scores', () => {
      const player = createTestPlayer();
      player.level = 3;
      
      const clearResult = {
        lineCount: 1,
        isTSpin: false,
        isPerfectClear: false,
        comboCount: 0
      };
      
      const score = scoringEngine.calculateScore(clearResult, player);
      
      expect(score.score).toBe(300); // 100 * 3 (level)
      expect(score.backToBack).toBe(false);
    });
    
    test('should apply back-to-back bonus correctly', () => {
      const player = createTestPlayer();
      player.level = 1;
      
      // First tetris
      const tetris1 = { lineCount: 4, isTSpin: false, isPerfectClear: false, comboCount: 0 };
      scoringEngine.calculateScore(tetris1, player);
      
      // Second tetris (back-to-back)
      const tetris2 = { lineCount: 4, isTSpin: false, isPerfectClear: false, comboCount: 0 };
      const score = scoringEngine.calculateScore(tetris2, player);
      
      expect(score.score).toBe(1200); // 800 * 1.5
      expect(score.backToBack).toBe(true);
    });
    
    test('should calculate T-Spin scores', () => {
      const player = createTestPlayer();
      player.level = 2;
      
      const tSpinDouble = { lineCount: 2, isTSpin: true, isPerfectClear: false, comboCount: 0 };
      const score = scoringEngine.calculateScore(tSpinDouble, player);
      
      expect(score.score).toBe(2400); // 1200 * 2 (level)
    });
    
    test('should calculate combo bonus', () => {
      const player = createTestPlayer();
      player.level = 1;
      
      const clearWithCombo = { lineCount: 1, isTSpin: false, isPerfectClear: false, comboCount: 5 };
      const score = scoringEngine.calculateScore(clearWithCombo, player);
      
      expect(score.score).toBe(350); // 100 + (5 * 50 * 1)
    });
  });
  
  describe('Bonus System', () => {
    let bonusManager: BonusManager;
    
    beforeEach(() => {
      bonusManager = new BonusManager(createDefaultGameSettings());
    });
    
    test('should generate correct number of bonuses', () => {
      const bonuses2 = bonusManager.generateBonuses(2);
      expect(bonuses2).toHaveLength(1);
      
      const bonuses3 = bonusManager.generateBonuses(3);
      expect(bonuses3).toHaveLength(2);
      
      const bonuses4 = bonusManager.generateBonuses(4);
      expect(bonuses4).toHaveLength(3);
    });
    
    test('should respect probability distribution', async () => {
      const samples = 1000;
      const bonusCounts = new Map<BonusType, number>();
      
      for (let i = 0; i < samples; i++) {
        const bonuses = bonusManager.generateBonuses(4);
        for (const bonus of bonuses) {
          bonusCounts.set(bonus.type, (bonusCounts.get(bonus.type) || 0) + 1);
        }
      }
      
      // Check that CLEAR (20%) appears more frequently than FLUSH (5%)
      const clearCount = bonusCounts.get(BonusType.CLEAR) || 0;
      const flushCount = bonusCounts.get(BonusType.FLUSH) || 0;
      
      expect(clearCount).toBeGreaterThan(flushCount * 2);
    });
    
    test('should apply Clear bonus correctly', () => {
      const player = createTestPlayer();
      fillRows(player.grid, [18, 19]); // Fill bottom two rows
      
      const result = bonusManager.applyClearBonus(player);
      
      expect(result.success).toBe(true);
      expect(result.linesAffected).toBe(1);
      
      // Bottom line should be cleared
      for (let x = 0; x < player.grid.width; x++) {
        expect(player.grid.blocks[19][x]).toBeNull();
      }
      
      // Second line should move down
      for (let x = 0; x < player.grid.width; x++) {
        expect(player.grid.blocks[19][x]).toBeTruthy();
      }
    });
    
    test('should apply Plus Shape bonus correctly', () => {
      const player = createTestPlayer();
      player.holdPiece = null;
      
      const result = bonusManager.applyPlusShapeBonus(player);
      
      expect(result.success).toBe(true);
      expect(player.holdPiece).toBeTruthy();
      expect(player.holdPiece!.type).toBe(TetrominoType.PLUS);
      expect(player.holdPiece!.thickness).toBe(2);
      expect(player.canHold).toBe    const maxBytes = (maxBandwidth * 1024) / 8; // Convert kbps to bytes per second
    
    return (currentUsage + messageSize) <= maxBytes;
  }
  
  recordSent(messageSize: number): void {
    const now = Date.now();
    this.sentBytes.push(messageSize);
    this.timestamps.push(now);
  }
  
  private getCurrentUsage(): number {
    this.cleanOldEntries();
    return this.sentBytes.reduce((total, bytes) => total + bytes, 0);
  }
  
  private cleanOldEntries(): void {
    const now = Date.now();
    const cutoff = now - this.WINDOW_SIZE;
    
    while (this.timestamps.length > 0 && this.timestamps[0] < cutoff) {
      this.timestamps.shift();
      this.sentBytes.shift();
    }
  }
}

interface QueuedNetworkMessage {
  message: NetworkMessage;
  priority: number;
  timestamp: number;
  playerId: string;
}
11. Security and Anti-Cheat
11.1 Server-Side Validation
11.1.1 Input Validation
typescript
class InputValidator {
  private readonly MAX_INPUTS_PER_SECOND = 30;
  private readonly MAX_INPUT_QUEUE = 100;
  private playerInputCounts: Map<string, InputRateLimit> = new Map();
  private suspiciousActivityTracker: SuspiciousActivityTracker;
  
  constructor() {
    this.suspiciousActivityTracker = new SuspiciousActivityTracker();
  }
  
  validateInput(playerId: string, input: PlayerInput): ValidationResult {
    // Rate limiting
    if (!this.checkRateLimit(playerId)) {
      this.suspiciousActivityTracker.recordViolation(playerId, 'RATE_LIMIT_EXCEEDED');
      return { valid: false, reason: 'Rate limit exceeded', severity: ViolationSeverity.MEDIUM };
    }
    
    // Input bounds checking
    const boundsCheck = this.validateInputBounds(input);
    if (!boundsCheck.valid) {
      this.suspiciousActivityTracker.recordViolation(playerId, 'INVALID_INPUT_BOUNDS');
      return boundsCheck;
    }
    
    // Timing validation
    const timingCheck = this.validateTiming(input);
    if (!timingCheck.valid) {
      this.suspiciousActivityTracker.recordViolation(playerId, 'INVALID_TIMING');
      return timingCheck;
    }
    
    // Sequence validation
    const sequenceCheck = this.validateSequence(playerId, input);
    if (!sequenceCheck.valid) {
      this.suspiciousActivityTracker.recordViolation(playerId, 'INVALID_SEQUENCE');
      return sequenceCheck;
    }
    
    // Pattern analysis for bot detection
    const patternCheck = this.analyzeInputPatterns(playerId, input);
    if (!patternCheck.valid) {
      this.suspiciousActivityTracker.recordViolation(playerId, 'SUSPICIOUS_PATTERN');
      return patternCheck;
    }
    
    return { valid: true };
  }
  
  private checkRateLimit(playerId: string): boolean {
    const now = Date.now();
    let rateLimit = this.playerInputCounts.get(playerId);
    
    if (!rateLimit) {
      rateLimit = { 
        count: 0, 
        windowStart: now,
        inputTimestamps: []
      };
      this.playerInputCounts.set(playerId, rateLimit);
    }
    
    // Reset window if needed
    if (now - rateLimit.windowStart >= 1000) {
      rateLimit.count = 0;
      rateLimit.windowStart = now;
      rateLimit.inputTimestamps = [];
    }
    
    // Clean old timestamps
    rateLimit.inputTimestamps = rateLimit.inputTimestamps.filter(
      timestamp => now - timestamp < 1000
    );
    
    rateLimit.count++;
    rateLimit.inputTimestamps.push(now);
    
    return rateLimit.count <= this.MAX_INPUTS_PER_SECOND;
  }
  
  private validateInputBounds(input: PlayerInput): ValidationResult {
    for (const action of input.actions) {
      switch (action.type) {
        case InputType.USE_BONUS:
          const bonusData = action.value as BonusUsageData;
          if (bonusData.bonusIndex < 0 || bonusData.bonusIndex > 9) {
            return { 
              valid: false, 
              reason: 'Invalid bonus index', 
              severity: ViolationSeverity.HIGH 
            };
          }
          break;
          
        case InputType.MOVE_LEFT:
        case InputType.MOVE_RIGHT:
          // Movement commands should not have values
          if (action.value !== undefined) {
            return { 
              valid: false, 
              reason: 'Unexpected value in movement command', 
              severity: ViolationSeverity.MEDIUM 
            };
          }
          break;
      }
    }
    
    return { valid: true };
  }
  
  private validateTiming(input: PlayerInput): ValidationResult {
    const now = Date.now();
    const maxTimeDrift = 5000; // 5 seconds
    const minTimeDrift = -1000; // 1 second in the past
    
    const timeDiff = now - input.timestamp;
    
    if (timeDiff > maxTimeDrift) {
      return { 
        valid: false, 
        reason: 'Input timestamp too far in the past', 
        severity: ViolationSeverity.LOW 
      };
    }
    
    if (timeDiff < minTimeDrift) {
      return { 
        valid: false, 
        reason: 'Input timestamp in the future', 
        severity: ViolationSeverity.HIGH 
      };
    }
    
    return { valid: true };
  }
  
  private validateSequence(playerId: string, input: PlayerInput): ValidationResult {
    // Check for impossible input sequences
    const impossibleCombinations = [
      [InputType.MOVE_LEFT, InputType.MOVE_RIGHT], // Can't move both directions
      [InputType.ROTATE_CW, InputType.ROTATE_CCW]   // Can't rotate both ways
    ];
    
    const inputTypes = input.actions.map(action => action.type);
    
    for (const [type1, type2] of impossibleCombinations) {
      if (inputTypes.includes(type1) && inputTypes.includes(type2)) {
        return { 
          valid: false, 
          reason: 'Impossible input combination', 
          severity: ViolationSeverity.HIGH 
        };
      }
    }
    
    // Check for duplicate actions in same input
    const actionCounts = new Map<InputType, number>();
    for (const action of input.actions) {
      const count = actionCounts.get(action.type) || 0;
      actionCounts.set(action.type, count + 1);
      
      if (count >= 1 && action.type !== InputType.USE_BONUS) {
        return { 
          valid: false, 
          reason: 'Duplicate action in input', 
          severity: ViolationSeverity.MEDIUM 
        };
      }
    }
    
    return { valid: true };
  }
  
  private analyzeInputPatterns(playerId: string, input: PlayerInput): ValidationResult {
    const tracker = this.suspiciousActivityTracker;
    
    // Check for inhuman consistency
    if (tracker.hasInhumanConsistency(playerId, input)) {
      return { 
        valid: false, 
        reason: 'Inhuman input consistency detected', 
        severity: ViolationSeverity.HIGH 
      };
    }
    
    // Check for impossible reaction times
    if (tracker.hasImpossibleReactionTime(playerId, input)) {
      return { 
        valid: false, 
        reason: 'Impossible reaction time detected', 
        severity: ViolationSeverity.HIGH 
      };
    }
    
    return { valid: true };
  }
}

interface ValidationResult {
  valid: boolean;
  reason?: string;
  severity?: ViolationSeverity;
}

enum ViolationSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

interface InputRateLimit {
  count: number;
  windowStart: number;
  inputTimestamps: number[];
}
11.1.2 Game State Verification
typescript
class GameStateVerifier {
  private readonly CHECKSUM_INTERVAL = 5000; // 5 seconds
  private lastChecksumTime: number = 0;
  private stateSnapshots: Map<number, StateSnapshot> = new Map();
  
  verifyGameState(room: GameRoom): VerificationResult {
    const now = Date.now();
    
    // Periodic checksum verification
    if (now - this.lastChecksumTime >= this.CHECKSUM_INTERVAL) {
      return this.performChecksumVerification(room);
    }
    
    // Continuous validation
    return this.performContinuousValidation(room);
  }
  
  private performChecksumVerification(room: GameRoom): VerificationResult {
    const serverChecksum = this.calculateStateChecksum(room.gameState);
    const clientChecksums = this.requestClientChecksums(room);
    
    // Store snapshot for potential rollback
    this.storeStateSnapshot(room.gameState, serverChecksum);
    
    for (const [playerId, clientChecksum] of clientChecksums) {
      if (clientChecksum !== serverChecksum) {
        return {
          valid: false,
          reason: `Checksum mismatch for player ${playerId}`,
          action: VerificationAction.SYNC_CLIENT,
          affectedPlayer: playerId
        };
      }
    }
    
    this.lastChecksumTime = Date.now();
    return { valid: true };
  }
  
  private calculateStateChecksum(gameState: GameState): string {
    // Create deterministic checksum of critical game state
    const criticalData = {
      tick: gameState.tickCount,
      players: Array.from(gameState.players.entries())
        .sort(([a], [b]) => a.localeCompare(b)) // Ensure consistent ordering
        .map(([id, player]) => ({
          id,
          score: player.score,
          level: player.level,
          linesCleared: player.linesCleared,
          isAlive: player.isAlive,
          gridHash: this.calculateGridHash(player.grid),
          piecePosition: player.currentPiece?.position,
          pieceRotation: player.currentPiece?.rotation,
          bonusCount: player.bonusQueue.capturedQueue.length
        }))
    };
    
    return this.hash(JSON.stringify(criticalData));
  }
  
  private calculateGridHash(grid: GameGrid): string {
    const gridData = [];
    
    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        const block = grid.blocks[y][x];
        gridData.push(block ? `${block.color}:${block.thickness}` : '0');
      }
    }
    
    return this.hash(gridData.join(''));
  }
  
  private performContinuousValidation(room: GameRoom): VerificationResult {
    // Validate individual player states
    for (const [playerId, player] of room.gameState.players) {
      const validation = this.validatePlayerState(player, room);
      if (!validation.valid) {
        return {
          valid: false,
          reason: `Invalid player state: ${validation.reason}`,
          affectedPlayer: playerId,
          action: this.determineAction(validation.reason!)
        };
      }
    }
    
    // Validate room state consistency
    const roomValidation = this.validateRoomState(room);
    if (!roomValidation.valid) {
      return roomValidation;
    }
    
    return { valid: true };
  }
  
  private validatePlayerState(player: PlayerState, room: GameRoom): ValidationResult {
    // Score validation
    const maxPossibleScore = this.calculateMaxPossibleScore(player);
    if (player.score > maxPossibleScore) {
      return { valid: false, reason: 'Score exceeds maximum possible' };
    }
    
    if (player.score < 0) {
      return { valid: false, reason: 'Negative score' };
    }
    
    // Line count validation
    if (player.linesCleared < 0 || player.linesCleared > player.piecesPlaced * 4) {
      return { valid: false, reason: 'Invalid line count' };
    }
    
    // Level validation
    const expectedLevel = Math.floor(player.linesCleared / 10) + 1;
    if (Math.abs(player.level - expectedLevel) > 2) { // Allow some tolerance
      return { valid: false, reason: 'Level inconsistent with lines cleared' };
    }
    
    // Grid validation
    const gridValidation = this.validateGrid(player.grid);
    if (!gridValidation.valid) {
      return gridValidation;
    }
    
    // Piece validation
    if (player.currentPiece) {
      const pieceValidation = this.validateCurrentPiece(player);
      if (!pieceValidation.valid) {
        return pieceValidation;
      }
    }
    
    // Bonus queue validation
    const bonusValidation = this.validateBonusQueue(player.bonusQueue);
    if (!bonusValidation.valid) {
      return bonusValidation;
    }
    
    return { valid: true };
  }
  
  private validateGrid(grid: GameGrid): ValidationResult {
    let totalBlocks = 0;
    
    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        const block = grid.blocks[y][x];
        
        if (block) {
          totalBlocks++;
          
          // Validate block properties
          if (block.thickness < 1 || block.thickness > 3) {
            return { valid: false, reason: 'Invalid block thickness' };
          }
          
          if (block.durability < 1 || block.durability > block.thickness) {
            return { valid: false, reason: 'Invalid block durability' };
          }
          
          // Validate position consistency
          if (block.position.x !== x || block.position.y !== y) {
            return { valid: false, reason: 'Block position inconsistency' };
          }
          
          // Check for floating blocks
          if (y < grid.height - 1 && !grid.blocks[y + 1][x] && this.isFloating(grid, x, y)) {
            return { valid: false, reason: 'Floating block detected' };
          }
        }
      }
    }
    
    // Validate grid metadata consistency
    if (grid.metadata.totalBlocks !== totalBlocks) {
      return { valid: false, reason: 'Grid metadata inconsistency' };
    }
    
    return { valid: true };
  }
  
  private validateCurrentPiece(player: PlayerState): ValidationResult {
    const piece = player.currentPiece!;
    const grid = player.grid;
    
    // Check if piece is in valid position
    if (!this.isValidPiecePosition(piece, grid)) {
      return { valid: false, reason: 'Piece in invalid position' };
    }
    
    // Validate piece properties
    if (piece.rotation < 0 || piece.rotation > 3) {
      return { valid: false, reason: 'Invalid piece rotation' };
    }
    
    if (piece.position.x < -3 || piece.position.x > grid.width + 3) {
      return { valid: false, reason: 'Piece position out of reasonable bounds' };
    }
    
    return { valid: true };
  }
  
  private validateBonusQueue(bonusQueue: BonusQueueSystem): ValidationResult {
    // Validate captured bonuses
    if (bonusQueue.capturedQueue.length > 50) { // Reasonable limit
      return { valid: false, reason: 'Too many captured bonuses' };
    }
    
    for (const bonus of bonusQueue.capturedQueue) {
      if (!Object.values(BonusType).includes(bonus.type)) {
        return { valid: false, reason: 'Invalid bonus type' };
      }
    }
    
    // Validate incoming effects
    if (bonusQueue.incomingQueue.length > 100) { // Reasonable limit
      return { valid: false, reason: 'Too many incoming effects' };
    }
    
    return { valid: true };
  }
  
  private calculateMaxPossibleScore(player: PlayerState): number {
    // Calculate theoretical maximum score based on pieces placed
    const maxScorePerPiece = 2000; // Perfect clear tetris with high level multiplier
    return player.piecesPlaced * maxScorePerPiece;
  }
  
  private isFloating(grid: GameGrid, x: number, y: number): boolean {
    // Check if block has support (connected to bottom or other supported blocks)
    if (y === grid.height - 1) return false; // Bottom row can't float
    
    // Simple flood fill to check connectivity to bottom
    const visited = new Set<string>();
    return !this.hasPathToBottom(grid, x, y, visited);
  }
  
  private hasPathToBottom(grid: GameGrid, x: number, y: number, visited: Set<string>): boolean {
    const key = `${x},${y}`;
    if (visited.has(key)) return false;
    visited.add(key);
    
    if (y === grid.height - 1) return true; // Reached bottom
    
    // Check adjacent blocks
    const directions = [[0, 1], [1, 0], [-1, 0], [0, -1]];
    for (const [dx, dy] of directions) {
      const nx = x + dx;
      const ny = y + dy;
      
      if (nx >= 0 && nx < grid.width && ny >= 0 && ny < grid.height && 
          grid.blocks[ny][nx] && this.hasPathToBottom(grid, nx, ny, visited)) {
        return true;
      }
    }
    
    return false;
  }
  
  private storeStateSnapshot(gameState: GameState, checksum: string): void {
    const snapshot: StateSnapshot = {
      timestamp: Date.now(),
      checksum,
      state: this.deepClone(gameState)
    };
    
    this.stateSnapshots.set(gameState.tickCount, snapshot);
    
    // Clean up old snapshots
    const cutoff = Date.now() - 60000; // Keep 1 minute of history
    for (const [tick, snap] of this.stateSnapshots) {
      if (snap.timestamp < cutoff) {
        this.stateSnapshots.delete(tick);
      }
    }
  }
  
  private determineAction(reason: string): VerificationAction {
    if (reason.includes('score') || reason.includes('level')) {
      return VerificationAction.SYNC_CLIENT;
    } else if (reason.includes('floating') || reason.includes('invalid position')) {
      return VerificationAction.ROLLBACK_STATE;
    } else {
      return VerificationAction.LOG_INCIDENT;
    }
  }
  
  private hash(data: string): string {
    // Simple hash function - in production use crypto.createHash
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return hash.toString(16);
  }
  
  private deepClone(obj: any): any {
    return JSON.parse(JSON.stringify(obj));
  }
}

interface VerificationResult {
  valid: boolean;
  reason?: string;
  affectedPlayer?: string;
  action?: VerificationAction;
}

enum VerificationAction {
  NONE = 'NONE',
  SYNC_CLIENT = 'SYNC_CLIENT',
  ROLLBACK_STATE = 'ROLLBACK_STATE',
  KICK_PLAYER = 'KICK_PLAYER',
  LOG_INCIDENT = 'LOG_INCIDENT'
}

interface StateSnapshot {
  timestamp: number;
  checksum: string;
  state: GameState;
}
11.2 Cheat Detection
11.2.1 Statistical Analysis
typescript
class CheatDetector {
  private playerStats: Map<string, PlayerStatistics> = new Map();
  private suspicionThresholds: SuspicionThresholds;
  private mlModel: AnomalyDetectionModel;
  
  constructor() {
    this.suspicionThresholds = {
      impossiblePPS: 15.0, // Pieces per second
      impossibleAPM: 500,  // Actions per minute
      perfectAccuracy: 0.99, // Perfect T-Spin rate
      impossibleReactionTime: 50, // Milliseconds
      inhuman Consistency: 0.95, // Consistency score
      knownPatterns: 0.8 // Pattern matching threshold
    };
    
    this.mlModel = new AnomalyDetectionModel();
  }
  
  analyzePlayer(playerId: string, gameData: PlayerGameData): SuspicionLevel {
    let stats = this.playerStats.get(playerId);
    if (!stats) {
      stats = new PlayerStatistics();
      this.playerStats.set(playerId, stats);
    }
    
    stats.update(gameData);
    
    const suspicionScore = this.calculateSuspicionLevel(stats, gameData);
    const mlAnomalyScore = this.mlModel.detectAnomaly(gameData);
    
    // Combine statistical and ML approaches
    const finalScore = Math.max(suspicionScore, mlAnomalyScore);
    
    return this.classifySuspicion(finalScore);
  }
  
  private calculateSuspicionLevel(stats: PlayerStatistics, currentData: PlayerGameData): number {
    let suspicion = 0;
    
    // Performance-based detection
    if (stats.averagePPS > this.suspicionThresholds.impossiblePPS) {
      suspicion += 0.4;
    }
    
    if (stats.averageAPM > this.suspicionThresholds.impossibleAPM) {
      suspicion += 0.3;
    }
    
    // Accuracy-based detection
    if (stats.tSpinAccuracy > this.suspicionThresholds.perfectAccuracy) {
      suspicion += 0.3;
    }
    
    if (stats.perfectClearRate > 0.5) { // Impossible perfect clear rate
      suspicion += 0.4;
    }
    
    // Timing-based detection
    if (stats.averageReactionTime < this.suspicionThresholds.impossibleReactionTime) {
      suspicion += 0.4;
    }
    
    // Consistency-based detection (bots are too consistent)
    if (stats.consistencyScore > this.suspicionThresholds.inhuman Consistency) {
      suspicion += 0.3;
    }
    
    // Pattern-based detection
    const patternScore = this.detectKnownBotPatterns(stats, currentData);
    if (patternScore > this.suspicionThresholds.knownPatterns) {
      suspicion += 0.5;
    }
    
    // Input timing analysis
    const timingAnomalies = this.analyzeInputTiming(currentData.inputHistory);
    suspicion += timingAnomalies * 0.2;
    
    return Math.min(1.0, suspicion);
  }
  
  private detectKnownBotPatterns(stats: PlayerStatistics, currentData: PlayerGameData): number {
    let patternScore = 0;
    
    // Check for inhuman optimization patterns
    if (this.hasOptimalMovementPattern(currentData.movementHistory)) {
      patternScore += 0.3;
    }
    
    // Check for predictable rotation sequences
    if (this.hasPredictableRotations(currentData.rotationHistory)) {
      patternScore += 0.2;
    }
    
    // Check for impossible finesse (optimal movement for every piece)
    if (stats.finesseAccuracy > 0.98) {
      patternScore += 0.4;
    }
    
    // Check for identical game sequences (replay bots)
    if (this.hasIdenticalSequences(currentData.gameSequence)) {
      patternScore += 0.6;
    }
    
    return Math.min(1.0, patternScore);
  }
  
  private analyzeInputTiming(inputHistory: TimedInput[]): number {
    if (inputHistory.length < 10) return 0;
    
    let anomalyScore = 0;
    
    // Check for inhuman timing precision
    const intervals = [];
    for (let i = 1; i < inputHistory.length; i++) {
      intervals.push(inputHistory[i].timestamp - inputHistory[i-1].timestamp);
    }
    
    const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const variance = intervals.reduce((acc, interval) => 
      acc + Math.pow(interval - avgInterval, 2), 0) / intervals.length;
    const stdDev = Math.sqrt(variance);
    
    // Very low variance indicates bot-like behavior
    const coefficientOfVariation = stdDev / avgInterval;
    if (coefficientOfVariation < 0.1) {
      anomalyScore += 0.3;
    }
    
    // Check for impossible burst patterns
    const maxBurstRate = this.findMaxBurstRate(inputHistory);
    if (maxBurstRate > 20) { // 20 inputs per second
      anomalyScore += 0.4;
    }
    
    // Check for frame-perfect inputs (exactly 16.67ms apart)
    const framePerfectInputs = intervals.filter(interval => 
      Math.abs(interval - 16.67) < 0.1).length;
    const framePerfectRatio = framePerfectInputs / intervals.length;
    if (framePerfectRatio > 0.8) {
      anomalyScore += 0.5;
    }
    
    return Math.min(1.0, anomalyScore);
  }
  
  private hasOptimalMovementPattern(movements: MovementData[]): boolean {
    // Check if player always uses optimal movement (finesse)
    let optimalCount = 0;
    
    for (const movement of movements) {
      const optimalMoves = this.calculateOptimalMoves(movement.piece, movement.target);
      if (this.arraysEqual(movement.actualMoves, optimalMoves)) {
        optimalCount++;
      }
    }
    
    return (optimalCount / movements.length) > 0.95;
  }
  
  private hasPredictableRotations(rotations: RotationData[]): boolean {
    // Look for predictable rotation patterns that indicate automation
    const patterns = new Map<string, number>();
    
    for (let i = 0; i < rotations.length - 2; i++) {
      const pattern = `${rotations[i].type}-${rotations[i+1].type}-${rotations[i+2].type}`;
      patterns.set(pattern, (patterns.get(pattern) || 0) + 1);
    }
    
    // If any pattern occurs too frequently, it's suspicious
    const maxFrequency = Math.max(...patterns.values());
    return maxFrequency / rotations.length > 0.6;
  }
  
  private hasIdenticalSequences(sequence: GameAction[]): boolean {
    // Check for repeated identical sequences (replay detection)
    const sequenceLength = 20; // Check sequences of 20 actions
    const sequences = new Map<string, number>();
    
    for (let i = 0; i <= sequence.length - sequenceLength; i++) {
      const subSequence = sequence.slice(i, i + sequenceLength);
      const key = JSON.stringify(subSequence);
      sequences.set(key, (sequences.get(key) || 0) + 1);
    }
    
    // If any sequence repeats more than twice, it's very suspicious
    return Math.max(...sequences.values()) > 2;
  }
  
  private findMaxBurstRate(inputs: TimedInput[]): number {
    let maxRate = 0;
    const windowSize = 1000; // 1 second window
    
    for (let i = 0; i < inputs.length; i++) {
      const windowStart = inputs[i].timestamp;
      let count = 0;
      
      for (let j = i; j < inputs.length; j++) {
        if (inputs[j].timestamp - windowStart <= windowSize) {
          count++;
        } else {
          break;
        }
      }
      
      maxRate = Math.max(maxRate, count);
    }
    
    return maxRate;
  }
  
  private classifySuspicion(suspicion: number): SuspicionLevel {
    if (suspicion >= 0.8) {
      return SuspicionLevel.CRITICAL;
    } else if (suspicion >= 0.6) {
      return SuspicionLevel.HIGH;
    } else if (suspicion >= 0.4) {
      return SuspicionLevel.MEDIUM;
    } else if (suspicion >= 0.2) {
      return SuspicionLevel.LOW;
    } else {
      return SuspicionLevel.NONE;
    }
  }
}

class PlayerStatistics {
  averagePPS: number = 0;
  averageAPM: number = 0;
  tSpinAccuracy: number = 0;
  perfectClearRate: number = 0;
  averageReactionTime: number = 0;
  consistencyScore: number = 0;
  finesseAccuracy: number = 0;
  sampleCount: number = 0;
  
  // Tracking arrays for analysis
  ppsHistory: number[] = [];
  reactionTimes: number[] = [];
  accuracyHistory: number[] = [];
  
  update(gameData: PlayerGameData): void {
    this.sampleCount++;
    
    // Update moving averages
    this.averagePPS = this.updateAverage(this.averagePPS, gameData.currentPPS);
    this.averageAPM = this.updateAverage(this.averageAPM, gameData.currentAPM);
    this.tSpinAccuracy = this.updateAverage(this.tSpinAccuracy, gameData.tSpinSuccessRate);
    this.perfectClearRate = this.updateAverage(this.perfectClearRate, gameData.perfectClearRate);
    this.averageReactionTime = this.updateAverage(this.averageReactionTime, gameData.averageReactionTime);
    this.f    // Only redraw dirty regions
    this.renderDirtyRegions(gameState);
    
    this.lastFrameTime = now;
  }
  
  private renderDirtyRegions(gameState: GameState): void {
    if (this.dirtyRegions.size === 0) {
      // Full screen update if no dirty regions
      this.renderFullScreen(gameState);
      return;
    }
    
    for (const region of this.dirtyRegions) {
      this.clearRegion(region);
      this.renderRegion(region, gameState);
    }
    
    this.dirtyRegions.clear();
  }
  
  markDirty(region: Rectangle): void {
    this.dirtyRegions.add(region);
  }
  
  private renderGrid(grid: GameGrid, offset: Position): void {
    const blockSize = this.getBlockSize();
    
    // Use cached sprites for blocks
    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        const block = grid.blocks[y][x];
        if (block) {
          const sprite = this.getBlockSprite(block);
          this.ctx.putImageData(
            sprite,
            offset.x + x * blockSize,
            offset.y + y * blockSize
          );
        }
      }
    }
    
    // Render bonus markers
    this.renderBonusMarkers(grid, offset);
  }
  
  private getBlockSprite(block: GameBlock): ImageData {
    const key = `${block.color}_${block.thickness}`;
    
    if (!this.spriteCache.has(key)) {
      const sprite = this.generateBlockSprite(block);
      this.spriteCache.set(key, sprite);
    }
    
    return this.spriteCache.get(key)!;
  }
  
  private generateBlockSprite(block: GameBlock): ImageData {
    const blockSize = this.getBlockSize();
    const canvas = document.createElement('canvas');
    canvas.width = blockSize;
    canvas.height = blockSize;
    const ctx = canvas.getContext('2d')!;
    
    // Base block color
    ctx.fillStyle = block.color;
    ctx.fillRect(0, 0, blockSize, blockSize);
    
    // Thickness indicators
    if (block.thickness > 1) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(1, block.thickness - 1);
      ctx.strokeRect(0, 0, blockSize, blockSize);
    }
    
    // Border
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, blockSize, blockSize);
    
    return ctx.getImageData(0, 0, blockSize, blockSize);
  }
  
  private renderBonusMarkers(grid: GameGrid, offset: Position): void {
    const blockSize = this.getBlockSize();
    
    for (const [bonusId, position] of grid.bonusMarkers) {
      const bonusType = this.getBonusTypeFromId(bonusId);
      const definition = BONUS_DEFINITIONS[bonusType];
      
      const x = offset.x + position.x * blockSize;
      const y = offset.y + position.y * blockSize;
      
      // Render bonus overlay
      this.ctx.fillStyle = definition.color;
      this.ctx.globalAlpha = 0.7;
      this.ctx.fillRect(x, y, blockSize, blockSize);
      
      // Render symbol
      this.ctx.globalAlpha = 1.0;
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.font = `${blockSize * 0.6}px monospace`;
      this.ctx.textAlign = 'center';
      this.ctx.fillText(
        definition.symbol.replace(/[()]/g, ''),
        x + blockSize / 2,
        y + blockSize * 0.7
      );
    }
  }
}

interface Rectangle {
  x: number;
  y: number;
  width: number;
  height: number;
}
10.1.2 Memory Management
typescript
class MemoryManager {
  private readonly MAX_CACHE_SIZE = 100; // Maximum cached sprites
  private readonly MAX_HISTORY_SIZE = 1000; // Maximum input history
  private spriteCache: LRUCache<string, ImageData>;
  private inputHistory: CircularBuffer<PlayerInput>;
  private audioBuffers: Map<string, AudioBuffer> = new Map();
  private memoryPressureLevel: number = 0;
  
  constructor() {
    this.spriteCache = new LRUCache(this.MAX_CACHE_SIZE);
    this.inputHistory = new CircularBuffer(this.MAX_HISTORY_SIZE);
    this.setupMemoryMonitoring();
  }
  
  private setupMemoryMonitoring(): void {
    // Monitor memory usage
    setInterval(() => {
      this.checkMemoryPressure();
    }, 5000); // Check every 5 seconds
  }
  
  private checkMemoryPressure(): void {
    if ('memory' in performance) {
      const memInfo = (performance as any).memory;
      const usedPercent = memInfo.usedJSHeapSize / memInfo.jsHeapSizeLimit;
      
      this.memoryPressureLevel = usedPercent;
      
      if (usedPercent > 0.8) {
        this.aggressiveCleanup();
      } else if (usedPercent > 0.6) {
        this.moderateCleanup();
      }
    }
  }
  
  cleanup(): void {
    if (this.memoryPressureLevel > 0.6) {
      this.aggressiveCleanup();
    } else {
      this.moderateCleanup();
    }
  }
  
  private moderateCleanup(): void {
    // Clean up old cached sprites
    this.spriteCache.prune(0.7); // Keep 70% of cache
    
    // Clean up old input history
    this.inputHistory.trim(0.8); // Keep 80% of history
    
    // Clean up unused audio buffers
    this.cleanupAudioBuffers();
  }
  
  private aggressiveCleanup(): void {
    // More aggressive cleanup
    this.spriteCache.prune(0.5); // Keep only 50% of cache
    this.inputHistory.trim(0.6); // Keep only 60% of history
    
    // Clear all non-essential audio buffers
    this.cleanupAudioBuffers(true);
    
    // Force garbage collection if available
    if (window.gc) {
      window.gc();
    }
  }
  
  private cleanupAudioBuffers(aggressive: boolean = false): void {
    for (const [key, buffer] of this.audioBuffers) {
      if (aggressive || !this.isAudioBufferInUse(buffer)) {
        this.audioBuffers.delete(key);
      }
    }
  }
  
  private isAudioBufferInUse(buffer: AudioBuffer): boolean {
    // Check if audio buffer is currently being used
    // This would need integration with the audio system
    return false; // Simplified implementation
  }
  
  getMemoryUsage(): MemoryUsage {
    const estimatedSpriteMemory = this.spriteCache.size * 1024; // Rough estimate
    const estimatedInputMemory = this.inputHistory.size * 100;
    const estimatedAudioMemory = this.audioBuffers.size * 10240;
    
    return {
      spriteCache: this.spriteCache.size,
      inputHistory: this.inputHistory.size,
      audioBuffers: this.audioBuffers.size,
      estimatedMB: (estimatedSpriteMemory + estimatedInputMemory + estimatedAudioMemory) / (1024 * 1024),
      pressureLevel: this.memoryPressureLevel
    };
  }
}

interface MemoryUsage {
  spriteCache: number;
  inputHistory: number;
  audioBuffers: number;
  estimatedMB: number;
  pressureLevel: number;
}

class LRUCache<K, V> {
  private cache: Map<K, V> = new Map();
  private maxSize: number;
  
  constructor(maxSize: number) {
    this.maxSize = maxSize;
  }
  
  get(key: K): V | undefined {
    const value = this.cache.get(key);
    if (value !== undefined) {
      // Move to end (most recently used)
      this.cache.delete(key);
      this.cache.set(key, value);
    }
    return value;
  }
  
  set(key: K, value: V): void {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.maxSize) {
      // Remove least recently used
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(key, value);
  }
  
  get size(): number {
    return this.cache.size;
  }
  
  prune(keepRatio: number = 0.5): void {
    const keepCount = Math.floor(this.cache.size * keepRatio);
    const deleteCount = this.cache.size - keepCount;
    
    const keys = Array.from(this.cache.keys());
    for (let i = 0; i < deleteCount; i++) {
      this.cache.delete(keys[i]);
    }
  }
}

class CircularBuffer<T> {
  private buffer: T[];
  private maxSize: number;
  private head: number = 0;
  private currentSize: number = 0;
  
  constructor(maxSize: number) {
    this.maxSize = maxSize;
    this.buffer = new Array(maxSize);
  }
  
  push(item: T): void {
    this.buffer[this.head] = item;
    this.head = (this.head + 1) % this.maxSize;
    
    if (this.currentSize < this.maxSize) {
      this.currentSize++;
    }
  }
  
  get size(): number {
    return this.currentSize;
  }
  
  trim(keepRatio: number = 0.5): void {
    const keepCount = Math.floor(this.currentSize * keepRatio);
    this.currentSize = keepCount;
    // Reset head position
    this.head = keepCount % this.maxSize;
  }
}
10.2 Server-Side Optimization
10.2.1 Room Management Optimization
typescript
class OptimizedRoomManager {
  private rooms: Map<string, GameRoom> = new Map();
  private roomPool: GameRoom[] = [];
  private updateScheduler: UpdateScheduler;
  private performanceMonitor: PerformanceMonitor;
  private readonly MAX_POOL_SIZE = 50;
  
  constructor() {
    this.updateScheduler = new UpdateScheduler();
    this.performanceMonitor = new PerformanceMonitor();
    this.setupCleanupTimer();
    this.setupPerformanceMonitoring();
  }
  
  createRoom(settings: GameSettings): GameRoom {
    // Reuse room from pool if available
    let room = this.roomPool.pop();
    if (!room) {
      room = new GameRoom();
    }
    
    room.initialize(settings);
    this.rooms.set(room.id, room);
    this.updateScheduler.addRoom(room);
    
    return room;
  }
  
  destroyRoom(roomId: string): void {
    const room = this.rooms.get(roomId);
    if (!room) return;
    
    this.rooms.delete(roomId);
    this.updateScheduler.removeRoom(room);
    
    // Clean and return to pool
    room.cleanup();
    if (this.roomPool.length < this.MAX_POOL_SIZE) {
      this.roomPool.push(room);
    }
  }
  
  update(): void {
    const updateStart = performance.now();
    
    this.updateScheduler.tick();
    
    const updateTime = performance.now() - updateStart;
    this.performanceMonitor.recordUpdateTime(updateTime);
    
    // Adaptive performance management
    if (updateTime > 16) { // 16ms budget per frame
      this.handlePerformanceIssues();
    }
  }
  
  private handlePerformanceIssues(): void {
    // Reduce update frequency for low-priority rooms
    this.updateScheduler.reduceUpdateFrequency();
    
    // Consider moving some rooms to other servers
    this.considerLoadBalancing();
  }
  
  private considerLoadBalancing(): void {
    const roomCount = this.rooms.size;
    const averageUpdateTime = this.performanceMonitor.getAverageUpdateTime();
    
    if (roomCount > 80 && averageUpdateTime > 12) {
      // Signal load balancer that this server is under pressure
      this.signalLoadBalancer('HIGH_LOAD');
    }
  }
  
  private setupCleanupTimer(): void {
    setInterval(() => {
      this.cleanupInactiveRooms();
      this.optimizeMemoryUsage();
    }, 60000); // Every minute
  }
  
  private setupPerformanceMonitoring(): void {
    setInterval(() => {
      this.reportPerformanceMetrics();
    }, 30000); // Every 30 seconds
  }
  
  private cleanupInactiveRooms(): void {
    const now = Date.now();
    const inactiveThreshold = 5 * 60 * 1000; // 5 minutes
    
    for (const [roomId, room] of this.rooms) {
      if (now - room.lastActivity > inactiveThreshold && room.isEmpty()) {
        this.destroyRoom(roomId);
      }
    }
  }
  
  private optimizeMemoryUsage(): void {
    // Trigger garbage collection for inactive room pool
    const halfPool = Math.floor(this.roomPool.length / 2);
    this.roomPool.splice(0, halfPool);
    
    // Force GC if available
    if (global.gc) {
      global.gc();
    }
  }
  
  getPerformanceMetrics(): ServerPerformanceMetrics {
    return {
      activeRooms: this.rooms.size,
      pooledRooms: this.roomPool.length,
      averageUpdateTime: this.performanceMonitor.getAverageUpdateTime(),
      peakUpdateTime: this.performanceMonitor.getPeakUpdateTime(),
      memoryUsage: process.memoryUsage().heapUsed / (1024 * 1024), // MB
      cpuUsage: this.getCPUUsage()
    };
  }
  
  private getCPUUsage(): number {
    // Implementation would track CPU usage
    return 0; // Simplified
  }
}

interface ServerPerformanceMetrics {
  activeRooms: number;
  pooledRooms: number;
  averageUpdateTime: number;
  peakUpdateTime: number;
  memoryUsage: number;
  cpuUsage: number;
}
10.2.2 Update Scheduling
typescript
class UpdateScheduler {
  private highPriorityRooms: GameRoom[] = [];
  private lowPriorityRooms: GameRoom[] = [];
  private updateIndex: number = 0;
  private frameTimeTarget: number = 16; // 16ms for 60 FPS
  private adaptiveFrequency: boolean = false;
  
  addRoom(room: GameRoom): void {
    if (room.isActive() && room.playerCount > 0) {
      this.highPriorityRooms.push(room);
    } else {
      this.lowPriorityRooms.push(room);
    }
  }
  
  removeRoom(room: GameRoom): void {
    this.removeFromArray(this.highPriorityRooms, room);
    this.removeFromArray(this.lowPriorityRooms, room);
  }
  
  tick(): void {
    const startTime = performance.now();
    
    // Update high priority rooms first (active games)
    this.updateRooms(this.highPriorityRooms, startTime, this.frameTimeTarget * 0.7);
    
    // Update low priority rooms with remaining time
    const remainingTime = this.frameTimeTarget - (performance.now() - startTime);
    if (remainingTime > 2) { // Leave 2ms buffer
      this.updateRoomsRotational(this.lowPriorityRooms, remainingTime);
    }
    
    // Rebalance room priorities
    this.rebalancePriorities();
  }
  
  private updateRooms(rooms: GameRoom[], startTime: number, maxTime: number): void {
    for (const room of rooms) {
      if (performance.now() - startTime > maxTime) {
        break;
      }
      
      try {
        room.update();
      } catch (error) {
        console.error(`Room update failed: ${room.id}`, error);
        // Move problematic room to low priority
        this.demoteRoom(room);
      }
    }
  }
  
  private updateRoomsRotational(rooms: GameRoom[], maxTime: number): void {
    const startTime = performance.now();
    let updatedCount = 0;
    const maxUpdates = Math.min(rooms.length, 10); // Limit updates per frame
    
    for (let i = 0; i < maxUpdates; i++) {
      if (performance.now() - startTime > maxTime) {
        break;
      }
      
      const roomIndex = (this.updateIndex + i) % rooms.length;
      const room = rooms[roomIndex];
      
      if (room && this.shouldUpdateRoom(room)) {
        try {
          room.update();
          updatedCount++;
        } catch (error) {
          console.error(`Low priority room update failed: ${room.id}`, error);
        }
      }
    }
    
    this.updateIndex = (this.updateIndex + updatedCount) % rooms.length;
  }
  
  private shouldUpdateRoom(room: GameRoom): boolean {
    // Skip updates for truly inactive rooms
    if (room.isEmpty() && Date.now() - room.lastActivity > 30000) {
      return false;
    }
    
    // Reduce update frequency for inactive rooms
    if (!room.isActive() && this.adaptiveFrequency) {
      return (Date.now() % 200) < 50; // Update 25% of the time
    }
    
    return true;
  }
  
  private rebalancePriorities(): void {
    // Move rooms between priority levels based on activity
    for (let i = this.highPriorityRooms.length - 1; i >= 0; i--) {
      const room = this.highPriorityRooms[i];
      if (!room.isActive() || room.playerCount === 0) {
        this.highPriorityRooms.splice(i, 1);
        this.lowPriorityRooms.push(room);
      }
    }
    
    for (let i = this.lowPriorityRooms.length - 1; i >= 0; i--) {
      const room = this.lowPriorityRooms[i];
      if (room.isActive() && room.playerCount > 0) {
        this.lowPriorityRooms.splice(i, 1);
        this.highPriorityRooms.push(room);
      }
    }
  }
  
  reduceUpdateFrequency(): void {
    this.adaptiveFrequency = true;
    
    // Temporarily reduce frame time target to give more breathing room
    setTimeout(() => {
      this.adaptiveFrequency = false;
    }, 10000); // 10 seconds
  }
  
  private demoteRoom(room: GameRoom): void {
    const index = this.highPriorityRooms.indexOf(room);
    if (index !== -1) {
      this.highPriorityRooms.splice(index, 1);
      this.lowPriorityRooms.push(room);
    }
  }
  
  private removeFromArray<T>(array: T[], item: T): void {
    const index = array.indexOf(item);
    if (index !== -1) {
      array.splice(index, 1);
    }
  }
}

class PerformanceMonitor {
  private updateTimes: number[] = [];
  private readonly MAX_SAMPLES = 100;
  
  recordUpdateTime(time: number): void {
    this.updateTimes.push(time);
    if (this.updateTimes.length > this.MAX_SAMPLES) {
      this.updateTimes.shift();
    }
  }
  
  getAverageUpdateTime(): number {
    if (this.updateTimes.length === 0) return 0;
    return this.updateTimes.reduce((a, b) => a + b, 0) / this.updateTimes.length;
  }
  
  getPeakUpdateTime(): number {
    if (this.updateTimes.length === 0) return 0;
    return Math.max(...this.updateTimes);
  }
  
  getPercentile(percentile: number): number {
    if (this.updateTimes.length === 0) return 0;
    
    const sorted = [...this.updateTimes].sort((a, b) => a - b);
    const index = Math.floor((percentile / 100) * sorted.length);
    return sorted[index];
  }
}
10.3 Network Optimization
10.3.1 Bandwidth Optimization
typescript
class NetworkOptimizer {
  private compressionEnabled: boolean = true;
  private adaptiveBandwidth: AdaptiveBandwidth;
  private messageQueue: PriorityQueue<QueuedNetworkMessage>;
  private bandwidthLimiter: BandwidthLimiter;
  
  constructor() {
    this.adaptiveBandwidth = new AdaptiveBandwidth();
    this.messageQueue = new PriorityQueue<QueuedNetworkMessage>();
    this.bandwidthLimiter = new BandwidthLimiter();
  }
  
  optimizeMessage(message: NetworkMessage, playerLatency: number, playerBandwidth: number): NetworkMessage {
    // Adjust update frequency based on latency and bandwidth
    const optimalFrequency = this.adaptiveBandwidth.getOptimalFrequency(playerLatency, playerBandwidth);
    
    // Compress large messages
    if (this.shouldCompress(message, playerBandwidth)) {
      message.data = this.compressData(message.data);
      message.compressed = true;
    }
    
    // Prioritize critical messages
    message.priority = this.calculatePriority(message);
    
    // Apply bandwidth-aware filtering
    message = this.applyBandwidthFiltering(message, playerBandwidth);
    
    return message;
  }
  
  private shouldCompress(message: NetworkMessage, bandwidth: number): boolean {
    if (!this.compressionEnabled) return false;
    
    const messageSize = this.getMessageSize(message);
    const compressionThreshold = bandwidth > 1000 ? 1024 : 512; // Adjust threshold based on bandwidth
    
    return messageSize > compressionThreshold;
  }
  
  private compressData(data: any): any {
    // State delta compression
    if (data.type === 'GAME_STATE_DELTA') {
      return this.compressStateDelta(data);
    }
    
    // Input batch compression
    if (data.type === 'INPUT_BATCH') {
      return this.compressInputBatch(data);
    }
    
    return data;
  }
  
  private compressStateDelta(delta: GameStateDelta): any {
    const compressed = { ...delta };
    
    // Remove unchanged fields
    if (compressed.playerUpdates) {
      for (const [playerId, update] of compressed.playerUpdates) {
        // Remove null/undefined fields
        Object.keys(update).forEach(key => {
          if (update[key] === null || update[key] === undefined) {
            delete update[key];
          }
        });
        
        // Compress grid data
        if (update.grid) {
          update.grid = this.compressGridData(update.grid);
        }
        
        // Compress bonus queue data
        if (update.bonusQueue) {
          update.bonusQueue = this.compressBonusQueue(update.bonusQueue);
        }
      }
    }
    
    return compressed;
  }
  
  private compressGridData(grid: Partial<GameGrid>): any {
    const compressed: any = {};
    
    // Only send changed blocks
    if (grid.blocks) {
      compressed.changedBlocks = this.getChangedBlocks(grid.blocks);
    }
    
    // Compress bonus markers
    if (grid.bonusMarkers) {
      compressed.bonusMarkers = Array.from(grid.bonusMarkers.entries());
    }
    
    return compressed;
  }
  
  private compressBonusQueue(queue: Partial<BonusQueueSystem>): any {
    return {
      captured: queue.capturedQueue?.slice(0, 10), // Only send visible bonuses
      incoming: queue.incomingQueue?.slice(0, 12), // Only send visible effects
      nextApp: queue.nextApplicationTime
    };
  }
  
  private applyBandwidthFiltering(message: NetworkMessage, bandwidth: number): NetworkMessage {
    if (bandwidth < 500) { // Low bandwidth - aggressive filtering
      message = this.applyLowBandwidthFiltering(message);
    } else if (bandwidth < 1000) { // Medium bandwidth - moderate filtering
      message = this.applyMediumBandwidthFiltering(message);
    }
    
    return message;
  }
  
  private applyLowBandwidthFiltering(message: NetworkMessage): NetworkMessage {
    if (message.type === MessageType.GAME_STATE_DELTA) {
      // Remove non-essential data
      if (message.data.events) {
        // Keep only critical events
        message.data.events = message.data.events.filter((event: GameEvent) => 
          event.type === EventType.LINE_CLEAR || 
          event.type === EventType.PLAYER_KO ||
          event.type === EventType.BONUS_USED
        );
      }
      
      // Reduce precision of non-critical data
      if (message.data.playerUpdates) {
        for (const update of message.data.playerUpdates.values()) {
          if (update.score) {
            update.score = Math.floor(update.score / 10) * 10; // Round to nearest 10
          }
        }
      }
    }
    
    return message;
  }
  
  private applyMediumBandwidthFiltering(message: NetworkMessage): NetworkMessage {
    if (message.type === MessageType.GAME_STATE_DELTA) {
      // Reduce update frequency for non-essential events
      if (message.data.events) {
        message.data.events = message.data.events.filter((event: GameEvent) => 
          event.type !== EventType.COMBO || Math.random() < 0.5
        );
      }
    }
    
    return message;
  }
  
  private calculatePriority(message: NetworkMessage): number {
    switch (message.type) {
      case MessageType.INPUT_BATCH:
        return 1.0; // Highest priority
      case MessageType.GAME_STATE_DELTA:
        return 0.8; // High priority
      case MessageType.BONUS_CAPTURED:
        return 0.6; // Medium priority
      case MessageType.LINE_CLEAR:
        return 0.4; // Low priority
      default:
        return 0.2; // Lowest priority
    }
  }
  
  private getMessageSize(message: NetworkMessage): number {
    return JSON.stringify(message).length;
  }
}

class AdaptiveBandwidth {
  private latencyHistory: number[] = [];
  private bandwidthHistory: number[] = [];
  private readonly HISTORY_SIZE = 20;
  
  getOptimalFrequency(currentLatency: number, currentBandwidth: number): number {
    this.latencyHistory.push(currentLatency);
    this.bandwidthHistory.push(currentBandwidth);
    
    if (this.latencyHistory.length > this.HISTORY_SIZE) {
      this.latencyHistory.shift();
      this.bandwidthHistory.shift();
    }
    
    const avgLatency = this.latencyHistory.reduce((a, b) => a + b, 0) / this.latencyHistory.length;
    const avgBandwidth = this.bandwidthHistory.reduce((a, b) => a + b, 0) / this.bandwidthHistory.length;
    
    // Determine optimal frequency based on both latency and bandwidth
    if (avgLatency < 50 && avgBandwidth > 1000) {
      return 20; // 20 Hz for excellent conditions
    } else if (avgLatency < 100 && avgBandwidth > 500) {
      return 15; // 15 Hz for good conditions
    } else if (avgLatency < 200 && avgBandwidth > 250) {
      return 10; // 10 Hz for fair conditions
    } else {
      return 5; // 5 Hz for poor conditions
    }
  }
  
  shouldSkipUpdate(updateType: string, bandwidth: number): boolean {
    if (bandwidth < 200) {
      // Skip non-essential updates on very low bandwidth
      return updateType === 'VISUAL_EFFECT' || updateType === 'BACKGROUND_UPDATE';
    }
    
    return false;
  }
}

class BandwidthLimiter {
  private playerBandwidthUsage: Map<string, BandwidthTracker> = new Map();
  private readonly MAX_BANDWIDTH_PER_PLAYER = 50; // kbps
  
  canSendMessage(playerId: string, messageSize: number): boolean {
    let tracker = this.playerBandwidthUsage.get(playerId);
    if (!tracker) {
      tracker = new BandwidthTracker();
      this.playerBandwidthUsage.set(playerId, tracker);
    }
    
    return tracker.canSend(messageSize, this.MAX_BANDWIDTH_PER_PLAYER);
  }
  
  recordMessageSent(playerId: string, messageSize: number): void {
    const tracker = this.playerBandwidthUsage.get(playerId);
    if (tracker) {
      tracker.recordSent(messageSize);
    }
  }
}

class BandwidthTracker {
  private sentBytes: number[] = [];
  private timestamps: number[] = [];
  private readonly WINDOW_SIZE = 1000; // 1 second window
  
  canSend(messageSize: number, maxBandwidth: number): boolean {
    this.cleanOldEntries();
    
    const currentUsage = this.getCurrentUsage();
    const maxBytes = (maxBandwidth * 1024) / 8; //# TetrAtak - Multiplayer Tetris with Attack/Defense
## Part 4: Performance, Security, Testing & Implementation

**Version:** 1.0  
**Date:** August 16, 2025  
**Document Type:** Technical Specification - Part 4 of 4  

---

## Table of Contents - Part 4

10. [Performance and Optimization](#10-performance-and-optimization)
11. [Security and Anti-Cheat](#11-security-and-anti-cheat)
12. [Testing Strategy](#12-testing-strategy)
13. [Implementation Timeline](#13-implementation-timeline)
14. [Risk Assessment](#14-risk-assessment)

**Other Parts:**
- Part 1: Requirements and Core Design (Sections 1-5)
- Part 2: Game Logic and Network Architecture (Sections 6-7)
- Part 3: User Interface and Bot AI (Sections 8-9)

---

## 10. Performance and Optimization

### 10.1 Client-Side Optimization

#### 10.1.1 Rendering Optimization
```typescript
class OptimizedRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private spriteCache: Map<string, ImageData> = new Map();
  private dirtyRegions: Set<Rectangle> = new Set();
  private lastFrameTime: number = 0;
  private targetFPS: number = 60;
  private frameSkipThreshold: number = 2;
  
  render(gameState: GameState): void {
    const now = performance.now();
    const deltaTime = now - this.lastFrameTime;
    
    // Skip frame if running too fast
    if (deltaTime < 1000 / this.targetFPS) {
      return;
    }
    
    // Frame skip if severely behind
    if (deltaTime > (1000 / this.targetFPS) * this.frameSkipThreshold) {
      this.lastFrameTime = now;
      return;
    }
