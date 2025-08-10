# TetrAttack Player Guide

Welcome to **TetrAttack** - an advanced multiplayer Tetris variant featuring a sophisticated attack system, AI opponents, and strategic bonus mechanics. This comprehensive guide will help you master the game's unique features and competitive elements.

## Table of Contents

1. [Introduction](#introduction)
2. [What is TetrAttack?](#what-is-tetrattack)
3. [Objective of the Game](#objective-of-the-game)
4. [Game Setup](#game-setup)
5. [The Playfield](#the-playfield)
6. [Tetrimino Types](#tetrimino-types)
7. [Core Game Mechanics](#core-game-mechanics)
8. [Scoring System](#scoring-system)
9. [Level Progression](#level-progression)
10. [Bonus System](#bonus-system)
11. [Attack System](#attack-system)
12. [Game Over Conditions](#game-over-conditions)
13. [Controls](#controls)
14. [AI Bot Players](#ai-bot-players)
15. [Beginner Strategies](#beginner-strategies)
16. [Advanced Tactics](#advanced-tactics)
17. [Tips & Tricks](#tips--tricks)
18. [Glossary of Terms](#glossary-of-terms)
19. [Conclusion](#conclusion)

---

## Introduction

TetrAttack represents a sophisticated evolution of classic Tetris, incorporating competitive multiplayer mechanics, strategic bonus systems, and intelligent AI opponents. Unlike traditional Tetris, TetrAttack emphasizes tactical gameplay where players can directly influence their opponents' grids through strategic attacks while defending against incoming threats.

---

## What is TetrAttack?

TetrAttack is a **multiplayer Tetris variant** that combines the classic block-falling puzzle mechanics with competitive attack-and-defense gameplay. Key differentiators include:

- **Multi-player Support**: 1-2 local human players + AI bot opponents (up to 4 total players)
- **Attack System**: Players can send penalties to opponents by capturing and using bonuses
- **Weight-Based Mechanics**: Blocks have weight properties affecting line clearing difficulty
- **Sophisticated AI**: Advanced bot players with multi-factor evaluation systems
- **Real-Time Competition**: Score-based ranking determines attack targeting

---

## Objective of the Game

### Primary Goals
1. **Survive**: Keep your grid from reaching the top (game over)
2. **Clear Lines**: Remove complete horizontal lines to gain points and bonuses
3. **Attack Opponents**: Use captured bonuses to disrupt other players' grids
4. **Achieve High Scores**: Maximize points through efficient line clearing and level progression

### Victory Conditions
- **Last Player Standing**: Be the final player without a game over
- **Highest Score**: Achieve the highest score when time/rounds expire
- **Strategic Domination**: Effectively use the attack system to eliminate opponents

---

## Game Setup

### Player Configurations
- **Single Player**: 1 human player vs 3 AI bots
- **Two-Player Local**: 2 human players vs 2 AI bots
- **AI Fills Remaining Slots**: Bots automatically fill open player positions

### Starting Conditions
- **Level**: Players begin at Level 2
- **Grid**: Empty 20 rows × 10 columns playfield
- **Shared Queue**: All players receive the same sequence of tetriminos
- **Attack System**: Activated from game start

---

## The Playfield

### Grid Structure
- **Dimensions**: 20 rows (height) × 10 columns (width)
- **Coordinate System**: Top-left origin (0,0), increases right and down
- **Visibility**: Players see their main grid plus smaller opponent grids
- **Status Areas**: Next pieces, held piece, bonus queue, attack queue

### Display Elements

#### Main Grid (Large)
- Your primary playing area
- Full-size blocks and detailed visibility
- Game over detection when blocks reach the top

#### Opponent Grids (Small)
- Smaller representations of other players' grids
- Visual indicators of their current state
- Positioned based on score ranking

#### Information Panels
- **Score Display**: Current score, level, lines cleared, pieces played
- **Next Queue**: Shows upcoming 3 tetriminos
- **Hold Area**: Current held piece (if any)
- **Bonus Queue**: Your captured bonuses (FIFO order)
- **Attack Queue**: Incoming attacks with countdown timers

---

## Tetrimino Types

### Standard Shapes
TetrAttack uses 7 classic tetrimino shapes, each with unique properties:

| Shape | ID | Pattern | Weight | Color | Probability |
|-------|----|---------| -------|-------|-------------|
| **I-Block** | I | `████` | 1 | Medium Grey | High (5x) |
| **O-Block** | O | `██`<br>`██` | 1 | Medium Grey | Low (1x) |
| **T-Block** | T | `_█_`<br>`███` | 1 | Purple | Standard (1x) |
| **S-Block** | S | `_██`<br>`██_` | 1 | Green | Standard (1x) |
| **Z-Block** | Z | `██_`<br>`_██` | 1 | Red | Standard (1x) |
| **J-Block** | J | `█__`<br>`███` | 1 | Blue | Standard (1x) |
| **L-Block** | L | `__█`<br>`███` | 1 | Orange | Standard (1x) |

### Special Tetrimino
| Shape | ID | Pattern | Weight | Color | Probability |
|-------|----|---------| -------|-------|-------------|
| **Plus** | P | `_█_`<br>`███`<br>`_█_` | 2 | Medium Grey | Rare (0.5x) |

The **Plus tetrimino** is special:
- **Higher Weight**: Requires 2 line clears to remove completely
- **Attack Origin**: Can be sent to opponents' hold area via the "P" bonus
- **Strategic Value**: Creates stronger defensive positions but harder to clear

---

## Core Game Mechanics

### Piece Movement and Rotation
- **Horizontal Movement**: Left/right arrow keys or designated controls
- **Rotation**: Clockwise and counter-clockwise rotation
- **Soft Drop**: Accelerated falling with down key/accelerate
- **Hard Drop**: Instant drop to bottom position
- **Auto-Repeat**: Continuous movement when holding direction keys

### Weight System
Unlike classic Tetris, TetrAttack uses a **weight-based line clearing system**:

#### How Weight Works
- **Standard Blocks**: Weight = 1 (clear in 1 line completion)
- **Heavy Blocks**: Weight = 2+ (require multiple line completions)
- **Visual Feedback**: Heavier blocks appear darker
- **Progressive Clearing**: Each line completion reduces weight by 1

#### Weight Effects
1. **Line Clearing**: Heavy blocks remain after first line clear
2. **Visual Appearance**: Blocks darken with increased weight
3. **Strategic Depth**: Creates more complex clearing patterns
4. **Defense Mechanism**: Heavy blocks are harder to remove

### Line Clearing Mechanics
1. **Complete Line**: Fill all 10 columns in a row
2. **Weight Reduction**: Each cell's weight decreases by 1
3. **Block Removal**: Cells with weight ≤ 0 disappear
4. **Gravity Effect**: Remaining blocks fall down
5. **Chain Reactions**: Falling blocks may complete new lines

### Hold System
- **Hold Piece**: Store current piece for later use
- **Swap Mechanism**: Exchange held piece with falling piece
- **One-Time Use**: Each piece can only be held once
- **Strategic Planning**: Essential for advanced play

---

## Scoring System

### Points per Action

#### Tetrimino Placement
- **Base Points**: 1 point × current level per placed tetrimino
- **Example**: Level 5 = 5 points per piece

#### Line Clearing
- **Formula**: 10 × (lines cleared)² × current level
- **Examples**:
  - Single line at Level 3: 10 × 1² × 3 = 30 points
  - Double line at Level 3: 10 × 2² × 3 = 120 points
  - Triple line at Level 3: 10 × 3² × 3 = 270 points
  - Tetris at Level 3: 10 × 4² × 3 = 480 points

#### Scoring Multipliers
- **Multiple Lines**: Exponential bonus for clearing more lines simultaneously
- **Level Multiplier**: All scores increase with player level
- **Efficient Play**: Higher scores from fewer, larger line clears

### Score-Based Ranking
Players are continuously ranked by score, affecting:
- **Attack Targeting**: Determines who you can target
- **Display Position**: Grid positioning based on ranking
- **Competitive Status**: Real-time competitive standings

---

## Level Progression

### Level Advancement
- **Trigger**: Every 10 lines cleared advances one level
- **Speed Increase**: Higher levels = faster falling tetriminos
- **Score Multiplier**: All scoring increases with level
- **Difficulty Scaling**: More challenging as game progresses

### Speed Changes
- **Level 1-5**: Beginner speeds, forgiving timing
- **Level 6-10**: Moderate speeds, requires focus
- **Level 11-15**: Advanced speeds, demands quick decisions
- **Level 16+**: Expert speeds, maximum challenge

### Level Benefits
- **Higher Scoring**: Increased point multipliers
- **Competitive Advantage**: Better scores enable more attacks
- **Skill Recognition**: Level demonstrates player capability

---

## Bonus System

The bonus system is TetrAttack's most unique feature, enabling direct interaction between players through strategic attacks and defenses.

### How to Generate Bonuses
1. **Multi-Line Clears**: Clear 2 or more lines simultaneously
2. **Bonus Placement**: Bonuses appear randomly in filled grid cells
3. **Bonus Count**: (Lines cleared - 1) bonuses generated
   - 2 lines = 1 bonus
   - 3 lines = 2 bonuses
   - 4 lines = 3 bonuses

### How to Capture Bonuses
1. **Line Clearing**: Bonuses are captured when their line is cleared
2. **FIFO Queue**: Bonuses enter your queue in first-in, first-out order
3. **Queue Limit**: Maximum queue size = grid width (10 bonuses)
4. **Queue Display**: Visual representation below your grid

### How to Use Bonuses
1. **Target Selection**: Choose which player to attack
   - **Q key**: Target previous player (by score rank)
   - **S key**: Target yourself (defensive bonus)
   - **D key**: Target next player (by score rank)
2. **Automatic Activation**: Bonus immediately sent to target's attack queue
3. **Queue Management**: Oldest bonus is used first (FIFO)

### Available Bonuses

#### Offensive Bonuses (Red Color Family)

**A - Add Line** 
- **Effect**: Adds one row of blocks to bottom of target grid
- **Pattern**: Random gaps (2 empty cells per line)
- **Strategy**: Basic harassment, accumulates over time
- **Probability**: 30%

**S - Switch Fields**
- **Effect**: Completely swaps grids between attacker and target
- **Strategy**: Ultimate reversal - use when opponent has worse grid
- **Risk**: Your grid condition becomes theirs
- **Probability**: 10%

**P - Plus Tetrimino**
- **Effect**: Replaces target's held piece with heavy Plus tetrimino
- **Weight**: Plus piece has weight 2 (harder to clear)
- **Strategy**: Disrupts opponent's hold strategy
- **Probability**: 10%

#### Defensive/Utility Bonuses (Blue Color Family)

**C - Clear Line**
- **Effect**: Removes bottom row from target grid
- **Strategy**: Defensive - clear your own dangerous bottom rows
- **Usage**: Target yourself with 'S' key
- **Probability**: 20%

**N - Nuke Field**
- **Effect**: Completely clears target grid
- **Strategy**: Ultimate reset - use on yourself when overwhelmed
- **Risk**: Opponent loses all progress if targeted
- **Probability**: 10%

**B - Special Blocks Clear**
- **Effect**: Converts all bonus blocks to standard blocks in target grid
- **Strategy**: Removes bonuses from grid, making clearing easier
- **Utility**: Defensive cleanup
- **Probability**: 30%

**G - Gravity** (Planned)
- **Effect**: Applies gravity to fill holes in target grid
- **Strategy**: Consolidates scattered blocks
- **Current Status**: Implemented in grid mechanics

### Bonus Strategy Tips

#### Offensive Play
- **Timing**: Send attacks when opponents are vulnerable
- **Chain Attacks**: Combine multiple bonuses for maximum impact
- **Target Selection**: Focus on highest-scoring opponents

#### Defensive Play
- **Self-Targeting**: Use C (Clear Line) and N (Nuke) on yourself
- **Queue Management**: Use bonuses before queue fills
- **Emergency Actions**: Save defensive bonuses for critical moments

#### Advanced Tactics
- **Grid Swapping**: Use S bonus strategically when you have worse grid
- **Hold Disruption**: P bonus ruins opponent's hold strategy
- **Accumulation**: Build large bonus queues for sustained attacks

---

## Attack System

### Attack Queue Mechanics

#### Receiving Attacks
1. **Attack Reception**: Bonuses sent by opponents enter your attack queue
2. **Time to Live**: 5-second countdown before activation (300 frames at 60 FPS)
3. **Visual Indicator**: Attack queue displayed on left side of grid
4. **Queue Processing**: Attacks activate automatically when timer expires

#### Attack Queue Display
- **Location**: Vertical column on left side of your grid
- **Order**: Bottom attack activates first (FIFO)
- **Timer Display**: Countdown shows seconds remaining
- **Visual Effects**: Blinking countdown for imminent attacks
- **Capacity**: Limited by grid height (20 attacks maximum)

#### Attack Activation
1. **Automatic Processing**: No player input required
2. **Sequential Execution**: One attack per frame when timer expires
3. **Immediate Effect**: Bonus effect applies to your grid
4. **Queue Advancement**: Remaining attacks move up in queue

### Target Selection Strategy

#### Score-Based Ranking
- **Dynamic Ranking**: Players continuously ranked by current score
- **Circular Targeting**: Rankings wrap around for target selection
- **Strategic Implications**: High scores make you a target

#### Targeting Options
- **Attack Previous**: Target player ranked above you in score
- **Attack Self**: Use bonuses defensively on your own grid
- **Attack Next**: Target player ranked below you in score

### Attack Timing and Strategy

#### Optimal Attack Timing
- **Vulnerable Moments**: When opponent's grid is high
- **Chain Opportunities**: Combine attacks for maximum disruption
- **Defensive Priorities**: Use attacks to defend when overwhelmed

#### Counter-Attack Strategies
- **Bonus Conservation**: Save powerful bonuses for crucial moments
- **Defensive Usage**: Target yourself with beneficial bonuses
- **Timing Disruption**: Send attacks to break opponent's rhythm

---

## Game Over Conditions

### When the Game Ends

#### Individual Game Over
- **Trigger**: When new tetrimino cannot spawn (grid reaches top)
- **Detection**: Automatic when piece placement is impossible
- **Visual Effect**: Blinking "GAME OVER" text in grid center
- **Continued Play**: Other players continue until last survivor

#### Game End Scenarios
1. **Last Player Standing**: Final player without game over wins
2. **All Players Eliminated**: Highest final score wins
3. **Time/Round Limits**: Highest score when time expires (if implemented)

### Common Mistakes Leading to Game Over

#### Grid Management Errors
- **Overbuilding**: Creating unnecessarily high stacks
- **Poor Clearing**: Inefficient line clearing patterns
- **Canyon Creation**: Deep holes that are hard to fill
- **Attack Negligence**: Ignoring incoming attack queue

#### Strategic Mistakes
- **Bonus Mismanagement**: Poor timing of bonus usage
- **Target Selection**: Attacking wrong opponents
- **Defensive Gaps**: Failing to use defensive bonuses
- **Hold Misuse**: Poor hold system strategy

---

## Controls

### Player 1 Controls (Default WASD-style)
- **Move Left**: J key
- **Move Right**: L key
- **Rotate Left**: K key
- **Rotate Right**: I key
- **Soft Drop**: Ctrl key (accelerate falling)
- **Hard Drop**: Space bar (instant drop)
- **Hold**: H key (hold/swap current piece)
- **Attack Previous Player**: Q key
- **Attack Self (Defensive)**: S key
- **Attack Next Player**: D key

### Player 2 Controls (Numpad)
- **Move Left**: Numpad 1
- **Move Right**: Numpad 3
- **Rotate Left**: Numpad 2
- **Rotate Right**: Numpad 5
- **Soft Drop**: Up arrow
- **Hard Drop**: Down arrow
- **Hold**: Right arrow
- **Attack Previous Player**: Numpad 7
- **Attack Self (Defensive)**: Numpad 8
- **Attack Next Player**: Numpad 9

### Gamepad Support (Xbox 360 Controller)
- **Movement**: Left analog stick or D-pad
- **Rotation**: A and B buttons
- **Drop**: Left trigger (LT)
- **Hold**: Right bumper (RB)
- **Attacks**: Left D-pad (left, up, right)

### Control Tips
- **Key Repeat**: Holding direction keys enables continuous movement
- **Timing**: Practice timing for efficient piece placement
- **Muscle Memory**: Consistent practice improves reaction speed
- **Attack Shortcuts**: Learn attack keys for quick bonus deployment

---

## AI Bot Players

### Bot Behavior and Difficulty

#### AI Sophistication
TetrAttack features **advanced AI opponents** with sophisticated decision-making:

- **Multi-Factor Evaluation**: 5 different scoring algorithms
- **Grid Analysis**: Height assessment, hole detection, canyon analysis
- **Strategic Planning**: Considers grid configuration and future moves
- **Adaptive Play**: Responds to changing game conditions

#### AI Evaluation Factors
1. **Line Completion**: Prioritizes clearing multiple lines
2. **Height Management**: Keeps stacks low to avoid game over
3. **Hole Avoidance**: Minimizes creating unreachable empty spaces
4. **Grid Organization**: Prefers organized, clearable patterns
5. **Canyon Detection**: Avoids dangerous deep wells

### Bot Limitations
- **Single Move Lookahead**: Only considers immediate next placement
- **No Hold Strategy**: Does not utilize hold feature strategically
- **No Complex Maneuvers**: Cannot perform advanced placement techniques
- **Deterministic Selection**: Chooses first best move (not random among equals)

### Playing Against Bots

#### Bot Strengths
- **Consistent Performance**: No fatigue or concentration lapses
- **Quick Decisions**: Instant move evaluation and execution
- **Efficient Clearing**: Good at maintaining stable grids
- **Predictable Patterns**: Consistent strategic approach

#### Bot Weaknesses
- **Limited Creativity**: Follows algorithmic patterns
- **No Adaptation**: Cannot learn from human strategies
- **Hold Neglect**: Doesn't utilize hold system effectively
- **Single-Move Thinking**: Cannot plan complex sequences

#### Strategies vs Bots
- **Aggressive Attacks**: Bots struggle with heavy attack loads
- **Hold Advantage**: Use hold system strategically
- **Speed Pressure**: Fast play can overwhelm bot decision-making
- **Pattern Breaking**: Unusual strategies can confuse AI evaluation

---

## Beginner Strategies

### Building Strong Foundations

#### Grid Management Basics
1. **Keep It Low**: Maintain stack height below grid midpoint
2. **Clear Regularly**: Don't let incomplete lines accumulate
3. **Avoid Holes**: Place pieces to prevent unreachable empty spaces
4. **Build Flat**: Prefer relatively even stack heights across columns

#### Line Clearing Priorities
1. **Singles First**: Clear single lines to maintain safety
2. **Look for Doubles**: Two-line clears generate first bonuses
3. **Avoid Triples/Tetrises**: Too risky for beginners
4. **Emergency Clearing**: Clear any lines when grid gets high

### Bonus System Introduction

#### Beginner Bonus Strategy
1. **Generate Bonuses**: Focus on clearing 2 lines simultaneously
2. **Use Quickly**: Don't let bonus queue fill up
3. **Defensive First**: Use C (Clear Line) on yourself when in danger
4. **Simple Attacks**: Send A (Add Line) to opponents regularly

#### Target Selection for Beginners
- **Attack Leaders**: Target highest-scoring opponents
- **Self-Defense**: Use S key to target yourself with helpful bonuses
- **Consistent Pressure**: Regular small attacks are better than rare big ones

### Survival Tactics

#### Emergency Procedures
1. **Clear Immediately**: Any complete line when grid is high
2. **Use Nuke Bonus**: N bonus clears your entire grid (emergency reset)
3. **Hold Useful Pieces**: Keep I-blocks for emergency line clearing
4. **Attack Self**: Use defensive bonuses when overwhelmed

#### Common Beginner Mistakes to Avoid
- **Overbuilding**: Creating unnecessarily high stacks
- **Bonus Hoarding**: Letting bonus queue fill without usage
- **Ignoring Attacks**: Not monitoring incoming attack queue
- **Poor Timing**: Using bonuses at ineffective moments

---

## Advanced Tactics

### Competitive Play Strategies

#### Grid Optimization
1. **Canyon Management**: Create controlled wells for Tetris setups
2. **Stack Balancing**: Maintain strategic height differences
3. **Line Setup**: Prepare multiple clearable lines simultaneously
4. **Piece Sequencing**: Plan several moves ahead using preview

#### Advanced Bonus Strategies

##### Offensive Combinations
- **Attack Chains**: Send multiple bonuses in sequence
- **Timing Attacks**: Coordinate with opponent's vulnerable moments
- **Grid Swapping**: Use S bonus when opponent has terrible grid
- **Hold Disruption**: P bonus ruins opponent's piece strategy

##### Defensive Mastery
- **Emergency Resets**: N bonus for complete grid clearing
- **Selective Clearing**: C bonus for bottom row management
- **Queue Timing**: Process defensive bonuses before critical moments
- **Self-Targeting**: Master using bonuses on yourself strategically

### Multi-Player Dynamics

#### Target Priority Systems
1. **Score Leaders**: Focus attacks on highest scorers
2. **Threat Assessment**: Target players with large bonus queues
3. **Elimination Strategy**: Concentrate on eliminating specific players
4. **Alliance Potential**: Avoid attacking struggling players temporarily

#### Advanced Attack Timing
- **Cascade Attacks**: Send bonuses during opponent's line clearing
- **Rhythm Disruption**: Break opponent's placement patterns
- **Vulnerability Windows**: Attack when opponent's grid is high
- **Resource Denial**: Prevent opponent bonus accumulation

### Expert Techniques

#### T-Spin Preparation (Planned Feature)
- **T-Slot Creation**: Build spaces specifically for T-piece spins
- **Bonus Generation**: T-spins will likely generate extra bonuses
- **Advanced Clearing**: Complex line clearing patterns

#### Hold System Mastery
- **Piece Banking**: Store crucial pieces for optimal moments
- **Sequence Optimization**: Use hold to improve piece order
- **Emergency Reserves**: Keep useful pieces for critical situations
- **Pattern Completion**: Use held pieces to complete complex setups

---

## Tips & Tricks

### Speed vs Accuracy Balance

#### Speed Development
- **Gradual Increase**: Slowly build up placement speed
- **Consistency First**: Accurate placement before speed
- **Pattern Recognition**: Learn common piece combinations
- **Muscle Memory**: Practice control combinations until automatic

#### Accuracy Priorities
- **Hole Prevention**: Accuracy prevents difficult-to-clear gaps
- **Line Setup**: Precise placement enables better line clearing
- **Bonus Optimization**: Accurate play generates more bonuses
- **Survival**: Mistakes become costly at higher levels

### Predicting Opponent Moves

#### Pattern Recognition
- **Bot Behaviors**: AI players follow predictable algorithms
- **Human Patterns**: Players often develop consistent strategies
- **Grid Reading**: Analyze opponent grid states for vulnerability
- **Attack Prediction**: Anticipate when opponents will attack

#### Information Usage
- **Next Piece Preview**: Use preview to plan 2-3 moves ahead
- **Opponent Queues**: Monitor opponent bonus and attack queues
- **Score Tracking**: Understand ranking changes affect targeting
- **Timing Awareness**: Recognize optimal attack/defense moments

### Recovering from Bad Situations

#### Emergency Grid Management
1. **Immediate Clearing**: Clear any complete lines immediately
2. **Height Reduction**: Prioritize lowering highest stacks
3. **Hold Strategy**: Use hold to get better pieces for clearing
4. **Bonus Usage**: Use defensive bonuses aggressively

#### Comeback Strategies
- **Defensive Focus**: Prioritize survival over scoring temporarily
- **Attack Redirection**: Target yourself with beneficial bonuses
- **Risk Management**: Avoid risky plays when already vulnerable
- **Patience**: Wait for better pieces rather than force placement

### Queue Management

#### Bonus Queue Optimization
- **Regular Usage**: Don't let bonus queue reach capacity
- **Strategic Timing**: Save powerful bonuses for crucial moments
- **Queue Awareness**: Monitor queue fullness during intense play
- **Priority System**: Use less important bonuses first

#### Attack Queue Survival
- **Timer Monitoring**: Watch countdown timers on incoming attacks
- **Preparation**: Build defensively when attacks are incoming
- **Clearing Priority**: Focus on line clearing before attacks activate
- **Emergency Responses**: Have defensive bonuses ready

---

## Glossary of Terms

### Core Game Terms

**Tetrimino**: The falling puzzle pieces (I, O, T, S, Z, J, L shapes)
- *Example*: "The I tetrimino is perfect for clearing four lines at once"

**Grid**: The 20×10 playing field where tetriminos are placed
- *Usage*: "Keep your grid height below the danger zone"

**Line Clear**: Removing complete horizontal rows from the grid
- *Types*: Single (1 line), Double (2 lines), Triple (3 lines), Tetris (4 lines)

**Hold**: Storing current tetrimino for later use
- *Strategy*: "Hold the I-piece until you can make a Tetris"

**Weight**: Block property affecting how many line clears are needed for removal
- *Example*: "Plus tetriminos have weight 2, requiring two line clears"

### Bonus System Terms

**Bonus**: Special power-ups captured by clearing lines containing them
- *Generation*: Created when clearing 2+ lines simultaneously

**Bonus Queue**: FIFO queue storing captured bonuses for use
- *Limit*: Maximum 10 bonuses (grid width)

**Attack Queue**: Queue of incoming attacks from opponents with timers
- *Display*: Vertical column on left side of grid

**Time to Live (TTL)**: Countdown timer before attacks activate (5 seconds)
- *Visual*: Blinking countdown numbers

**FIFO**: First In, First Out - order for bonus and attack queue processing
- *Usage*: Oldest items processed first

### Attack System Terms

**Target Selection**: Choosing which player receives your bonus attack
- *Options*: Previous player, self, next player (by score ranking)

**Score Ranking**: Dynamic player ordering by current score
- *Effect*: Determines attack targeting and grid display order

**Self-Target**: Using bonuses defensively on your own grid
- *Key*: 'S' key for defensive bonus usage

**Chain Attack**: Sending multiple bonuses in sequence to same target
- *Strategy*: Overwhelming opponents with sustained pressure

### Strategic Terms

**Canyon**: Deep vertical gap in grid, dangerous but useful for Tetris
- *Risk*: Can lead to game over if too deep
- *Benefit*: Enables 4-line clears

**Stack Height**: How high blocks reach in your grid
- *Danger Zone*: Upper third of grid (rows 1-7)
- *Safety Zone*: Lower two-thirds (rows 8-20)

**Grid Swap**: Complete exchange of playing fields between players
- *Bonus*: 'S' bonus effect
- *Strategy*: Use when opponent has worse grid

**Hold Strategy**: Tactical use of hold system for optimal piece placement
- *Advanced*: Planning multiple moves using held piece

**Vulnerability Window**: Moments when opponents are susceptible to attacks
- *Examples*: High grid, clearing lines, receiving multiple attacks

### Technical Terms

**Simulation Mode**: Internal mode preventing event generation during AI evaluation
- *Purpose*: Allows bots to test moves without affecting game state

**Event Bus**: Communication system enabling decoupled component interaction
- *Events*: Line clearing, tetrimino placement, bonus generation, attacks

**Instance Mode**: p5.js rendering approach for better code organization
- *Benefit*: Multiple game instances, cleaner architecture

**Path Aliases**: TypeScript configuration enabling clean import statements
- *Usage*: `import { Grid } from 'src/grid'` instead of relative paths

---

## Conclusion

### Mastery Path: From Beginner to Pro

#### Stage 1: Foundation (Beginner)
**Goals**: Survive consistently, understand basic mechanics
- Master basic controls and piece placement
- Learn to clear lines regularly and avoid game over
- Understand bonus generation through 2-line clears
- Practice defensive bonus usage (targeting self)
- **Milestone**: Survive 10+ minutes against AI opponents

#### Stage 2: Strategy (Intermediate) 
**Goals**: Develop offensive capabilities, improve efficiency
- Master bonus system and attack strategies
- Learn target selection and timing
- Develop grid management techniques
- Understand opponent pattern recognition
- **Milestone**: Consistently win against multiple AI opponents

#### Stage 3: Competition (Advanced)
**Goals**: Excel in multi-player scenarios, develop signature strategies
- Master advanced bonus combinations
- Develop sophisticated attack/defense timing
- Excel at grid optimization and risk management
- Create personal strategic approaches
- **Milestone**: Win consistently in competitive scenarios

#### Stage 4: Mastery (Expert)
**Goals**: Perfect execution, innovative strategies
- Achieve optimal speed/accuracy balance  
- Develop counter-strategies for all opponent types
- Master emergency recovery techniques
- Pioneer new strategic approaches
- **Milestone**: Dominant performance across all game modes

### Encouragement for Practice

TetrAttack rewards **strategic thinking**, **pattern recognition**, and **adaptive gameplay**. The game's depth comes from the interplay between:

- **Individual Skill**: Efficient tetrimino placement and line clearing
- **Tactical Awareness**: Bonus system mastery and timing
- **Strategic Planning**: Multi-move sequences and opponent analysis
- **Competitive Instinct**: Attack/defense balance and target selection

#### Practice Recommendations

**Daily Training**:
- 15-20 minutes of single-player practice
- Focus on different aspects each session (speed, accuracy, strategy)
- Experiment with various bonus combinations
- Challenge yourself with higher difficulty AI

**Skill Development**:
- **Week 1-2**: Master basic controls and survival
- **Week 3-4**: Learn bonus system and basic attacks
- **Week 5-6**: Develop advanced strategies and timing
- **Week 7+**: Refine competitive play and personal style

**Mindset for Improvement**:
- **Analyze Mistakes**: Learn from each game over
- **Study Patterns**: Observe successful strategies
- **Experiment Freely**: Try unconventional approaches
- **Stay Patient**: Mastery takes time and consistent practice

TetrAttack offers unlimited depth for strategic exploration. Whether you prefer aggressive offense, defensive mastery, or balanced play, the game provides tools to develop your unique competitive style. 

**Remember**: Every expert was once a beginner. Focus on gradual improvement, enjoy the learning process, and embrace the challenge of mastering this sophisticated puzzle-strategy hybrid.

*Good luck, and may your grids stay clear and your bonuses strike true!*

---

*This guide covers TetrAttack as implemented in the current version. Some features mentioned as "planned" may be added in future updates. Check the game's documentation for the latest feature availability.*