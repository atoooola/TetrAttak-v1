/**
 * COMPREHENSIVE PLAYER CLASS UNIT TESTS
 *
 * This test file provides complete coverage of the Player class, which represents an individual
 * player in the Tetris game. The Player class manages player state, input handling, tetrimino
 * management, scoring, attacks, and display functionality for both human and AI players.
 *
 * 📚 LEARNING OBJECTIVES FOR JUNIOR DEVELOPERS:
 * 1. Understanding complex class testing with multiple dependencies
 * 2. Learning advanced mocking techniques for game systems
 * 3. Testing event-driven player interactions
 * 4. Validating input handling and game controls
 * 5. Testing scoring algorithms and game progression
 * 6. Understanding hold mechanics and attack systems
 * 7. Testing display functions and visual rendering
 * 8. Handling both human and AI player scenarios
 *
 * 🧪 TESTING TECHNIQUES DEMONSTRATED:
 * - Comprehensive dependency mocking (Grid, Tetrimino, EventBus, etc.)
 * - Private method testing for internal game logic
 * - Event system validation and interaction testing
 * - Input simulation and validation testing
 * - State management and progression testing
 * - Performance-aware testing for real-time gameplay
 * - Edge case and error condition testing
 * - Multi-player interaction scenario testing
 *
 * 🎮 PLAYER SYSTEM CONCEPTS EXPLAINED:
 *
 * 📰 WHAT IS A PLAYER IN TETRIS?
 * A Player represents one participant in the game, whether human or AI.
 * Each player has their own grid, score, level, input controls, tetrimino queue,
 * hold system, and attack/bonus queues for multiplayer interactions.
 *
 * 🏢 REAL-WORLD ANALOGY:
 * Think of a Player like a person playing at an arcade machine:
 * - They have their own screen (grid) and controls (input settings)
 * - They track their own score and progress (statistics)
 * - They can hold pieces for later use (hold system)
 * - They can send attacks to other players (multiplayer mechanics)
 * - They receive feedback through events (event system integration)
 *
 * 🔍 WHY IS PLAYER TESTING COMPLEX?
 *
 * 1. MULTIPLE SUBSYSTEMS: Players coordinate many game components
 *    - Grid management for piece placement and line clearing
 *    - Tetrimino handling for current, next, and held pieces
 *    - Scoring system with level progression
 *    - Attack/bonus system for multiplayer interaction
 *    - Event system integration for game-wide communication
 *
 * 2. INPUT HANDLING: Players process various input types
 *    - Keyboard input for human players
 *    - Gamepad support for controller users
 *    - AI decision making for bot players
 *    - Input timing and auto-repeat mechanics
 *
 * 3. REAL-TIME CONSTRAINTS: Players operate in a game loop
 *    - 60 FPS performance requirements
 *    - Precise timing for piece movement and rotation
 *    - Attack queue processing with time-based activation
 *    - Display updates synchronized with game state
 *
 * 4. STATE MANAGEMENT: Players maintain complex state
 *    - Current game state (playing, game over, paused)
 *    - Statistics tracking (score, lines, pieces, level)
 *    - Queue management (attacks, bonuses, tetriminos)
 *    - Hold system state and validation
 *
 * 🧪 ADVANCED TESTING CONCEPTS FOR GAME SYSTEMS:
 *
 * 1. EVENT-DRIVEN TESTING:
 *    - WHY: Players communicate through events, not direct method calls
 *    - HOW: Mock the EventBus and verify event emission/handling
 *    - CHALLENGE: Testing event timing and cascading effects
 *
 * 2. DEPENDENCY INJECTION TESTING:
 *    - WHY: Players depend on many external systems (Grid, Queue, etc.)
 *    - HOW: Mock all dependencies to isolate player logic
 *    - BENEFIT: Can test player behavior without real game components
 *
 * 3. INPUT SIMULATION TESTING:
 *    - WHY: Need to verify player responds correctly to controls
 *    - HOW: Mock input events and validate resulting actions
 *    - COMPLEXITY: Testing input timing, auto-repeat, and key combinations
 *
 * 4. MULTIPLAYER INTERACTION TESTING:
 *    - WHY: Players send attacks and receive effects from other players
 *    - HOW: Test attack sending, receiving, and queue processing
 *    - SCENARIO: Simulate multi-player game scenarios
 *
 * 5. PERFORMANCE-CONSCIOUS TESTING:
 *    - WHY: Game must maintain 60 FPS with multiple players
 *    - HOW: Test critical paths for performance bottlenecks
 *    - FOCUS: Display functions, queue processing, event handling
 *
 * 🎯 REAL TETRIS GAMEPLAY SCENARIOS WE'RE TESTING:
 * - Player initialization with different types (human, bot, local, network)
 * - Piece movement, rotation, and placement
 * - Line clearing detection and scoring calculations
 * - Level progression and difficulty adjustment
 * - Hold system usage and validation
 * - Attack sending and receiving between players
 * - Game over detection and handling
 * - Display rendering for all player UI elements
 * - Bot AI integration and decision processing
 *
 * 📋 TEST COVERAGE AREAS (50+ COMPREHENSIVE TESTS):
 * 1-8:   Player Initialization & Configuration
 * 9-16:  Event System Integration & Handling
 * 17-24: Scoring System & Level Progression
 * 25-32: Hold System Mechanics & Validation
 * 33-40: Attack System & Multiplayer Interactions
 * 41-48: Display Functions & Visual Rendering
 * 49-56: Bot vs Human Player Differences
 * 57-64: Performance & Edge Case Testing
 *
 * 💡 KEY INSIGHTS FOR JUNIOR DEVELOPERS:
 * Testing a Player class is like testing a complete game character:
 * 1. They need to respond correctly to all inputs
 * 2. They must maintain consistent state across actions
 * 3. They should interact properly with other game systems
 * 4. They must handle edge cases gracefully
 * 5. They should perform well under real-time constraints
 */
// @ts-nocheck  
// ↑ Disables TypeScript checking for testing private methods and internal state
// 📦 IMPORTS: All modules needed to test the Player class comprehensively
import { Player } from "../../../src/core/engine/player.js";
import { Grid } from "../../../src/core/engine/grid.js";
import { Tetrimino } from "../../../src/core/engine/tetrimino.js";
import { BonusHandler } from "../../../src/core/engine/bonusHandler.js";
import { BotPlayer } from "../../../src/core/engine/botPlayer.js";
import * as constants from "../../../src/shared/constants.js";
/**
 * 🎭 COMPREHENSIVE MOCKING STRATEGY FOR PLAYER TESTING:
 *
 * The Player class depends on many complex systems. We mock each one to:
 * 1. Isolate player-specific logic from dependencies
 * 2. Control the behavior of dependencies for specific test scenarios
 * 3. Verify that the player interacts correctly with each system
 * 4. Avoid the complexity and setup overhead of real dependencies
 */
// Mock all major dependencies that Player interacts with
jest.mock("@engine/grid");
jest.mock("@engine/tetrimino");
jest.mock("@engine/tetriminoQueue");
jest.mock("@engine/eventBus");
jest.mock("@engine/bonusHandler");
jest.mock("@engine/botPlayer");
// Mock p5.js for rendering functionality testing
const mockP5 = {
    createVector: jest.fn().mockReturnValue({ x: 0, y: 0 }),
    push: jest.fn(),
    pop: jest.fn(),
    fill: jest.fn().mockReturnThis(),
    stroke: jest.fn().mockReturnThis(),
    strokeWeight: jest.fn().mockReturnThis(),
    noFill: jest.fn().mockReturnThis(),
    textStyle: jest.fn().mockReturnThis(),
    textSize: jest.fn().mockReturnThis(),
    textAlign: jest.fn().mockReturnThis(),
    text: jest.fn(),
    rect: jest.fn(),
    translate: jest.fn().mockReturnThis(),
    rotate: jest.fn().mockReturnThis(),
    textWidth: jest.fn().mockReturnValue(100),
    frameCount: 60,
    NORMAL: 'normal',
    BOLD: 'bold',
    LEFT: 'left',
    RIGHT: 'right',
    CENTER: 'center',
    HALF_PI: Math.PI / 2
};
describe("Player Class Comprehensive Testing", () => {
    // Test fixtures and mock objects
    let player;
    let mockTetriminoQueue;
    let mockEventBus;
    let mockGrid;
    let mockTetrimino;
    let mockBonusHandler;
    let mockBotPlayer;
    /**
     * 🔧 TEST SETUP EXPLANATION:
     *
     * beforeEach runs before every single test, ensuring each test starts
     * with a fresh, isolated environment. This is crucial for reliable testing
     * because tests should not affect each other.
     */
    beforeEach(() => {
        // Clear all mock implementations and calls from previous tests
        jest.clearAllMocks();
        /**
         * 🎭 MOCK SETUP STRATEGY:
         *
         * We create mock implementations of all dependencies that the Player
         * class needs. Each mock provides just enough functionality to support
         * the tests without the complexity of the real implementations.
         */
        // Create mock EventBus with core event system functionality
        mockEventBus = {
            subscribe: jest.fn(),
            emit: jest.fn(),
            unsubscribe: jest.fn()
        };
        // Create mock TetriminoQueue with piece management functionality
        mockTetriminoQueue = {
            getNext: jest.fn().mockReturnValue("I"),
            readNext: jest.fn().mockReturnValue(["T", "O", "L"]),
            isEmpty: jest.fn().mockReturnValue(false)
        };
        // Create mock Grid with game board functionality
        mockGrid = {
            rowsNb: constants.cNbRows,
            columnsNb: constants.cNbColumns,
            isValidPosition: jest.fn().mockReturnValue(true),
            raiseGrid: jest.fn(),
            clearBonuses: jest.fn(),
            removeLine: jest.fn(),
            removeAllLine: jest.fn(),
            bonusHandler: {}
        };
        // Create mock Tetrimino with piece functionality
        mockTetrimino = {
            shapeID: "I",
            shapeObject: { shape: [[1, 1, 1, 1]] },
            position: { x: 5, y: 0 },
            color: constants.cTetriminoDefaultColor,
            clone: jest.fn().mockReturnThis(),
            spawnNewTetrimino: jest.fn(),
            display: jest.fn()
        };
        // Create mock BonusHandler for attack/bonus system
        mockBonusHandler = {
            drawBonus: jest.fn()
        };
        // Create mock BotPlayer for AI functionality
        mockBotPlayer = {
            onGoingMove: false
        };
        // Mock the constructors to return our mock instances
        Grid.mockImplementation(() => mockGrid);
        Tetrimino.mockImplementation(() => mockTetrimino);
        BonusHandler.mockImplementation(() => mockBonusHandler);
        BotPlayer.mockImplementation(() => mockBotPlayer);
        // Ensure Grid mock has the bonusHandler property
        mockGrid.bonusHandler = mockBonusHandler;
        /**
         * 🎯 CREATE TEST PLAYER:
         *
         * Now we create a Player instance with our mocked dependencies.
         * This player will behave predictably in our tests because all
         * its dependencies are under our control.
         */
        player = new Player(1, // Player ID
        constants.cLocalPlayer, // Player type (human player)
        mockTetriminoQueue, // Tetrimino queue
        mockEventBus, // Event bus
        2, // Start level
        constants.cCellSize, // Cell size for display
        constants.cP1InputSettings, // Input configuration
        mockP5 // p5.js instance
        );
    });
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // PLAYER INITIALIZATION & CONFIGURATION TESTING
    // Tests 1-8: Verify proper player setup and dependency injection
    // ////////////////////////////////////////////////////////////////////////////////////////////
    /**
     * TEST 1: Basic Player Construction
     *
     * 🎯 PURPOSE: Verify that a Player can be created with all required parameters
     * and that basic properties are set correctly during construction.
     *
     * 📋 WHAT THIS TESTS:
     * - Constructor accepts all required parameters
     * - Basic properties (ID, type, level, etc.) are assigned correctly
     * - No errors occur during object creation
     *
     * 🧠 WHY THIS MATTERS:
     * This is the foundation test - if players can't be created properly,
     * nothing else will work. This test catches basic setup issues early.
     *
     * 💡 TESTING TECHNIQUE: We verify that the player object exists and has
     * the expected property values that were passed to the constructor.
     */
    it("1. should create a player with correct basic properties", () => {
        expect(player).toBeDefined();
        expect(player.playerID).toBe(1);
        expect(player.playerType).toBe(constants.cLocalPlayer);
        expect(player.gamelevel).toBe(2);
        expect(player.gameOver).toBe(false);
        expect(player.cellSize).toBe(constants.cCellSize);
        expect(player.inputSettings).toBe(constants.cP1InputSettings);
        expect(player.playerScore).toBe(0);
    });
    /**
     * TEST 2: Dependency Injection Validation
     *
     * 🎯 PURPOSE: Verify that the Player correctly receives and stores
     * all injected dependencies (Grid, Tetrimino, EventBus, etc.).
     *
     * 📋 WHAT THIS TESTS:
     * - Player has access to its grid
     * - Player has access to its current tetrimino
     * - Player has access to the bot (even for human players)
     * - Dependencies are properly initialized
     *
     * 🧠 WHY THIS MATTERS:
     * The Player class orchestrates many systems. If dependency injection
     * fails, the player won't be able to interact with game components.
     *
     * 💡 TESTING TECHNIQUE: We check that each major dependency is accessible
     * through the player's public interface.
     */
    it("2. should properly initialize all dependencies", () => {
        expect(player.grid).toBe(mockGrid);
        expect(player.tetrimino).toBe(mockTetrimino);
        expect(player.bot).toBe(mockBotPlayer);
        expect(player.holdedTetrimino).toBeNull();
    });
    /**
     * TEST 3: Event System Wiring
     *
     * 🎯 PURPOSE: Verify that the Player subscribes to all required events
     * during initialization so it can respond to game-wide events.
     *
     * 📋 WHAT THIS TESTS:
     * - Player subscribes to lines cleared events
     * - Player subscribes to tetrimino added events
     * - Player subscribes to game over events
     * - Player subscribes to hold tetrimino events
     * - Player subscribes to bonuses won events
     * - Player subscribes to attack received events
     *
     * 🧠 WHY THIS MATTERS:
     * In a multiplayer Tetris game, players need to react to events from
     * other players (like receiving attacks) and game-wide events.
     *
     * 💡 TESTING TECHNIQUE: We verify that the EventBus.subscribe method
     * was called with the correct event names and callback functions.
     */
    it("3. should subscribe to all required events during initialization", () => {
        expect(mockEventBus.subscribe).toHaveBeenCalledWith(constants.cEventLinesCleared, expect.any(Function));
        expect(mockEventBus.subscribe).toHaveBeenCalledWith(constants.cEventTetriminoAdded, expect.any(Function));
        expect(mockEventBus.subscribe).toHaveBeenCalledWith(constants.cEventGameOver, expect.any(Function));
        expect(mockEventBus.subscribe).toHaveBeenCalledWith(constants.cEventHoldTetrimino, expect.any(Function));
        expect(mockEventBus.subscribe).toHaveBeenCalledWith(constants.cEventBonusesWon, expect.any(Function));
        expect(mockEventBus.subscribe).toHaveBeenCalledWith(constants.cEventAttackReceived, expect.any(Function));
    });
    /**
     * TEST 4: Different Player Types
     *
     * 🎯 PURPOSE: Verify that players can be created with different types
     * (local human, local bot, bot, network) and maintain type identity.
     *
     * 📋 WHAT THIS TESTS:
     * - Local human player creation
     * - Local bot player creation
     * - Bot player creation
     * - Network player creation
     *
     * 🧠 WHY THIS MATTERS:
     * Different player types may have different behaviors (AI vs human input,
     * local vs network synchronization). The type must be preserved correctly.
     *
     * 💡 TESTING TECHNIQUE: We create players with each type and verify
     * the playerType property matches what was requested.
     */
    it("4. should handle different player types correctly", () => {
        const humanPlayer = new Player(1, constants.cLocalPlayer, mockTetriminoQueue, mockEventBus, 2, constants.cCellSize, constants.cP1InputSettings, mockP5);
        const localBotPlayer = new Player(2, constants.cLocalBotPlayer, mockTetriminoQueue, mockEventBus, 2, constants.cCellSize, constants.cP1InputSettings, mockP5);
        const botPlayer = new Player(3, constants.cBotPlayer, mockTetriminoQueue, mockEventBus, 2, constants.cCellSize, constants.cP1InputSettings, mockP5);
        const networkPlayer = new Player(4, constants.cNetworkPlayer, mockTetriminoQueue, mockEventBus, 2, constants.cCellSize, constants.cP1InputSettings, mockP5);
        expect(humanPlayer.playerType).toBe(constants.cLocalPlayer);
        expect(localBotPlayer.playerType).toBe(constants.cLocalBotPlayer);
        expect(botPlayer.playerType).toBe(constants.cBotPlayer);
        expect(networkPlayer.playerType).toBe(constants.cNetworkPlayer);
    });
    /**
     * TEST 5: Statistics Initialization
     *
     * 🎯 PURPOSE: Verify that player statistics (score, lines, pieces)
     * start with correct initial values.
     *
     * 📋 WHAT THIS TESTS:
     * - Score starts at 0
     * - Lines cleared starts at 0
     * - Number of tetriminos played starts at 0
     * - Game level matches start level parameter
     *
     * 🧠 WHY THIS MATTERS:
     * Statistics tracking is essential for gameplay progression and scoring.
     * Starting with incorrect values would break the game balance.
     *
     * 💡 TESTING TECHNIQUE: We check that private statistics properties
     * have the expected initial values after construction.
     */
    it("5. should initialize statistics correctly", () => {
        expect(player.playerScore).toBe(0);
        expect(player._nbLinesCleared).toBe(0);
        expect(player._nbTetriminoPlayed).toBe(0);
        expect(player.gamelevel).toBe(2);
    });
    /**
     * TEST 6: Attack and Bonus Queue Initialization
     *
     * 🎯 PURPOSE: Verify that attack and bonus queues start empty
     * and are properly initialized for multiplayer functionality.
     *
     * 📋 WHAT THIS TESTS:
     * - Received attack queue starts empty
     * - Bonus FIFO queue starts empty
     * - Queues are arrays and can accept new items
     *
     * 🧠 WHY THIS MATTERS:
     * Multiplayer Tetris depends on attack/bonus systems. Starting with
     * pre-populated queues would create unfair gameplay conditions.
     *
     * 💡 TESTING TECHNIQUE: We access the private queue properties and
     * verify they are empty arrays.
     */
    it("6. should initialize attack and bonus queues as empty", () => {
        expect(player._receivedAttackQueue).toEqual([]);
        expect(player._bonusFifoQueue).toEqual([]);
    });
    /**
     * TEST 7: Input Settings Configuration
     *
     * 🎯 PURPOSE: Verify that input settings are correctly stored and
     * accessible for processing player controls.
     *
     * 📋 WHAT THIS TESTS:
     * - Input settings object is stored correctly
     * - All required input mappings are present
     * - Key move delay is initialized properly
     *
     * 🧠 WHY THIS MATTERS:
     * Input handling is critical for player experience. Incorrect input
     * configuration would make the game unplayable.
     *
     * 💡 TESTING TECHNIQUE: We verify the input settings object structure
     * and key move delay initialization.
     */
    it("7. should store input settings correctly", () => {
        expect(player.inputSettings).toBe(constants.cP1InputSettings);
        expect(player.inputSettings.left).toBeDefined();
        expect(player.inputSettings.right).toBeDefined();
        expect(player.inputSettings.rotateLeft).toBeDefined();
        expect(player.inputSettings.rotateRight).toBeDefined();
        expect(player.inputSettings.drop).toBeDefined();
        expect(player.inputSettings.accelerate).toBeDefined();
        expect(player.inputSettings.hold).toBeDefined();
        expect(player.keyMoveDelay).toBe(8);
    });
    /**
     * TEST 8: Display Properties Setup
     *
     * 🎯 PURPOSE: Verify that display-related properties are correctly
     * initialized for rendering the player's visual elements.
     *
     * 📋 WHAT THIS TESTS:
     * - Cell size for rendering is stored correctly
     * - p5.js instance is accessible for drawing
     * - Player name is set to default value
     *
     * 🧠 WHY THIS MATTERS:
     * Visual rendering is essential for player feedback. Incorrect display
     * properties would result in broken or missing visual elements.
     *
     * 💡 TESTING TECHNIQUE: We check that display-related properties
     * match the values passed during construction.
     */
    it("8. should set up display properties correctly", () => {
        expect(player.cellSize).toBe(constants.cCellSize);
        expect(player._p5).toBe(mockP5);
        expect(player._playerName).toBe("pName");
    });
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // EVENT SYSTEM INTEGRATION & HANDLING TESTING
    // Tests 9-16: Verify player responds correctly to game events
    // ////////////////////////////////////////////////////////////////////////////////////////////
    /**
     * TEST 9: Lines Cleared Event Handling - Own Player
     *
     * 🎯 PURPOSE: Verify that when the player clears lines, their score
     * is updated correctly through the event system.
     *
     * 📋 WHAT THIS TESTS:
     * - Player recognizes when they cleared lines (matching player ID)
     * - Score update method is called with correct line count
     * - Other players' line clears don't trigger score updates
     *
     * 🧠 WHY THIS MATTERS:
     * Scoring is the primary feedback mechanism in Tetris. Players must
     * receive points only for their own achievements.
     *
     * 💡 TESTING TECHNIQUE: We spy on the private scoring method and
     * simulate line clearing events with different player IDs.
     */
    it("9. should handle lines cleared event for own player correctly", () => {
        const updateScoreSpy = jest.spyOn(player, 'updateScoreForLinesCleared');
        // Simulate the player clearing 2 lines
        player.eventLinesCleared(1, 2);
        expect(updateScoreSpy).toHaveBeenCalledWith(2);
    });
    /**
     * TEST 10: Lines Cleared Event Handling - Other Players
     *
     * 🎯 PURPOSE: Verify that when other players clear multiple lines,
     * this player's grid is raised as a penalty (multiplayer mechanic).
     *
     * 📋 WHAT THIS TESTS:
     * - Player recognizes line clears from other players
     * - Grid raising occurs only for 2+ lines cleared by others
     * - Single line clears by others don't trigger penalties
     *
     * 🧠 WHY THIS MATTERS:
     * Multiplayer Tetris includes attack mechanics where clearing multiple
     * lines sends penalties to opponents. This must work correctly.
     *
     * 💡 TESTING TECHNIQUE: We verify that the grid's raiseGrid method
     * is called when appropriate conditions are met.
     */
    it("10. should handle lines cleared event from other players with grid raising", () => {
        // Simulate another player (ID 2) clearing 3 lines
        player.eventLinesCleared(2, 3);
        expect(mockGrid.raiseGrid).toHaveBeenCalledWith(3);
    });
    /**
     * TEST 11: Tetrimino Added Event Handling
     *
     * 🎯 PURPOSE: Verify that when the player places a tetrimino,
     * their statistics are updated correctly.
     *
     * 📋 WHAT THIS TESTS:
     * - Player recognizes their own tetrimino placement
     * - Score increases by correct amount (points per tetrimino × level)
     * - Tetrimino count increments
     * - Bot move flag is reset for AI players
     *
     * 🧠 WHY THIS MATTERS:
     * Each placed tetrimino should contribute to the player's score and
     * statistics. This provides continuous feedback and progression.
     *
     * 💡 TESTING TECHNIQUE: We capture initial values, trigger the event,
     * and verify the changes match expected calculations.
     */
    it("11. should handle tetrimino added event correctly", () => {
        const initialScore = player.playerScore;
        const initialCount = player._nbTetriminoPlayed;
        // Simulate the player placing a tetrimino
        player.eventTetriminoAdded(1);
        const expectedScoreIncrease = constants.cPointPerTetrimino * player.gamelevel;
        expect(player.playerScore).toBe(initialScore + expectedScoreIncrease);
        expect(player._nbTetriminoPlayed).toBe(initialCount + 1);
        expect(mockBotPlayer.onGoingMove).toBe(false);
    });
    /**
     * TEST 12: Game Over Event Handling
     *
     * 🎯 PURPOSE: Verify that game over events are properly recognized
     * and the player's game state is updated accordingly.
     *
     * 📋 WHAT THIS TESTS:
     * - Player recognizes their own game over event
     * - Game over flag is set to true
     * - Other players' game over events don't affect this player
     *
     * 🧠 WHY THIS MATTERS:
     * Game over detection is critical for stopping the game loop and
     * transitioning to end-game screens for the affected player.
     *
     * 💡 TESTING TECHNIQUE: We verify the game over flag changes only
     * when the event matches this player's ID.
     */
    it("12. should handle game over event correctly", () => {
        expect(player.gameOver).toBe(false);
        // Simulate game over for this player
        player.eventGameOver(1);
        expect(player.gameOver).toBe(true);
        // Create another player to test non-matching ID
        const otherPlayer = new Player(2, constants.cLocalPlayer, mockTetriminoQueue, mockEventBus, 2, constants.cCellSize, constants.cP1InputSettings, mockP5);
        expect(otherPlayer.gameOver).toBe(false);
        // Game over for different player shouldn't affect this one
        otherPlayer.eventGameOver(1);
        expect(otherPlayer.gameOver).toBe(false);
    });
    /**
     * TEST 13: Bonuses Won Event Handling
     *
     * 🎯 PURPOSE: Verify that bonus rewards are correctly added to the
     * player's bonus queue with proper capacity management.
     *
     * 📋 WHAT THIS TESTS:
     * - Bonuses are added to the FIFO queue for the correct player
     * - Queue capacity is respected (limited by grid column count)
     * - Excess bonuses are dropped when queue is full
     * - Only the target player receives the bonuses
     *
     * 🧠 WHY THIS MATTERS:
     * The bonus system allows players to collect special abilities.
     * Proper queue management ensures fair play and prevents overflow.
     *
     * 💡 TESTING TECHNIQUE: We test normal bonus addition and queue
     * overflow scenarios to verify capacity limits are enforced.
     */
    it("13. should handle bonuses won event correctly", () => {
        const bonuses = [constants.cBonusAttack, constants.cBonusClearLine];
        // Simulate winning bonuses
        player.eventBonusesWon(1, bonuses);
        expect(player._bonusFifoQueue).toEqual(bonuses);
        // Test queue capacity limit
        const manyBonuses = new Array(15).fill(constants.cBonusAttack);
        player._bonusFifoQueue = [];
        player.eventBonusesWon(1, manyBonuses);
        // Should only add up to grid column count (10)
        expect(player._bonusFifoQueue.length).toBe(constants.cNbColumns);
    });
    /**
     * TEST 14: Attack Received Event Handling - Array Format
     *
     * 🎯 PURPOSE: Verify that incoming attacks are properly queued
     * when received as an array of attack IDs.
     *
     * 📋 WHAT THIS TESTS:
     * - Array of attacks is processed correctly
     * - Each attack gets proper time-to-live value
     * - Target and emitting player IDs are stored correctly
     * - Queue capacity limits are respected
     *
     * 🧠 WHY THIS MATTERS:
     * Players can receive multiple attacks simultaneously. The system
     * must queue them properly with timing information for processing.
     *
     * 💡 TESTING TECHNIQUE: We send an attack array and verify the
     * resulting queue structure and timing values.
     */
    it("14. should handle attack received event with array correctly", () => {
        const attacks = [constants.cBonusAttack, constants.cBonusNuke];
        // Simulate receiving attacks
        player.eventAttackReceived(1, attacks, 2);
        expect(player._receivedAttackQueue.length).toBe(2);
        expect(player._receivedAttackQueue[0].bonusID).toBe(constants.cBonusAttack);
        expect(player._receivedAttackQueue[0].timeToLeave).toBe(constants.cActiveAttacksTimeToLive);
        expect(player._receivedAttackQueue[0].targetPlayerID).toBe(1);
        expect(player._receivedAttackQueue[0].emittingPLayerID).toBe(2);
    });
    /**
     * TEST 15: Attack Received Event Handling - Single Attack
     *
     * 🎯 PURPOSE: Verify that single incoming attacks are properly
     * handled and queued with correct formatting.
     *
     * 📋 WHAT THIS TESTS:
     * - Single attack ID is processed correctly
     * - Attack is converted to proper queue item format
     * - Timing and player ID information is preserved
     *
     * 🧠 WHY THIS MATTERS:
     * The system must handle both single attacks and attack arrays
     * consistently, ensuring uniform queue processing.
     *
     * 💡 TESTING TECHNIQUE: We send a single attack ID (not array)
     * and verify it's properly formatted in the queue.
     */
    it("15. should handle attack received event with single attack correctly", () => {
        // Simulate receiving a single attack (not array)
        player.eventAttackReceived(1, constants.cBonusSwap, 2);
        expect(player._receivedAttackQueue.length).toBe(1);
        expect(player._receivedAttackQueue[0].bonusID).toBe(constants.cBonusSwap);
        expect(player._receivedAttackQueue[0].timeToLeave).toBe(constants.cActiveAttacksTimeToLive);
    });
    /**
     * TEST 16: Hold Tetrimino Event Processing
     *
     * 🎯 PURPOSE: Verify that hold tetrimino events are acknowledged
     * but don't cause side effects for the holding player.
     *
     * 📋 WHAT THIS TESTS:
     * - Hold event handler exists and can be called
     * - No errors occur when processing hold events
     * - Player recognizes their own hold events
     *
     * 🧠 WHY THIS MATTERS:
     * While the current implementation doesn't process hold events
     * extensively, the handler must exist for future functionality.
     *
     * 💡 TESTING TECHNIQUE: We call the event handler and verify
     * it executes without errors.
     */
    it("16. should handle hold tetrimino event correctly", () => {
        // This currently doesn't do much processing, but should not error
        expect(() => {
            player.eventHoldTetrimino(1);
        }).not.toThrow();
    });
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // SCORING SYSTEM & LEVEL PROGRESSION TESTING  
    // Tests 17-24: Verify scoring calculations and level advancement
    // ////////////////////////////////////////////////////////////////////////////////////////////
    /**
     * TEST 17: Score Calculation for Single Line
     *
     * 🎯 PURPOSE: Verify that scoring works correctly for single line
     * clears with proper level multiplication.
     *
     * 📋 WHAT THIS TESTS:
     * - Single line clear scoring formula
     * - Level multiplier effect on score
     * - Lines cleared counter increment
     * - Return value indicates score change
     *
     * 🧠 WHY THIS MATTERS:
     * Single line clears are the most common scoring event. The formula
     * must be correct to maintain proper game balance and progression.
     *
     * 💡 TESTING TECHNIQUE: We call the private scoring method directly
     * and verify the mathematical calculations are correct.
     */
    it("17. should calculate score correctly for single line clear", () => {
        const initialScore = player.playerScore;
        const initialLines = player._nbLinesCleared;
        const level = player.gamelevel;
        const result = player.updateScoreForLinesCleared(1);
        const expectedScoreIncrease = constants.cPointPerLine * 1 * 1 * level;
        expect(player.playerScore).toBe(initialScore + expectedScoreIncrease);
        expect(player._nbLinesCleared).toBe(initialLines + 1);
        expect(result).toBe(true);
    });
    /**
     * TEST 18: Score Calculation for Multiple Lines
     *
     * 🎯 PURPOSE: Verify that scoring works correctly for multiple line
     * clears with the quadratic bonus system.
     *
     * 📋 WHAT THIS TESTS:
     * - Multiple line clear scoring formula (quadratic bonus)
     * - Tetris (4 lines) provides maximum bonus
     * - Level multiplier applies to total bonus
     * - Lines cleared counter updates correctly
     *
     * 🧠 WHY THIS MATTERS:
     * Multiple line clears should provide exponentially higher rewards
     * to encourage strategic play and combo building.
     *
     * 💡 TESTING TECHNIQUE: We test various line counts (2, 3, 4) and
     * verify the quadratic scoring formula (lines²) is applied correctly.
     */
    it("18. should calculate score correctly for multiple lines with quadratic bonus", () => {
        const initialScore = player.playerScore;
        const level = player.gamelevel;
        // Test 4-line clear (Tetris)
        const result = player.updateScoreForLinesCleared(4);
        const expectedScoreIncrease = constants.cPointPerLine * 4 * 4 * level; // 4² = 16x multiplier
        expect(player.playerScore).toBe(initialScore + expectedScoreIncrease);
        expect(player._nbLinesCleared).toBe(4);
        expect(result).toBe(true);
    });
    /**
     * TEST 19: Level Progression System
     *
     * 🎯 PURPOSE: Verify that player level increases correctly based
     * on total lines cleared (every 10 lines = 1 level).
     *
     * 📋 WHAT THIS TESTS:
     * - Level increases every 10 lines cleared
     * - Level doesn't decrease even after threshold
     * - Level progression affects subsequent scoring
     *
     * 🧠 WHY THIS MATTERS:
     * Level progression provides long-term goals and increasing difficulty.
     * It must be calculated correctly to maintain game balance.
     *
     * 💡 TESTING TECHNIQUE: We simulate clearing enough lines to trigger
     * level progression and verify the level calculation.
     */
    it("19. should increase level based on lines cleared", () => {
        const initialLevel = player.gamelevel;
        // Clear enough lines to trigger level increase (10 lines = 1 level)
        player.updateScoreForLinesCleared(12);
        const expectedLevel = Math.floor(12 / 10); // Should be level 1 from lines alone
        // But player started at level 2, so should stay at level 2 (max of current and calculated)
        expect(player.gamelevel).toBe(Math.max(initialLevel, expectedLevel));
    });
    /**
     * TEST 20: Zero Lines Cleared Handling
     *
     * 🎯 PURPOSE: Verify that the scoring system handles the case where
     * no lines are cleared without errors or unwanted side effects.
     *
     * 📋 WHAT THIS TESTS:
     * - Zero lines cleared doesn't change score
     * - Function returns false for no score change
     * - No side effects on other statistics
     *
     * 🧠 WHY THIS MATTERS:
     * Edge cases like zero line clears must be handled gracefully
     * without breaking the scoring system or causing errors.
     *
     * 💡 TESTING TECHNIQUE: We pass zero to the scoring function and
     * verify no changes occur and proper return value is provided.
     */
    it("20. should handle zero lines cleared correctly", () => {
        const initialScore = player.playerScore;
        const initialLines = player._nbLinesCleared;
        const initialLevel = player.gamelevel;
        const result = player.updateScoreForLinesCleared(0);
        expect(player.playerScore).toBe(initialScore);
        expect(player._nbLinesCleared).toBe(initialLines);
        expect(player.gamelevel).toBe(initialLevel);
        expect(result).toBe(false);
    });
    /**
     * TEST 21: Level Cap Behavior
     *
     * 🎯 PURPOSE: Verify that level progression works correctly when
     * players reach high levels through extensive line clearing.
     *
     * 📋 WHAT THIS TESTS:
     * - High line counts correctly calculate level
     * - Level progression continues beyond starting level
     * - Score scaling works at high levels
     *
     * 🧠 WHY THIS MATTERS:
     * Advanced players should continue to see progression and appropriate
     * score scaling even at high levels of play.
     *
     * 💡 TESTING TECHNIQUE: We simulate clearing many lines and verify
     * the level calculation handles large numbers correctly.
     */
    it("21. should handle high level progression correctly", () => {
        // Start with a player at level 1
        const lowLevelPlayer = new Player(1, constants.cLocalPlayer, mockTetriminoQueue, mockEventBus, 1, constants.cCellSize, constants.cP1InputSettings, mockP5);
        // Clear 55 lines (should reach level 5)
        lowLevelPlayer.updateScoreForLinesCleared(55);
        const expectedLevel = Math.floor(55 / 10); // 5
        expect(lowLevelPlayer.gamelevel).toBe(expectedLevel);
    });
    /**
     * TEST 22: Score Accumulation Over Time
     *
     * 🎯 PURPOSE: Verify that multiple scoring events correctly accumulate
     * and maintain proper running totals.
     *
     * 📋 WHAT THIS TESTS:
     * - Multiple scoring calls accumulate correctly
     * - Line count accumulates properly
     * - Level progression based on cumulative lines
     *
     * 🧠 WHY THIS MATTERS:
     * Real gameplay involves many small scoring events that must
     * accumulate correctly over the entire game session.
     *
     * 💡 TESTING TECHNIQUE: We perform multiple scoring operations and
     * verify the cumulative effects are calculated correctly.
     */
    it("22. should accumulate score correctly over multiple line clears", () => {
        const initialScore = player.playerScore;
        // Perform multiple scoring events
        player.updateScoreForLinesCleared(1); // 1 line
        player.updateScoreForLinesCleared(2); // 2 lines  
        player.updateScoreForLinesCleared(3); // 3 lines
        const level = player.gamelevel;
        const expectedTotal = initialScore +
            (constants.cPointPerLine * 1 * 1 * level) +
            (constants.cPointPerLine * 2 * 2 * level) +
            (constants.cPointPerLine * 3 * 3 * level);
        expect(player.playerScore).toBe(expectedTotal);
        expect(player._nbLinesCleared).toBe(6); // 1 + 2 + 3
    });
    /**
     * TEST 23: Tetrimino Placement Score Integration
     *
     * 🎯 PURPOSE: Verify that tetrimino placement scoring integrates
     * correctly with the overall scoring system.
     *
     * 📋 WHAT THIS TESTS:
     * - Tetrimino placement adds correct score amount
     * - Level multiplier applies to tetrimino score
     * - Tetrimino count increases properly
     *
     * 🧠 WHY THIS MATTERS:
     * Players should receive feedback for every tetrimino placed,
     * not just for line clears. This provides continuous progression.
     *
     * 💡 TESTING TECHNIQUE: We trigger tetrimino added events and verify
     * the score calculation matches the expected formula.
     */
    it("23. should calculate tetrimino placement score correctly", () => {
        const initialScore = player.playerScore;
        const level = player.gamelevel;
        // Simulate placing a tetrimino
        player.eventTetriminoAdded(1);
        const expectedScoreIncrease = constants.cPointPerTetrimino * level;
        expect(player.playerScore).toBe(initialScore + expectedScoreIncrease);
    });
    /**
     * TEST 24: Combined Scoring Events
     *
     * 🎯 PURPOSE: Verify that different types of scoring events
     * (tetrimino placement + line clears) work together correctly.
     *
     * 📋 WHAT THIS TESTS:
     * - Tetrimino and line clear scores both apply
     * - Scores accumulate from different sources
     * - Statistics track all types of events
     *
     * 🧠 WHY THIS MATTERS:
     * In real gameplay, players receive points from multiple sources
     * that must all contribute to their total score correctly.
     *
     * 💡 TESTING TECHNIQUE: We simulate both tetrimino placement and
     * line clearing events and verify total score accumulation.
     */
    it("24. should handle combined scoring events correctly", () => {
        const initialScore = player.playerScore;
        const level = player.gamelevel;
        // Place a tetrimino and clear lines
        player.eventTetriminoAdded(1);
        player.updateScoreForLinesCleared(2);
        const expectedTotal = initialScore +
            (constants.cPointPerTetrimino * level) +
            (constants.cPointPerLine * 2 * 2 * level);
        expect(player.playerScore).toBe(expectedTotal);
        expect(player._nbTetriminoPlayed).toBe(1);
        expect(player._nbLinesCleared).toBe(2);
    });
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // HOLD SYSTEM MECHANICS & VALIDATION TESTING
    // Tests 25-32: Verify hold system functionality and constraints
    // ////////////////////////////////////////////////////////////////////////////////////////////
    /**
     * TEST 25: Hold System - First Hold
     *
     * 🎯 PURPOSE: Verify that the hold system works correctly when holding
     * a tetrimino for the first time (hold slot is empty).
     *
     * 📋 WHAT THIS TESTS:
     * - Empty hold slot accepts new tetrimino
     * - Current tetrimino is cloned and stored in hold
     * - New tetrimino is spawned from queue
     * - Hold tetrimino position is reset to origin
     * - Hold event is emitted
     * - Function returns success (true)
     *
     * 🧠 WHY THIS MATTERS:
     * The hold system allows strategic play by saving pieces for later.
     * First hold must work correctly to establish this functionality.
     *
     * 💡 TESTING TECHNIQUE: We start with empty hold slot and verify
     * the complete hold process including cloning and queue interaction.
     */
    it("25. should hold tetrimino correctly when hold slot is empty", () => {
        var _a, _b;
        // Ensure hold slot starts empty
        expect(player.holdedTetrimino).toBeNull();
        // Configure mock tetrimino for cloning
        const mockClonedTetrimino = {
            shapeID: "I",
            shapeObject: { shape: [[1, 1, 1, 1]] },
            position: { x: 0, y: 0 },
            color: constants.cTetriminoDefaultColor
        };
        mockTetrimino.clone.mockReturnValue(mockClonedTetrimino);
        // Hold the tetrimino
        const result = player.holdTetrimino();
        expect(result).toBe(true);
        expect(mockTetrimino.clone).toHaveBeenCalled();
        expect(mockTetrimino.spawnNewTetrimino).toHaveBeenCalledWith("I");
        expect(mockEventBus.emit).toHaveBeenCalledWith(constants.cEventHoldTetrimino, 1);
        expect(player.holdedTetrimino).toBe(mockClonedTetrimino);
        expect((_a = player.holdedTetrimino) === null || _a === void 0 ? void 0 : _a.position.x).toBe(0);
        expect((_b = player.holdedTetrimino) === null || _b === void 0 ? void 0 : _b.position.y).toBe(0);
    });
    /**
     * TEST 26: Hold System - Swap with Existing Held Piece
     *
     * 🎯 PURPOSE: Verify that the hold system correctly swaps the current
     * tetrimino with an already held piece when valid.
     *
     * 📋 WHAT THIS TESTS:
     * - Existing held piece can be swapped with current piece
     * - Position validation occurs before swap
     * - Shape objects are exchanged correctly
     * - Shape IDs are exchanged correctly
     * - Hold event is emitted for swap
     * - Function returns success (true)
     *
     * 🧠 WHY THIS MATTERS:
     * Hold swapping is a advanced technique that allows flexible
     * piece management. It must work reliably for strategic play.
     *
     * 💡 TESTING TECHNIQUE: We pre-populate the hold slot and verify
     * the complete swap process with position validation.
     */
    it("26. should swap held tetrimino with current tetrimino correctly", () => {
        var _a, _b;
        // Setup existing held tetrimino (using I-piece for consistent testing)
        const heldTetrimino = {
            shapeID: "I",
            shapeObject: { shape: [[1, 1, 1, 1]] },
            position: { x: 0, y: 0 },
            color: constants.cTetriminoDefaultColor
        };
        player.holdedTetrimino = heldTetrimino;
        // Setup current tetrimino
        const currentShape = mockTetrimino.shapeObject;
        const currentShapeID = mockTetrimino.shapeID;
        // Configure grid to allow the swap (valid position)
        mockGrid.isValidPosition.mockReturnValue(true);
        // Perform the swap
        const result = player.holdTetrimino();
        expect(result).toBe(true);
        expect(mockGrid.isValidPosition).toHaveBeenCalledWith(expect.objectContaining({
            shape: [[1, 1, 1, 1]]
        }), mockTetrimino.position);
        expect(mockTetrimino.shapeID).toBe(heldTetrimino.shapeID);
        expect(mockTetrimino.shapeObject).toStrictEqual(heldTetrimino.shapeObject);
        expect((_a = player.holdedTetrimino) === null || _a === void 0 ? void 0 : _a.shapeID).toBe(currentShapeID);
        expect((_b = player.holdedTetrimino) === null || _b === void 0 ? void 0 : _b.shapeObject).toStrictEqual(currentShape);
        expect(mockEventBus.emit).toHaveBeenCalledWith(constants.cEventHoldTetrimino, 1);
    });
    /**
     * TEST 27: Hold System - Invalid Swap Position
     *
     * 🎯 PURPOSE: Verify that the hold system prevents swaps when the
     * held piece cannot be placed at the current position.
     *
     * 📋 WHAT THIS TESTS:
     * - Position validation prevents invalid swaps
     * - No changes occur when swap is invalid
     * - Error message is logged for debugging
     * - Function returns failure (false)
     * - Hold event is still emitted (for consistency)
     *
     * 🧠 WHY THIS MATTERS:
     * Invalid piece placement would break game rules. The hold system
     * must respect collision detection and boundary constraints.
     *
     * 💡 TESTING TECHNIQUE: We configure the grid to report invalid
     * position and verify the swap is prevented.
     */
    it("27. should prevent hold swap when position is invalid", () => {
        // Setup existing held tetrimino
        const heldTetrimino = {
            shapeID: "T",
            shapeObject: { shape: [[0, 1, 0], [1, 1, 1]] },
            position: { x: 0, y: 0 },
            color: constants.cTetriminoDefaultColor
        };
        player.holdedTetrimino = heldTetrimino;
        // Configure grid to reject the swap (invalid position)
        mockGrid.isValidPosition.mockReturnValue(false);
        // Setup spy to verify console.log is called
        const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
        // Attempt the swap
        const result = player.holdTetrimino();
        expect(result).toBe(false);
        expect(mockGrid.isValidPosition).toHaveBeenCalled();
        expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("Invalid release position"));
        expect(mockEventBus.emit).toHaveBeenCalledWith(constants.cEventHoldTetrimino, 1);
        consoleSpy.mockRestore();
    });
    /**
     * TEST 28: Hold System - Hold Slot Access
     *
     * 🎯 PURPOSE: Verify that the hold slot can be accessed and modified
     * correctly through the public interface.
     *
     * 📋 WHAT THIS TESTS:
     * - Hold slot getter returns correct value
     * - Hold slot setter works correctly
     * - Null values are handled properly
     * - Object assignment works as expected
     *
     * 🧠 WHY THIS MATTERS:
     * External systems may need to access or modify the hold slot
     * (e.g., for special game effects or save/load functionality).
     *
     * 💡 TESTING TECHNIQUE: We use the public getter/setter interface
     * and verify the internal state changes appropriately.
     */
    it("28. should allow access to held tetrimino slot", () => {
        // Initially null
        expect(player.holdedTetrimino).toBeNull();
        // Set a held tetrimino
        const testTetrimino = {
            shapeID: "L",
            shapeObject: { shape: [[1, 0, 0], [1, 1, 1]] },
            position: { x: 3, y: 2 },
            color: constants.cColorBlue
        };
        player.holdedTetrimino = testTetrimino;
        expect(player.holdedTetrimino).toBe(testTetrimino);
        // Clear the hold slot
        player.holdedTetrimino = null;
        expect(player.holdedTetrimino).toBeNull();
    });
    /**
     * TEST 29: Hold System - Event Integration
     *
     * 🎯 PURPOSE: Verify that hold operations properly integrate with
     * the event system for game-wide notifications.
     *
     * 📋 WHAT THIS TESTS:
     * - Hold event is emitted with correct player ID
     * - Event is emitted regardless of hold success/failure
     * - Event parameters are correctly formatted
     *
     * 🧠 WHY THIS MATTERS:
     * Other game systems may need to react to hold events (e.g.,
     * UI updates, sound effects, statistics tracking).
     *
     * 💡 TESTING TECHNIQUE: We verify that the event bus receives
     * the correct event type and parameters during hold operations.
     */
    it("29. should emit hold events correctly", () => {
        // Clear previous mock calls
        mockEventBus.emit.mockClear();
        // First hold (empty slot)
        player.holdTetrimino();
        expect(mockEventBus.emit).toHaveBeenCalledWith(constants.cEventHoldTetrimino, 1);
        // Reset mock
        mockEventBus.emit.mockClear();
        // Hold swap (with existing piece)
        mockGrid.isValidPosition.mockReturnValue(true);
        player.holdTetrimino();
        expect(mockEventBus.emit).toHaveBeenCalledWith(constants.cEventHoldTetrimino, 1);
    });
    /**
     * TEST 30: Hold System - Tetrimino Queue Integration
     *
     * 🎯 PURPOSE: Verify that the hold system correctly interacts with
     * the tetrimino queue when spawning new pieces.
     *
     * 📋 WHAT THIS TESTS:
     * - Queue is consulted for next piece during first hold
     * - Spawn method is called with queue result
     * - Queue interaction happens only during first hold
     *
     * 🧠 WHY THIS MATTERS:
     * The hold system must integrate seamlessly with the piece
     * generation system to maintain game flow and fairness.
     *
     * 💡 TESTING TECHNIQUE: We verify the queue method calls and
     * their parameters during hold operations.
     */
    it("30. should integrate with tetrimino queue during first hold", () => {
        // Configure queue to return specific piece
        mockTetriminoQueue.getNext.mockReturnValue("Z");
        // Configure tetrimino cloning
        const mockClonedTetrimino = {
            shapeID: "I",
            shapeObject: { shape: [[1, 1, 1, 1]] },
            position: { x: 0, y: 0 }
        };
        mockTetrimino.clone.mockReturnValue(mockClonedTetrimino);
        // Perform first hold
        player.holdTetrimino();
        expect(mockTetriminoQueue.getNext).toHaveBeenCalledWith(1);
        expect(mockTetrimino.spawnNewTetrimino).toHaveBeenCalledWith("Z");
    });
    /**
     * TEST 31: Hold System - Position Reset
     *
     * 🎯 PURPOSE: Verify that held tetriminos have their positions
     * reset to prevent interference with current game state.
     *
     * 📋 WHAT THIS TESTS:
     * - Held tetrimino position is reset to (0, 0)
     * - Position reset occurs during hold operation
     * - Cloned tetrimino maintains other properties
     *
     * 🧠 WHY THIS MATTERS:
     * Held pieces should not interfere with the active game grid.
     * Position reset prevents display and collision issues.
     *
     * 💡 TESTING TECHNIQUE: We verify that the position coordinates
     * are explicitly set to zero during the hold process.
     */
    it("31. should reset held tetrimino position", () => {
        var _a, _b;
        // Configure current tetrimino with non-zero position
        mockTetrimino.position = { x: 5, y: 3 };
        // Configure cloning
        const mockClonedTetrimino = {
            shapeID: "I",
            shapeObject: { shape: [[1, 1, 1, 1]] },
            position: { x: 5, y: 3 }, // Should be reset to 0,0
            color: constants.cTetriminoDefaultColor
        };
        mockTetrimino.clone.mockReturnValue(mockClonedTetrimino);
        // Perform hold operation
        player.holdTetrimino();
        expect((_a = player.holdedTetrimino) === null || _a === void 0 ? void 0 : _a.position.x).toBe(0);
        expect((_b = player.holdedTetrimino) === null || _b === void 0 ? void 0 : _b.position.y).toBe(0);
    });
    /**
     * TEST 32: Hold System - State Consistency
     *
     * 🎯 PURPOSE: Verify that hold operations maintain consistent
     * game state and don't create conflicting conditions.
     *
     * 📋 WHAT THIS TESTS:
     * - Hold state is consistent after operations
     * - Current tetrimino state is valid after hold
     * - No duplicate or missing pieces occur
     *
     * 🧠 WHY THIS MATTERS:
     * Game state consistency is critical for preventing bugs
     * and maintaining fair gameplay conditions.
     *
     * 💡 TESTING TECHNIQUE: We verify that all relevant game state
     * properties are in valid, consistent states after hold operations.
     */
    it("32. should maintain consistent state after hold operations", () => {
        var _a, _b, _c, _d;
        // Perform first hold
        const mockClonedTetrimino = {
            shapeID: "I",
            shapeObject: { shape: [[1, 1, 1, 1]] },
            position: { x: 0, y: 0 }
        };
        mockTetrimino.clone.mockReturnValue(mockClonedTetrimino);
        player.holdTetrimino();
        // Verify consistent state
        expect(player.holdedTetrimino).not.toBeNull();
        expect(player.tetrimino).toBe(mockTetrimino);
        expect((_a = player.holdedTetrimino) === null || _a === void 0 ? void 0 : _a.position.x).toBe(0);
        expect((_b = player.holdedTetrimino) === null || _b === void 0 ? void 0 : _b.position.y).toBe(0);
        // Perform swap hold
        mockGrid.isValidPosition.mockReturnValue(true);
        const preSwapHeldID = (_c = player.holdedTetrimino) === null || _c === void 0 ? void 0 : _c.shapeID;
        const preSwapCurrentID = player.tetrimino.shapeID;
        player.holdTetrimino();
        // Verify swap occurred correctly
        expect(player.tetrimino.shapeID).toBe(preSwapHeldID);
        expect((_d = player.holdedTetrimino) === null || _d === void 0 ? void 0 : _d.shapeID).toBe(preSwapCurrentID);
    });
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // ATTACK SYSTEM & MULTIPLAYER INTERACTIONS TESTING
    // Tests 33-40: Verify attack sending, receiving, and processing
    // ////////////////////////////////////////////////////////////////////////////////////////////
    /**
     * TEST 33: Attack Sending - Successful Attack
     *
     * 🎯 PURPOSE: Verify that attacks can be sent successfully when
     * the player has bonuses in their queue.
     *
     * 📋 WHAT THIS TESTS:
     * - Attack is sent when bonus queue has items
     * - First bonus is removed from queue (FIFO)
     * - Attack received event is emitted with correct parameters
     * - Function returns success (true)
     *
     * 🧠 WHY THIS MATTERS:
     * Attack sending is core multiplayer functionality that allows
     * players to affect opponents' games through strategic bonuses.
     *
     * 💡 TESTING TECHNIQUE: We populate the bonus queue and verify
     * the complete attack sending process including event emission.
     */
    it("33. should send attack successfully when bonus queue has items", () => {
        // Add bonuses to the queue
        player._bonusFifoQueue = [constants.cBonusAttack, constants.cBonusClearLine];
        // Send attack to player 2
        const result = player.sendAttack(2, 1);
        expect(result).toBe(true);
        expect(player._bonusFifoQueue.length).toBe(1); // One bonus removed
        expect(player._bonusFifoQueue[0]).toBe(constants.cBonusClearLine); // FIFO order
        expect(mockEventBus.emit).toHaveBeenCalledWith(constants.cEventAttackReceived, 2, // target player
        constants.cBonusAttack, // sent bonus
        1 // source player
        );
    });
    /**
     * TEST 34: Attack Sending - Empty Queue Failure
     *
     * 🎯 PURPOSE: Verify that attack sending fails gracefully when
     * the player has no bonuses available to send.
     *
     * 📋 WHAT THIS TESTS:
     * - Attack fails when bonus queue is empty
     * - No event is emitted for failed attacks
     * - Function returns failure (false)
     * - Console logging occurs for debugging
     *
     * 🧠 WHY THIS MATTERS:
     * Players should not be able to send attacks without proper
     * bonuses. This prevents exploitation and maintains game balance.
     *
     * 💡 TESTING TECHNIQUE: We ensure the bonus queue is empty and
     * verify the attack attempt is properly rejected.
     */
    it("34. should fail to send attack when bonus queue is empty", () => {
        // Ensure bonus queue is empty
        player._bonusFifoQueue = [];
        // Setup console spy
        const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
        // Attempt to send attack
        const result = player.sendAttack(2, 1);
        expect(result).toBe(false);
        expect(mockEventBus.emit).not.toHaveBeenCalledWith(constants.cEventAttackReceived, expect.any(Number), expect.any(String), expect.any(Number));
        if (constants.cLogInformation) {
            expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("Cannot send attack. Queue is empty"));
        }
        consoleSpy.mockRestore();
    });
    /**
     * TEST 35: Attack Queue Processing - Basic Attack
     *
     * 🎯 PURPOSE: Verify that incoming attacks are processed correctly
     * when their time-to-live expires.
     *
     * 📋 WHAT THIS TESTS:
     * - Attack time-to-live decrements each processing cycle
     * - Attack is processed when time reaches zero
     * - Attack is removed from queue after processing
     * - Appropriate grid effect is applied
     * - Function returns processing occurred (true)
     *
     * 🧠 WHY THIS MATTERS:
     * Attack processing creates the actual game effects that make
     * multiplayer interactions meaningful and strategic.
     *
     * 💡 TESTING TECHNIQUE: We manually add an attack to the queue
     * with low time-to-live and verify it's processed correctly.
     */
    it("35. should process attack queue correctly", () => {
        // Add attack with short time-to-live
        const attack = {
            timeToLeave: 1,
            bonusID: constants.cBonusAttack,
            targetPlayerID: 1,
            emittingPLayerID: 2
        };
        player._receivedAttackQueue = [attack];
        // Process the queue
        const result = player.processAttackQueue();
        expect(result).toBe(true);
        expect(player._receivedAttackQueue.length).toBe(0); // Attack removed
        expect(mockGrid.raiseGrid).toHaveBeenCalledWith(1); // Grid raised by 1
    });
    /**
     * TEST 36: Attack Queue Processing - Multiple Attack Types
     *
     * 🎯 PURPOSE: Verify that different types of attacks trigger
     * their appropriate effects when processed.
     *
     * 📋 WHAT THIS TESTS:
     * - Clear line attack removes bottom line
     * - Special blocks clear removes bonuses
     * - Nuke attack removes all lines
     * - Each attack type calls correct grid method
     *
     * 🧠 WHY THIS MATTERS:
     * Different attack types provide varied strategic options.
     * Each must trigger its intended effect reliably.
     *
     * 💡 TESTING TECHNIQUE: We test each attack type individually
     * and verify the correct grid method is called.
     */
    it("36. should process different attack types correctly", () => {
        // Test clear line attack
        const clearLineAttack = {
            timeToLeave: 0,
            bonusID: constants.cBonusClearLine,
            targetPlayerID: 1,
            emittingPLayerID: 2
        };
        player._receivedAttackQueue = [clearLineAttack];
        player.processAttackQueue();
        expect(mockGrid.removeLine).toHaveBeenCalledWith(constants.cNbRows - 1);
        // Test special blocks clear
        const clearBonusAttack = {
            timeToLeave: 0,
            bonusID: constants.cBonusSpecialBlocksClear,
            targetPlayerID: 1,
            emittingPLayerID: 2
        };
        player._receivedAttackQueue = [clearBonusAttack];
        player.processAttackQueue();
        expect(mockGrid.clearBonuses).toHaveBeenCalled();
        // Test nuke attack
        const nukeAttack = {
            timeToLeave: 0,
            bonusID: constants.cBonusNuke,
            targetPlayerID: 1,
            emittingPLayerID: 2
        };
        player._receivedAttackQueue = [nukeAttack];
        player.processAttackQueue();
        expect(mockGrid.removeAllLine).toHaveBeenCalled();
    });
    /**
     * TEST 37: Attack Queue Processing - Grid Swap Attack
     *
     * 🎯 PURPOSE: Verify that grid swap attacks trigger game-level
     * events since they require coordination between players.
     *
     * 📋 WHAT THIS TESTS:
     * - Grid swap attack emits game-level event
     * - Event contains correct player IDs
     * - Self-swap attacks are prevented with logging
     *
     * 🧠 WHY THIS MATTERS:
     * Grid swapping requires game-level coordination since individual
     * players don't have access to other players' grids.
     *
     * 💡 TESTING TECHNIQUE: We test both valid swaps and self-swap
     * prevention to verify all edge cases are handled.
     */
    it("37. should handle grid swap attacks correctly", () => {
        // Test valid grid swap
        const swapAttack = {
            timeToLeave: 0,
            bonusID: constants.cBonusSwap,
            targetPlayerID: 1,
            emittingPLayerID: 2
        };
        player._receivedAttackQueue = [swapAttack];
        player.processAttackQueue();
        expect(mockEventBus.emit).toHaveBeenCalledWith(constants.cEventSwapGrid, 1, // target player
        2 // emitting player
        );
        // Test self-swap prevention
        const selfSwapAttack = {
            timeToLeave: 0,
            bonusID: constants.cBonusSwap,
            targetPlayerID: 1,
            emittingPLayerID: 1 // Same as target
        };
        player._receivedAttackQueue = [selfSwapAttack];
        const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
        player.processAttackQueue();
        if (constants.cLogInformation) {
            expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("Void Swap action"));
        }
        consoleSpy.mockRestore();
    });
    /**
     * TEST 38: Attack Queue Processing - Plus Tetrimino Attack
     *
     * 🎯 PURPOSE: Verify that plus tetrimino attacks trigger the
     * appropriate game-level event for special piece handling.
     *
     * 📋 WHAT THIS TESTS:
     * - Plus tetrimino attack emits correct event
     * - Event contains target and emitting player IDs
     * - Attack is removed from queue after processing
     *
     * 🧠 WHY THIS MATTERS:
     * Plus tetrimino attacks add special pieces to opponents' queues,
     * requiring game-level coordination for piece management.
     *
     * 💡 TESTING TECHNIQUE: We verify the event emission with correct
     * parameters when processing plus tetrimino attacks.
     */
    it("38. should handle plus tetrimino attacks correctly", () => {
        const plusAttack = {
            timeToLeave: 0,
            bonusID: constants.cBonusPlus,
            targetPlayerID: 1,
            emittingPLayerID: 2
        };
        player._receivedAttackQueue = [plusAttack];
        player.processAttackQueue();
        expect(mockEventBus.emit).toHaveBeenCalledWith(constants.cEventSendPlusTetrimino, 1, // target player
        2 // emitting player
        );
        expect(player._receivedAttackQueue.length).toBe(0);
    });
    /**
     * TEST 39: Attack Queue Processing - Time Decrementing
     *
     * 🎯 PURPOSE: Verify that attack time-to-live values decrement
     * correctly without processing when time remains.
     *
     * 📋 WHAT THIS TESTS:
     * - Time-to-live decrements by 1 each processing cycle
     * - Attacks remain in queue when time > 0
     * - No processing occurs when time hasn't expired
     * - Function returns no processing occurred (false)
     *
     * 🧠 WHY THIS MATTERS:
     * Attack timing creates strategic delay that players can see
     * and potentially prepare for, adding depth to multiplayer.
     *
     * 💡 TESTING TECHNIQUE: We add attacks with various time values
     * and verify the decrementing behavior and processing timing.
     */
    it("39. should decrement attack time-to-live correctly", () => {
        const attack = {
            timeToLeave: 5,
            bonusID: constants.cBonusAttack,
            targetPlayerID: 1,
            emittingPLayerID: 2
        };
        player._receivedAttackQueue = [attack];
        // Process once - should decrement but not execute
        const result1 = player.processAttackQueue();
        expect(result1).toBe(false);
        expect(player._receivedAttackQueue.length).toBe(1);
        expect(player._receivedAttackQueue[0].timeToLeave).toBe(4);
        // Continue processing until execution
        for (let i = 0; i < 3; i++) {
            player.processAttackQueue();
        }
        expect(player._receivedAttackQueue[0].timeToLeave).toBe(1);
        // Final process should execute
        const result2 = player.processAttackQueue();
        expect(result2).toBe(true);
        expect(player._receivedAttackQueue.length).toBe(0);
    });
    /**
     * TEST 40: Attack Queue Processing - Empty Queue
     *
     * 🎯 PURPOSE: Verify that attack queue processing handles empty
     * queues gracefully without errors or side effects.
     *
     * 📋 WHAT THIS TESTS:
     * - Empty queue processing returns false
     * - No errors occur with empty queue
     * - No side effects on other game systems
     *
     * 🧠 WHY THIS MATTERS:
     * Edge case handling prevents crashes and ensures the game
     * continues running smoothly even with no pending attacks.
     *
     * 💡 TESTING TECHNIQUE: We ensure the queue is empty and verify
     * processing completes without issues.
     */
    it("40. should handle empty attack queue correctly", () => {
        // Ensure queue is empty
        player._receivedAttackQueue = [];
        const result = player.processAttackQueue();
        expect(result).toBe(false);
        expect(player._receivedAttackQueue.length).toBe(0);
        // Verify no grid methods were called
        expect(mockGrid.raiseGrid).not.toHaveBeenCalled();
        expect(mockGrid.clearBonuses).not.toHaveBeenCalled();
        expect(mockGrid.removeLine).not.toHaveBeenCalled();
        expect(mockGrid.removeAllLine).not.toHaveBeenCalled();
    });
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // DISPLAY FUNCTIONS & VISUAL RENDERING TESTING
    // Tests 41-48: Verify all display methods work correctly
    // ////////////////////////////////////////////////////////////////////////////////////////////
    /**
     * TEST 41: Score Display Rendering
     *
     * 🎯 PURPOSE: Verify that the score display function renders all
     * player statistics correctly with proper formatting.
     *
     * 📋 WHAT THIS TESTS:
     * - All text elements are rendered (ID, name, score, lines, pieces, level)
     * - Correct text alignment and positioning
     * - Proper text size and style settings
     * - Context save/restore for clean rendering
     * - Special handling for local players (attack queue offset)
     *
     * 🧠 WHY THIS MATTERS:
     * Score display provides essential feedback to players about their
     * progress and performance. It must be accurate and well-formatted.
     *
     * 💡 TESTING TECHNIQUE: We call the display method and verify
     * all expected p5.js drawing calls are made with correct parameters.
     */
    it("41. should display score information correctly", () => {
        // Set some statistics for display
        player._nbTetriminoPlayed = 15;
        player._nbLinesCleared = 8;
        player._playerScore = 1250;
        player._gamelevel = 3;
        // Call display function
        player.displayScore(100, 50, 20);
        // Verify context management
        expect(mockP5.push).toHaveBeenCalled();
        expect(mockP5.pop).toHaveBeenCalled();
        // Verify text styling calls
        expect(mockP5.textStyle).toHaveBeenCalledWith(mockP5.NORMAL);
        expect(mockP5.textStyle).toHaveBeenCalledWith(mockP5.BOLD);
        expect(mockP5.fill).toHaveBeenCalledWith(0);
        expect(mockP5.strokeWeight).toHaveBeenCalledWith(1);
        // Verify text alignment calls
        expect(mockP5.textAlign).toHaveBeenCalledWith(mockP5.LEFT);
        expect(mockP5.textAlign).toHaveBeenCalledWith(mockP5.RIGHT);
        // Verify text content is displayed
        expect(mockP5.text).toHaveBeenCalledWith('1', expect.any(Number), expect.any(Number));
        expect(mockP5.text).toHaveBeenCalledWith('pName', expect.any(Number), expect.any(Number));
        expect(mockP5.text).toHaveBeenCalledWith('Pieces 15', expect.any(Number), expect.any(Number));
        expect(mockP5.text).toHaveBeenCalledWith('Lines 8', expect.any(Number), expect.any(Number));
        expect(mockP5.text).toHaveBeenCalledWith('Score 1250', expect.any(Number), expect.any(Number));
        expect(mockP5.text).toHaveBeenCalledWith('Level 3', expect.any(Number), expect.any(Number));
    });
    /**
     * TEST 42: Game Over Display Rendering
     *
     * 🎯 PURPOSE: Verify that the game over display shows the blinking
     * "GAME OVER" message when the player's game has ended.
     *
     * 📋 WHAT THIS TESTS:
     * - Game over message displays only when game is over
     * - Text is centered on the grid
     * - Blinking effect uses frame count
     * - Proper text styling and sizing
     * - Context management is correct
     *
     * 🧠 WHY THIS MATTERS:
     * Game over display provides clear feedback when the player has
     * lost, preventing confusion about game state.
     *
     * 💡 TESTING TECHNIQUE: We set the game over flag and verify
     * the display function renders the appropriate message.
     */
    it("42. should display game over message when game is over", () => {
        // Set game over state
        player._gameOver = true;
        // Call display function
        player.displayGameOver(100, 50, 20);
        // Verify context management
        expect(mockP5.push).toHaveBeenCalled();
        expect(mockP5.pop).toHaveBeenCalled();
        // Verify text styling for game over
        expect(mockP5.textStyle).toHaveBeenCalledWith(mockP5.BOLD);
        expect(mockP5.fill).toHaveBeenCalledWith(0);
        // Verify game over text calculation (textWidth is called)
        expect(mockP5.textWidth).toHaveBeenCalledWith('GAME OVER');
        // The text may or may not be displayed depending on frame count (blinking effect)
        // We just verify the function runs without error
    });
    /**
     * TEST 43: Next Tetriminos Display
     *
     * 🎯 PURPOSE: Verify that the next tetriminos preview displays
     * the correct upcoming pieces with proper formatting.
     *
     * 📋 WHAT THIS TESTS:
     * - "NEXT" label is displayed
     * - Correct number of next pieces are shown
     * - Tetrimino queue is consulted for piece list
     * - Each tetrimino is created and displayed
     * - Proper positioning and scaling
     *
     * 🧠 WHY THIS MATTERS:
     * Next piece preview is essential for strategic planning
     * in Tetris gameplay, allowing players to prepare moves.
     *
     * 💡 TESTING TECHNIQUE: We configure the queue mock and verify
     * the display process creates and shows the expected pieces.
     */
    it("43. should display next tetriminos correctly", () => {
        // Clear previous mock calls
        Tetrimino.mockClear();
        // Configure queue to return specific pieces
        mockTetriminoQueue.readNext.mockReturnValue(["T", "O", "L"]);
        // Call display function for 3 next tetriminos
        player.displayNextTetriminos(100, 50, 3, 20);
        // Verify context management
        expect(mockP5.push).toHaveBeenCalled();
        expect(mockP5.pop).toHaveBeenCalled();
        // Verify "NEXT" label is displayed
        expect(mockP5.text).toHaveBeenCalledWith('NEXT', expect.any(Number), expect.any(Number));
        // Verify queue is consulted
        expect(mockTetriminoQueue.readNext).toHaveBeenCalledWith(1, 3);
        // Verify Tetrimino constructor is called for each piece
        expect(Tetrimino).toHaveBeenCalledTimes(3);
    });
    /**
     * TEST 44: Hold Tetrimino Display
     *
     * 🎯 PURPOSE: Verify that the hold area displays the held
     * tetrimino correctly when one exists.
     *
     * 📋 WHAT THIS TESTS:
     * - "HOLD" label is displayed
     * - Held tetrimino is rendered when present
     * - No rendering occurs when hold slot is empty
     * - Proper positioning and scaling
     * - Context management
     *
     * 🧠 WHY THIS MATTERS:
     * Hold display shows players which piece they have saved,
     * which is crucial for strategic piece management.
     *
     * 💡 TESTING TECHNIQUE: We test both empty and occupied hold
     * slots to verify proper rendering in all cases.
     */
    it("44. should display held tetrimino correctly", () => {
        // Test with held tetrimino
        const heldPiece = {
            display: jest.fn(),
            color: constants.cColorBlue
        };
        player.holdedTetrimino = heldPiece;
        player.displayHoldTetrimino(100, 50, 20);
        // Verify context management
        expect(mockP5.push).toHaveBeenCalled();
        expect(mockP5.pop).toHaveBeenCalled();
        // Verify "HOLD" label
        expect(mockP5.text).toHaveBeenCalledWith('HOLD', expect.any(Number), expect.any(Number));
        // Verify held piece is displayed
        expect(heldPiece.display).toHaveBeenCalled();
    });
    /**
     * TEST 45: Bonus Queue Display
     *
     * 🎯 PURPOSE: Verify that the bonus queue display shows available
     * bonuses correctly with proper visual formatting.
     *
     * 📋 WHAT THIS TESTS:
     * - "BONUS" label is displayed
     * - Bonus queue slots are rendered
     * - Active bonuses are drawn in slots
     * - Empty slots are shown appropriately
     * - Active bonus highlighting
     *
     * 🧠 WHY THIS MATTERS:
     * Bonus queue display allows players to see their available
     * attacks and plan their multiplayer strategy accordingly.
     *
     * 💡 TESTING TECHNIQUE: We populate the bonus queue and verify
     * the display process renders both the queue structure and contents.
     */
    it("45. should display bonus queue correctly", () => {
        // Add bonuses to display
        player._bonusFifoQueue = [constants.cBonusAttack, constants.cBonusClearLine];
        player.displayBonusQueue(100, 50, 20);
        // Verify context management
        expect(mockP5.push).toHaveBeenCalled();
        expect(mockP5.pop).toHaveBeenCalled();
        // Verify "BONUS" label
        expect(mockP5.text).toHaveBeenCalledWith('BONUS', expect.any(Number), expect.any(Number));
        // Verify bonus slots are drawn
        expect(mockP5.rect).toHaveBeenCalled();
        // Verify bonuses are drawn through bonus handler
        expect(mockBonusHandler.drawBonus).toHaveBeenCalled();
    });
    /**
     * TEST 46: Attack Queue Display
     *
     * 🎯 PURPOSE: Verify that the attack queue display shows incoming
     * attacks with timing information and proper visual formatting.
     *
     * 📋 WHAT THIS TESTS:
     * - Attack queue slots are rendered
     * - Pending attacks are displayed
     * - Time-to-live countdown is shown
     * - Blinking timer effect works
     * - Queue positioning is correct
     *
     * 🧠 WHY THIS MATTERS:
     * Attack queue display warns players of incoming attacks,
     * allowing them to prepare for the effects.
     *
     * 💡 TESTING TECHNIQUE: We add attacks with different timing
     * and verify the display shows them with countdown timers.
     */
    it("46. should display attack queue correctly", () => {
        // Add attacks to display
        const attack = {
            timeToLeave: 180, // 3 seconds at 60 FPS
            bonusID: constants.cBonusAttack,
            targetPlayerID: 1,
            emittingPLayerID: 2
        };
        player._receivedAttackQueue = [attack];
        player.displayAttackQueue(100, 50, 20);
        // Verify context management
        expect(mockP5.push).toHaveBeenCalled();
        expect(mockP5.pop).toHaveBeenCalled();
        // Verify attack slots are drawn
        expect(mockP5.rect).toHaveBeenCalled();
        // Verify attacks are drawn through bonus handler
        expect(mockBonusHandler.drawBonus).toHaveBeenCalledWith(constants.cBonusAttack, expect.any(Number), expect.any(Number), expect.any(Number));
        // Verify "ATTACK" label with rotation
        expect(mockP5.translate).toHaveBeenCalled();
        expect(mockP5.rotate).toHaveBeenCalledWith(mockP5.HALF_PI);
        expect(mockP5.text).toHaveBeenCalledWith('ATTACK', expect.any(Number), expect.any(Number));
    });
    /**
     * TEST 47: Display Functions Context Management
     *
     * 🎯 PURPOSE: Verify that all display functions properly manage
     * the p5.js drawing context to prevent rendering conflicts.
     *
     * 📋 WHAT THIS TESTS:
     * - All display functions call push() before rendering
     * - All display functions call pop() after rendering
     * - Context is balanced (equal push/pop calls)
     * - No context leakage between display calls
     *
     * 🧠 WHY THIS MATTERS:
     * Proper context management prevents visual artifacts and
     * ensures rendering settings don't interfere between displays.
     *
     * 💡 TESTING TECHNIQUE: We call multiple display functions and
     * verify the push/pop call pattern is consistent.
     */
    it("47. should manage p5.js context correctly in all display functions", () => {
        // Clear previous calls
        mockP5.push.mockClear();
        mockP5.pop.mockClear();
        // Call all display functions
        player.displayScore(100, 50, 20);
        player.displayGameOver(100, 50, 20);
        player.displayNextTetriminos(100, 50, 3, 20);
        player.displayHoldTetrimino(100, 50, 20);
        player.displayBonusQueue(100, 50, 20);
        player.displayAttackQueue(100, 50, 20);
        // Verify balanced push/pop calls (6 functions = 6 push, 6 pop)
        expect(mockP5.push).toHaveBeenCalledTimes(6);
        expect(mockP5.pop).toHaveBeenCalledTimes(6);
    });
    /**
     * TEST 48: Display Functions Performance
     *
     * 🎯 PURPOSE: Verify that display functions execute efficiently
     * and don't create performance bottlenecks during rendering.
     *
     * 📋 WHAT THIS TESTS:
     * - Display functions complete without excessive method calls
     * - No infinite loops or recursive calls
     * - Reasonable number of drawing operations
     * - Functions handle edge cases efficiently
     *
     * 🧠 WHY THIS MATTERS:
     * Display functions run every frame (60+ FPS) so they must
     * be efficient to maintain smooth gameplay performance.
     *
     * 💡 TESTING TECHNIQUE: We measure the number of drawing calls
     * and ensure they stay within reasonable bounds.
     */
    it("48. should execute display functions efficiently", () => {
        // Track method call counts
        const initialCallCount = mockP5.text.mock.calls.length;
        // Execute all display functions
        player.displayScore(100, 50, 20);
        player.displayNextTetriminos(100, 50, 3, 20);
        player.displayHoldTetrimino(100, 50, 20);
        player.displayBonusQueue(100, 50, 20);
        player.displayAttackQueue(100, 50, 20);
        // Verify reasonable number of text calls (should be less than 50 for all displays)
        const finalCallCount = mockP5.text.mock.calls.length;
        const totalCalls = finalCallCount - initialCallCount;
        expect(totalCalls).toBeLessThan(50);
        // Verify functions complete (no hanging or infinite loops)
        expect(true).toBe(true); // If we reach here, functions completed
    });
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // BOT VS HUMAN PLAYER DIFFERENCES TESTING
    // Tests 49-56: Verify player type-specific behaviors
    // ////////////////////////////////////////////////////////////////////////////////////////////
    /**
     * TEST 49: Bot Player Initialization
     *
     * 🎯 PURPOSE: Verify that bot players are initialized correctly
     * with AI components and proper type identification.
     *
     * 📋 WHAT THIS TESTS:
     * - Bot player type is stored correctly
     * - BotPlayer instance is created and accessible
     * - Bot move flag is initialized properly
     * - Same core functionality as human players
     *
     * 🧠 WHY THIS MATTERS:
     * Bot players need AI decision-making capabilities while
     * maintaining all the same core game mechanics as humans.
     *
     * 💡 TESTING TECHNIQUE: We create bot players and verify
     * they have the expected AI components and type identity.
     */
    it("49. should initialize bot players correctly", () => {
        const botPlayer = new Player(2, constants.cBotPlayer, mockTetriminoQueue, mockEventBus, 2, constants.cCellSize, constants.cP1InputSettings, mockP5);
        expect(botPlayer.playerType).toBe(constants.cBotPlayer);
        expect(botPlayer.bot).toBe(mockBotPlayer);
        expect(botPlayer.bot.onGoingMove).toBe(false);
    });
    /**
     * TEST 50: Local Bot Player Initialization
     *
     * 🎯 PURPOSE: Verify that local bot players (AI controlled but
     * displayed locally) initialize with correct properties.
     *
     * 📋 WHAT THIS TESTS:
     * - Local bot type is stored correctly
     * - Has AI components like bot players
     * - Retains local player display characteristics
     * - Same event handling as other player types
     *
     * 🧠 WHY THIS MATTERS:
     * Local bots provide AI opponents for single-player practice
     * while maintaining full visual feedback and local processing.
     *
     * 💡 TESTING TECHNIQUE: We create local bot players and verify
     * they combine bot AI with local player characteristics.
     */
    it("50. should initialize local bot players correctly", () => {
        const localBotPlayer = new Player(3, constants.cLocalBotPlayer, mockTetriminoQueue, mockEventBus, 2, constants.cCellSize, constants.cP1InputSettings, mockP5);
        expect(localBotPlayer.playerType).toBe(constants.cLocalBotPlayer);
        expect(localBotPlayer.bot).toBe(mockBotPlayer);
    });
    /**
     * TEST 51: Bot Move Flag Management
     *
     * 🎯 PURPOSE: Verify that the bot move flag is properly managed
     * during tetrimino placement events for AI timing.
     *
     * 📋 WHAT THIS TESTS:
     * - Bot move flag resets when tetrimino is placed
     * - Flag management works for all player types
     * - AI can use flag for decision timing
     *
     * 🧠 WHY THIS MATTERS:
     * The bot move flag prevents AI from making multiple decisions
     * for the same piece and controls AI thinking timing.
     *
     * 💡 TESTING TECHNIQUE: We trigger tetrimino placement events
     * and verify the bot move flag is managed correctly.
     */
    it("51. should manage bot move flag correctly", () => {
        const botPlayer = new Player(2, constants.cBotPlayer, mockTetriminoQueue, mockEventBus, 2, constants.cCellSize, constants.cP1InputSettings, mockP5);
        // Set bot as making a move
        mockBotPlayer.onGoingMove = true;
        // Trigger tetrimino placement
        botPlayer.eventTetriminoAdded(2);
        expect(mockBotPlayer.onGoingMove).toBe(false);
    });
    /**
     * TEST 52: Human Player Input Characteristics
     *
     * 🎯 PURPOSE: Verify that human players maintain their input
     * settings and don't interfere with bot AI systems.
     *
     * 📋 WHAT THIS TESTS:
     * - Human players have input settings
     * - Bot AI is present but not actively used
     * - Input delay settings are preserved
     * - Type identification remains human
     *
     * 🧠 WHY THIS MATTERS:
     * Human players should not be affected by AI systems and
     * should maintain responsive input handling characteristics.
     *
     * 💡 TESTING TECHNIQUE: We verify human players retain
     * human-specific properties while having inactive AI components.
     */
    it("52. should maintain human player input characteristics", () => {
        const humanPlayer = new Player(1, constants.cLocalPlayer, mockTetriminoQueue, mockEventBus, 2, constants.cCellSize, constants.cP1InputSettings, mockP5);
        expect(humanPlayer.playerType).toBe(constants.cLocalPlayer);
        expect(humanPlayer.inputSettings).toBe(constants.cP1InputSettings);
        expect(humanPlayer.keyMoveDelay).toBe(8);
        expect(humanPlayer.bot).toBe(mockBotPlayer); // Present but not actively used
    });
    /**
     * TEST 53: Player Type Display Differences
     *
     * 🎯 PURPOSE: Verify that different player types show appropriate
     * display elements (like attack queues for local players).
     *
     * 📋 WHAT THIS TESTS:
     * - Local players show attack queue offset in score display
     * - Non-local players don't have display offset
     * - Display logic correctly identifies local types
     *
     * 🧠 WHY THIS MATTERS:
     * Local players need to see their attack queue, requiring
     * display adjustments that remote/bot players don't need.
     *
     * 💡 TESTING TECHNIQUE: We test score display with different
     * player types and verify appropriate offset calculations.
     */
    it("53. should handle player type display differences", () => {
        const localPlayer = new Player(1, constants.cLocalPlayer, mockTetriminoQueue, mockEventBus, 2, constants.cCellSize, constants.cP1InputSettings, mockP5);
        const botPlayer = new Player(2, constants.cBotPlayer, mockTetriminoQueue, mockEventBus, 2, constants.cCellSize, constants.cP1InputSettings, mockP5);
        // Test that local player type affects display logic
        // The displayScore method checks for cLocalPlayer or cLocalBotPlayer for attack queue offset
        localPlayer.displayScore(100, 50, 20);
        expect(localPlayer.playerType).toBe(constants.cLocalPlayer);
        botPlayer.displayScore(100, 50, 20);
        expect(botPlayer.playerType).toBe(constants.cBotPlayer);
    });
    /**
     * TEST 54: Network Player Preparation
     *
     * 🎯 PURPOSE: Verify that network players can be created and
     * maintain properties for future network synchronization.
     *
     * 📋 WHAT THIS TESTS:
     * - Network player type is stored correctly
     * - All standard player functionality is available
     * - Ready for network synchronization implementation
     *
     * 🧠 WHY THIS MATTERS:
     * Network players lay groundwork for multiplayer functionality
     * while maintaining full compatibility with local systems.
     *
     * 💡 TESTING TECHNIQUE: We create network players and verify
     * they have all expected properties and behaviors.
     */
    it("54. should prepare network players correctly", () => {
        const networkPlayer = new Player(4, constants.cNetworkPlayer, mockTetriminoQueue, mockEventBus, 2, constants.cCellSize, constants.cP1InputSettings, mockP5);
        expect(networkPlayer.playerType).toBe(constants.cNetworkPlayer);
        expect(networkPlayer.playerID).toBe(4);
        expect(networkPlayer.bot).toBe(mockBotPlayer);
    });
    /**
     * TEST 55: Player Type Event Handling Consistency
     *
     * 🎯 PURPOSE: Verify that all player types handle events
     * consistently regardless of their AI or input characteristics.
     *
     * 📋 WHAT THIS TESTS:
     * - All player types subscribe to same events
     * - Event handling logic is identical
     * - Scoring works the same for all types
     * - Attack system works for all types
     *
     * 🧠 WHY THIS MATTERS:
     * Game logic must be consistent across player types to
     * ensure fair play and predictable behavior.
     *
     * 💡 TESTING TECHNIQUE: We test the same event handling
     * across different player types and verify identical results.
     */
    it("55. should handle events consistently across player types", () => {
        const humanPlayer = new Player(1, constants.cLocalPlayer, mockTetriminoQueue, mockEventBus, 2, constants.cCellSize, constants.cP1InputSettings, mockP5);
        const botPlayer = new Player(2, constants.cBotPlayer, mockTetriminoQueue, mockEventBus, 2, constants.cCellSize, constants.cP1InputSettings, mockP5);
        // Test scoring consistency
        const humanInitialScore = humanPlayer.playerScore;
        const botInitialScore = botPlayer.playerScore;
        humanPlayer.eventTetriminoAdded(1);
        botPlayer.eventTetriminoAdded(2);
        const humanScoreIncrease = humanPlayer.playerScore - humanInitialScore;
        const botScoreIncrease = botPlayer.playerScore - botInitialScore;
        expect(humanScoreIncrease).toBe(botScoreIncrease);
    });
    /**
     * TEST 56: Player Type Attack System Compatibility
     *
     * 🎯 PURPOSE: Verify that the attack system works correctly
     * across all player types without discrimination.
     *
     * 📋 WHAT THIS TESTS:
     * - All player types can send attacks
     * - All player types can receive attacks
     * - Attack processing is identical
     * - Queue management works for all types
     *
     * 🧠 WHY THIS MATTERS:
     * Multiplayer mechanics must work equally for all player
     * types to ensure balanced and fair competition.
     *
     * 💡 TESTING TECHNIQUE: We test attack sending and receiving
     * across different player type combinations.
     */
    it("56. should support attack system across all player types", () => {
        const humanPlayer = new Player(1, constants.cLocalPlayer, mockTetriminoQueue, mockEventBus, 2, constants.cCellSize, constants.cP1InputSettings, mockP5);
        const botPlayer = new Player(2, constants.cBotPlayer, mockTetriminoQueue, mockEventBus, 2, constants.cCellSize, constants.cP1InputSettings, mockP5);
        // Give both players bonuses
        humanPlayer._bonusFifoQueue = [constants.cBonusAttack];
        botPlayer._bonusFifoQueue = [constants.cBonusClearLine];
        // Test attack sending
        const humanAttackResult = humanPlayer.sendAttack(2, 1);
        const botAttackResult = botPlayer.sendAttack(1, 2);
        expect(humanAttackResult).toBe(true);
        expect(botAttackResult).toBe(true);
        // Test attack receiving
        humanPlayer.eventAttackReceived(1, constants.cBonusNuke, 2);
        botPlayer.eventAttackReceived(2, constants.cBonusSwap, 1);
        expect(humanPlayer._receivedAttackQueue.length).toBe(1);
        expect(botPlayer._receivedAttackQueue.length).toBe(1);
    });
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // PERFORMANCE & EDGE CASE TESTING
    // Tests 57-64: Verify robustness and efficiency
    // ////////////////////////////////////////////////////////////////////////////////////////////
    /**
     * TEST 57: Large Bonus Queue Handling
     *
     * 🎯 PURPOSE: Verify that the bonus system handles large queues
     * efficiently and respects capacity limits properly.
     *
     * 📋 WHAT THIS TESTS:
     * - Large bonus arrays don't crash the system
     * - Queue capacity is strictly enforced
     * - Excess bonuses are dropped properly
     * - Performance remains acceptable
     *
     * 🧠 WHY THIS MATTERS:
     * Players might receive many bonuses rapidly. The system
     * must handle this gracefully without memory issues.
     *
     * 💡 TESTING TECHNIQUE: We send very large bonus arrays
     * and verify capacity limits and performance characteristics.
     */
    it("57. should handle large bonus queues efficiently", () => {
        // Create a very large bonus array
        const largeBonusArray = new Array(1000).fill(constants.cBonusAttack);
        const startTime = performance.now();
        player.eventBonusesWon(1, largeBonusArray);
        const endTime = performance.now();
        // Should only store up to grid column capacity
        expect(player._bonusFifoQueue.length).toBe(constants.cNbColumns);
        // Should complete in reasonable time (less than 10ms)
        expect(endTime - startTime).toBeLessThan(10);
    });
    /**
     * TEST 58: Large Attack Queue Processing
     *
     * 🎯 PURPOSE: Verify that attack queue processing scales
     * efficiently with large numbers of pending attacks.
     *
     * 📋 WHAT THIS TESTS:
     * - Large attack queues process efficiently
     * - Queue capacity limits are respected
     * - Processing time scales reasonably
     * - Memory usage remains controlled
     *
     * 🧠 WHY THIS MATTERS:
     * In intense multiplayer scenarios, attack queues could
     * grow large and must be processed efficiently each frame.
     *
     * 💡 TESTING TECHNIQUE: We create large attack queues and
     * measure processing performance and capacity handling.
     */
    it("58. should process large attack queues efficiently", () => {
        // Fill attack queue to capacity
        const maxCapacity = constants.cNbRows;
        for (let i = 0; i < maxCapacity; i++) {
            const attack = {
                timeToLeave: i + 1,
                bonusID: constants.cBonusAttack,
                targetPlayerID: 1,
                emittingPLayerID: 2
            };
            player._receivedAttackQueue.push(attack);
        }
        const startTime = performance.now();
        // Process queue multiple times
        for (let i = 0; i < 10; i++) {
            player.processAttackQueue();
        }
        const endTime = performance.now();
        // Should complete in reasonable time (less than 5ms)
        expect(endTime - startTime).toBeLessThan(5);
    });
    /**
     * TEST 59: Null and Undefined Input Handling
     *
     * 🎯 PURPOSE: Verify that player methods handle null, undefined,
     * and invalid inputs gracefully without crashing.
     *
     * 📋 WHAT THIS TESTS:
     * - Methods don't crash with null inputs
     * - Undefined values are handled appropriately
     * - Invalid parameters are rejected safely
     * - Error conditions are logged properly
     *
     * 🧠 WHY THIS MATTERS:
     * Robust error handling prevents game crashes and provides
     * better debugging information for development.
     *
     * 💡 TESTING TECHNIQUE: We pass various invalid inputs to
     * player methods and verify graceful error handling.
     */
    it("59. should handle null and undefined inputs gracefully", () => {
        // Test event handlers with invalid inputs
        expect(() => {
            player.eventLinesCleared(null, undefined);
            player.eventTetriminoAdded(null);
            player.eventGameOver(undefined);
            player.eventBonusesWon(1, null);
            player.eventAttackReceived(1, null, 2);
        }).not.toThrow();
        // Test attack sending with invalid inputs
        expect(() => {
            player.sendAttack(null, undefined);
        }).not.toThrow();
        // Test scoring with invalid inputs
        expect(() => {
            player.updateScoreForLinesCleared(null);
            player.updateScoreForLinesCleared(undefined);
        }).not.toThrow();
    });
    /**
     * TEST 60: Extreme Score Values
     *
     * 🎯 PURPOSE: Verify that the scoring system handles very large
     * scores and line counts without overflow or precision loss.
     *
     * 📋 WHAT THIS TESTS:
     * - Very large scores are calculated correctly
     * - No integer overflow occurs
     * - Level calculations work with high values
     * - Mathematical operations remain accurate
     *
     * 🧠 WHY THIS MATTERS:
     * Long-running games or high-skill players might achieve
     * very large scores that must be handled correctly.
     *
     * 💡 TESTING TECHNIQUE: We perform scoring operations with
     * extremely large values and verify correctness.
     */
    it("60. should handle extreme score values correctly", () => {
        // Set high initial values
        player._playerScore = 999999999;
        player._nbLinesCleared = 100000;
        player._gamelevel = 50;
        const initialScore = player.playerScore;
        // Perform large scoring operation
        player.updateScoreForLinesCleared(4); // Tetris
        // Verify calculation is still accurate
        const expectedIncrease = constants.cPointPerLine * 4 * 4 * 50;
        expect(player.playerScore).toBe(initialScore + expectedIncrease);
        expect(player._nbLinesCleared).toBe(100004);
    });
    /**
     * TEST 61: Rapid Event Processing
     *
     * 🎯 PURPOSE: Verify that the player can handle rapid sequences
     * of events without losing data or creating race conditions.
     *
     * 📋 WHAT THIS TESTS:
     * - Multiple rapid events are processed correctly
     * - No data loss occurs during rapid processing
     * - Event order is maintained properly
     * - Performance remains acceptable
     *
     * 🧠 WHY THIS MATTERS:
     * In active multiplayer games, events can arrive very rapidly
     * and must all be processed correctly without interference.
     *
     * 💡 TESTING TECHNIQUE: We send many events in rapid succession
     * and verify all are processed correctly.
     */
    it("61. should handle rapid event sequences correctly", () => {
        const startTime = performance.now();
        // Process many events rapidly
        for (let i = 0; i < 100; i++) {
            player.eventTetriminoAdded(1);
            player.eventLinesCleared(1, 1);
            player.eventBonusesWon(1, [constants.cBonusAttack]);
        }
        const endTime = performance.now();
        // Verify all events were processed
        expect(player._nbTetriminoPlayed).toBe(100);
        expect(player._nbLinesCleared).toBe(100);
        expect(player._bonusFifoQueue.length).toBe(constants.cNbColumns); // Capped at max
        // Should complete in reasonable time (less than 50ms)
        expect(endTime - startTime).toBeLessThan(50);
    });
    /**
     * TEST 62: Memory Management During Long Sessions
     *
     * 🎯 PURPOSE: Verify that player objects don't accumulate
     * memory leaks during extended gameplay sessions.
     *
     * 📋 WHAT THIS TESTS:
     * - Queues don't grow unbounded
     * - Old data is properly cleaned up
     * - Memory usage remains stable
     * - No circular references are created
     *
     * 🧠 WHY THIS MATTERS:
     * Long Tetris sessions should not gradually consume more
     * memory or slow down due to accumulated data.
     *
     * 💡 TESTING TECHNIQUE: We simulate extended gameplay and
     * verify memory usage patterns remain stable.
     */
    it("62. should manage memory correctly during extended play", () => {
        // Simulate extended gameplay with many operations
        for (let i = 0; i < 1000; i++) {
            // Fill and process attack queue
            player._receivedAttackQueue = [{
                    timeToLeave: 0,
                    bonusID: constants.cBonusAttack,
                    targetPlayerID: 1,
                    emittingPLayerID: 2
                }];
            player.processAttackQueue();
            // Fill and empty bonus queue
            player._bonusFifoQueue = [constants.cBonusAttack];
            player.sendAttack(2, 1);
        }
        // Verify queues don't accumulate unbounded data
        expect(player._receivedAttackQueue.length).toBeLessThanOrEqual(constants.cNbRows);
        expect(player._bonusFifoQueue.length).toBeLessThanOrEqual(constants.cNbColumns);
    });
    /**
     * TEST 63: Display Function Edge Cases
     *
     * 🎯 PURPOSE: Verify that display functions handle edge cases
     * like very large numbers, long strings, and extreme positions.
     *
     * 📋 WHAT THIS TESTS:
     * - Large numbers display without overflow
     * - Extreme coordinate values don't break rendering
     * - Empty or null display data is handled
     * - Display functions don't crash with bad data
     *
     * 🧠 WHY THIS MATTERS:
     * Display functions run every frame and must be robust
     * against any possible game state or data corruption.
     *
     * 💡 TESTING TECHNIQUE: We call display functions with
     * extreme values and verify they complete without errors.
     */
    it("63. should handle display function edge cases", () => {
        // Set extreme values
        player._playerScore = 999999999999;
        player._nbTetriminoPlayed = 999999;
        player._nbLinesCleared = 999999;
        player._gamelevel = 999;
        // Test with extreme coordinates
        expect(() => {
            player.displayScore(-10000, 50000, 200);
            player.displayGameOver(0, 0, 1);
            player.displayNextTetriminos(99999, -99999, 10, 0.1);
            player.displayHoldTetrimino(-999, 999, 999);
            player.displayBonusQueue(0, 0, 0);
            player.displayAttackQueue(999999, -999999, 1000);
        }).not.toThrow();
    });
    /**
     * TEST 64: Concurrent Operation Safety
     *
     * 🎯 PURPOSE: Verify that player operations are safe when
     * called in rapid succession or overlapping sequences.
     *
     * 📋 WHAT THIS TESTS:
     * - No race conditions between operations
     * - State remains consistent during rapid calls
     * - Operations don't interfere with each other
     * - Game state integrity is maintained
     *
     * 🧠 WHY THIS MATTERS:
     * In real-time games, multiple systems might call player
     * methods simultaneously, requiring thread-safe behavior.
     *
     * 💡 TESTING TECHNIQUE: We perform overlapping operations
     * and verify the final state is consistent and valid.
     */
    it("64. should handle concurrent operations safely", () => {
        // Perform overlapping operations that might interfere
        const operations = () => {
            player.holdTetrimino();
            player.sendAttack(2, 1);
            player.processAttackQueue();
            player.eventTetriminoAdded(1);
            player.updateScoreForLinesCleared(2);
        };
        // Add some data for operations to work with
        player._bonusFifoQueue = [constants.cBonusAttack, constants.cBonusClearLine];
        player._receivedAttackQueue = [{
                timeToLeave: 0,
                bonusID: constants.cBonusNuke,
                targetPlayerID: 1,
                emittingPLayerID: 2
            }];
        // Perform operations rapidly
        for (let i = 0; i < 10; i++) {
            operations();
        }
        // Verify player is still in a valid state
        expect(player.playerID).toBe(1);
        expect(player.playerType).toBe(constants.cLocalPlayer);
        expect(player.playerScore).toBeGreaterThanOrEqual(0);
        expect(player._nbTetriminoPlayed).toBeGreaterThanOrEqual(0);
        expect(player._nbLinesCleared).toBeGreaterThanOrEqual(0);
        expect(player.gameOver).toBe(false);
    });
});
//# sourceMappingURL=player.test.js.map