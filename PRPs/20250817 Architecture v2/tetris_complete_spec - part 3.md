Table of Contents - Part 3

User Interface Specification
Bot AI System

Other Parts:

Part 1: Requirements and Core Design (Sections 1-5)
Part 2: Game Logic and Network Architecture (Sections 6-7)
Part 4: Performance, Security, Testing & Implementation (Sections 10-14)


8. User Interface Specification
8.1 Design System
8.1.1 Visual Style Guide
Theme: Retro Gaming Aesthetic

Primary Style: Pixel-oriented graphics with clean, sharp edges
Color Palette: Monochromatic base (black, grey, white) with selective color highlights
Typography: Pixel-perfect bitmap fonts (Orbitron family)
UI Elements: Sharp rectangles, minimal rounded corners
Animations: Frame-based, low-framerate retro style

8.1.2 Color System
typescriptconst DESIGN_COLORS = {
  // Base Palette (Monochromatic)
  black: '#000000',
  darkGrey: '#333333',
  mediumGrey: '#666666', 
  lightGrey: '#999999',
  white: '#FFFFFF',
  
  // Highlight Colors (Selective Use)
  primaryHighlight: '#FF6B35',    // Orange-red for active UI elements
  secondaryHighlight: '#4ECDC4',  // Teal for secondary actions
  
  // Game Elements
  activePiece: '#FFFF00',         // Yellow for current tetromino
  placedBlocks: '#666666',        // Grey for placed pieces
  attackBonus: '#DDA0DD',         // Light purple for attack bonuses
  defenseBonus: '#87CEEB',        // Light blue for defense bonuses
  
  // UI States
  hover: '#FF6B35',               // Primary highlight on hover
  active: '#4ECDC4',              // Secondary highlight for active
  disabled: '#333333',            // Dark grey for disabled elements
  error: '#FF0000'                // Red for errors only
};
8.1.3 Typography System
typescriptinterface TypographyScale {
  display: {
    fontSize: '3rem';
    fontWeight: 900;
    lineHeight: 1.2;
    letterSpacing: '8px';
  };
  
  heading1: {
    fontSize: '2rem';
    fontWeight: 700;
    lineHeight: 1.3;
    letterSpacing: '4px';
  };
  
  heading2: {
    fontSize: '1.5rem';
    fontWeight: 700;
    lineHeight: 1.4;
    letterSpacing: '2px';
  };
  
  body: {
    fontSize: '1rem';
    fontWeight: 400;
    lineHeight: 1.5;
    letterSpacing: '1px';
  };
  
  caption: {
    fontSize: '0.75rem';
    fontWeight: 400;
    lineHeight: 1.6;
    letterSpacing: '0.5px';
  };
}
8.2 Navigation Structure
8.2.1 Landing Page (Main Menu)
Purpose: Central hub for game access and configuration
Layout: Three-column grid with central focus
typescriptinterface LandingPageLayout {
  structure: {
    header: 'Full width with TetrAtak branding';
    leftPanel: 'Player statistics and login area';
    centerPanel: 'Main navigation buttons';
    rightPanel: 'Game configuration options';
    footer: 'Version info and links';
  };
  
  components: {
    quickStart: [
      'Solo Local (vs AI)',
      'Duo Local (2P + bots)', 
      'Join Multiplayer Room',
      'Create Multiplayer Room',
      'Configuration',
      'Leaderboard'
    ];
    
    gameConfig: [
      'Game Mode Selector',
      'Bot Count Slider (0-11)',
      'Start Level (1-15)',
      'Bonus Frequency',
      'Quick Settings Toggle'
    ];
    
    playerStats: [
      'Login/Guest Status',
      'Games Played Counter',
      'Best Score Display',
      'Win Rate Percentage',
      'Current Rank Badge'
    ];
  };
}
8.2.2 Game Board Page
Purpose: Main gameplay interface with retro aesthetic
Based on provided mockup with enhancements
typescriptinterface GameBoardLayout {
  dimensions: {
    totalWidth: '100vw';
    totalHeight: '100vh';
    gameArea: '70%';
    miniGridsPanel: '30%';
  };
  
  playerInterface: {
    mainGrid: {
      position: 'center-left';
      size: '400x500px';
      features: [
        'Pixel-perfect 10x20 grid',
        'White border lines',
        'Yellow active piece highlighting',
        'Grey placed blocks',
        'Purple/blue bonus overlays'
      ];
    };
    
    attackBar: {
      position: 'far-left';
      orientation: 'vertical';
      content: 'ATTACK label + incoming effects';
      display: 'First 12 effects visible';
    };
    
    bonusBar: {
      position: 'bottom';
      orientation: 'horizontal';
      content: 'Captured bonuses queue';
      display: 'First 10 bonuses visible';
      interaction: 'Click to use, drag to target';
    };
    
    holdArea: {
      position: 'top-right';
      content: 'Hold piece preview';
      specialCase: 'Plus shape highlighting';
    };
    
    nextPieces: {
      position: 'right side';
      content: 'Next 3-4 pieces';
      layout: 'Vertical stack';
    };
    
    stats: {
      position: 'top bar';
      content: 'Player name, pieces, lines, score, level';
      style: 'Retro digital readout';
    };
  };
}
8.2.3 Configuration Pages
Purpose: Settings management with pixel-perfect design
typescriptinterface ConfigurationPages {
  controls: {
    sections: [
      'Player 1 Key Bindings',
      'Player 2 Key Bindings', 
      'Mouse/Touch Settings',
      'Gamepad Configuration'
    ];
    
    features: [
      'Visual key binding interface',
      'Conflict detection',
      'Reset to defaults',
      'Import/export presets'
    ];
  };
  
  video: {
    options: [
      'Resolution Selection',
      'Fullscreen Toggle',
      'VSync Enable/Disable',
      'Pixel Perfect Rendering',
      'Color Blind Support',
      'High Contrast Mode'
    ];
  };
  
  audio: {
    controls: [
      'Master Volume Slider',
      'SFX Volume Slider', 
      'Music Volume Slider',
      'Voice Chat Volume',
      'Audio Device Selection'
    ];
  };
  
  gameplay: {
    settings: [
      'Default Game Mode',
      'Preferred Bot Difficulty',
      'Auto-fill with Bots',
      'Show Advanced Statistics',
      'Enable Tutorial Hints'
    ];
  };
}
8.3 Component Library
8.3.1 Core UI Components
typescript// Button Component
interface RetroButton {
  variants: 'primary' | 'secondary' | 'danger' | 'ghost';
  sizes: 'small' | 'medium' | 'large';
  states: 'default' | 'hover' | 'active' | 'disabled';
  
  styling: {
    primary: {
      background: '#666666';
      border: '2px solid #FFFFFF';
      color: '#FFFFFF';
      hover: '#FF6B35';
    };
    
    secondary: {
      background: '#4ECDC4';
      border: '2px solid #FFFFFF';
      color: '#000000';
      hover: '#FFFFFF';
    };
  };
}

// Grid Component
interface GameGrid {
  cellSize: '20px'; // Pixel-perfect squares
  borderWidth: '1px';
  borderColor: '#FFFFFF';
  backgroundColor: '#000000';
  
  blockTypes: {
    empty: 'transparent';
    placed: '#666666';
    active: '#FFFF00';
    bonusAttack: '#DDA0DD';
    bonusDefense: '#87CEEB';
  };
}

// Progress Bar Component
interface RetroProgressBar {
  height: '8px';
  background: '#333333';
  fill: '#4ECDC4';
  border: '1px solid #FFFFFF';
  animation: 'stepped, no easing';
}

// Modal Component
interface RetroModal {
  background: '#000000';
  border: '3px solid #FFFFFF';
  padding: '20px';
  backdrop: 'rgba(0,0,0,0.8)';
  animation: 'fade in 200ms';
}
8.3.2 Game-Specific Components
typescript// Piece Preview Component
interface PiecePreview {
  dimensions: {
    width: '80px';
    height: '80px';
  };
  
  rendering: {
    blockSize: '16px';
    centered: true;
    showGhost: false;
    pixelPerfect: true;
  };
}

// Score Display Component
interface ScoreDisplay {
  format: 'monospace digital';
  animation: 'count up on change';
  padding: 'zero-padded to 8 digits';
  color: '#4ECDC4';
  
  variants: {
    large: '2rem font size';
    medium: '1.5rem font size';
    small: '1rem font size';
  };
}

// Mini Grid Component
interface MiniGrid {
  dimensions: '150x120px';
  showArea: 'top 6 rows only';
  updateRate: '20 FPS';
  
  features: [
    'Player name label',
    'Score overlay',
    'Status indicator (alive/KO)',
    'Rank display',
    'Click to focus'
  ];
}

// Bonus Queue Component
interface BonusQueue {
  orientation: 'horizontal' | 'vertical';
  maxVisible: number;
  scrollBehavior: 'smooth pixel scrolling';
  
  bonusItem: {
    size: '40x40px';
    border: '2px solid';
    symbol: 'centered text';
    colorCoded: true;
    clickable: true;
  };
}
8.4 Responsive Design
8.4.1 Breakpoint System
typescriptinterface ResponsiveBreakpoints {
  mobile: {
    maxWidth: '768px';
    gameLayout: 'single player focus';
    miniGrids: 'bottom carousel';
    navigation: 'hamburger menu';
    bonusQueue: 'simplified';
  };
  
  tablet: {
    minWidth: '769px';
    maxWidth: '1024px';
    gameLayout: 'reduced UI panels';
    miniGrids: '2x6 grid';
    bonusQueue: 'collapsible';
  };
  
  desktop: {
    minWidth: '1025px';
    gameLayout: 'full feature display';
    miniGrids: '3x4 grid';
    bonusQueue: 'always visible';
  };
  
  large: {
    minWidth: '1440px';
    gameLayout: 'expanded statistics';
    miniGrids: '4x3 grid';
    additionalPanels: 'chat, detailed stats';
  };
}
8.4.2 Mobile Adaptations
typescriptinterface MobileAdaptations {
  touchControls: {
    swipeGestures: {
      left: 'move piece left';
      right: 'move piece right';
      down: 'soft drop';
      up: 'hard drop';
    };
    
    tapActions: {
      singleTap: 'rotate clockwise';
      doubleTap: 'rotate counter-clockwise';
      longPress: 'hold piece';
    };
    
    buttonOverlay: {
      position: 'bottom of screen';
      buttons: ['Left', 'Right', 'Rotate', 'Drop', 'Hold'];
      opacity: '0.7';
      fadeOut: 'after 3 seconds of inactivity';
    };
  };
  
  uiAdjustments: {
    fontSize
    uiAdjustments: {
fontSize: 'increased by 25%';
buttonSize: 'minimum 44px touch target';
spacing: 'increased padding between elements';
scrollable: 'all lists and queues';
};
gameplayModifications: {
holdToRepeat: 'enabled for movement';
vibrationFeedback: 'on piece lock and line clear';
gesturePreview: 'show ghost piece path';
autoHold: 'optional automatic piece holding';
};
}

### 8.5 Animation and Visual Effects

#### 8.5.1 Retro Animation System
```typescript
interface RetroAnimations {
  principles: {
    frameRate: '12 FPS for UI animations';
    easing: 'stepped, no smooth transitions';
    duration: 'fast and snappy (< 300ms)';
    style: 'pixel-perfect scaling only';
  };
  
  gameAnimations: {
    lineClear: {
      duration: '500ms';
      effect: 'row flash white → fade out';
      cascading: 'rows fall with gravity';
      particles: 'simple white pixels';
    };
    
    pieceLock: {
      duration: '100ms';
      effect: 'brief white flash';
      sound: 'mechanical click';
    };
    
    bonusCapture: {
      duration: '300ms';
      effect: 'color pulse from bonus position';
      trail: 'particles move to bonus bar';
    };
    
    levelUp: {
      duration: '1000ms';
      effect: 'screen flash + score counter';
      sound: 'achievement chime';
    };
  };
  
  uiAnimations: {
    buttonHover: {
      duration: '100ms';
      effect: 'instant color change';
      noEasing: true;
    };
    
    modalAppear: {
      duration: '200ms';
      effect: 'fade in backdrop + instant modal';
      blockingBehavior: true;
    };
    
    scoreIncrease: {
      duration: '500ms';
      effect: 'number count up animation';
      digits: 'scroll individual digits';
    };
  };
}
8.5.2 Visual Effects Library
typescriptclass RetroEffectsEngine {
  private particlePool: Particle[] = [];
  private activeEffects: Effect[] = [];
  
  createLineClearEffect(lineY: number, gridX: number): void {
    // Flash effect
    const flash = new FlashEffect({
      position: { x: gridX, y: lineY },
      color: '#FFFFFF',
      duration: 200,
      intensity: 1.0
    });
    
    this.activeEffects.push(flash);
    
    // Particle burst
    for (let i = 0; i < 8; i++) {
      const particle = this.getParticle();
      particle.init({
        position: { x: gridX + Math.random() * 10, y: lineY },
        velocity: { x: (Math.random() - 0.5) * 100, y: -50 },
        color: '#FFFFFF',
        life: 300,
        size: 2
      });
      
      this.activeEffects.push(particle);
    }
  }
  
  createBonusCaptureEffect(from: Position, to: Position, bonusType: BonusType): void {
    const color = BONUS_DEFINITIONS[bonusType].color;
    
    // Trail effect
    const trail = new TrailEffect({
      start: from,
      end: to,
      color,
      duration: 500,
      width: 3
    });
    
    this.activeEffects.push(trail);
  }
  
  update(deltaTime: number): void {
    for (let i = this.activeEffects.length - 1; i >= 0; i--) {
      const effect = this.activeEffects[i];
      effect.update(deltaTime);
      
      if (effect.isDead()) {
        if (effect instanceof Particle) {
          this.returnParticle(effect);
        }
        this.activeEffects.splice(i, 1);
      }
    }
  }
  
  render(ctx: CanvasRenderingContext2D): void {
    for (const effect of this.activeEffects) {
      effect.render(ctx);
    }
  }
}

interface Effect {
  update(deltaTime: number): void;
  render(ctx: CanvasRenderingContext2D): void;
  isDead(): boolean;
}

class FlashEffect implements Effect {
  private timer: number = 0;
  
  constructor(private config: {
    position: Position;
    color: string;
    duration: number;
    intensity: number;
  }) {}
  
  update(deltaTime: number): void {
    this.timer += deltaTime;
  }
  
  render(ctx: CanvasRenderingContext2D): void {
    const alpha = Math.max(0, 1 - (this.timer / this.config.duration));
    ctx.fillStyle = this.config.color;
    ctx.globalAlpha = alpha * this.config.intensity;
    
    // Fill screen or specific area
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.globalAlpha = 1;
  }
  
  isDead(): boolean {
    return this.timer >= this.config.duration;
  }
}
8.6 Accessibility Features
8.6.1 Visual Accessibility
typescriptinterface VisualAccessibility {
  colorBlindSupport: {
    patterns: 'Shape patterns for all color-coded elements';
    textures: 'Different block textures for pieces';
    symbols: 'High contrast symbols for bonuses';
    testing: 'Validated with Deuteranopia and Protanopia simulators';
  };
  
  highContrastMode: {
    background: '#000000';
    foreground: '#FFFFFF';
    accent: '#FFFF00';
    borders: 'Increased to 3px minimum';
    disableEffects: 'Reduce visual noise';
  };
  
  fontScaling: {
    options: ['75%', '100%', '125%', '150%'];
    affectedElements: 'All text, maintaining pixel alignment';
    layoutAdjustment: 'Dynamic spacing compensation';
  };
  
  screenReaderSupport: {
    ariaLabels: 'Complete ARIA labeling system';
    liveRegions: 'Game state announcements';
    navigation: 'Keyboard-only navigation paths';
    gameState: 'Periodic state summaries';
  };
}
8.6.2 Motor Accessibility
typescriptinterface MotorAccessibility {
  customControls: {
    remapping: 'Any key can be assigned to any action';
    multipleKeys: 'Multiple keys per action support';
    modifierKeys: 'Ctrl/Alt/Shift combinations';
    profiles: 'Save and load control schemes';
  };
  
  timingAdjustments: {
    holdToRepeat: {
      delay: 'Configurable initial delay (100-1000ms)';
      rate: 'Configurable repeat rate (50-500ms)';
    };
    
    lockDelay: 'Extended piece lock timing';
    autoRepeat: 'Optional automatic actions';
  };
  
  alternativeInputs: {
    oneHandedMode: 'Consolidated control layout';
    eyeTracking: 'Basic eye tracking support (future)';
    switchAccess: 'Single switch navigation mode';
    voiceCommands: 'Voice control integration (future)';
  };
  
  reduceMotion: {
    disableAnimations: 'Remove all non-essential animations';
    staticEffects: 'Replace motion with static indicators';
    simplifiedTransitions: 'Instant state changes';
  };
}

9. Bot AI System
9.1 AI Architecture
9.1.1 Bot Decision Engine
typescriptclass TetrisBot {
  private difficulty: BotDifficulty;
  private evaluator: PositionEvaluator;
  private strategyEngine: StrategyEngine;
  private reactionTime: number;
  private planningDepth: number;
  
  constructor(difficulty: BotDifficulty) {
    this.difficulty = difficulty;
    this.evaluator = new PositionEvaluator(difficulty);
    this.strategyEngine = new StrategyEngine(difficulty);
    this.reactionTime = this.getDifficultyReactionTime();
    this.planningDepth = this.getDifficultyPlanningDepth();
  }
  
  getNextAction(gameState: PlayerState, opponents: PlayerState[]): BotAction {
    // Analyze current situation
    const situation = this.analyzeSituation(gameState, opponents);
    
    // Choose strategy based on situation
    const strategy = this.strategyEngine.selectStrategy(situation);
    
    // Generate possible moves with lookahead
    const possibleMoves = this.generateMovesWithLookahead(gameState, this.planningDepth);
    
    // Evaluate moves according to strategy
    const bestMove = this.selectBestMove(possibleMoves, strategy, gameState);
    
    // Consider bonus usage
    const bonusAction = this.considerBonusUsage(gameState, opponents, strategy);
    
    // Add human-like delays and imperfection
    const delayedAction = this.addHumanLikeDelay(bestMove, bonusAction);
    
    return delayedAction;
  }
  
  private analyzeSituation(gameState: PlayerState, opponents: PlayerState[]): GameSituation {
    const grid = gameState.grid;
    
    return {
      // Grid analysis
      gridHeight: this.calculateGridHeight(grid),
      holes: this.countHoles(grid),
      wells: this.countWells(grid),
      bumpiness: this.calculateBumpiness(grid),
      overhangs: this.countOverhangs(grid),
      
      // Tactical situation
      threat: this.assessThreatLevel(opponents),
      opportunity: this.assessOpportunityLevel(opponents),
      bonusCount: gameState.bonusQueue.capturedQueue.length,
      incomingEffects: gameState.bonusQueue.incomingQueue.length,
      
      // Game context
      timeRemaining: this.getTimeRemaining(gameState),
      playersAlive: opponents.filter(p => p.isAlive).length,
      relativeScore: this.getRelativeScore(gameState, opponents),
      
      // Performance metrics
      currentPPS: gameState.pps,
      efficiency: this.calculateEfficiency(gameState)
    };
  }
  
  private generateMovesWithLookahead(gameState: PlayerState, depth: number): EvaluatedMove[] {
    const moves: EvaluatedMove[] = [];
    const currentPiece = gameState.currentPiece!;
    const nextPieces = gameState.nextPieces.slice(0, depth);
    
    // Generate all possible placements for current piece
    const placements = this.generateAllPlacements(currentPiece, gameState.grid);
    
    for (const placement of placements) {
      // Simulate placement
      const testGrid = this.simulatePlacement(placement, gameState.grid);
      const lineClears = this.simulateLineClears(testGrid);
      
      // Evaluate immediate position
      let score = this.evaluator.evaluatePosition(testGrid, gameState);
      
      // Add lookahead evaluation if depth > 0
      if (depth > 0 && nextPieces.length > 0) {
        const lookaheadScore = this.evaluateLookahead(testGrid, nextPieces, depth - 1);
        score += lookaheadScore * 0.7; // Discount future value
      }
      
      moves.push({
        placement,
        score,
        path: this.calculatePath(currentPiece, placement),
        lineClears: lineClears.length,
        tSpinPotential: this.evaluateTSpinPotential(testGrid, placement)
      });
    }
    
    return moves.sort((a, b) => b.score - a.score);
  }
  
  private selectBestMove(moves: EvaluatedMove[], strategy: BotStrategy, gameState: PlayerState): MovementAction {
    if (moves.length === 0) {
      return this.getEmergencyMove(gameState);
    }
    
    // Apply strategy-specific preferences
    const strategicMoves = this.applyStrategyWeights(moves, strategy);
    
    // Add difficulty-based randomization
    const randomFactor = this.getDifficultyRandomFactor();
    const selectedMove = this.selectWithRandomization(strategicMoves, randomFactor);
    
    return {
      moves: selectedMove.path,
      targetPosition: selectedMove.placement.position,
      targetRotation: selectedMove.placement.rotation,
      confidence: selectedMove.score / (strategicMoves[0].score || 1)
    };
  }
  
  private considerBonusUsage(gameState: PlayerState, opponents: PlayerState[], strategy: BotStrategy): BonusAction | null {
    const availableBonuses = gameState.bonusQueue.capturedQueue;
    if (availableBonuses.length === 0) return null;
    
    // Evaluate each bonus option
    const bonusEvaluations = availableBonuses.map((bonus, index) => {
      const targets = this.getBonusTargets(bonus, gameState, opponents);
      const bestTarget = this.selectBestTarget(bonus, targets, strategy);
      
      if (!bestTarget) return null;
      
      return {
        bonusIndex: index,
        targetPlayerId: bestTarget.playerId,
        urgency: this.calculateBonusUrgency(bonus, bestTarget, strategy),
        expectedValue: this.calculateBonusValue(bonus, bestTarget)
      };
    }).filter(Boolean) as BonusEvaluation[];
    
    // Sort by urgency and value
    bonusEvaluations.sort((a, b) => (b.urgency * b.expectedValue) - (a.urgency * a.expectedValue));
    
    if (bonusEvaluations.length > 0 && bonusEvaluations[0].urgency > 0.5) {
      return {
        bonusIndex: bonusEvaluations[0].bonusIndex,
        targetPlayerId: bonusEvaluations[0].targetPlayerId,
        urgency: bonusEvaluations[0].urgency
      };
    }
    
    return null;
  }
  
  private addHumanLikeDelay(movement: MovementAction, bonus: BonusAction | null): BotAction {
    // Add realistic reaction time
    const delay = this.reactionTime + (Math.random() * 100); // Add some jitter
    
    // Occasionally make sub-optimal moves (difficulty-based)
    const errorRate = this.getDifficultyErrorRate();
    if (Math.random() < errorRate) {
      movement = this.introduceMistake(movement);
    }
    
    return {
      movement,
      bonusUsage: bonus,
      priority: movement.confidence,
      executionDelay: delay
    };
  }
  
  private getDifficultyReactionTime(): number {
    switch (this.difficulty) {
      case BotDifficulty.EASY: return 800; // 800ms
      case BotDifficulty.MEDIUM: return 400; // 400ms
      case BotDifficulty.HARD: return 200; // 200ms
      case BotDifficulty.EXPERT: return 100; // 100ms
    }
  }
  
  private getDifficultyPlanningDepth(): number {
    switch (this.difficulty) {
      case BotDifficulty.EASY: return 1;
      case BotDifficulty.MEDIUM: return 2;
      case BotDifficulty.HARD: return 3;
      case BotDifficulty.EXPERT: return 4;
    }
  }
  
  private getDifficultyErrorRate(): number {
    switch (this.difficulty) {
      case BotDifficulty.EASY: return 0.15; // 15% error rate
      case BotDifficulty.MEDIUM: return 0.08; // 8% error rate
      case BotDifficulty.HARD: return 0.03; // 3% error rate
      case BotDifficulty.EXPERT: return 0.01; // 1% error rate
    }
  }
}

interface BotAction {
  movement?: MovementAction;
  bonusUsage?: BonusAction;
  priority: number;
  executionDelay: number;
}

interface MovementAction {
  moves: InputAction[];
  targetPosition: Position;
  targetRotation: number;
  confidence: number;
}

interface BonusAction {
  bonusIndex: number;
  targetPlayerId: string;
  urgency: number;
}

interface GameSituation {
  // Grid metrics
  gridHeight: number;
  holes: number;
  wells: number;
  bumpiness: number;
  overhangs: number;
  
  // Battle metrics
  threat: number;
  opportunity: number;
  bonusCount: number;
  incomingEffects: number;
  
  // Game context
  timeRemaining?: number;
  playersAlive: number;
  relativeScore: number;
  currentPPS: number;
  efficiency: number;
}

interface EvaluatedMove {
  placement: PiecePlacement;
  score: number;
  path: InputAction[];
  lineClears: number;
  tSpinPotential: number;
}

interface PiecePlacement {
  position: Position;
  rotation: number;
  piece: Tetromino;
}

interface BonusEvaluation {
  bonusIndex: number;
  targetPlayerId: string;
  urgency: number;
  expectedValue: number;
}
9.2 Position Evaluation
9.2.1 Advanced Grid Analysis
typescriptclass PositionEvaluator {
  private weights: EvaluationWeights;
  private difficulty: BotDifficulty;
  
  constructor(difficulty: BotDifficulty) {
    this.difficulty = difficulty;
    this.weights = this.getDifficultyWeights(difficulty);
  }
  
  evaluatePosition(grid: GameGrid, gameState: PlayerState): number {
    let score = 0;
    
    // Basic grid metrics
    score += this.evaluateHeight(grid) * this.weights.height;
    score += this.evaluateHoles(grid) * this.weights.holes;
    score += this.evaluateBumpiness(grid) * this.weights.bumpiness;
    score += this.evaluateWells(grid) * this.weights.wells;
    
    // Advanced metrics
    score += this.evaluateLineClearPotential(grid) * this.weights.lineClears;
    score += this.evaluateTSpinSetups(grid) * this.weights.tSpins;
    score += this.evaluatePerfectClearPotential(grid) * this.weights.perfectClear;
    
    // Thickness considerations
    score += this.evaluateThicknessDistribution(grid) * this.weights.thickness;
    
    // Bonus positioning
    score += this.evaluateBonusAccessibility(grid) * this.weights.bonus;
    
    // Defensive considerations
    score += this.evaluateStability(grid) * this.weights.stability;
    
    return score;
  }
  
  private evaluateHeight(grid: GameGrid): number {
    let totalHeight = 0;
    let maxHeight = 0;
    
    for (let x = 0; x < grid.width; x++) {
      const columnHeight = this.getColumnHeight(grid, x);
      totalHeight += columnHeight;
      maxHeight = Math.max(maxHeight, columnHeight);
    }
    
    const avgHeight = totalHeight / grid.width;
    
    // Penalize high stacks more severely
    return -(avgHeight * avgHeight + maxHeight * 2);
  }
  
  private evaluateHoles(grid: GameGrid): number {
    let holes = 0;
    let deepHoles = 0;
    
    for (let x = 0; x < grid.width; x++) {
      let blockFound = false;
      let consecutiveHoles = 0;
      
      for (let y = 0; y < grid.height; y++) {
        if (grid.blocks[y][x]) {
          blockFound = true;
          consecutiveHoles = 0;
        } else if (blockFound) {
          holes++;
          consecutiveHoles++;
          
          if (consecutiveHoles >= 3) {
            deepHoles++;
          }
        }
      }
    }
    
    // Deep holes are much worse than shallow ones
    return -(holes + deepHoles * 3);
  }
  
  private evaluateBumpiness(grid: GameGrid): number {
    const heights = this.getColumnHeights(grid);
    let bumpiness = 0;
    
    for (let i = 0; i < heights.length - 1; i++) {
      const heightDiff = Math.abs(heights[i] - heights[i + 1]);
      bumpiness += heightDiff * heightDiff; // Quadratic penalty
    }
    
    return -bumpiness;
  }
  
  private evaluateWells(grid: GameGrid): number {
    let wellScore = 0;
    
    for (let x = 0; x < grid.width; x++) {
      const wellDepth = this.calculateWellDepth(grid, x);
      
      if (wellDepth >= 4) {
        // Deep wells can be useful for Tetrises
        wellScore += wellDepth * 2;
      } else if (wellDepth >= 2) {
        // Moderate wells are slightly negative
        wellScore -= wellDepth;
      }
    }
    
    return wellScore;
  }
  
  private evaluateLineClearPotential(grid: GameGrid): number {
    let potential = 0;
    let consecutiveLines = 0;
    
    for (let y = grid.height - 1; y >= 0; y--) {
      const filledCells = this.countFilledCells(grid, y);
      
      if (filledCells >= 8) { // Almost complete line
        consecutiveLines++;
        potential += filledCells * 10;
      } else {
        // Bonus for consecutive potential lines (Tetris setup)
        if (consecutiveLines >= 3) {
          potential += consecutiveLines * 50;
        }
        consecutiveLines = 0;
      }
    }
    
    return potential;
  }
  
  private evaluateTSpinSetups(grid: GameGrid): number {
    let tSpinScore = 0;
    
    // Look for T-spin patterns
    for (let y = 1; y < grid.height - 1; y++) {
      for (let x = 1; x < grid.width - 1; x++) {
        if (this.isTSpinSetup(grid, x, y)) {
          tSpinScore += 200; // High value for T-spin opportunities
        }
      }
    }
    
    return tSpinScore;
  }
  
  private evaluateThicknessDistribution(grid: GameGrid): number {
    let score = 0;
    let thickBlocks = 0;
    let totalBlocks = 0;
    
    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        const block = grid.blocks[y][x];
        if (block) {
          totalBlocks++;
          if (block.thickness > 1) {
            thickBlocks++;
            
            // Penalize thick blocks in bad positions
            if (y < grid.height / 2) { // Upper half
              score -= block.thickness * 20;
            }
          }
        }
      }
    }
    
    // Prefer fewer thick blocks overall
    const thickRatio = totalBlocks > 0 ? thickBlocks / totalBlocks : 0;
    score -= thickRatio * 100;
    
    return score;
  }
  
  private evaluateBonusAccessibility(grid: GameGrid): number {
    let accessibilityScore = 0;
    
    for (const [bonusId, position] of grid.bonusMarkers) {
      const accessibility = this.calculateBonusAccessibility(grid, position);
      accessibilityScore += accessibility * 50;
    }
    
    return accessibilityScore;
  }
  
  private evaluateStability(grid: GameGrid): number {
    let stabilityScore = 0;
    
    // Check for overhangs and unstable structures
    for (let y = 1; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        if (grid.blocks[y][x] && !grid.blocks[y + 1][x]) {
          // Overhang detected
          stabilityScore -= 30;
        }
      }
    }
    
    // Check for isolated blocks
    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        if (grid.blocks[y][x] && this.isIsolatedBlock(grid, x, y)) {
          stabilityScore -= 20;
        }
      }
    }
    
    return stabilityScore;
  }
  
  private getDifficultyWeights(difficulty: BotDifficulty): EvaluationWeights {
    switch (difficulty) {
      case BotDifficulty.EASY:
        return {
          height: -0.5,
          holes: -7.0,
          bumpiness: -0.2,
          wells: -0.1,
          lineClears: 0.8,
          tSpins: 0.5,
          perfectClear: 0.3,
          thickness: -0.4,
          bonus: 0.2,
          stability: 0.3
        };
      case BotDifficulty.MEDIUM:
        return {
          height: -0.8,
          holes: -10.0,
          bumpiness: -0.4,
          wells: -0.3,
          lineClears: 1.2,
          tSpins: 1.0,
          perfectClear: 0.6,
          thickness: -0.6,
          bonus: 0.5,
          stability: 0.5
        };
      case BotDifficulty.HARD:
        return {
          height: -1.2,
          holes: -15.0,
          bumpiness: -0.6,
          wells: -0.5,
          lineClears: 1.8,
          tSpins: 2.0,
          perfectClear: 1.0,
          thickness: -0.8,
          bonus: 0.8,
          stability: 0.7
        };
      case BotDifficulty.EXPERT:
        return {
          height: -1.5,
          holes: -20.0,
          bumpiness: -0.8,
          wells: -0.7,
          lineClears: 2.5,
          tSpins: 3.0,
          perfectClear: 1.5,
          thickness: -1.0,
          bonus: 1.2,
          stability: 1.0
        };
    }
  }
}

interface EvaluationWeights {
  height: number;
  holes: number;
  bumpiness: number;
  wells: number;
  lineClears: number;
  tSpins: number;
  perfectClear: number;
  thickness: number;
  bonus: number;
  stability: number;
}
9.3 Strategy Engine
9.3.1 Adaptive Strategy Selection
typescriptclass StrategyEngine {
  private currentStrategy: BotStrategy;
  private strategyHistory: StrategyDecision[] = [];
  private personalityTraits: PersonalityTraits;
  
  constructor(difficulty: BotDifficulty) {
    this.personalityTraits = this.generatePersonality(difficulty);
  }
  
  selectStrategy(situation: GameSituation): BotStrategy {
    // Assess current game phase
    const gamePhase = this.determineGamePhase(situation);
    
    // Apply personality-based decision making
    let strategy = this.selectBaseStrategy(situation, gamePhase);
    strategy = this.applyPersonalityInfluence(strategy, situation);
    
    // Record decision for learning
    this.recordStrategyDecision(strategy, situation);
    
    this.currentStrategy = strategy;
    return strategy;
  }
  
  private selectBaseStrategy(situation: GameSituation, phase: GamePhase): BotStrategy {
    // Threat-based decisions (highest priority)
    if (situation.threat > 0.8 || situation.gridHeight > 15) {
      return BotStrategy.DEFENSIVE;
    }
    
    // Opportunity-based decisions
    if (situation.opportunity > 0.7 && situation.bonusCount >= 3) {
      return BotStrategy.AGGRESSIVE;
    }
    
    // Phase-based decisions
    switch (phase) {
      case GamePhase.EARLY:
        return this.personalityTraits.aggressive > 0.6 ? 
               BotStrategy.AGGRESSIVE : BotStrategy.BUILDING;
      
      case GamePhase.MIDGAME:
        if (situation.relativeScore < -500) {
          return BotStrategy.AGGRESSIVE; // Catching up
        } else if (situation.relativeScore > 500) {
          return BotStrategy.DEFENSIVE; // Protecting lead
        }
        return BotStrategy.BALANCED;
      
      case GamePhase.ENDGAME:
        return situation.relativeScore > 0 ? 
               BotStrategy.DEFENSIVE : BotStrategy.SURVIVAL;
    }
    
    return BotStrategy.BALANCED;
  }
  
  private applyPersonalityInfluence(baseStrategy: BotStrategy, situation: GameSituation): BotStrategy {
    // Modify strategy based on personality traits
    
    if (this.personalityTraits.aggressive > 0.8 && situation.bonusCount >= 2) {
      // Very aggressive bots attack more often
      return BotStrategy.AGGRESSIVE;
    }
    
    if (this.personalityTraits.cautious > 0.8 && situation.gridHeight > 10) {
      // Cautious bots become defensive earlier
      return BotStrategy.DEFENSIVE;
    }
    
    if (this.personalityTraits.opportunistic > 0.7 && this.detectOpportunity(situation)) {
      // Opportunistic bots switch to aggressive when they see openings
      return BotStrategy.AGGRESSIVE;
    }
    
    return baseStrategy;
  }
  
  private generatePersonality(difficulty: BotDifficulty): PersonalityTraits {
    // Generate unique personality for this bot instance
    const base = this.getBasePersonality(difficulty);
    
    return {
      aggressive: this.addVariation(base.aggressive, 0.2),
      cautious: this.addVariation(base.cautious, 0.2),
      opportunistic: this.addVariation(base.opportunistic, 0.2),
      efficient: this.addVariation(base.efficient, 0.15),
      adaptive: this.addVariation(base.adaptive, 0.1)
    };
  }
  
  private getBasePersonality(difficulty: BotDifficulty): PersonalityTraits {
    switch (difficulty) {
      case BotDifficulty.EASY:
        return {
          aggressive: 0.3,
          cautious: 0.7,
          opportunistic: 0.4,
          efficient: 0.5,
          adaptive: 0.3
        };
      case BotDifficulty.MEDIUM:
        return {
          aggressive: 0.5,
          cautious: 0.6,
          opportunistic: 0.6,
          efficient: 0.7,
          adaptive: 0.5
        };
      case BotDifficulty.HARD:
        return {
          aggressive: 0.7,
          cautious: 0.5,
          opportunistic: 0.8,
          efficient: 0.8,
          adaptive: 0.7
        };
      case BotDifficulty.EXPERT:
        return {
          aggressive: 0.8,
          cautious: 0.4,
          opportunistic: 0.9,
          efficient: 0.95,
          adaptive: 0.9
        };
    }
  }
  
  private addVariation(baseValue: number, maxVariation: number): number {
    const variation = (Math.random() - 0.5) * 2 * maxVariation;
    return Math.max(0, Math.min(1, baseValue + variation));
  }
  
  getBonusUsagePriority(strategy: BotStrategy, bonusType: BonusType, situation: GameSituation): number {
    const basePriority = STRATEGY_BONUS_PRIORITIES[strategy][bonusType] || 0;
    
    // Apply situational modifiers
    let priority = basePriority;
    
    // Urgency modifiers
    if (situation.threat > 0.8) {
      // High threat - prioritize defensive bonuses
      if (BONUS_DEFINITIONS[bonusType].category === BonusCategory.DEFENSE) {
        priority *= 1.5;
      }
    }
    
    if (situation.opportunity > 0.7) {
      // High opportunity - prioritize attack bonuses
      if (BONUS_DEFINITIONS[bonusType].category === BonusCategory.ATTACK) {
        priority *= 1.3;
      }
    }
    
    // Personality modifiers
    if (this.personalityTraits.aggressive > 0.7 && 
        BONUS_DEFINITIONS[bonusType].category === BonusCategory.ATTACK) {
      priority *= 1.2;
    }
    
    return Math.min(1.0, priority);
  }
  
  private determineGamePhase(situation: GameSituation): GamePhase {
    if (situation.timeRemaining && situation.timeRemaining > 180) {
      return GamePhase.EARLY;
    } else if (situation.timeRemaining && situation.timeRemaining < 30) {
      return GamePhase.ENDGAME;
    } else if (situation.playersAlive <= 3) {
      return GamePhase.ENDGAME;
    } else {
      return GamePhase.MIDGAME;
    }
  }
  
  private detectOpportunity(situation: GameSituation): boolean {
    return situation.opportunity > 0.6 && 
           situation.bonusCount >= 2 && 
           situation.gridHeight < 12;
  }
}

enum BotStrategy {
  DEFENSIVE = 'DEFENSIVE',
  AGGRESSIVE = 'AGGRESSIVE',
  BUILDING = 'BUILDING',
  SURVIVAL = 'SURVIVAL',
  BALANCED = 'BALANCED'
}

enum GamePhase {
  EARLY = 'EARLY',
  MIDGAME = 'MIDGAME',
  ENDGAME = 'ENDGAME'
}

interface PersonalityTraits {
  aggressive: number;    // 0-1, tendency to attack
  cautious: number;      // 0-1, tendency to defend
  opportunistic: number; // 0-1, ability to spot openings
  efficient: number;     // 0-1, movement optimization
  adaptive: number;      // 0-1, strategy adjustment speed
}

const STRATEGY_BONUS_PRIORITIES: Record<BotStrategy, Record<BonusType, number>> = {
  [BotStrategy.DEFENSIVE]: {
    [BonusType.SLOW]: 0.9,
    [BonusType.PLUS_SHAPE]: 0.8,
    [BonusType.GRAVITY]: 0.7,
    [BonusType.CLEAR_BONUSES]: 0.6,
    [BonusType.CLEAR]: 0.4,
    [BonusType.ADD_LINE]: 0.2,
    [BonusType.FLUSH]: 0.1,
    [BonusType.EXCHANGE]: 0.1,
    [BonusType.NUKE]: 0.1,
    [BonusType.BOOST]: 0.1
  },
  [BotStrategy.AGGRESSIVE]: {
    [BonusType.FLUSH]: 0.9,
    [BonusType.EXCHANGE]: 0.8,
    [BonusType.NUKE]: 0.7,
    [BonusType.ADD_LINE]: 0.6,
    [BonusType.BOOST]: 0.5,
    [BonusType.CLEAR]: 0.4,
    [BonusType.CLEAR_BONUSES]: 0.3,
    [BonusType.SLOW]: 0.2,
    [BonusType.PLUS_SHAPE]: 0.1,
    [BonusType.GRAVITY]: 0.1
  },
  [BotStrategy.BUILDING]: {
    [BonusType.PLUS_SHAPE]: 0.8,
    [BonusType.GRAVITY]: 0.7,
    [BonusType.CLEAR]: 0.6,
    [BonusType.SLOW]: 0.5,
    [BonusType.CLEAR_BONUSES]: 0.4,
    [BonusType.ADD_LINE]: 0.3,
    [BonusType.BOOST]: 0.2,
    [BonusType.NUKE]: 0.1,
    [BonusType.FLUSH]: 0.1,
    [BonusType.EXCHANGE]: 0.1
  },
  [BotStrategy.SURVIVAL]: {
    [BonusType.FLUSH]: 0.9,
    [BonusType.CLEAR]: 0.8,
    [BonusType.GRAVITY]: 0.7,
    [BonusType.SLOW]: 0.6,
    [BonusType.PLUS_SHAPE]: 0.5,
    [BonusType.CLEAR_BONUSES]: 0.4,
    [BonusType.ADD_LINE]: 0.3,
    [BonusType.BOOST]: 0.2,
    [BonusType.NUKE]: 0.1,
    [BonusType.EXCHANGE]: 0.1
  },
  [BotStrategy.BALANCED]: {
    [BonusType.CLEAR]: 0.7,
    [BonusType.ADD_LINE]: 0.6,
    [BonusType.PLUS_SHAPE]: 0.6,
    [BonusType.SLOW]: 0.5,
    [BonusType.GRAVITY]: 0.5,
    [BonusType.BOOST]: 0.4,
    [BonusType.CLEAR_BONUSES]: 0.4,
    [BonusType.NUKE]: 0.3,
    [BonusType.FLUSH]: 0.2,
    [BonusType.EXCHANGE]: 0.2
  }
};
9.4 Learning and Adaptation
9.4.1 Performance Analytics
typescriptclass BotAnalytics {
  private performanceMetrics: BotPerformance = {
    gamesPlayed: 0,
    averageScore: 0,
    averageSurvivalTime: 0,
    winRate: 0,
    bonusEfficiency: 0,
    strategyEffectiveness: new Map(),
    movementAccuracy: 0,
    reactionTimeConsistency: 0
  };
  
  private recentGames: GameResult[] = [];
  private readonly MAX_GAME_HISTORY = 50;
  
  recordGameResult(result: GameResult): void {
    this.performanceMetrics.gamesPlayed++;
    this.recentGames.push(result);
    
    if (this.recentGames.length > this.MAX_GAME_HISTORY) {
      this.recentGames.shift();
    }
    
    // Update rolling averages
    this.updateAverages(result);
    
    // Analyze strategy performance
    this.analyzeStrategyPerformance(result);
    
    // Update movement analysis
    this.analyzeMoveAccuracy(result);
    
    // Adjust difficulty if performance indicates mismatch
    this.considerDifficultyAdjustment();
  }
  
  private updateAverages(result: GameResult): void {
    const games = this.performanceMetrics.gamesPlayed;
    
    this.performanceMetrics.averageScore = 
      ((this.performanceMetrics.averageScore * (games - 1)) + result.finalScore) / games;
    
    this.performanceMetrics.averageSurvivalTime = 
      ((this.performanceMetrics.averageSurvivalTime * (games - 1)) + result.survivalTime) / games;
    
    const winValue = result.won ? 1 : 0;
    this.performanceMetrics.winRate = 
      ((this.performanceMetrics.winRate * (games - 1)) + winValue) / games;
    
    this.performanceMetrics.bonusEfficiency = 
      ((this.performanceMetrics.bonusEfficiency * (games - 1)) + result.bonusEfficiency) / games;
  }
  
  private analyzeStrategyPerformance(result: GameResult): void {
    for (const decision of result.strategyDecisions) {
      const strategyKey = `${decision.strategy}_${decision.situation}`;
      
      const current = this.performanceMetrics.strategyEffectiveness.get(strategyKey) || {
        uses: 0,
        averageOutcome: 0,
        winRate: 0
      };
      
      current.uses++;
      current.averageOutcome = 
        ((current.averageOutcome * (current.uses - 1)) + decision.outcome) / current.uses;
      
      const winValue = decision.resultedInWin ? 1 : 0;
      current.winRate = 
        ((current.winRate * (current.uses - 1)) + winValue) / current.uses;
      
      this.performanceMetrics.strategyEffectiveness.set(strategyKey, current);
    }
  }
  
  private analyzeMoveAccuracy(result: GameResult): void {
    let accurateMovesCount = 0;
    let totalMovesCount = result.moveAnalysis.length;
    
    for (const move of result.moveAnalysis) {
      if (move.wasOptimal || move.wasNearOptimal) {
        accurateMovesCount++;
      }
    }
    
    const gameAccuracy = totalMovesCount > 0 ? accurateMovesCount / totalMovesCount : 0;
    const games = this.performanceMetrics.gamesPlayed;
    
    this.performanceMetrics.movementAccuracy = 
      ((this.performanceMetrics.movementAccuracy * (games - 1)) + gameAccuracy) / games;
  }
  
  getOptimalStrategy(situation: GameSituation): BotStrategy {
    // Find the most successful strategy for similar situations
    let bestStrategy = BotStrategy.BALANCED;
    let bestPerformance = 0;
    
    for (const [strategyKey, performance] of this.performanceMetrics.strategyEffectiveness) {
      const [strategy, situationType] = strategyKey.split('_');
      
      if (this.situationMatches(situationType, situation) && 
          performance.averageOutcome * performance.winRate > bestPerformance) {
        bestPerformance = performance.averageOutcome * performance.winRate;
        bestStrategy = strategy as BotStrategy;
      }
    }
    
    return bestStrategy;
  }
  
  private situationMatches(situationType: string, currentSituation: GameSituation): boolean {
    // Categorize current situation and match with stored type
    const currentType = this.categorizeSituation(currentSituation);
    return currentType === situationType;
  }
  
  private categorizeSituation(situation: GameSituation): string {
    if (situation.threat > 0.7) return 'high_threat';
    if (situation.opportunity > 0.7) return 'high_opportunity';
    if (situation.gridHeight > 15) return 'dangerous_height';
    if (situation.playersAlive <= 3) return 'endgame';
    if (situation.bonusCount >= 5) return 'bonus_rich';
    return 'normal';
  }
  
  private considerDifficultyAdjustment(): void {
    if (this.performanceMetrics.gamesPlayed < 10) return;
    
    const recentWinRate = this.calculateRecentWinRate();
    const recentAccuracy = this.calculateRecentAccuracy();
    
    // If consistently winning too much or too little, suggest adjustment
    if (recentWinRate > 0.8 && recentAccuracy > 0.9) {
      console.log('Bot performance suggests difficulty increase');
    } else if (recentWinRate < 0.2 && recentAccuracy < 0.5) {
      console.log('Bot performance suggests difficulty decrease');
    }
  }
  
  private calculateRecentWinRate(): number {
    const recentCount = Math.min(10, this.recentGames.length);
    const recentWins = this.recentGames.slice(-recentCount).filter(g => g.won).length;
    return recentWins / recentCount;
  }
  
  private calculateRecentAccuracy(): number {
    const recentCount = Math.min(10, this.recentGames.length);
    const recentGames = this.recentGames.slice(-recentCount);
    
    let totalMoves = 0;
    let accurateMoves = 0;
    
    for (const game of recentGames) {
      totalMoves += game.moveAnalysis.length;
      accurateMoves += game.moveAnalysis.filter(m => m.wasOptimal || m.wasNearOptimal).length;
    }
    
    return totalMoves > 0 ? accurateMoves / totalMoves : 0;
  }
}

interface BotPerformance {
  gamesPlayed: number;
  averageScore: number;
  averageSurvivalTime: number;
  winRate: number;
  bonusEfficiency: number;
  strategyEffectiveness: Map<string, StrategyPerformance>;
  movementAccuracy: number;
  reactionTimeConsistency: number;
}

interface StrategyPerformance {
  uses: number;
  averageOutcome: number;
  winRate: number;
}

interface GameResult {
  won: boolean;
  finalScore: number;
  survivalTime: number;
  bonusEfficiency: number;
  strategyDecisions: StrategyDecision[];
  moveAnalysis: MoveAnalysis[];
}

interface StrategyDecision {
  strategy: BotStrategy;
  situation: string;
  outcome: number;
  resultedInWin: boolean;
  timestamp: number;
}

interface MoveAnalysis {
  wasOptimal: boolean;
  wasNearOptimal: boolean;
  timeTaken: number;
  alternativeScore: number;
  chosenScore: number;
}
9.4.2 Adaptive Behavior System
typescriptclass AdaptiveBehaviorSystem {
  private behaviorWeights: Map<string, number> = new Map();
  private playerPatterns: Map<string, PlayerPattern> = new Map();
  private adaptationRate: number;
  
  constructor(difficulty: BotDifficulty) {
    this.adaptationRate = this.getAdaptationRate(difficulty);
    this.initializeBehaviorWeights();
  }
  
  adaptToOpponents(opponents: PlayerState[], gameHistory: GameEvent[]): void {
    for (const opponent of opponents) {
      if (!opponent.isBot) {
        this.analyzePlayerPattern(opponent, gameHistory);
        this.adjustBehaviorTowardsPlayer(opponent.id);
      }
    }
  }
  
  private analyzePlayerPattern(player: PlayerState, gameHistory: GameEvent[]): void {
    const playerId = player.id;
    let pattern = this.playerPatterns.get(playerId);
    
    if (!pattern) {
      pattern = {
        aggression: 0.5,
        bonusUsageFrequency: 0.5,
        preferredTargets: new Map(),
        defensiveReactions: 0.5,
        movementSpeed: 0.5,
        lastUpdated: Date.now()
      };
    }
    
    // Analyze recent events involving this player
    const playerEvents = gameHistory.filter(event => 
      event.playerId === playerId && 
      Date.now() - event.timestamp < 30000 // Last 30 seconds
    );
    
    // Update aggression based on bonus usage
    const bonusUsageEvents = playerEvents.filter(e => e.type === EventType.BONUS_USED);
    if (bonusUsageEvents.length > 0) {
      const aggressiveBonuses = bonusUsageEvents.filter(e => 
        BONUS_DEFINITIONS[e.data.bonusType].category === BonusCategory.ATTACK
      ).length;
      
      const aggressionLevel = aggressiveBonuses / bonusUsageEvents.length;
      pattern.aggression = this.interpolate(pattern.aggression, aggressionLevel, this.adaptationRate);
    }
    
    // Update bonus usage frequency
    const totalActions = playerEvents.length;
    const bonusUsageRate = totalActions > 0 ? bonusUsageEvents.length / totalActions : 0;
    pattern.bonusUsageFrequency = this.interpolate(
      pattern.bonusUsageFrequency, 
      bonusUsageRate, 
      this.adaptationRate
    );
    
    // Update preferred targets
    for (const event of bonusUsageEvents) {
      const targetId = event.data.targetPlayerId;
      if (targetId) {
        const currentCount = pattern.preferredTargets.get(targetId) || 0;
        pattern.preferredTargets.set(targetId, currentCount + 1);
      }
    }
    
    pattern.lastUpdated = Date.now();
    this.playerPatterns.set(playerId, pattern);
  }
  
  private adjustBehaviorTowardsPlayer(playerId: string): void {
    const pattern = this.playerPatterns.get(playerId);
    if (!pattern) return;
    
    // Adjust strategy based on player pattern
    if (pattern.aggression > 0.7) {
      // Player is aggressive - be more defensive
      this.increaseBehaviorWeight('defensive_against_' + playerId, 0.3);
      this.increaseBehaviorWeight('early_defense', 0.2);
    }
    
    if (pattern.bonusUsageFrequency > 0.6) {
      // Player uses bonuses frequently - prioritize disruption
      this.increaseBehaviorWeight('disrupt_' + playerId, 0.25);
      this.increaseBehaviorWeight('clear_bonuses_priority', 0.2);
    }
    
    // Check if this player targets the bot frequently
    const botTargetCount = pattern.preferredTargets.get(this.botId) || 0;
    const totalTargets = Array.from(pattern.preferredTargets.values()).reduce((a, b) => a + b, 0);
    
    if (totalTargets > 0 && (botTargetCount / totalTargets) > 0.4) {
      // Player frequently targets this bot - increase defensive measures
      this.increaseBehaviorWeight('priority_defense', 0.4);
      this.increaseBehaviorWeight('counter_attack_' + playerId, 0.3);
    }
  }
  
  private increaseBehaviorWeight(behavior: string, amount: number): void {
    const current = this.behaviorWeights.get(behavior) || 0;
    this.behaviorWeights.set(behavior, Math.min(1, current + amount));
  }
  
  getBehaviorWeight(behavior: string): number {
    return this.behaviorWeights.get(behavior) || 0;
  }
  
  private interpolate(current: number, target: number, rate: number): number {
    return current + (target - current) * rate;
  }
  
  private getAdaptationRate(difficulty: BotDifficulty): number {
    switch (difficulty) {
      case BotDifficulty.EASY: return 0.1;    // Slow adaptation
      case BotDifficulty.MEDIUM: return 0.2;  // Moderate adaptation
      case BotDifficulty.HARD: return 0.3;    // Fast adaptation
      case BotDifficulty.EXPERT: return 0.4;  // Very fast adaptation
    }
  }
  
  private initializeBehaviorWeights(): void {
    // Initialize base behavior weights
    this.behaviorWeights.set('defensive_tendency', 0.5);
    this.behaviorWeights.set('aggressive_tendency', 0.5);
    this.behaviorWeights.set('bonus_hoarding', 0.3);
    this.behaviorWeights.set('immediate_response', 0.6);
    this.behaviorWeights.set('pattern_recognition', 0.4);
  }
}

interface PlayerPattern {
  aggression: number;              // 0-1, how aggressive the player is
  bonusUsageFrequency: number;     // 0-1, how often they use bonuses
  preferredTargets: Map<string, number>; // Target frequency map
  defensiveReactions: number;      // 0-1, how quickly they respond to threats
  movementSpeed: number;           // 0-1, relative speed of play
  lastUpdated: number;            // Timestamp of last analysis
}
9.5 Bot Behavior Variations
9.5.1 Distinct Bot Personalities
typescriptclass BotPersonalityManager {
  private static readonly PERSONALITY_TEMPLATES: BotPersonalityTemplate[] = [
    {
      name: 'Crusher',
      description: 'Aggressive attacker, loves chaos',
      traits: {
        aggressive: 0.9,
        cautious: 0.2,
        opportunistic: 0.8,
        efficient: 0.7,
        adaptive: 0.6
      },
      preferredBonuses: [BonusType.FLUSH, BonusType.NUKE, BonusType.EXCHANGE],
      playStyle: 'Always attacks, rarely defends'
    },
    
    {
      name: 'Guardian',
      description: 'Defensive specialist, hard to eliminate',
      traits: {
        aggressive: 0.3,
        cautious: 0.9,
        opportunistic: 0.5,
        efficient: 0.8,
        adaptive: 0.7
      },
      preferredBonuses: [BonusType.SLOW, BonusType.PLUS_SHAPE, BonusType.GRAVITY],
      playStyle: 'Focuses on survival and defense'
    },
    
    {
      name: 'Architect',
      description: 'Perfect builder, seeks T-Spins and Perfect Clears',
      traits: {
        aggressive: 0.4,
        cautious: 0.6,
        opportunistic: 0.9,
        efficient: 0.95,
        adaptive: 0.5
      },
      preferredBonuses: [BonusType.PLUS_SHAPE, BonusType.CLEAR, BonusType.GRAVITY],
      playStyle: 'Builds perfect setups, high technical skill'
    },
    
    {
      name: 'Adaptor',
      description: 'Changes strategy based on opponents',
      traits: {
        aggressive: 0.6,
        cautious: 0.6,
        opportunistic: 0.7,
        efficient: 0.8,
        adaptive: 0.95
      },
      preferredBonuses: [], // Uses all bonuses contextually
      playStyle: 'Mirrors and counters opponent strategies'
    },
    
    {
      name: 'Speedster',
      description: 'Fast-paced, high PPS player',
      traits: {
        aggressive: 0.7,
        cautious: 0.3,
        opportunistic: 0.8,
        efficient: 0.9,
        adaptive: 0.6
      },
      preferredBonuses: [BonusType.BOOST, BonusType.ADD_LINE, BonusType.CLEAR],
      playStyle: 'Plays very fast, pressures with speed'
    }
  ];
  
  static createBotWithPersonality(difficulty: BotDifficulty, personalityName?: string): TetrisBot {
    let template: BotPersonalityTemplate;
    
    if (personalityName) {
      template = this.PERSONALITY_TEMPLATES.find(t => t.name === personalityName) ||
                 this.getRandomPersonality();
    } else {
      template = this.getRandomPersonality();
    }
    
    const bot = new TetrisBot(difficulty);
    bot.applyPersonality(template);
    
    return bot;
  }
  
  private static getRandomPersonality(): BotPersonalityTemplate {
    const index = Math.floor(Math.random() * this.PERSONALITY_TEMPLATES.length);
    return this.PERSONALITY_TEMPLATES[index];
  }
  
  static getAllPersonalities(): BotPersonalityTemplate[] {
    return [...this.PERSONALITY_TEMPLATES];
  }
}

interface BotPersonalityTemplate {
  name: string;
  description: string;
  traits: PersonalityTraits;
  preferredBonuses: BonusType[];
  playStyle: string;
}

// Extension to TetrisBot class
class TetrisBot {
  private personality?: BotPersonalityTemplate;
  private behaviorModifiers: Map<string, number> = new Map();
  
  applyPersonality(personality: BotPersonalityTemplate): void {
    this.personality = personality;
    
    // Apply personality-specific behavior modifiers
    for (const bonusType of personality.preferredBonuses) {
      this.behaviorModifiers.set(`prefer_${bonusType}`, 1.5);
    }
    
    // Adjust evaluation weights based on personality
    this.evaluator.adjustWeightsForPersonality(personality.traits);
    
    // Set strategy preferences
    this.strategyEngine.setPersonalityPreferences(personality);
  }
  
  getPersonalityInfo(): { name: string; description: string; playStyle: string } | null {
    if (!this.personality) return null;
    
    return {
      name: this.personality.name,
      description: this.personality.description,
      playStyle: this.personality.playStyle
    };
  }
  
  // Override bonus evaluation with personality preferences
  protected evaluateBonusWithPersonality(bonusType: BonusType, baseValue: number): number {
    const modifier = this.behaviorModifiers.get(`prefer_${bonusType}`) || 1.0;
    return baseValue * modifier;
  }
}

End of Part 3
This concludes Part 3 of the TetrAtak specification, covering comprehensive user interface design and an advanced bot AI system. Key highlights include:
User Interface:

Complete retro design system with pixel-perfect aesthetics
Responsive layouts for desktop, tablet, and mobile
Comprehensive component library with game-specific elements
Full accessibility support with visual and motor accommodations
Retro animation system with frame-based effects

Bot AI System:

Advanced decision engine with lookahead planning
Sophisticated position evaluation considering all game mechanics
Adaptive strategy system with personality-based behavior
Learning and analytics system for continuous improvement
Distinct bot personalities with unique play styles

The document continues with: