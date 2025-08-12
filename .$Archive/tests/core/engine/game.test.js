/**
 * COMPREHENSIVE GAME CLASS UNIT TESTS
 *
 * This test file provides complete coverage of the Game class, which is the central orchestrator
 * of the Tetris game. The Game class manages multiple players, handles input, processes game
 * logic, and coordinates all game subsystems.
 *
 * 📚 LEARNING OBJECTIVES FOR JUNIOR DEVELOPERS:
 * 1. Understanding comprehensive unit testing strategies
 * 2. Learning proper mocking techniques for complex dependencies
 * 3. Testing private methods and internal state
 * 4. Handling browser APIs in tests (navigator.getGamepads)
 * 5. Testing event-driven architectures
 * 6. Validating complex multi-object interactions
 *
 * 🧪 TESTING TECHNIQUES DEMONSTRATED:
 * - Dependency injection and mocking
 * - Private method testing using @ts-ignore
 * - Global API mocking (navigator)
 * - State validation and assertion strategies
 * - Error handling and edge case testing
 * - Integration testing within unit test framework
 *
 * 📋 TEST COVERAGE AREAS (32 COMPREHENSIVE TESTS):
 * 1-3:   Game Initialization & Dependency Setup
 * 4-9:   Player Management (Add/Remove/Validation)
 * 10-13: Score-Based Player Ranking & Targeting
 * 14-15: Event System (Grid Swapping, Tetrimino Distribution)
 * 16-17: Game Loop Processing & State Management
 * 18-19: Input Handling (Keyboard & Gamepad)
 * 20-22: Comprehensive Integration & Edge Cases
 */
// @ts-nocheck  
// ↑ This disables TypeScript type checking to allow access to private methods in tests
// This is a common testing pattern when you need to test internal implementation details
// 📦 IMPORTS: These are the modules we need to test the Game class
import { Game } from "../../../src/core/engine/game.js"; // The class we're testing
import { Player } from "../../../src/core/engine/player.js"; // Player class dependency
import { TetriminoQueue } from "../../../src/core/engine/tetriminoQueue.js"; // Queue management
import { EventBus } from "../../../src/core/engine/eventBus.js"; // Event system
import * as constants from "../../../src/shared/constants.js"; // Game constants
import * as tetrimino from "../../../src/core/engine/tetrimino.js"; // Tetrimino shapes
/**
 * 🎭 MOCKING STRATEGY EXPLANATION:
 *
 * In unit testing, we "mock" dependencies to isolate the code we're testing.
 * This means we create fake versions of other classes that behave predictably.
 *
 * WHY MOCK?
 * - Isolate the Game class from complex dependencies
 * - Control exactly what other classes return/do
 * - Make tests fast (no real p5.js rendering, no complex AI)
 * - Make tests deterministic (same results every time)
 *
 * Jest automatically replaces these modules with mock versions:
 */
jest.mock("@engine/player"); // Mock Player class - we'll control what players do
jest.mock("@engine/tetriminoQueue"); // Mock TetriminoQueue - we'll control piece generation
jest.mock("@engine/eventBus"); // Mock EventBus - we'll control event handling
jest.mock("@engine/tetrimino"); // Mock Tetrimino - we'll control piece behavior
/**
 * 🧪 TEST SUITE: describe() groups related tests together
 * This is the main test suite for the Game class
 */
describe("Game", () => {
    // 📋 TEST VARIABLES: These variables will be used across all tests
    let game; // The Game instance we're testing
    let mockP5; // Mock p5.js instance
    let mockEventBus; // Mock EventBus with Jest typing
    let mockTetriminoQueue; // Mock TetriminoQueue
    let mockPlayer; // Mock Player (not used directly but declared)
    /**
     * 🎨 MOCK P5.JS FACTORY FUNCTION
     *
     * p5.js is a graphics library used for rendering. In tests, we don't need actual rendering,
     * so we create a fake p5 object that has the methods Game expects, but they do nothing.
     *
     * This is called a "factory function" - it creates and returns mock objects.
     */
    const createMockP5 = () => {
        return {
            // Mock the background() method that clears the screen
            background: jest.fn(),
            // Mock keyIsDown() method that checks if a key is pressed
            keyIsDown: jest.fn(),
            // Mock createVector() method that creates position vectors
            createVector: jest.fn(() => ({ x: 0, y: 0 })),
        }; // 'as any' tells TypeScript to ignore type checking for this mock
    };
    /**
     * 👤 MOCK PLAYER FACTORY FUNCTION
     *
     * This function creates a complete mock Player object with all the properties and methods
     * that the Game class expects. This is a complex mock because Player is a complex class.
     *
     * @param playerID - The ID number for this player (0-7)
     * @param score - The player's score (default: 0)
     * @returns A fully mocked Player object that behaves predictably in tests
     */
    const createMockPlayer = (playerID, score = 0) => {
        return {
            // Basic player properties
            playerID, // Unique identifier for this player
            playerScore: score, // Current score
            playerType: constants.cLocalPlayer, // Type: local human player
            gameOver: false, // Game over state
            gamelevel: 1, // Current difficulty level
            cellSize: 20, // Size of game cells in pixels
            keyMoveDelay: 0, // Input timing control
            inputSettings: constants.cP1InputSettings, // Keyboard mappings
            // Mock grid object with essential methods
            grid: {
                columnsNb: 10, // Standard Tetris width
                removeCompletedLinesAndDisplayBlink: jest.fn(), // Line clearing with animation
                displayGrid: jest.fn(), // Render the grid
            },
            // Mock tetrimino (falling piece) with all movement methods
            tetrimino: {
                updatePosition: jest.fn(() => false), // Update piece position, return if moved
                displayShadow: jest.fn(), // Show where piece will land
                display: jest.fn(), // Render the piece
                moveHorizontally: jest.fn(), // Left/right movement
                rotate: jest.fn(), // Rotation
                drop: jest.fn(), // Hard drop to bottom
                speed: 1, // Fall speed
            },
            // Additional player features
            holdedTetrimino: null, // Piece in hold area
            bot: { makeMove: jest.fn() }, // AI logic (if this becomes a bot)
            // Display and interaction methods
            processAttackQueue: jest.fn(), // Handle incoming attacks
            displayAttackQueue: jest.fn(), // Show attack queue
            displayScore: jest.fn(), // Show player's score
            displayNextTetriminos: jest.fn(), // Show upcoming pieces
            displayHoldTetrimino: jest.fn(), // Show held piece
            displayBonusQueue: jest.fn(), // Show bonus queue
            displayGameOver: jest.fn(), // Show game over screen
            holdTetrimino: jest.fn(), // Hold current piece
        }; // TypeScript escape hatch for mock object
    };
    /**
     * 🔄 SETUP AND TEARDOWN: beforeEach() runs before every individual test
     *
     * This is crucial for test isolation - each test starts with a clean slate.
     * Without this, tests could affect each other, leading to unpredictable results.
     */
    beforeEach(() => {
        // 🧹 CLEAN SLATE: Reset all mock function call histories
        // This ensures each test starts fresh without leftover data from previous tests
        jest.clearAllMocks();
        /**
         * 🌐 GLOBAL API MOCKING: Mock browser APIs that don't exist in test environment
         *
         * The Game class uses navigator.getGamepads() for controller support.
         * In Node.js test environment, this API doesn't exist, so we mock it.
         *
         * We return an array of 4 null values (standard gamepad API format)
         */
        Object.defineProperty(global, 'navigator', {
            value: {
                getGamepads: jest.fn(() => [null, null, null, null]) // No gamepads connected by default
            },
            writable: true // Allow tests to override this mock if needed
        });
        // 🏭 CREATE MOCK INSTANCES: Set up our fake dependencies
        mockP5 = createMockP5(); // Fake p5.js for rendering
        mockEventBus = new EventBus(); // Fake event system
        mockTetriminoQueue = new TetriminoQueue(5, 8); // Fake piece queue
        /**
         * 🎭 CONSTRUCTOR MOCKING: Make Jest return our mocks when classes are instantiated
         *
         * When Game class does 'new EventBus()', Jest will return our mockEventBus instead.
         * This is called "constructor mocking" and it's essential for dependency injection in tests.
         */
        EventBus.mockImplementation(() => mockEventBus);
        TetriminoQueue.mockImplementation(() => mockTetriminoQueue);
        // 🎮 CREATE THE GAME INSTANCE: This is what we're actually testing
        // Parameters: maxPlayers=8, bigGridsToDisplay=2, p5Handler=mockP5
        game = new Game(8, 2, mockP5);
    });
    /**
     * 🚀 GAME INITIALIZATION TESTS
     *
     * These tests verify that the Game constructor properly sets up the initial state
     * and creates all necessary dependencies. This is fundamental - if initialization
     * fails, nothing else will work.
     */
    /**
     * TEST 1: Constructor Parameter Validation
     *
     * 🎯 PURPOSE: Verify the Game constructor correctly stores the parameters we pass to it
     *
     * 📋 WHAT THIS TESTS:
     * - Game stores the number of big grids to display (2 in our test)
     * - Game initializes with 0 active players
     * - Game starts with an empty player list
     *
     * 🧠 WHY THIS MATTERS:
     * These are the foundation properties. If they're wrong, the entire game state is corrupted.
     */
    it("1. Game constructor should initialize with correct parameters", () => {
        // ✅ ASSERTION: Check that public getters return expected values
        expect(game.bigGridsToDisplay).toBe(2); // Should show 2 player grids prominently
        expect(game.activeNbOfPlayers).toBe(0); // No players added yet
        expect(game.playerContexts).toEqual([]); // Empty array of players
    });
    /**
     * TEST 2: Dependency Creation Verification
     *
     * 🎯 PURPOSE: Ensure the Game constructor creates its required dependencies
     *
     * 📋 WHAT THIS TESTS:
     * - TetriminoQueue is created with correct parameters (queue size, max players)
     * - EventBus is created for game-wide communication
     *
     * 🧠 WHY THIS MATTERS:
     * The Game is an orchestrator - it needs these systems to coordinate player actions
     * and manage the shared tetrimino sequence that keeps multiplayer fair.
     */
    it("2. Game should create TetriminoQueue and EventBus instances", () => {
        // ✅ VERIFY: Constructor calls - checking that dependencies were created correctly
        expect(TetriminoQueue).toHaveBeenCalledWith(constants.cQueueBatchSize, 8); // Queue with batch size, max 8 players
        expect(EventBus).toHaveBeenCalled(); // Event system for communication
    });
    /**
     * TEST 3: Event System Wiring
     *
     * 🎯 PURPOSE: Verify the Game subscribes to critical events during initialization
     *
     * 📋 WHAT THIS TESTS:
     * - Game listens for "swap grid" events (player bonus effect)
     * - Game listens for "send plus tetrimino" events (another bonus effect)
     *
     * 🧠 WHY THIS MATTERS:
     * These events require Game-level coordination because they affect multiple players.
     * If Game doesn't subscribe, these multiplayer features won't work.
     *
     * 💡 TESTING TECHNIQUE: expect.any(Function) means "any function" - we don't care
     * about the exact function, just that some function was passed as the event handler.
     */
    it("3. Game should subscribe to required events during initialization", () => {
        expect(mockEventBus.subscribe).toHaveBeenCalledWith(constants.cEventSwapGrid, expect.any(Function));
        expect(mockEventBus.subscribe).toHaveBeenCalledWith(constants.cEventSendPlusTetrimino, expect.any(Function));
    });
    /**
     * 👥 PLAYER MANAGEMENT TESTS
     *
     * These tests verify that the Game class can properly add, remove, and manage players.
     * Player management is critical because the Game needs to coordinate multiple players
     * in multiplayer scenarios.
     */
    /**
     * TEST 4: Player Creation and Addition
     *
     * 🎯 PURPOSE: Verify that addPlayer() correctly creates a Player and adds it to the game
     *
     * 📋 WHAT THIS TESTS:
     * - Player constructor is called with correct parameters
     * - New player is added to the game's player list
     *
     * 🧠 WHY THIS MATTERS:
     * If players aren't created correctly, they won't have the right settings, controls,
     * or connections to the game's shared systems.
     *
     * 💡 TESTING TECHNIQUE: We mock the Player constructor to return our fake player,
     * then verify both the constructor call AND that our fake player was added to the list.
     */
    it("4. addPlayer() should create and add player to game", () => {
        // 🎭 SETUP: Create a fake player and make Player constructor return it
        const mockPlayerInstance = createMockPlayer(1);
        Player.mockImplementation(() => mockPlayerInstance);
        // 🎬 ACTION: Call the method we're testing
        game.addPlayer(1, constants.cLocalPlayer, 1, 20, constants.cP1InputSettings, mockP5);
        // ✅ VERIFY: Player constructor called with correct parameters
        expect(Player).toHaveBeenCalledWith(1, // Player ID
        constants.cLocalPlayer, // Player type (human vs bot)
        mockTetriminoQueue, // Shared piece queue
        mockEventBus, // Shared event system
        1, // Starting level
        20, // Cell size for rendering
        constants.cP1InputSettings, // Keyboard controls
        mockP5 // Graphics handler
        );
        // ✅ VERIFY: Player was actually added to game's player list
        expect(game.playerContexts).toContain(mockPlayerInstance);
    });
    it("5. addPlayer() should increment activeNbOfPlayers counter", () => {
        const mockPlayerInstance = createMockPlayer(1);
        Player.mockImplementation(() => mockPlayerInstance);
        expect(game.activeNbOfPlayers).toBe(0);
        game.addPlayer(1, constants.cLocalPlayer, 1, 20, constants.cP1InputSettings, mockP5);
        expect(game.activeNbOfPlayers).toBe(1);
    });
    it("6. addPlayer() should support up to maxPlayerNb players", () => {
        const mockPlayerInstances = [];
        for (let i = 1; i <= 8; i++) {
            const mockPlayerInstance = createMockPlayer(i);
            mockPlayerInstances.push(mockPlayerInstance);
            Player.mockImplementation(() => mockPlayerInstance);
            game.addPlayer(i, constants.cLocalPlayer, 1, 20, constants.cP1InputSettings, mockP5);
        }
        expect(game.activeNbOfPlayers).toBe(8);
        expect(game.playerContexts).toHaveLength(8);
    });
    it("7. removePlayer() should remove player from game", () => {
        const mockPlayerInstance = createMockPlayer(1);
        Player.mockImplementation(() => mockPlayerInstance);
        game.addPlayer(1, constants.cLocalPlayer, 1, 20, constants.cP1InputSettings, mockP5);
        game.removePlayer(1);
        expect(game.playerContexts).not.toContain(mockPlayerInstance);
        expect(game.playerContexts).toHaveLength(0);
    });
    it("8. removePlayer() should decrement activeNbOfPlayers counter", () => {
        const mockPlayerInstance = createMockPlayer(1);
        Player.mockImplementation(() => mockPlayerInstance);
        game.addPlayer(1, constants.cLocalPlayer, 1, 20, constants.cP1InputSettings, mockP5);
        expect(game.activeNbOfPlayers).toBe(1);
        game.removePlayer(1);
        expect(game.activeNbOfPlayers).toBe(0);
    });
    it("9. removePlayer() should handle non-existent player gracefully", () => {
        const initialPlayerCount = game.activeNbOfPlayers;
        game.removePlayer(999); // Non-existent player ID
        expect(game.activeNbOfPlayers).toBe(initialPlayerCount);
        expect(() => game.removePlayer(999)).not.toThrow();
    });
    ///// SCORE-BASED RANKING TESTS //////////////////////////////////////////////////////////////////
    it("10. orderPlayersByScore() should sort players by score (highest first)", () => {
        const mockPlayer1 = createMockPlayer(1, 100);
        const mockPlayer2 = createMockPlayer(2, 500);
        const mockPlayer3 = createMockPlayer(3, 300);
        // Manually add players to test sorting
        game.playerContexts = [mockPlayer1, mockPlayer2, mockPlayer3];
        game.activeNbOfPlayers = 3;
        // Call private method using @ts-ignore
        // @ts-ignore
        game.orderPlayersByScore();
        expect(game.playerContexts[0].playerScore).toBe(500);
        expect(game.playerContexts[1].playerScore).toBe(300);
        expect(game.playerContexts[2].playerScore).toBe(100);
    });
    it("11. getNextPlayerIDByScore() should return next player in ranking", () => {
        const mockPlayer1 = createMockPlayer(1, 500);
        const mockPlayer2 = createMockPlayer(2, 300);
        const mockPlayer3 = createMockPlayer(3, 100);
        game.playerContexts = [mockPlayer1, mockPlayer2, mockPlayer3];
        game.activeNbOfPlayers = 3;
        const nextPlayerID = game.getNextPlayerIDByScore(1);
        expect(nextPlayerID).toBe(2);
    });
    it("12. getPreviousPlayerIDByScore() should return previous player in ranking", () => {
        const mockPlayer1 = createMockPlayer(1, 500);
        const mockPlayer2 = createMockPlayer(2, 300);
        const mockPlayer3 = createMockPlayer(3, 100);
        game.playerContexts = [mockPlayer1, mockPlayer2, mockPlayer3];
        game.activeNbOfPlayers = 3;
        const previousPlayerID = game.getPreviousPlayerIDByScore(2);
        expect(previousPlayerID).toBe(1);
    });
    it("13. getPlayerIDByScoreGivenAGap() should handle circular player selection", () => {
        const mockPlayer1 = createMockPlayer(1, 500);
        const mockPlayer2 = createMockPlayer(2, 300);
        const mockPlayer3 = createMockPlayer(3, 100);
        game.playerContexts = [mockPlayer1, mockPlayer2, mockPlayer3];
        game.activeNbOfPlayers = 3;
        // Test circular navigation: next after last should be first
        const nextAfterLast = game.getNextPlayerIDByScore(3);
        expect(nextAfterLast).toBe(1);
        // Test circular navigation: previous before first should be last
        const previousBeforeFirst = game.getPreviousPlayerIDByScore(1);
        expect(previousBeforeFirst).toBe(3);
    });
    it("13b. getPlayerIDByScoreGivenAGap() should return -1 for non-existent player", () => {
        const mockPlayer1 = createMockPlayer(1, 500);
        game.playerContexts = [mockPlayer1];
        game.activeNbOfPlayers = 1;
        const result = game.getNextPlayerIDByScore(999);
        expect(result).toBe(-1);
    });
    ///// EVENT HANDLING TESTS ///////////////////////////////////////////////////////////////////////
    it("14. eventSwapGrid() should swap grids between two players", () => {
        const mockPlayer1 = createMockPlayer(1);
        const mockPlayer2 = createMockPlayer(2);
        const mockGrid1 = { id: "grid1" };
        const mockGrid2 = { id: "grid2" };
        mockPlayer1.grid = mockGrid1;
        mockPlayer2.grid = mockGrid2;
        game.playerContexts = [mockPlayer1, mockPlayer2];
        // Call private method using @ts-ignore
        // @ts-ignore
        game.eventSwapGrid(2, 1);
        expect(mockPlayer1.grid).toBe(mockGrid2);
        expect(mockPlayer2.grid).toBe(mockGrid1);
    });
    it("14b. eventSwapGrid() should handle missing players gracefully", () => {
        const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
        // Call private method using @ts-ignore
        // @ts-ignore
        game.eventSwapGrid(999, 1);
        if (constants.cLogError) {
            expect(consoleSpy).toHaveBeenCalled();
        }
        consoleSpy.mockRestore();
    });
    it("15. eventSendPlusTetrimino() should set plus tetrimino in target player hold", () => {
        const mockPlayer1 = createMockPlayer(1);
        const mockTetrimino = { type: "plus" };
        tetrimino.Tetrimino.mockImplementation(() => mockTetrimino);
        game.playerContexts = [mockPlayer1];
        // Call private method using @ts-ignore
        // @ts-ignore
        game.eventSendPlusTetrimino(1, 2);
        expect(tetrimino.Tetrimino).toHaveBeenCalledWith(mockTetriminoQueue, mockEventBus, 1, tetrimino.cPlusTetrimino, mockPlayer1.gamelevel, constants.cTetriminoDefaultColor, expect.any(Object), mockP5);
        expect(mockPlayer1.holdedTetrimino).toBe(mockTetrimino);
    });
    it("15b. eventSendPlusTetrimino() should handle missing target player gracefully", () => {
        const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
        // Call private method using @ts-ignore
        // @ts-ignore
        game.eventSendPlusTetrimino(999, 1);
        if (constants.cLogError) {
            expect(consoleSpy).toHaveBeenCalled();
        }
        consoleSpy.mockRestore();
    });
    ///// GAME LOOP TESTS ////////////////////////////////////////////////////////////////////////////
    it("16. drawGameFrame() should process all active players", () => {
        const mockPlayer1 = createMockPlayer(1);
        const mockPlayer2 = createMockPlayer(2);
        mockPlayer1.playerType = constants.cLocalPlayer;
        mockPlayer2.playerType = constants.cLocalBotPlayer;
        game.playerContexts = [mockPlayer1, mockPlayer2];
        game.activeNbOfPlayers = 2;
        game.drawGameFrame();
        // Verify p5 background is called
        expect(mockP5.background).toHaveBeenCalledWith(220);
        // Verify each player is processed
        expect(mockPlayer1.processAttackQueue).toHaveBeenCalled();
        expect(mockPlayer2.processAttackQueue).toHaveBeenCalled();
        expect(mockPlayer1.tetrimino.updatePosition).toHaveBeenCalled();
        expect(mockPlayer2.tetrimino.updatePosition).toHaveBeenCalled();
    });
    it("17. drawGameFrame() should reorder players when scores change", () => {
        const mockPlayer1 = createMockPlayer(1, 100);
        const mockPlayer2 = createMockPlayer(2, 200);
        game.playerContexts = [mockPlayer1, mockPlayer2];
        game.activeNbOfPlayers = 2;
        game._totalScore = 0; // Force score change detection
        const orderSpy = jest.spyOn(game, 'orderPlayersByScore');
        game.drawGameFrame();
        expect(orderSpy).toHaveBeenCalled();
        expect(game._totalScore).toBe(300);
    });
    it("17b. drawGameFrame() should skip reordering when scores unchanged", () => {
        const mockPlayer1 = createMockPlayer(1, 100);
        const mockPlayer2 = createMockPlayer(2, 200);
        game.playerContexts = [mockPlayer1, mockPlayer2];
        game.activeNbOfPlayers = 2;
        game._totalScore = 300; // Set to current total
        const orderSpy = jest.spyOn(game, 'orderPlayersByScore');
        game.drawGameFrame();
        expect(orderSpy).not.toHaveBeenCalled();
    });
    it("16b. drawGameFrame() should handle game over players correctly", () => {
        const mockPlayer1 = createMockPlayer(1);
        mockPlayer1.gameOver = true;
        game.playerContexts = [mockPlayer1];
        game.activeNbOfPlayers = 1;
        game.drawGameFrame();
        // Verify tetrimino position is not updated for game over players
        expect(mockPlayer1.tetrimino.updatePosition).not.toHaveBeenCalled();
    });
    it("16c. drawGameFrame() should call bot makeMove for bot players", () => {
        const mockPlayer1 = createMockPlayer(1);
        mockPlayer1.playerType = constants.cLocalBotPlayer;
        game.playerContexts = [mockPlayer1];
        game.activeNbOfPlayers = 1;
        game.drawGameFrame();
        expect(mockPlayer1.bot.makeMove).toHaveBeenCalledWith(mockPlayer1.grid);
    });
    ///// INPUT HANDLING TESTS ///////////////////////////////////////////////////////////////////////
    it("18. handleInput() should process keyboard input for player", () => {
        const mockPlayer1 = createMockPlayer(1);
        mockPlayer1.keyMoveDelay = constants.cKeyRepeatThreshold;
        mockP5.keyIsDown = jest.fn((key) => key === constants.cP1InputSettings.left);
        game.handleInput(mockPlayer1);
        expect(mockPlayer1.tetrimino.moveHorizontally).toHaveBeenCalledWith(mockPlayer1.grid, -1);
        expect(mockPlayer1.keyMoveDelay).toBe(0);
    });
    it("18b. handleInput() should respect key repeat threshold", () => {
        const mockPlayer1 = createMockPlayer(1);
        mockPlayer1.keyMoveDelay = 1; // Below threshold
        mockP5.keyIsDown = jest.fn(() => true);
        game.handleInput(mockPlayer1);
        expect(mockPlayer1.tetrimino.moveHorizontally).not.toHaveBeenCalled();
        expect(mockPlayer1.keyMoveDelay).toBe(2);
    });
    it("18c. handleInput() should handle rotation controls", () => {
        const mockPlayer1 = createMockPlayer(1);
        mockPlayer1.keyMoveDelay = constants.cKeyRepeatThreshold;
        mockP5.keyIsDown = jest.fn((key) => key === constants.cP1InputSettings.rotateRight);
        game.handleInput(mockPlayer1);
        expect(mockPlayer1.tetrimino.rotate).toHaveBeenCalledWith(mockPlayer1.grid, 1);
    });
    it("18d. handleInput() should handle acceleration", () => {
        const mockPlayer1 = createMockPlayer(1);
        mockPlayer1.keyMoveDelay = constants.cKeyRepeatThreshold;
        mockPlayer1.gamelevel = 3;
        mockP5.keyIsDown = jest.fn((key) => key === constants.cP1InputSettings.accelerate);
        game.handleInput(mockPlayer1);
        expect(mockPlayer1.tetrimino.speed).toBe(Math.max(constants.cAccelerateDefaultSpeed, 3));
    });
    it("18e. handleInput() should handle hold tetrimino", () => {
        const mockPlayer1 = createMockPlayer(1);
        mockPlayer1.keyMoveDelay = constants.cKeyRepeatThreshold;
        mockP5.keyIsDown = jest.fn((key) => key === constants.cP1InputSettings.hold);
        game.handleInput(mockPlayer1);
        expect(mockPlayer1.holdTetrimino).toHaveBeenCalled();
    });
    it("19. handleInput() should support gamepad input", () => {
        const mockPlayer1 = createMockPlayer(1);
        mockPlayer1.keyMoveDelay = constants.cKeyRepeatThreshold;
        // Create properly formed gamepad with all needed buttons
        const mockGamepad = {
            axes: [-0.8, 0.6], // Left stick left and down
            buttons: Array(20).fill({ pressed: false }).map((_, index) => {
                if (index === constants.cP1InputSettingsController.rotateLeft)
                    return { pressed: true };
                if (index === constants.cP1InputSettingsController.drop)
                    return { pressed: false };
                return { pressed: false };
            })
        };
        // Mock navigator.getGamepads() globally
        global.navigator.getGamepads = jest.fn(() => [mockGamepad]);
        game.handleInput(mockPlayer1);
        expect(mockPlayer1.tetrimino.moveHorizontally).toHaveBeenCalledWith(mockPlayer1.grid, -1);
        expect(mockPlayer1.tetrimino.speed).toBe(Math.max(constants.cAccelerateDefaultSpeed, mockPlayer1.gamelevel));
        expect(mockPlayer1.tetrimino.rotate).toHaveBeenCalledWith(mockPlayer1.grid, 1);
    });
    ///// COMPREHENSIVE GAME STATE TESTS /////////////////////////////////////////////////////////////
    it("20. Game should handle 1 to 8 players correctly", () => {
        // Test with 1 player
        let mockPlayerInstance = createMockPlayer(1);
        Player.mockImplementation(() => mockPlayerInstance);
        game.addPlayer(1, constants.cLocalPlayer, 1, 20, constants.cP1InputSettings, mockP5);
        expect(game.activeNbOfPlayers).toBe(1);
        expect(game.getNextPlayerIDByScore(1)).toBe(1); // Should return self when alone
        // Add more players up to 8
        for (let i = 2; i <= 8; i++) {
            mockPlayerInstance = createMockPlayer(i);
            Player.mockImplementation(() => mockPlayerInstance);
            game.addPlayer(i, constants.cLocalPlayer, 1, 20, constants.cP1InputSettings, mockP5);
        }
        expect(game.activeNbOfPlayers).toBe(8);
        expect(game.playerContexts).toHaveLength(8);
        // Test circular navigation with 8 players
        const nextFrom8 = game.getNextPlayerIDByScore(8);
        const prevFrom1 = game.getPreviousPlayerIDByScore(1);
        expect(nextFrom8).toBe(1);
        expect(prevFrom1).toBe(8);
    });
    ///// GETTER/SETTER TESTS ////////////////////////////////////////////////////////////////////////
    it("21. Getters should return correct values", () => {
        expect(game.bigGridsToDisplay).toBe(2);
        expect(game.activeNbOfPlayers).toBe(0);
        expect(game.playerContexts).toEqual([]);
    });
    it("22. Setters should update values correctly", () => {
        game.bigGridsToDisplay = 1;
        game.activeNbOfPlayers = 3;
        const testPlayers = [createMockPlayer(1), createMockPlayer(2)];
        game.playerContexts = testPlayers;
        expect(game.bigGridsToDisplay).toBe(1);
        expect(game.activeNbOfPlayers).toBe(3);
        expect(game.playerContexts).toBe(testPlayers);
    });
});
//# sourceMappingURL=game.test.js.map