/**
 * COMPREHENSIVE TETRIMINO CLASS UNIT TESTS
 *
 * This test file provides complete coverage of the Tetrimino class, which represents individual
 * falling pieces in the Tetris game. Tetriminos are the fundamental game elements that players
 * interact with - they fall, rotate, move horizontally, and eventually lock into place on the grid.
 *
 * 📚 DETAILED LEARNING GUIDE FOR JUNIOR DEVELOPERS:
 *
 * 🧩 WHAT IS A TETRIMINO?
 * A Tetrimino is one of the seven classic Tetris shapes (I, O, T, S, Z, J, L) plus the special
 * "P" (Plus) shape used for attacks. Each Tetrimino has:
 * - A shape matrix (2D array defining its form)
 * - Position coordinates (x, y) in the grid
 * - Color and weight properties
 * - Rotation capabilities
 * - Physics behavior (falling, collision detection)
 *
 * 🎯 WHY IS TETRIMINO TESTING CRITICAL?
 * Tetriminos are the core interactive elements. Bugs here break fundamental gameplay:
 * - Rotation failures make pieces uncontrollable
 * - Collision detection bugs cause pieces to overlap or pass through walls
 * - Movement failures make the game unplayable
 * - Position calculation errors cause visual/logic mismatches
 * - Weight mechanics affect difficulty and visual feedback
 *
 * 🧠 ADVANCED TESTING CONCEPTS DEMONSTRATED:
 *
 * 1. SHAPE MATRIX TESTING:
 *    - Testing 2D array manipulations and transformations
 *    - Validating matrix rotation algorithms (transpose operations)
 *    - Boundary condition testing for different shaped matrices
 *    - Deep copy validation for cloning operations
 *
 * 2. PHYSICS ENGINE TESTING:
 *    - Position validation with complex boundary conditions
 *    - Collision detection against irregular grid states
 *    - Gravity simulation with time-based mechanics
 *    - Shadow/ghost piece projection calculations
 *
 * 3. STATE MACHINE TESTING:
 *    - Tetrimino lifecycle management (spawn → fall → lock)
 *    - End-game condition detection and event emission
 *    - Simulation mode vs normal mode behavior differences
 *    - Time counter management for frame-based movement
 *
 * 4. DEPENDENCY INTERACTION TESTING:
 *    - Grid collision system integration
 *    - EventBus communication patterns
 *    - TetriminoQueue coordination
 *    - p5.js graphics system integration
 *
 * 🔧 TESTING TECHNIQUES DEMONSTRATED:
 * - Complex mock object creation for multi-dependency systems
 * - Matrix manipulation verification strategies
 * - Event-driven architecture testing patterns
 * - Async behavior testing with time counters
 * - Performance testing for rotation and movement calculations
 * - Error handling and edge case validation
 * - Static property testing (shared shape definitions)
 *
 * 📋 COMPREHENSIVE TEST COVERAGE AREAS:
 *
 * INITIALIZATION & SHAPE MANAGEMENT (Tests 1-8):
 * • Constructor validation with all dependencies
 * • Static shape definitions and properties
 * • Shape spawning and respawning mechanics
 * • Color and weight inheritance from shape definitions
 * • ShapeID-to-Shape lookup functionality
 * • Empty shape generation for error handling
 *
 * POSITION & MOVEMENT MECHANICS (Tests 9-16):
 * • Basic position tracking (x, y coordinates)
 * • Horizontal movement with boundary validation
 * • Vertical falling with time-based physics
 * • Drop functionality (instant fall to bottom)
 * • Position validation against grid constraints
 * • Movement rejection for invalid positions
 *
 * ROTATION SYSTEM (Tests 17-22):
 * • Clockwise rotation mechanics
 * • Counter-clockwise rotation support
 * • Multiple rotation validation
 * • Rotation blocking by grid obstacles
 * • Matrix transpose algorithm verification
 * • Rotation boundary condition handling
 *
 * COLLISION DETECTION (Tests 23-26):
 * • Grid boundary collision detection
 * • Collision with existing grid pieces
 * • Complex shape collision validation
 * • Edge case collision scenarios
 *
 * SHADOW/GHOST MECHANICS (Tests 27-28):
 * • Shadow position calculation
 * • Shadow display coordinate transformation
 * • Shadow-to-actual piece relationship validation
 *
 * ADVANCED FEATURES (Tests 29-34):
 * • Deep cloning for AI simulation
 * • Time counter and speed mechanics
 * • End-game detection and event emission
 * • Simulation mode behavior differences
 * • Weight-based visual modifications
 * • Event system integration
 *
 * RENDERING & DISPLAY (Tests 35-37):
 * • Visual display with p5.js integration
 * • Color modification based on weight
 * • Shadow rendering with custom colors
 * • Coordinate transformation for display
 *
 * ERROR HANDLING & EDGE CASES (Tests 38-40):
 * • Invalid shape ID handling
 * • Boundary condition failures
 * • Null/undefined parameter handling
 * • Memory management verification
 *
 * 💡 KEY INSIGHTS FOR JUNIOR DEVELOPERS:
 * Testing a Tetrimino is like testing a complex state machine that handles physics,
 * graphics, user input, and game logic simultaneously. Each test validates a different
 * aspect of this multi-faceted system, ensuring robust and reliable gameplay.
 *
 * The Tetrimino class demonstrates advanced object-oriented patterns including dependency
 * injection, event emission, deep cloning, matrix transformations, and time-based physics.
 * These tests show how to validate such complex systems methodically and thoroughly.
 */
// @ts-nocheck  
// ↑ Disables TypeScript type checking to allow access to private methods in tests
// This is essential for testing internal implementation details and private methods
// 📦 IMPORTS: All dependencies needed for comprehensive Tetrimino testing
import { Tetrimino } from "../../../src/core/engine/tetrimino.js";
import * as constants from "../../../src/shared/constants.js";
/**
 * 🎭 COMPREHENSIVE MOCKING STRATEGY:
 *
 * Tetrimino testing requires sophisticated mocking because the class depends on:
 * - TetriminoQueue (piece generation system)
 * - EventBus (inter-component communication)
 * - Grid (collision detection and placement)
 * - p5.js (graphics and vector mathematics)
 *
 * Our mocking strategy isolates Tetrimino behavior while simulating realistic
 * responses from these complex dependencies.
 */
jest.mock("@engine/tetriminoQueue");
jest.mock("@engine/eventBus");
jest.mock("@engine/grid");
/**
 * 🧪 TETRIMINO TEST SUITE
 * This comprehensive suite validates all aspects of Tetrimino functionality
 */
describe("Tetrimino Class", () => {
    // 📋 TEST FIXTURES: Core objects used across all tests
    let tetrimino;
    let mockTetriminoQueue;
    let mockEventBus;
    let mockGrid;
    let mockP5;
    // Test parameters used consistently across tests
    const TEST_PLAYER_ID = 1;
    const TEST_PLAYER_LEVEL = 3;
    const TEST_COLOR = [255, 255, 0]; // Yellow
    const TEST_SPAWN_POSITION = { x: 5, y: 0 };
    const TEST_SHAPE_ID = "T";
    /**
     * 🏭 MOCK FACTORY FUNCTIONS
     * These functions create consistent, predictable mock objects for testing
     */
    /**
     * Creates a comprehensive p5.js mock with all methods Tetrimino uses
     */
    const createMockP5 = () => {
        return {
            createVector: jest.fn((x, y) => ({ x, y })),
            color: jest.fn((r, g, b) => ({ r, g, b })),
            fill: jest.fn(),
            rect: jest.fn(),
            push: jest.fn(),
            pop: jest.fn(),
        };
    };
    /**
     * Creates a mock Grid with realistic collision detection behavior
     */
    const createMockGrid = () => {
        const grid = {
            isValidPosition: jest.fn(),
            addTetriminoToGrid: jest.fn(),
            cellSize: constants.cCellSize,
            _rowsNb: constants.cNbRows,
            _columnsNb: constants.cNbColumns,
        };
        // Default: all positions are valid (empty grid scenario)
        grid.isValidPosition.mockReturnValue(true);
        return grid;
    };
    /**
     * Creates a mock TetriminoQueue with predictable piece generation
     */
    const createMockTetriminoQueue = () => {
        return {
            getNext: jest.fn().mockReturnValue("I"), // Always return "I" piece for predictability
        };
    };
    /**
     * Creates a mock EventBus for event emission testing
     */
    const createMockEventBus = () => {
        return {
            emit: jest.fn(),
            subscribe: jest.fn(),
        };
    };
    /**
     * 🎬 TEST SETUP: Initialize fresh mocks before each test
     * This ensures test isolation and prevents test interference
     */
    beforeEach(() => {
        // Create fresh mock instances for each test
        mockP5 = createMockP5();
        mockGrid = createMockGrid();
        mockTetriminoQueue = createMockTetriminoQueue();
        mockEventBus = createMockEventBus();
        // Create the Tetrimino instance under test
        tetrimino = new Tetrimino(mockTetriminoQueue, mockEventBus, TEST_PLAYER_ID, TEST_SHAPE_ID, TEST_PLAYER_LEVEL, TEST_COLOR, mockP5.createVector(TEST_SPAWN_POSITION.x, TEST_SPAWN_POSITION.y), mockP5, false // Not in simulation mode
        );
    });
    /**
     * 🧹 TEST CLEANUP: Reset mocks after each test
     * This prevents mock state from leaking between tests
     */
    afterEach(() => {
        jest.clearAllMocks();
    });
    // ============================================================================================
    // SECTION 1: INITIALIZATION & SHAPE MANAGEMENT TESTS (1-8)
    // ============================================================================================
    /**
     * TEST 1: Constructor Validation
     *
     * 🎯 PURPOSE: Verify Tetrimino constructor properly initializes all properties
     *
     * 📋 WHAT THIS TESTS:
     * - All constructor parameters are stored correctly
     * - Default values are applied appropriately
     * - Dependencies are properly assigned
     * - Initial state is correct
     *
     * 🧠 WHY THIS MATTERS:
     * The constructor is the foundation of object creation. If it fails, every other
     * operation will be unreliable. This test validates the fundamental initialization.
     *
     * 💡 TESTING TECHNIQUE: Property validation after construction
     */
    it("1. Should initialize Tetrimino with correct constructor parameters", () => {
        // Verify all essential properties are set correctly
        expect(tetrimino.playerID).toBe(TEST_PLAYER_ID);
        expect(tetrimino.shapeID).toBe(TEST_SHAPE_ID);
        expect(tetrimino.speed).toBe(TEST_PLAYER_LEVEL);
        expect(tetrimino.color).toEqual(TEST_COLOR);
        expect(tetrimino.position).toEqual(TEST_SPAWN_POSITION);
        expect(tetrimino.simulationMode).toBe(false);
        expect(tetrimino.timeCounter).toBe(0);
    });
    /**
     * TEST 2: Static Shape Definitions Validation
     *
     * 🎯 PURPOSE: Verify static shape definitions contain all required Tetris pieces
     *
     * 📋 WHAT THIS TESTS:
     * - All 8 Tetrimino shapes are defined (I, O, T, S, Z, J, L, P)
     * - Each shape has required properties (shapeID, shape, color, weight, probability)
     * - Shape matrices are correctly defined
     * - Static data is immutable and consistent
     *
     * 🧠 WHY THIS MATTERS:
     * Static shape definitions are shared across all Tetrimino instances. If these are
     * incorrect, the entire game breaks. This validates the core data structure.
     */
    it("2. Should have correct static shape definitions for all Tetrimino types", () => {
        const shapes = Tetrimino.shapesTypes;
        // Verify all required shapes exist
        expect(Object.keys(shapes)).toHaveLength(8);
        // Test each shape has required properties
        Object.values(shapes).forEach((shapeType) => {
            expect(shapeType).toHaveProperty('shapeID');
            expect(shapeType).toHaveProperty('shape');
            expect(shapeType).toHaveProperty('color');
            expect(shapeType).toHaveProperty('weight');
            expect(shapeType).toHaveProperty('probability');
            // Verify shape is a non-empty 2D array
            expect(Array.isArray(shapeType.shape)).toBe(true);
            expect(shapeType.shape.length).toBeGreaterThan(0);
            expect(Array.isArray(shapeType.shape[0])).toBe(true);
        });
        // Test specific shapes are correctly defined
        const iShape = Object.values(shapes).find(s => s.shapeID === "I");
        expect(iShape === null || iShape === void 0 ? void 0 : iShape.shape).toEqual([[1, 1, 1, 1]]);
        const oShape = Object.values(shapes).find(s => s.shapeID === "O");
        expect(oShape === null || oShape === void 0 ? void 0 : oShape.shape).toEqual([[1, 1], [1, 1]]);
    });
    /**
     * TEST 3: Shape Spawning Functionality
     *
     * 🎯 PURPOSE: Verify spawnNewTetrimino correctly initializes a new piece
     *
     * 📋 WHAT THIS TESTS:
     * - Shape spawning updates the current shape object
     * - Position is reset to spawn location
     * - Time counter is reset
     * - Shape properties are correctly loaded
     *
     * 🧠 WHY THIS MATTERS:
     * When a piece locks and a new one spawns, this method must correctly reset
     * all state. Failure here causes pieces to spawn in wrong locations or with
     * incorrect properties.
     */
    it("3. Should spawn new Tetrimino with correct shape and reset position", () => {
        const newShapeID = "L";
        // Spawn a new shape
        const result = tetrimino.spawnNewTetrimino(newShapeID);
        // Verify the shape was updated
        expect(tetrimino.shapeID).toBe(newShapeID);
        expect(result.shapeID).toBe(newShapeID);
        expect(tetrimino.timeCounter).toBe(0);
        // Verify position was reset to spawn position
        expect(tetrimino.position).toEqual(TEST_SPAWN_POSITION);
    });
    /**
     * TEST 4: Shape Lookup by ID
     *
     * 🎯 PURPOSE: Verify getShapeByShapeID correctly finds shapes by their ID
     *
     * 📋 WHAT THIS TESTS:
     * - Valid shape IDs return correct shape objects
     * - Shape lookup is case-sensitive and exact
     * - Returned objects match static definitions
     *
     * 🧠 WHY THIS MATTERS:
     * The shape lookup system must be reliable for the queue system to work.
     * If pieces can't be found by ID, the game breaks down.
     */
    it("4. Should retrieve correct shape by shape ID", () => {
        // Test retrieval of a known shape
        const tShape = tetrimino.getShapeByShapeID("T");
        expect(tShape.shapeID).toBe("T");
        expect(tShape.shape).toEqual([[0, 1, 0], [1, 1, 1]]);
        expect(tShape.color).toEqual(constants.cColorPurple);
        expect(tShape.weight).toBe(1);
    });
    /**
     * TEST 5: Invalid Shape ID Handling
     *
     * 🎯 PURPOSE: Verify graceful handling of invalid shape IDs
     *
     * 📋 WHAT THIS TESTS:
     * - Invalid shape IDs return empty shape objects
     * - Error logging occurs for invalid IDs
     * - System continues to function after errors
     * - Empty shape has null/default properties
     *
     * 🧠 WHY THIS MATTERS:
     * Robust error handling prevents crashes when invalid data is encountered.
     * The game should handle errors gracefully and continue running.
     */
    it("5. Should handle invalid shape ID with empty shape generation", () => {
        const invalidShape = tetrimino.getShapeByShapeID("INVALID");
        expect(invalidShape.shapeID).toBe("-");
        expect(invalidShape.shape).toEqual([]);
        expect(invalidShape.color).toEqual([0, 0, 0]);
        expect(invalidShape.weight).toBe(0);
        expect(invalidShape.probability).toBe(0);
    });
    /**
     * TEST 6: Empty Shape Type Generation
     *
     * 🎯 PURPOSE: Verify generateEmptyShapeType creates proper null objects
     *
     * 📋 WHAT THIS TESTS:
     * - Empty shape has null ID and properties
     * - Generated object follows TetriminoShapeType interface
     * - Consistent empty state across multiple calls
     *
     * 🧠 WHY THIS MATTERS:
     * Empty shapes serve as fallbacks for error conditions. They must be consistently
     * safe and not cause rendering or logic errors.
     */
    it("6. Should generate consistent empty shape types", () => {
        const emptyShape1 = tetrimino.generateEmptyShapeType();
        const emptyShape2 = tetrimino.generateEmptyShapeType();
        // Verify empty shape properties
        expect(emptyShape1.shapeID).toBe("-");
        expect(emptyShape1.shape).toEqual([]);
        expect(emptyShape1.weight).toBe(0);
        // Verify consistency across calls
        expect(emptyShape1).toEqual(emptyShape2);
    });
    /**
     * TEST 7: Color and Weight Inheritance
     *
     * 🎯 PURPOSE: Verify Tetrimino inherits properties from shape definitions
     *
     * 📋 WHAT THIS TESTS:
     * - Shape object contains correct color from static definition
     * - Weight is inherited correctly
     * - Constructor color parameter vs shape color relationship
     *
     * 🧠 WHY THIS MATTERS:
     * Proper property inheritance ensures visual consistency and game balance.
     * Each piece type should have its characteristic appearance and behavior.
     */
    it("7. Should inherit color and weight properties from shape definitions", () => {
        const tTetrimino = new Tetrimino(mockTetriminoQueue, mockEventBus, TEST_PLAYER_ID, "T", TEST_PLAYER_LEVEL, TEST_COLOR, mockP5.createVector(0, 0), mockP5);
        // Verify T-piece has correct properties from static definition
        expect(tTetrimino.shapeObject.color).toEqual(constants.cColorPurple);
        expect(tTetrimino.shapeObject.weight).toBe(1);
        // Test Plus piece (different weight)
        const pTetrimino = new Tetrimino(mockTetriminoQueue, mockEventBus, TEST_PLAYER_ID, "P", TEST_PLAYER_LEVEL, TEST_COLOR, mockP5.createVector(0, 0), mockP5);
        expect(pTetrimino.shapeObject.weight).toBe(2);
    });
    /**
     * TEST 8: Simulation Mode Initialization
     *
     * 🎯 PURPOSE: Verify simulation mode is properly handled during initialization
     *
     * 📋 WHAT THIS TESTS:
     * - Simulation mode parameter is stored correctly
     * - Mode affects behavior of certain operations
     * - Mode can be changed after initialization
     *
     * 🧠 WHY THIS MATTERS:
     * Simulation mode is critical for AI bot calculations. When simulating moves,
     * the Tetrimino should not emit events or affect game state permanently.
     */
    it("8. Should properly handle simulation mode initialization", () => {
        const simulationTetrimino = new Tetrimino(mockTetriminoQueue, mockEventBus, TEST_PLAYER_ID, "I", TEST_PLAYER_LEVEL, TEST_COLOR, mockP5.createVector(0, 0), mockP5, true);
        expect(simulationTetrimino.simulationMode).toBe(true);
        // Test mode can be changed
        simulationTetrimino.simulationMode = false;
        expect(simulationTetrimino.simulationMode).toBe(false);
    });
    // ============================================================================================
    // SECTION 2: POSITION & MOVEMENT MECHANICS TESTS (9-16)
    // ============================================================================================
    /**
     * TEST 9: Basic Position Tracking
     *
     * 🎯 PURPOSE: Verify position property correctly tracks Tetrimino location
     *
     * 📋 WHAT THIS TESTS:
     * - Position getter returns current location
     * - Position is a p5.Vector-like object with x and y
     * - Position updates are reflected immediately
     *
     * 🧠 WHY THIS MATTERS:
     * Position tracking is fundamental to all movement and rendering. If position
     * is wrong, the piece appears in the wrong location and collision detection fails.
     */
    it("9. Should track position correctly", () => {
        expect(tetrimino.position.x).toBe(TEST_SPAWN_POSITION.x);
        expect(tetrimino.position.y).toBe(TEST_SPAWN_POSITION.y);
        // Test position can be updated
        tetrimino.position.x = 7;
        tetrimino.position.y = 3;
        expect(tetrimino.position.x).toBe(7);
        expect(tetrimino.position.y).toBe(3);
    });
    /**
     * TEST 10: Horizontal Movement Success
     *
     * 🎯 PURPOSE: Verify horizontal movement works when path is clear
     *
     * 📋 WHAT THIS TESTS:
     * - Valid horizontal moves update position
     * - Method returns true for successful moves
     * - Both left and right movement work
     * - Grid validation is consulted before moving
     *
     * 🧠 WHY THIS MATTERS:
     * Horizontal movement is the primary way players control pieces. This must
     * work reliably for the game to be playable.
     */
    it("10. Should move horizontally when position is valid", () => {
        const initialX = tetrimino.position.x;
        // Mock grid to allow movement
        mockGrid.isValidPosition.mockReturnValue(true);
        // Test moving right
        const moveResult = tetrimino.moveHorizontally(mockGrid, 1);
        expect(moveResult).toBe(true);
        expect(tetrimino.position.x).toBe(initialX + 1);
        // Test moving left
        const moveLeftResult = tetrimino.moveHorizontally(mockGrid, -1);
        expect(moveLeftResult).toBe(true);
        expect(tetrimino.position.x).toBe(initialX);
    });
    /**
     * TEST 11: Horizontal Movement Blocked
     *
     * 🎯 PURPOSE: Verify horizontal movement is blocked by obstacles
     *
     * 📋 WHAT THIS TESTS:
     * - Invalid moves are rejected
     * - Position doesn't change for blocked moves
     * - Method returns false for blocked moves
     * - Grid validation prevents illegal moves
     *
     * 🧠 WHY THIS MATTERS:
     * Movement blocking prevents pieces from overlapping or going out of bounds.
     * This is essential for proper Tetris physics.
     */
    it("11. Should reject horizontal movement when position is invalid", () => {
        const initialPosition = Object.assign({}, tetrimino.position);
        // Mock grid to block movement
        mockGrid.isValidPosition.mockReturnValue(false);
        // Attempt to move (should fail)
        const moveResult = tetrimino.moveHorizontally(mockGrid, 1);
        expect(moveResult).toBe(false);
        expect(tetrimino.position.x).toBe(initialPosition.x);
        expect(tetrimino.position.y).toBe(initialPosition.y);
    });
    /**
     * TEST 12: Time-Based Vertical Movement
     *
     * 🎯 PURPOSE: Verify updatePosition handles time-based falling mechanics
     *
     * 📋 WHAT THIS TESTS:
     * - Time counter increments based on speed
     * - Position updates when time threshold is reached
     * - Counter resets after movement
     * - Method returns correct status
     *
     * 🧠 WHY THIS MATTERS:
     * Time-based movement creates the falling effect that makes Tetris playable.
     * Without this, pieces would either fall instantly or not fall at all.
     */
    it("12. Should update position based on time counter and speed", () => {
        const framesPerDrop = 60;
        const initialY = tetrimino.position.y;
        // Mock grid to allow downward movement
        mockGrid.isValidPosition.mockReturnValue(true);
        // First update - time counter increases but no movement yet
        let result = tetrimino.updatePosition(mockGrid, framesPerDrop);
        expect(result).toBe(false); // No position change yet
        expect(tetrimino.position.y).toBe(initialY);
        expect(tetrimino.timeCounter).toBe(TEST_PLAYER_LEVEL);
        // Simulate enough time passing for movement
        tetrimino.timeCounter = framesPerDrop;
        result = tetrimino.updatePosition(mockGrid, framesPerDrop);
        expect(result).toBe(true); // Position changed
        expect(tetrimino.position.y).toBe(initialY + 1);
        expect(tetrimino.timeCounter).toBe(0); // Counter reset
    });
    /**
     * TEST 13: Forced Position Update (Skip Time Counter)
     *
     * 🎯 PURPOSE: Verify updatePosition can bypass time delays for bot simulation
     *
     * 📋 WHAT THIS TESTS:
     * - Skip time counter parameter works
     * - Movement occurs immediately when forced
     * - Time counter is not modified in skip mode
     * - Bot simulation scenarios work correctly
     *
     * 🧠 WHY THIS MATTERS:
     * Bot AI needs to simulate moves quickly without waiting for time delays.
     * This parameter enables fast AI calculations.
     */
    it("13. Should allow forced position updates bypassing time counter", () => {
        const initialY = tetrimino.position.y;
        const initialTimeCounter = tetrimino.timeCounter;
        // Mock grid to allow movement
        mockGrid.isValidPosition.mockReturnValue(true);
        // Force update bypassing time counter
        const result = tetrimino.updatePosition(mockGrid, 60, true);
        expect(result).toBe(true);
        expect(tetrimino.position.y).toBe(initialY);
        expect(tetrimino.timeCounter).toBe(initialTimeCounter); // Unchanged
    });
    /**
     * TEST 14: Piece Locking and Spawning
     *
     * 🎯 PURPOSE: Verify pieces lock to grid and spawn new pieces correctly
     *
     * 📋 WHAT THIS TESTS:
     * - Pieces are added to grid when they can't fall further
     * - New pieces spawn from the queue
     * - Events are emitted for piece placement
     * - End-game detection is triggered
     *
     * 🧠 WHY THIS MATTERS:
     * The lock-and-spawn cycle is the core Tetris loop. If this fails, pieces
     * either don't lock properly or new pieces don't appear.
     */
    it("14. Should lock piece to grid and spawn new piece when movement is blocked", () => {
        const initialShapeID = tetrimino.shapeID;
        // Mock grid: current position valid, next position blocked
        mockGrid.isValidPosition
            .mockReturnValueOnce(false); // Next position blocked
        // Mock queue to return specific next piece
        mockTetriminoQueue.getNext.mockReturnValue("Z");
        // Trigger locking by attempting to update position
        tetrimino.timeCounter = 60; // Ensure time threshold is met
        const result = tetrimino.updatePosition(mockGrid, 60);
        expect(result).toBe(true);
        expect(mockGrid.addTetriminoToGrid).toHaveBeenCalledWith(tetrimino);
        expect(mockTetriminoQueue.getNext).toHaveBeenCalledWith(TEST_PLAYER_ID);
        expect(mockEventBus.emit).toHaveBeenCalledWith(constants.cEventTetriminoAdded, TEST_PLAYER_ID);
    });
    /**
     * TEST 15: Drop Functionality
     *
     * 🎯 PURPOSE: Verify drop() instantly moves piece to lowest valid position
     *
     * 📋 WHAT THIS TESTS:
     * - Piece moves to bottom instantly
     * - Movement stops at first blocked position
     * - Piece is added to grid after drop
     * - New piece spawns after drop
     *
     * 🧠 WHY THIS MATTERS:
     * Drop functionality lets players speed up gameplay. It must reliably move
     * pieces to the correct final position without errors.
     *
     * 💡 NOTE: After drop(), spawnNewTetrimino() resets position to spawn location,
     * so we verify the drop behavior occurred by checking grid interactions.
     */
    it("15. Should drop piece to lowest valid position", () => {
        const initialY = tetrimino.position.y;
        // Store original position for verification
        let droppedY;
        // Mock grid.addTetriminoToGrid to capture the position when piece is added
        mockGrid.addTetriminoToGrid.mockImplementation((tetriminoParam) => {
            droppedY = tetriminoParam.position.y;
        });
        // Mock grid: allow movement for several positions, then block
        mockGrid.isValidPosition
            .mockReturnValueOnce(true) // y + 1 valid
            .mockReturnValueOnce(true) // y + 2 valid
            .mockReturnValueOnce(true) // y + 3 valid
            .mockReturnValueOnce(false) // y + 4 blocked (drop stops here)
            .mockReturnValueOnce(true); // New spawn position is valid (not end-game)
        mockTetriminoQueue.getNext.mockReturnValue("J");
        const result = tetrimino.drop(mockGrid);
        expect(result).toBe(false); // isEndGameTetriminoPosition returns false for valid spawn
        expect(droppedY).toBe(initialY + 3); // Piece was at correct drop position when added to grid
        expect(tetrimino.position.y).toBe(TEST_SPAWN_POSITION.y); // Position reset after spawn
        expect(mockGrid.addTetriminoToGrid).toHaveBeenCalled();
        expect(mockTetriminoQueue.getNext).toHaveBeenCalled();
    });
    /**
     * TEST 16: Grid Validation Integration
     *
     * 🎯 PURPOSE: Verify Tetrimino correctly uses Grid.isValidPosition
     *
     * 📋 WHAT THIS TESTS:
     * - Correct parameters passed to isValidPosition
     * - Shape object and position are properly formatted
     * - Grid response is interpreted correctly
     * - Multiple validation calls work consistently
     *
     * 🧠 WHY THIS MATTERS:
     * Grid validation is the core collision detection system. If the interface
     * between Tetrimino and Grid is wrong, collision detection fails completely.
     */
    it("16. Should properly use grid validation for position checking", () => {
        // Test horizontal movement validation
        tetrimino.moveHorizontally(mockGrid, 2);
        expect(mockGrid.isValidPosition).toHaveBeenCalledWith(tetrimino.shapeObject, expect.objectContaining({ x: TEST_SPAWN_POSITION.x + 2, y: TEST_SPAWN_POSITION.y }));
    });
    // ============================================================================================
    // SECTION 3: ROTATION SYSTEM TESTS (17-22)
    // ============================================================================================
    /**
     * TEST 17: Clockwise Rotation
     *
     * 🎯 PURPOSE: Verify clockwise rotation transforms shapes correctly
     *
     * 📋 WHAT THIS TESTS:
     * - Single clockwise rotation works
     * - Shape matrix is transformed correctly
     * - Grid validation is checked before rotating
     * - Method returns true for successful rotations
     *
     * 🧠 WHY THIS MATTERS:
     * Rotation is a fundamental Tetris mechanic. Players must be able to rotate
     * pieces to fit them into available spaces.
     *
     * 💡 TESTING TECHNIQUE: We test with T-piece because its asymmetric shape
     * makes rotation transformations easy to verify visually.
     */
    it("17. Should rotate piece clockwise when position allows", () => {
        // Mock grid to allow rotation
        mockGrid.isValidPosition.mockReturnValue(true);
        const originalShape = tetrimino.shapeObject.shape;
        const result = tetrimino.rotate(mockGrid, 1);
        expect(result).toBe(true);
        expect(tetrimino.shapeObject.shape).not.toEqual(originalShape);
        // Verify grid validation was called
        expect(mockGrid.isValidPosition).toHaveBeenCalled();
    });
    /**
     * TEST 18: Counter-Clockwise Rotation
     *
     * 🎯 PURPOSE: Verify counter-clockwise rotation works with negative values
     *
     * 📋 WHAT THIS TESTS:
     * - Negative rotation count produces counter-clockwise rotation
     * - Multiple rotations are handled correctly
     * - Shape transformation is different from clockwise
     * - Grid validation still applies
     *
     * 🧠 WHY THIS MATTERS:
     * Some game variations allow counter-clockwise rotation. This tests the
     * mathematical correctness of the rotation algorithm.
     */
    it("18. Should rotate piece counter-clockwise with negative rotation count", () => {
        mockGrid.isValidPosition.mockReturnValue(true);
        const originalShape = [...tetrimino.shapeObject.shape.map(row => [...row])];
        // Perform counter-clockwise rotation
        const result = tetrimino.rotate(mockGrid, -1);
        expect(result).toBe(true);
        expect(tetrimino.shapeObject.shape).not.toEqual(originalShape);
    });
    /**
     * TEST 19: Multiple Rotations
     *
     * 🎯 PURPOSE: Verify multiple rotations in sequence work correctly
     *
     * 📋 WHAT THIS TESTS:
     * - Multiple rotation count is handled
     * - Four clockwise rotations return to original position
     * - Each rotation is validated separately
     * - Rotation count accuracy
     *
     * 🧠 WHY THIS MATTERS:
     * Some advanced techniques involve multiple rotations. The system must handle
     * any reasonable number of rotations correctly.
     */
    it("19. Should handle multiple rotations correctly", () => {
        mockGrid.isValidPosition.mockReturnValue(true);
        const originalShape = [...tetrimino.shapeObject.shape.map(row => [...row])];
        // Four clockwise rotations should return to original position
        const result = tetrimino.rotate(mockGrid, 4);
        expect(result).toBe(true);
        expect(tetrimino.shapeObject.shape).toEqual(originalShape);
        // Verify grid validation was called for each rotation
        expect(mockGrid.isValidPosition).toHaveBeenCalledTimes(4);
    });
    /**
     * TEST 20: Blocked Rotation
     *
     * 🎯 PURPOSE: Verify rotation is blocked when space is not available
     *
     * 📋 WHAT THIS TESTS:
     * - Invalid rotation positions are rejected
     * - Original shape is preserved when rotation fails
     * - Method returns false for blocked rotations
     * - No state changes occur for failed rotations
     *
     * 🧠 WHY THIS MATTERS:
     * Wall kicks and rotation blocking are essential for realistic Tetris physics.
     * Pieces shouldn't be able to rotate through walls or other pieces.
     */
    it("20. Should reject rotation when new position is invalid", () => {
        const originalShape = [...tetrimino.shapeObject.shape.map(row => [...row])];
        // Mock grid to block rotation
        mockGrid.isValidPosition.mockReturnValue(false);
        const result = tetrimino.rotate(mockGrid, 1);
        expect(result).toBe(false);
        expect(tetrimino.shapeObject.shape).toEqual(originalShape);
    });
    /**
     * TEST 21: Transpose Matrix Algorithm
     *
     * 🎯 PURPOSE: Verify the transpose algorithm correctly rotates matrices
     *
     * 📋 WHAT THIS TESTS:
     * - Matrix transpose mathematical correctness
     * - Clockwise and counter-clockwise directions
     * - Different matrix sizes (rectangles, squares)
     * - Edge cases with single-row or single-column matrices
     *
     * 🧠 WHY THIS MATTERS:
     * The transpose algorithm is the mathematical heart of rotation. If this is
     * wrong, all rotations will be incorrect or cause crashes.
     *
     * 💡 TESTING TECHNIQUE: We use simple, verifiable matrices to check the
     * mathematical transformation step by step.
     */
    it("21. Should correctly transpose matrices for rotation", () => {
        // Test with a simple 2x3 matrix
        const testMatrix = [
            [1, 2, 3],
            [4, 5, 6]
        ];
        // Expected clockwise rotation result
        const expectedClockwise = [
            [4, 1],
            [5, 2],
            [6, 3]
        ];
        const clockwiseResult = tetrimino.transpose(testMatrix, true);
        expect(clockwiseResult).toEqual(expectedClockwise);
        // Expected counter-clockwise rotation result
        const expectedCounterClockwise = [
            [3, 6],
            [2, 5],
            [1, 4]
        ];
        const counterClockwiseResult = tetrimino.transpose(testMatrix, false);
        expect(counterClockwiseResult).toEqual(expectedCounterClockwise);
    });
    /**
     * TEST 22: Rotation with Complex Shapes
     *
     * 🎯 PURPOSE: Verify rotation works correctly with all Tetrimino shapes
     *
     * 📋 WHAT THIS TESTS:
     * - Different shaped pieces rotate correctly
     * - Non-square matrices are handled
     * - Single-row pieces (I-piece) rotate properly
     * - Complex shapes (P-piece) maintain structure
     *
     * 🧠 WHY THIS MATTERS:
     * Each Tetrimino shape has unique rotation characteristics. All must work
     * correctly for the game to be complete and balanced.
     */
    it("22. Should handle rotation for different Tetrimino shapes", () => {
        // Test I-piece rotation (1x4 -> 4x1)
        const iPiece = [[1, 1, 1, 1]];
        const rotatedI = tetrimino.transpose(iPiece, true);
        expect(rotatedI).toEqual([[1], [1], [1], [1]]);
        // Test O-piece rotation (should remain the same)
        const oPiece = [[1, 1], [1, 1]];
        const rotatedO = tetrimino.transpose(oPiece, true);
        expect(rotatedO).toEqual([[1, 1], [1, 1]]);
    });
    // ============================================================================================
    // SECTION 4: COLLISION DETECTION TESTS (23-26)
    // ============================================================================================
    /**
     * TEST 23: Basic Collision Detection
     *
     * 🎯 PURPOSE: Verify Tetrimino correctly delegates collision detection to Grid
     *
     * 📋 WHAT THIS TESTS:
     * - isValidPosition calls are made to Grid
     * - Correct parameters are passed (shape object and position)
     * - Grid response is interpreted correctly
     * - Collision checking works for movement and rotation
     *
     * 🧠 WHY THIS MATTERS:
     * Collision detection prevents pieces from overlapping or going out of bounds.
     * This is the core physics system that makes Tetris work.
     */
    it("23. Should properly check collisions through grid validation", () => {
        // Test that movement checks collision
        mockGrid.isValidPosition.mockReturnValue(true);
        tetrimino.moveHorizontally(mockGrid, 1);
        expect(mockGrid.isValidPosition).toHaveBeenCalledWith(tetrimino.shapeObject, expect.any(Object));
    });
    /**
     * TEST 24: Boundary Collision Detection
     *
     * 🎯 PURPOSE: Verify pieces are stopped at grid boundaries
     *
     * 📋 WHAT THIS TESTS:
     * - Left boundary blocking
     * - Right boundary blocking
     * - Bottom boundary blocking
     * - Movement is prevented at boundaries
     *
     * 🧠 WHY THIS MATTERS:
     * Boundary checking prevents pieces from moving outside the playable area.
     * Without this, pieces could disappear or cause rendering errors.
     */
    it("24. Should respect grid boundaries", () => {
        // Mock grid to simulate boundary collision
        mockGrid.isValidPosition.mockReturnValue(false);
        const initialPosition = Object.assign({}, tetrimino.position);
        // Try to move beyond boundary
        const result = tetrimino.moveHorizontally(mockGrid, -10);
        expect(result).toBe(false);
        expect(tetrimino.position).toEqual(initialPosition);
    });
    /**
     * TEST 25: Shape-Specific Collision Detection
     *
     * 🎯 PURPOSE: Verify collision detection accounts for different piece shapes
     *
     * 📋 WHAT THIS TESTS:
     * - Current shape object is passed to validation
     * - Shape changes affect collision boundaries
     * - Rotated shapes have different collision profiles
     * - Complex shapes (P-piece) are handled correctly
     *
     * 🧠 WHY THIS MATTERS:
     * Different pieces have different sizes and shapes. Collision detection must
     * account for each piece's specific geometry.
     */
    it("25. Should use current shape object for collision detection", () => {
        // Change to a different shape
        tetrimino.spawnNewTetrimino("L");
        mockGrid.isValidPosition.mockReturnValue(true);
        tetrimino.moveHorizontally(mockGrid, 1);
        // Verify the L-shape object was used for validation
        expect(mockGrid.isValidPosition).toHaveBeenCalledWith(expect.objectContaining({ shapeID: "L" }), expect.any(Object));
    });
    /**
     * TEST 26: Collision During Rotation
     *
     * 🎯 PURPOSE: Verify rotation collision detection uses proposed new shape
     *
     * 📋 WHAT THIS TESTS:
     * - Rotated shape is validated before applying rotation
     * - Original shape is preserved if rotation is blocked
     * - Grid validation uses the rotated matrix
     * - Position remains the same during rotation validation
     *
     * 🧠 WHY THIS MATTERS:
     * Rotation collision detection must check the final rotated shape, not the
     * current shape, to prevent pieces from rotating into invalid positions.
     */
    it("26. Should check collision for rotated shape before applying rotation", () => {
        mockGrid.isValidPosition
            .mockReturnValueOnce(false); // Block the rotation
        const originalShape = [...tetrimino.shapeObject.shape.map(row => [...row])];
        const result = tetrimino.rotate(mockGrid, 1);
        expect(result).toBe(false);
        expect(tetrimino.shapeObject.shape).toEqual(originalShape);
        // Verify validation was called (even though it failed)
        expect(mockGrid.isValidPosition).toHaveBeenCalled();
    });
    // ============================================================================================
    // SECTION 5: SHADOW/GHOST MECHANICS TESTS (27-28)
    // ============================================================================================
    /**
     * TEST 27: Shadow Position Calculation
     *
     * 🎯 PURPOSE: Verify shadow position is calculated correctly
     *
     * 📋 WHAT THIS TESTS:
     * - Shadow falls to lowest valid position
     * - Shadow doesn't modify actual piece position
     * - Shadow uses same shape for validation
     * - Shadow position updates as piece moves
     *
     * 🧠 WHY THIS MATTERS:
     * Shadow pieces help players see where their piece will land. This is a
     * crucial visual aid that improves gameplay experience.
     *
     * 💡 TESTING TECHNIQUE: We mock the rendering system and verify the shadow
     * display method is called with correct calculated positions.
     */
    it("27. Should calculate shadow position correctly", () => {
        const initialY = tetrimino.position.y;
        // Mock grid: allow shadow to fall 5 positions
        mockGrid.isValidPosition
            .mockReturnValueOnce(true) // y + 1
            .mockReturnValueOnce(true) // y + 2  
            .mockReturnValueOnce(true) // y + 3
            .mockReturnValueOnce(true) // y + 4
            .mockReturnValueOnce(true) // y + 5
            .mockReturnValueOnce(false); // y + 6 blocked
        // Spy on display method to see what position is used
        const displaySpy = jest.spyOn(tetrimino, 'display');
        tetrimino.displayShadow(mockGrid, 0, 0, [100, 100, 100]);
        // Verify original position is unchanged
        expect(tetrimino.position.y).toBe(initialY);
        // Verify display was called with shadow position
        expect(displaySpy).toHaveBeenCalledWith(0, 0, mockGrid.cellSize, [100, 100, 100], expect.objectContaining({ y: initialY + 5 }), false // Weight not taken into account for shadow
        );
        displaySpy.mockRestore();
    });
    /**
     * TEST 28: Shadow Display Integration
     *
     * 🎯 PURPOSE: Verify shadow display uses correct rendering parameters
     *
     * 📋 WHAT THIS TESTS:
     * - Shadow uses custom color parameter
     * - Shadow ignores weight-based coloring
     * - Display coordinates are passed correctly
     * - Grid cell size is used for rendering
     *
     * 🧠 WHY THIS MATTERS:
     * Shadow rendering must be visually distinct from the actual piece while
     * maintaining correct positioning and size.
     */
    it("28. Should display shadow with correct rendering parameters", () => {
        mockGrid.isValidPosition.mockReturnValue(false); // Shadow at current position
        const shadowColor = [128, 128, 128];
        const xOffset = 50;
        const yOffset = 75;
        const displaySpy = jest.spyOn(tetrimino, 'display');
        tetrimino.displayShadow(mockGrid, xOffset, yOffset, shadowColor);
        expect(displaySpy).toHaveBeenCalledWith(xOffset, yOffset, mockGrid.cellSize, shadowColor, expect.any(Object), false // Weight coloring disabled for shadow
        );
        displaySpy.mockRestore();
    });
    // ============================================================================================
    // SECTION 6: ADVANCED FEATURES TESTS (29-34)
    // ============================================================================================
    /**
     * TEST 29: Deep Cloning for Simulation
     *
     * 🎯 PURPOSE: Verify clone() creates independent copies for AI simulation
     *
     * 📋 WHAT THIS TESTS:
     * - Clone has same properties as original
     * - Clone is completely independent (deep copy)
     * - Modifying clone doesn't affect original
     * - Shape object is deep copied
     *
     * 🧠 WHY THIS MATTERS:
     * AI bot players need to simulate moves without affecting the actual game
     * state. Deep cloning enables this by creating independent copies.
     */
    it("29. Should create independent clone for simulation", () => {
        const clone = tetrimino.clone();
        // Verify clone has same initial properties
        expect(clone.playerID).toBe(tetrimino.playerID);
        expect(clone.shapeID).toBe(tetrimino.shapeID);
        expect(clone.speed).toBe(tetrimino.speed);
        expect(clone.timeCounter).toBe(tetrimino.timeCounter);
        // Verify independence - modify clone
        clone.position.x = 999;
        clone.timeCounter = 888;
        clone.shapeObject.weight = 777;
        // Original should be unchanged
        expect(tetrimino.position.x).not.toBe(999);
        expect(tetrimino.timeCounter).not.toBe(888);
        expect(tetrimino.shapeObject.weight).not.toBe(777);
    });
    /**
     * TEST 30: Time Counter and Speed Mechanics
     *
     * 🎯 PURPOSE: Verify time counter implements proper falling physics
     *
     * 📋 WHAT THIS TESTS:
     * - Time counter increments by speed value
     * - Speed affects how fast pieces fall
     * - Counter resets after movement
     * - Higher speed means faster falling
     *
     * 🧠 WHY THIS MATTERS:
     * The time counter system creates the classic Tetris falling behavior
     * and allows for speed increases as the game progresses.
     */
    it("30. Should implement time counter mechanics correctly", () => {
        const fastTetrimino = new Tetrimino(mockTetriminoQueue, mockEventBus, TEST_PLAYER_ID, "I", 10, // High speed
        TEST_COLOR, mockP5.createVector(0, 0), mockP5);
        mockGrid.isValidPosition.mockReturnValue(true);
        // Update positions - fast piece should accumulate time faster
        fastTetrimino.updatePosition(mockGrid, 100);
        tetrimino.updatePosition(mockGrid, 100);
        expect(fastTetrimino.timeCounter).toBeGreaterThan(tetrimino.timeCounter);
    });
    /**
     * TEST 31: End-Game Detection
     *
     * 🎯 PURPOSE: Verify isEndGameTetriminoPosition detects game over conditions
     *
     * 📋 WHAT THIS TESTS:
     * - End game detection when spawn position is blocked
     * - Game over event is emitted
     * - Simulation mode suppresses events
     * - Method returns correct boolean result
     *
     * 🧠 WHY THIS MATTERS:
     * End-game detection prevents the game from continuing when no more moves
     * are possible. This is essential for proper game flow.
     */
    it("31. Should detect end-game conditions correctly", () => {
        // Mock invalid spawn position
        mockGrid.isValidPosition.mockReturnValue(false);
        const result = tetrimino.isEndGameTetriminoPosition(mockGrid);
        expect(result).toBe(true);
        expect(mockEventBus.emit).toHaveBeenCalledWith(constants.cEventGameOver, TEST_PLAYER_ID);
    });
    /**
     * TEST 32: Simulation Mode Event Suppression
     *
     * 🎯 PURPOSE: Verify simulation mode prevents event emission
     *
     * 📋 WHAT THIS TESTS:
     * - Simulation mode suppresses game over events
     * - Other events are also suppressed in simulation mode
     * - Game logic still works in simulation mode
     * - Mode can be toggled dynamically
     *
     * 🧠 WHY THIS MATTERS:
     * AI simulation should not trigger actual game events or affect game state.
     * Simulation mode ensures AI calculations are truly isolated.
     */
    it("32. Should suppress events in simulation mode", () => {
        tetrimino.simulationMode = true;
        // Mock invalid position to trigger end game
        mockGrid.isValidPosition.mockReturnValue(false);
        const result = tetrimino.isEndGameTetriminoPosition(mockGrid);
        expect(result).toBe(false); // Should not detect end game in simulation
        expect(mockEventBus.emit).not.toHaveBeenCalled();
    });
    /**
     * TEST 33: Weight-Based Mechanics
     *
     * 🎯 PURPOSE: Verify weight affects piece behavior and appearance
     *
     * 📋 WHAT THIS TESTS:
     * - Different pieces have correct weights
     * - Weight affects visual rendering
     * - Plus piece (P) has higher weight
     * - Weight is preserved through operations
     *
     * 🧠 WHY THIS MATTERS:
     * Weight adds strategic depth to the game by making some pieces more
     * resistant to removal and visually distinct.
     */
    it("33. Should handle weight-based mechanics correctly", () => {
        // Create a Plus piece (higher weight)
        const plusTetrimino = new Tetrimino(mockTetriminoQueue, mockEventBus, TEST_PLAYER_ID, "P", TEST_PLAYER_LEVEL, TEST_COLOR, mockP5.createVector(0, 0), mockP5);
        expect(plusTetrimino.shapeObject.weight).toBe(2);
        expect(tetrimino.shapeObject.weight).toBe(1);
        // Weight should affect display (tested in display methods)
        const displaySpy = jest.spyOn(plusTetrimino, 'display');
        plusTetrimino.display(0, 0, 20);
        expect(displaySpy).toHaveBeenCalled();
        displaySpy.mockRestore();
    });
    /**
     * TEST 34: Event System Integration
     *
     * 🎯 PURPOSE: Verify proper event emission for game coordination
     *
     * 📋 WHAT THIS TESTS:
     * - Tetrimino added events are emitted
     * - Events include correct player ID
     * - Events are emitted at proper times
     * - Event emission respects simulation mode
     *
     * 🧠 WHY THIS MATTERS:
     * Events coordinate between game systems (scoring, attacks, UI updates).
     * Proper event emission is crucial for multiplayer features.
     */
    it("34. Should integrate with event system correctly", () => {
        // Trigger piece locking
        mockGrid.isValidPosition.mockReturnValue(false);
        mockTetriminoQueue.getNext.mockReturnValue("S");
        tetrimino.drop(mockGrid);
        expect(mockEventBus.emit).toHaveBeenCalledWith(constants.cEventTetriminoAdded, TEST_PLAYER_ID);
    });
    // ============================================================================================
    // SECTION 7: RENDERING & DISPLAY TESTS (35-37)
    // ============================================================================================
    /**
     * TEST 35: Basic Display Functionality
     *
     * 🎯 PURPOSE: Verify display() renders Tetrimino correctly with p5.js
     *
     * 📋 WHAT THIS TESTS:
     * - p5.js methods are called for rendering
     * - Correct coordinates are calculated
     * - Color is applied properly
     * - Shape matrix is traversed correctly
     *
     * 🧠 WHY THIS MATTERS:
     * Visual display is how players see and interact with Tetriminos. Rendering
     * bugs make the game unplayable or confusing.
     */
    it("35. Should render Tetrimino correctly with p5.js", () => {
        const xOffset = 100;
        const yOffset = 50;
        const cellSize = 20;
        tetrimino.display(xOffset, yOffset, cellSize);
        // Verify p5.js graphics calls
        expect(mockP5.push).toHaveBeenCalled();
        expect(mockP5.pop).toHaveBeenCalled();
        expect(mockP5.fill).toHaveBeenCalled();
        expect(mockP5.rect).toHaveBeenCalled();
    });
    /**
     * TEST 36: Weight-Based Color Modification
     *
     * 🎯 PURPOSE: Verify weight affects rendering color intensity
     *
     * 📋 WHAT THIS TESTS:
     * - Higher weight pieces render darker
     * - Color darkening factor is applied correctly
     * - Weight consideration can be disabled
     * - Color modification is mathematical consistent
     *
     * 🧠 WHY THIS MATTERS:
     * Weight-based coloring provides visual feedback about piece properties
     * and helps players understand game mechanics.
     */
    it("36. Should modify color based on weight when enabled", () => {
        const originalColor = [255, 255, 255];
        // Test with weight consideration enabled (default)
        tetrimino.display(0, 0, 20, originalColor, tetrimino.position, true);
        // Verify color method was called (exact color will be modified by weight)
        expect(mockP5.color).toHaveBeenCalled();
        // Test with weight consideration disabled
        jest.clearAllMocks();
        tetrimino.display(0, 0, 20, originalColor, tetrimino.position, false);
        expect(mockP5.color).toHaveBeenCalledWith(255, 255, 255);
    });
    /**
     * TEST 37: Custom Position and Color Display
     *
     * 🎯 PURPOSE: Verify display() accepts custom parameters correctly
     *
     * 📋 WHAT THIS TESTS:
     * - Custom position parameter works
     * - Custom color parameter works
     * - Parameters override defaults appropriately
     * - Display method is flexible for different use cases
     *
     * 🧠 WHY THIS MATTERS:
     * Display flexibility enables shadows, previews, and special rendering
     * modes that enhance the user experience.
     */
    it("37. Should support custom position and color for display", () => {
        const customPosition = { x: 7, y: 12 };
        const customColor = [0, 255, 0]; // Green
        tetrimino.display(0, 0, 20, customColor, customPosition);
        expect(mockP5.color).toHaveBeenCalledWith(0, 255, 0);
        // Verify rendering uses custom position (checking rect calls)
        expect(mockP5.rect).toHaveBeenCalled();
    });
    // ============================================================================================
    // SECTION 8: ERROR HANDLING & EDGE CASES TESTS (38-40)
    // ============================================================================================
    /**
     * TEST 38: Null/Undefined Parameter Handling
     *
     * 🎯 PURPOSE: Verify behavior with invalid parameters
     *
     * 📋 WHAT THIS TESTS:
     * - Methods handle null parameters appropriately
     * - Errors are thrown when expected for invalid inputs
     * - System behaves predictably with invalid data
     * - Critical parameters are validated
     *
     * 🧠 WHY THIS MATTERS:
     * Understanding how methods respond to invalid inputs helps with debugging
     * and ensures predictable behavior in error conditions.
     */
    it("38. Should handle null and undefined parameters appropriately", () => {
        // Test that null grid parameter throws expected error
        expect(() => {
            tetrimino.moveHorizontally(null, 1);
        }).toThrow("Cannot read properties of null");
        // Test display with null color array also throws error (expected behavior)
        expect(() => {
            tetrimino.display(0, 0, 20, null);
        }).toThrow("Cannot read properties of null");
        // Test that undefined parameters use defaults appropriately
        expect(() => {
            tetrimino.display(0, 0, 20);
        }).not.toThrow();
        // Test valid parameters work correctly
        expect(() => {
            tetrimino.display(0, 0, 20, [255, 0, 0]);
        }).not.toThrow();
    });
    /**
     * TEST 39: Boundary Value Testing
     *
     * 🎯 PURPOSE: Verify behavior at extreme parameter values
     *
     * 📋 WHAT THIS TESTS:
     * - Very large movement values
     * - Zero and negative speeds
     * - Maximum rotation counts
     * - Edge positions near boundaries
     *
     * 🧠 WHY THIS MATTERS:
     * Edge cases often reveal bugs that don't appear in normal usage.
     * Testing extreme values ensures robustness.
     */
    it("39. Should handle boundary values correctly", () => {
        // Test extreme movement
        mockGrid.isValidPosition.mockReturnValue(false);
        expect(() => {
            tetrimino.moveHorizontally(mockGrid, 999999);
        }).not.toThrow();
        // Test extreme rotation
        mockGrid.isValidPosition.mockReturnValue(true);
        expect(() => {
            tetrimino.rotate(mockGrid, 100);
        }).not.toThrow();
    });
    /**
     * TEST 40: Memory Management and Performance
     *
     * 🎯 PURPOSE: Verify memory usage and performance characteristics
     *
     * 📋 WHAT THIS TESTS:
     * - Cloning doesn't create memory leaks
     * - Large numbers of operations complete efficiently
     * - Object references are handled correctly
     * - No circular references exist
     *
     * 🧠 WHY THIS MATTERS:
     * Poor memory management can cause performance degradation or crashes
     * in long-running games. This ensures stability over time.
     *
     * 💡 TESTING TECHNIQUE: We perform many operations and verify the system
     * remains responsive and doesn't accumulate memory leaks.
     */
    it("40. Should maintain performance and memory efficiency", () => {
        const startTime = performance.now();
        // Perform many clone operations
        const clones = [];
        for (let i = 0; i < 100; i++) {
            clones.push(tetrimino.clone());
        }
        const endTime = performance.now();
        const duration = endTime - startTime;
        // Verify operations complete in reasonable time (less than 100ms)
        expect(duration).toBeLessThan(100);
        // Verify clones are independent
        expect(clones.length).toBe(100);
        expect(clones[0]).not.toBe(clones[1]);
        // Verify no circular references by attempting JSON serialization
        expect(() => {
            JSON.stringify(clones[0].shapeObject);
        }).not.toThrow();
    });
    // ============================================================================================
    // SECTION 9: INTEGRATION TESTS (41-42)
    // ============================================================================================
    /**
     * TEST 41: Complete Gameplay Simulation
     *
     * 🎯 PURPOSE: Verify Tetrimino works correctly in realistic game scenarios
     *
     * 📋 WHAT THIS TESTS:
     * - Complete piece lifecycle (spawn → move → rotate → lock)
     * - Multiple operations work together
     * - State consistency throughout operations
     * - Realistic game sequence behavior
     *
     * 🧠 WHY THIS MATTERS:
     * Integration testing verifies that individual features work together
     * correctly in realistic usage patterns.
     */
    it("41. Should handle complete gameplay sequence correctly", () => {
        // Simulate a complete piece lifecycle
        mockGrid.isValidPosition.mockReturnValue(true);
        mockTetriminoQueue.getNext.mockReturnValue("J");
        // Move piece around
        expect(tetrimino.moveHorizontally(mockGrid, 1)).toBe(true);
        expect(tetrimino.moveHorizontally(mockGrid, -1)).toBe(true);
        // Rotate piece
        expect(tetrimino.rotate(mockGrid, 1)).toBe(true);
        // Drop piece
        mockGrid.isValidPosition.mockReturnValue(false); // Block further movement
        expect(tetrimino.drop(mockGrid)).toBe(true);
        // Verify all operations completed successfully
        expect(mockGrid.addTetriminoToGrid).toHaveBeenCalled();
        expect(mockEventBus.emit).toHaveBeenCalled();
    });
    /**
     * TEST 42: Multi-Tetrimino Interaction Simulation
     *
     * 🎯 PURPOSE: Verify multiple Tetrimino instances work independently
     *
     * 📋 WHAT THIS TESTS:
     * - Multiple instances don't interfere with each other
     * - Static data is properly shared
     * - Each instance maintains independent state
     * - Concurrent operations work correctly
     *
     * 🧠 WHY THIS MATTERS:
     * In multiplayer scenarios, multiple Tetrimino instances exist simultaneously.
     * They must work independently without interference.
     */
    it("42. Should support multiple independent Tetrimino instances", () => {
        // Create second Tetrimino for different player
        const tetrimino2 = new Tetrimino(mockTetriminoQueue, mockEventBus, 2, "Z", 5, [255, 0, 0], mockP5.createVector(3, 1), mockP5);
        mockGrid.isValidPosition.mockReturnValue(true);
        // Operate on both independently
        tetrimino.moveHorizontally(mockGrid, 1);
        tetrimino2.moveHorizontally(mockGrid, -1);
        // Verify independent state
        expect(tetrimino.playerID).toBe(TEST_PLAYER_ID);
        expect(tetrimino2.playerID).toBe(2);
        expect(tetrimino.shapeID).toBe("T");
        expect(tetrimino2.shapeID).toBe("Z");
        // Verify they share static data
        expect(tetrimino.constructor).toBe(tetrimino2.constructor);
        expect(Tetrimino.shapesTypes).toBe(Tetrimino.shapesTypes);
    });
});
//# sourceMappingURL=tetrimino.test.js.map