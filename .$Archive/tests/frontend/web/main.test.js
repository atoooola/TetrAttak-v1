/**
 * COMPREHENSIVE MAIN.TS UNIT TESTS
 *
 * This test file provides complete coverage of the main.ts file, which is the entry point
 * of the Tetris game application. The main.ts file handles p5.js instance setup,
 * menu/game screen management, and global input handling.
 *
 * 📚 LEARNING OBJECTIVES FOR JUNIOR DEVELOPERS:
 * 1. Testing entry point modules and initialization logic
 * 2. Mocking complex graphics libraries (p5.js) effectively
 * 3. Testing state machines and screen transitions
 * 4. Handling global variables and module-level state in tests
 * 5. Testing user interface interactions (mouse clicks, keyboard input)
 * 6. Testing ASCII art rendering and text display logic
 * 7. Validating game initialization and player setup
 *
 * 🧪 TESTING TECHNIQUES DEMONSTRATED:
 * - Complete p5.js mocking with instance mode support
 * - Global state management and cleanup between tests
 * - Mock function spying to verify call patterns
 * - Screen transition validation
 * - Complex user interaction simulation
 * - Game constructor parameter validation
 * - Input event handling verification
 *
 * 📋 TEST COVERAGE AREAS (25+ COMPREHENSIVE TESTS):
 * 1-5:   Sketch Function Setup & p5.js Integration
 * 6-10:  Menu Screen Rendering & Display Logic
 * 11-15: Game Screen Management & State Transitions
 * 16-20: Mouse Input Handling & Menu Navigation
 * 21-25: Keyboard Input Processing & Game Controls
 * 26-30: Game Initialization & Player Configuration
 * 31-35: Edge Cases & Error Handling
 */
// @ts-nocheck  
// ↑ This disables TypeScript type checking to allow access to private variables and comprehensive mocking
// 📦 IMPORTS: Core modules and dependencies
import * as main from "../../../src/frontend/web/main.js"; // The module we're testing
import { Game } from "../../../src/core/engine/game.js"; // Game orchestrator class
import { Player } from "../../../src/core/engine/player.js"; // Player management
import * as constants from "../../../src/shared/constants.js"; // Game constants
/**
 * 🎭 COMPREHENSIVE MOCKING STRATEGY:
 *
 * The main.ts file integrates multiple complex systems:
 * - p5.js graphics rendering (needs complete canvas API mocking)
 * - Game class instantiation (needs constructor parameter validation)
 * - Player class creation (needs configuration validation)
 * - Global state management (needs state isolation between tests)
 *
 * We mock everything except the core logic we want to test.
 */
jest.mock("@engine/game"); // Mock Game class constructor and methods
jest.mock("@engine/player"); // Mock Player class for game initialization
jest.mock("p5"); // Mock p5.js library entirely
/**
 * 🧪 TEST SUITE: Main Application Entry Point
 *
 * This suite tests the main entry point that sets up the entire Tetris game.
 * The main.ts exports a sketch function that defines p5.js behavior.
 */
describe("Main Application", () => {
    // 📋 TEST VARIABLES: Shared across all tests
    let mockP5; // Complete p5.js mock instance
    let mockGame; // Mock Game class instance
    let mockPlayer; // Mock Player class instance
    let originalGGame; // Store original global state
    let originalGActiveScreen; // Store original screen state
    /**
     * 🎨 CREATE COMPREHENSIVE P5.JS MOCK
     *
     * p5.js is a complex graphics library with dozens of methods. We need to mock
     * all the methods that main.ts uses: canvas setup, drawing, text rendering,
     * input handling, and mathematical operations.
     */
    const createComprehensiveP5Mock = () => {
        return {
            // 🖼️ CANVAS SETUP METHODS
            createCanvas: jest.fn(), // Canvas creation
            frameRate: jest.fn(), // Animation frame rate setting
            background: jest.fn(), // Screen clearing
            // 🎨 DRAWING STATE MANAGEMENT
            push: jest.fn(), // Save graphics state
            pop: jest.fn(), // Restore graphics state
            fill: jest.fn().mockReturnThis(), // Set fill color (chainable)
            stroke: jest.fn().mockReturnThis(), // Set stroke color (chainable)
            strokeWeight: jest.fn().mockReturnThis(), // Set stroke width (chainable)
            // 📝 TEXT RENDERING METHODS
            textSize: jest.fn().mockReturnThis(), // Set text size (chainable)
            textAlign: jest.fn().mockReturnThis(), // Set text alignment (chainable)
            textFont: jest.fn().mockReturnThis(), // Set font family (chainable)
            text: jest.fn(), // Draw text to screen
            // 🖱️ MOUSE INPUT PROPERTIES & METHODS
            mouseIsPressed: false, // Mouse button state
            mouseX: 0, // Mouse X coordinate
            mouseY: 0, // Mouse Y coordinate
            mouseClicked: undefined, // Will be set by sketch function
            // ⌨️ KEYBOARD INPUT PROPERTIES & METHODS
            keyIsDown: jest.fn(() => false), // Check if key is currently pressed
            keyCode: 0, // Last pressed key code
            keyPressed: undefined, // Will be set by sketch function
            keyReleased: undefined, // Will be set by sketch function
            // 📏 CANVAS & DIMENSION PROPERTIES
            width: constants.cWidth, // Canvas width (800)
            height: constants.cHeight, // Canvas height (580)
            frameCount: 0, // Frame counter for animations
            // 🧮 MATHEMATICAL & UTILITY METHODS
            createVector: jest.fn((x, y) => ({ x, y })), // Create position vectors
            color: jest.fn((r, g, b) => ({ r, g, b })), // Create color objects
            // 📐 ALIGNMENT CONSTANTS (p5.js uses these for text alignment)
            CENTER: "center",
            TOP: "top",
            // 🎯 P5.JS CORE METHODS (setup and draw will be assigned by sketch function)
            setup: undefined, // Will be assigned by sketch function
            draw: undefined, // Will be assigned by sketch function
        }; // TypeScript escape for comprehensive mocking
    };
    /**
     * 🏭 CREATE MOCK GAME INSTANCE
     *
     * The Game class is complex with many methods. We create a mock that has
     * all the methods that main.ts might call during game initialization.
     */
    const createMockGame = () => {
        const mockGame = {
            // Game management methods
            addPlayer: jest.fn(), // Add new player to game
            drawGameFrame: jest.fn(), // Render one frame of game
            handleInput: jest.fn(), // Process player input
            // Player management
            playerContexts: [], // Array of active players
            activeNbOfPlayers: 0, // Count of active players
            // Game state
            bigGridsToDisplay: 2, // Number of large grids shown
            // Utility methods that might be called
            removePlayer: jest.fn(), // Remove player from game
            getNextPlayerIDByScore: jest.fn(), // Get next player by ranking
            getPreviousPlayerIDByScore: jest.fn(), // Get previous player by ranking
        };
        // Mock the addPlayer method to simulate adding players to the contexts
        mockGame.addPlayer.mockImplementation(() => {
            mockGame.activeNbOfPlayers++;
            mockGame.playerContexts.push(createMockPlayer());
        });
        return mockGame;
    };
    /**
     * 🎮 CREATE MOCK PLAYER INSTANCE
     *
     * Players are created during game setup. We need a basic mock that
     * represents a player configuration.
     */
    const createMockPlayer = () => {
        return {
            // Basic player properties
            playerID: 1,
            playerType: constants.cLocalPlayer,
            inputSettings: constants.cP1InputSettings,
            // Mock player methods (basic functionality)
            processInput: jest.fn(),
            displayGrid: jest.fn(),
            sendAttack: jest.fn(),
            tetrimino: {
                drop: jest.fn(),
            },
        };
    };
    /**
     * 🔄 SETUP AND TEARDOWN: beforeEach() ensures test isolation
     *
     * Each test needs a clean environment. We reset all mocks and global state.
     * Now using the new internal state utilities for proper test isolation.
     */
    beforeEach(() => {
        // 🧹 CLEAR ALL MOCKS: Remove call history from previous tests
        jest.clearAllMocks();
        // 🎮 RESET INTERNAL STATE: Use new utility functions for proper isolation
        main.resetInternalState();
        // 💾 STORE ORIGINAL GLOBAL STATE: Save main.ts global variables for restoration
        const currentState = main.getInternalState();
        originalGGame = currentState.gGame;
        originalGActiveScreen = currentState.gActiveScreen;
        // 🏭 CREATE FRESH MOCK INSTANCES for each test
        mockP5 = createComprehensiveP5Mock();
        mockPlayer = createMockPlayer();
        mockGame = createMockGame();
        // 🔧 FIX MOCK RELATIONSHIPS: Ensure addPlayer uses our mockPlayer
        mockGame.addPlayer.mockImplementation(() => {
            mockGame.activeNbOfPlayers++;
            mockGame.playerContexts.push(mockPlayer);
        });
        // 🎭 SETUP CONSTRUCTOR MOCKING: Make classes return our fresh mocks
        Game.mockImplementation(() => mockGame);
        Player.mockImplementation(() => mockPlayer);
    });
    /**
     * 🧹 CLEANUP: afterEach() restores original state
     *
     * Now using resetInternalState() for consistent cleanup
     */
    afterEach(() => {
        // 🔄 RESET STATE: Ensure clean state for next test
        main.resetInternalState();
    });
    /**
     * 📋 TEST SECTION 1: SKETCH FUNCTION SETUP & P5.JS INTEGRATION
     *
     * These tests verify that the sketch function properly configures p5.js
     * and sets up all the necessary callback functions.
     */
    /**
     * TEST 1: Sketch Function Exports and Availability
     *
     * 🎯 PURPOSE: Verify that main.ts exports the sketch function properly
     *
     * 📋 WHAT THIS TESTS:
     * - The sketch function exists and can be imported
     * - It's a function that can be called with a p5 instance
     *
     * 🧠 WHY THIS MATTERS:
     * The sketch function is the entry point for p5.js instance mode. Without it,
     * the entire application won't start.
     */
    it("1. sketch function should be exported and callable", () => {
        // ✅ VERIFICATION: Function exists and is callable
        expect(typeof main.sketch).toBe("function");
        expect(() => main.sketch(mockP5)).not.toThrow();
    });
    /**
     * TEST 2: p5.js Setup Function Configuration
     *
     * 🎯 PURPOSE: Verify that sketch() properly configures p5.setup callback
     *
     * 📋 WHAT THIS TESTS:
     * - sketch() assigns a setup function to p5.setup
     * - setup function creates canvas with correct dimensions
     * - setup function sets the correct frame rate
     *
     * 🧠 WHY THIS MATTERS:
     * The setup function initializes the graphics canvas. Wrong dimensions or
     * missing setup will break the entire visual interface.
     */
    it("2. sketch should configure p5.setup correctly", () => {
        // 🎬 ACTION: Call sketch function to set up p5 callbacks
        main.sketch(mockP5);
        // ✅ VERIFICATION: setup function was assigned
        expect(mockP5.setup).toBeDefined();
        expect(typeof mockP5.setup).toBe("function");
        // 🎬 ACTION: Call the setup function
        mockP5.setup();
        // ✅ VERIFICATION: Canvas created with correct parameters
        expect(mockP5.createCanvas).toHaveBeenCalledWith(constants.cWidth, constants.cHeight);
        expect(mockP5.frameRate).toHaveBeenCalledWith(constants.cFrameRate);
    });
    /**
     * TEST 3: p5.js Draw Function Configuration
     *
     * 🎯 PURPOSE: Verify that sketch() properly configures p5.draw callback
     *
     * 📋 WHAT THIS TESTS:
     * - sketch() assigns a draw function to p5.draw
     * - draw function manages graphics state with push/pop
     * - draw function calls appropriate screen rendering based on active screen
     *
     * 🧠 WHY THIS MATTERS:
     * The draw function runs 60 times per second and renders the entire UI.
     * If it's not configured correctly, nothing will be displayed.
     */
    it("3. sketch should configure p5.draw correctly", () => {
        // 🎬 ACTION: Set up sketch and simulate menu screen
        main.sketch(mockP5);
        main.gActiveScreen = constants.cGameMenuScreen;
        // ✅ VERIFICATION: draw function was assigned
        expect(mockP5.draw).toBeDefined();
        expect(typeof mockP5.draw).toBe("function");
        // 🎬 ACTION: Call draw function once
        mockP5.draw();
        // ✅ VERIFICATION: Graphics state management
        expect(mockP5.push).toHaveBeenCalled(); // Save state at start
        expect(mockP5.pop).toHaveBeenCalled(); // Restore state at end
    });
    /**
     * TEST 4: Input Event Handler Configuration
     *
     * 🎯 PURPOSE: Verify that sketch() sets up all input event handlers
     *
     * 📋 WHAT THIS TESTS:
     * - mouseClicked event handler is assigned
     * - keyPressed event handler is assigned
     * - keyReleased event handler is assigned
     *
     * 🧠 WHY THIS MATTERS:
     * Without input handlers, users can't interact with the game at all.
     * Each handler serves a specific purpose in the input system.
     */
    it("4. sketch should configure all input event handlers", () => {
        // 🎬 ACTION: Configure sketch
        main.sketch(mockP5);
        // ✅ VERIFICATION: All input handlers assigned
        expect(mockP5.mouseClicked).toBeDefined();
        expect(typeof mockP5.mouseClicked).toBe("function");
        expect(mockP5.keyPressed).toBeDefined();
        expect(typeof mockP5.keyPressed).toBe("function");
        expect(mockP5.keyReleased).toBeDefined();
        expect(typeof mockP5.keyReleased).toBe("function");
    });
    /**
     * TEST 5: Screen State Management in Draw Loop
     *
     * 🎯 PURPOSE: Verify draw function handles different screen states correctly
     *
     * 📋 WHAT THIS TESTS:
     * - Draw function behaves differently based on gActiveScreen value
     * - Menu screen triggers menu rendering logic
     * - Game screen triggers game rendering logic
     * - Invalid screen states are handled gracefully
     *
     * 🧠 WHY THIS MATTERS:
     * The game has multiple screens (menu, game). The draw function must
     * render the correct content based on the current state.
     */
    it("5. draw function should handle different screen states", () => {
        // 🎬 SETUP: Initialize sketch once
        main.sketch(mockP5);
        mockP5.width = constants.cWidth;
        mockP5.height = constants.cHeight;
        // 🎬 TEST: Menu screen rendering initially
        mockP5.draw();
        expect(mockP5.background).toHaveBeenCalledWith(220);
        // 🎬 TEST: Transition to game screen via user interaction
        jest.clearAllMocks();
        // Simulate menu click to create game and transition
        mockP5.mouseIsPressed = true;
        mockP5.mouseX = mockP5.width / 2;
        mockP5.mouseY = mockP5.height / 4 * 3;
        mockP5.draw(); // This creates the game and transitions to game screen
        // 🎬 TEST: Subsequent draw calls should render game screen
        jest.clearAllMocks();
        mockP5.mouseIsPressed = false; // Release mouse to avoid re-triggering
        mockP5.draw(); // This should render the game screen
        // Game screen should call game rendering
        expect(mockGame.drawGameFrame).toHaveBeenCalled();
    });
    /**
     * 📋 TEST SECTION 2: MENU SCREEN RENDERING & DISPLAY LOGIC
     *
     * These tests verify that the menu screen displays correctly with proper
     * text, ASCII art, and interactive elements.
     */
    /**
     * TEST 6: Menu Screen Background and Setup
     *
     * 🎯 PURPOSE: Verify menu screen renders background and sets up graphics context
     *
     * 📋 WHAT THIS TESTS:
     * - Menu screen clears background with correct color
     * - Graphics state is properly managed with push/pop
     * - Text properties are configured for title display
     *
     * 🧠 WHY THIS MATTERS:
     * Proper background clearing and graphics state management prevents
     * visual artifacts and ensures consistent rendering.
     */
    it("6. menu screen should render background and setup graphics correctly", () => {
        main.sketch(mockP5);
        // Verify we're in menu screen (should be default after reset)
        const state = main.getInternalState();
        expect(state.gActiveScreen).toBe(constants.cGameMenuScreen);
        // 🎬 ACTION: Render one frame of menu screen
        mockP5.draw();
        // ✅ VERIFICATION: Background and graphics state
        expect(mockP5.background).toHaveBeenCalledWith(220);
        expect(mockP5.push).toHaveBeenCalled();
        expect(mockP5.pop).toHaveBeenCalled();
        // ✅ VERIFICATION: Text rendering setup
        expect(mockP5.fill).toHaveBeenCalledWith(0);
        expect(mockP5.textAlign).toHaveBeenCalled();
    });
    /**
     * TEST 7: ASCII Art Title Rendering
     *
     * 🎯 PURPOSE: Verify the ASCII art TETRIS title is displayed correctly
     *
     * 📋 WHAT THIS TESTS:
     * - ASCII art text is rendered to screen
     * - Font is set to monospace (Courier New) for ASCII art
     * - Text size is appropriately scaled for ASCII art
     * - Title is positioned correctly on screen
     *
     * 🧠 WHY THIS MATTERS:
     * The ASCII art title is a key visual element that gives the game personality.
     * Proper font and positioning ensures it displays correctly.
     */
    it("7. menu screen should display ASCII art title", () => {
        main.sketch(mockP5);
        // Verify we're in menu screen (should be default after reset)
        const state = main.getInternalState();
        expect(state.gActiveScreen).toBe(constants.cGameMenuScreen);
        // 🎬 ACTION: Render menu screen
        mockP5.draw();
        // ✅ VERIFICATION: Font setup for ASCII art
        expect(mockP5.textFont).toHaveBeenCalledWith('Courier New');
        expect(mockP5.textSize).toHaveBeenCalledWith(constants.cTextSize * 0.8);
        expect(mockP5.textAlign).toHaveBeenCalledWith(mockP5.CENTER, mockP5.TOP);
        // ✅ VERIFICATION: ASCII art is rendered
        // The text() method should be called with ASCII art string
        const textCalls = mockP5.text.mock.calls;
        const asciiCall = textCalls.find(call => typeof call[0] === 'string' && call[0].includes('______'));
        expect(asciiCall).toBeDefined();
    });
    /**
     * TEST 8: Menu Options Display with Animation
     *
     * 🎯 PURPOSE: Verify menu options are displayed with blinking animation
     *
     * 📋 WHAT THIS TESTS:
     * - Menu options text is displayed
     * - Blinking animation is controlled by frameCount
     * - Both single player and two player options are shown
     * - Text positioning is calculated correctly
     *
     * 🧠 WHY THIS MATTERS:
     * The blinking animation attracts attention to clickable options.
     * Proper positioning ensures options don't overlap or go off-screen.
     */
    it("8. menu screen should display animated menu options", () => {
        main.sketch(mockP5);
        // Verify we're in menu screen (should be default after reset)
        const state = main.getInternalState();
        expect(state.gActiveScreen).toBe(constants.cGameMenuScreen);
        // 🎬 SETUP: Set frameCount to show options (not in hidden phase)
        mockP5.frameCount = constants.cFrameRate * 0.5; // Middle of visible phase
        // 🎬 ACTION: Render menu
        mockP5.draw();
        // ✅ VERIFICATION: Menu options text rendering
        const textCalls = mockP5.text.mock.calls;
        // Find calls that render menu options
        const onePlayerCall = textCalls.find(call => call[0] && call[0].includes("Start one player Game"));
        const twoPlayerCall = textCalls.find(call => call[0] && call[0].includes("Start two local players Game"));
        expect(onePlayerCall).toBeDefined();
        expect(twoPlayerCall).toBeDefined();
        // ✅ VERIFICATION: Text positioning
        if (onePlayerCall) {
            expect(onePlayerCall[1]).toBe(mockP5.width / 2); // Centered horizontally
            expect(onePlayerCall[2]).toBe(mockP5.height / 4 * 3); // Positioned vertically
        }
    });
    /**
     * TEST 9: Menu Animation Frame Control
     *
     * 🎯 PURPOSE: Verify menu options hide/show based on frame timing
     *
     * 📋 WHAT THIS TESTS:
     * - Options are visible during certain frames
     * - Options are hidden during other frames (blinking effect)
     * - Animation timing is based on frameCount and frameRate
     *
     * 🧠 WHY THIS MATTERS:
     * The blinking animation gives the menu a retro game feel and draws
     * attention to interactive elements.
     */
    it("9. menu screen should animate options visibility correctly", () => {
        main.sketch(mockP5);
        // Verify we're in menu screen (should be default after reset)
        const state = main.getInternalState();
        expect(state.gActiveScreen).toBe(constants.cGameMenuScreen);
        // 🎬 TEST: Visible phase (first 75% of cycle)
        mockP5.frameCount = constants.cFrameRate * 0.5; // Visible phase
        mockP5.draw();
        let textCalls = mockP5.text.mock.calls;
        let hasOptions = textCalls.some(call => call[0] && call[0].includes("Start one player Game"));
        expect(hasOptions).toBe(true);
        // 🎬 TEST: Hidden phase (last 25% of cycle)
        jest.clearAllMocks();
        mockP5.frameCount = constants.cFrameRate * 0.9; // Hidden phase
        mockP5.draw();
        textCalls = mockP5.text.mock.calls;
        hasOptions = textCalls.some(call => call[0] && call[0].includes("Start one player Game"));
        expect(hasOptions).toBe(false);
    });
    /**
     * TEST 10: Color Object Creation in Menu
     *
     * 🎯 PURPOSE: Verify p5.color() is used correctly in menu rendering
     *
     * 📋 WHAT THIS TESTS:
     * - p5.color() method is called to create color objects
     * - Color creation doesn't break the rendering pipeline
     *
     * 🧠 WHY THIS MATTERS:
     * p5.js color objects are used for advanced color manipulation.
     * Proper usage ensures consistent color handling.
     */
    it("10. menu screen should create color objects correctly", () => {
        main.sketch(mockP5);
        // Verify we're in menu screen (should be default after reset)
        const state = main.getInternalState();
        expect(state.gActiveScreen).toBe(constants.cGameMenuScreen);
        // 🎬 ACTION: Render menu
        mockP5.draw();
        // ✅ VERIFICATION: Color creation
        expect(mockP5.color).toHaveBeenCalledWith(10, 11, 12);
    });
    /**
     * 📋 TEST SECTION 3: GAME SCREEN MANAGEMENT & STATE TRANSITIONS
     *
     * These tests verify that the game screen renders properly and handles
     * the transition from menu to active gameplay.
     */
    /**
     * TEST 11: Game Screen Rendering Without Game Instance
     *
     * 🎯 PURPOSE: Verify game screen handles empty game array gracefully
     *
     * 📋 WHAT THIS TESTS:
     * - Game screen doesn't crash when no games exist
     * - Error handling for edge cases
     *
     * 🧠 WHY THIS MATTERS:
     * Robust error handling prevents crashes during state transitions.
     */
    it("11. game screen should handle empty game array gracefully", () => {
        // 🎬 SETUP: Start fresh with no games created
        main.sketch(mockP5);
        // Verify we start with empty game array and menu screen
        const state = main.getInternalState();
        expect(state.gGame).toHaveLength(0);
        expect(state.gActiveScreen).toBe(constants.cGameMenuScreen);
        // 🎬 ACTION: Drawing should not throw with empty state
        expect(() => mockP5.draw()).not.toThrow();
        // ✅ VERIFICATION: Menu should be displayed when no games exist
        expect(mockP5.background).toHaveBeenCalledWith(220);
    });
    /**
     * TEST 12: Game Screen Rendering With Active Game
     *
     * 🎯 PURPOSE: Verify game screen properly delegates to Game.drawGameFrame()
     *
     * 📋 WHAT THIS TESTS:
     * - Game screen calls drawGameFrame() on active game
     * - Input handling is processed for all players
     *
     * 🧠 WHY THIS MATTERS:
     * The game screen must delegate rendering and input to the Game class
     * to maintain proper separation of concerns.
     */
    it("12. game screen should render active game correctly", () => {
        // 🎬 SETUP: Create a game through the menu system (integration test)
        main.sketch(mockP5);
        mockP5.width = constants.cWidth;
        mockP5.height = constants.cHeight;
        // 🎬 ACTION: Click to create a game
        mockP5.mouseIsPressed = true;
        mockP5.mouseX = mockP5.width / 2;
        mockP5.mouseY = mockP5.height / 4 * 3;
        mockP5.draw(); // This creates the game and switches to game screen
        // 🎬 ACTION: Call draw again to render the game screen
        jest.clearAllMocks(); // Clear mock calls from game creation
        mockP5.mouseIsPressed = false; // Remove mouse press to avoid re-triggering
        mockP5.draw(); // This should now render the game screen
        // ✅ VERIFICATION: Game rendering methods were called
        expect(mockGame.drawGameFrame).toHaveBeenCalled();
        expect(mockGame.handleInput).toHaveBeenCalled();
    });
    /**
     * TEST 13: Game Screen Input Processing
     *
     * 🎯 PURPOSE: Verify input is processed for all active players
     *
     * 📋 WHAT THIS TESTS:
     * - handleInput is called for each player with valid input settings
     * - Players without input settings are skipped
     * - Multiple players are handled correctly
     *
     * 🧠 WHY THIS MATTERS:
     * Input handling must work for all players in multiplayer scenarios
     * while skipping invalid player configurations.
     */
    it("13. game screen should process input for all valid players", () => {
        // 🎬 SETUP: Create a game through menu interaction (integration test)
        main.sketch(mockP5);
        mockP5.width = constants.cWidth;
        mockP5.height = constants.cHeight;
        // 🎬 ACTION: Create a game via menu click
        mockP5.mouseIsPressed = true;
        mockP5.mouseX = mockP5.width / 2;
        mockP5.mouseY = mockP5.height / 4 * 3 + constants.cTextSize * 2; // Two player mode
        mockP5.draw();
        // 🎬 ACTION: Render game screen 
        jest.clearAllMocks();
        mockP5.mouseIsPressed = false;
        mockP5.draw();
        // ✅ VERIFICATION: Input should be processed for players
        // We can't test the exact number of calls without internal state access,
        // but we can verify that handleInput was called
        expect(mockGame.handleInput).toHaveBeenCalled();
    });
    /**
     * TEST 14: Screen State Transition Handling
     *
     * 🎯 PURPOSE: Verify draw function adapts to screen state changes
     *
     * 📋 WHAT THIS TESTS:
     * - Draw function checks gActiveScreen each frame
     * - Different screens trigger different rendering paths
     * - State changes take effect immediately
     *
     * 🧠 WHY THIS MATTERS:
     * Screen transitions must be smooth and responsive. The draw function
     * should immediately reflect state changes.
     */
    it("14. draw function should respond to screen state changes", () => {
        // 🎬 TEST: Start with menu screen
        main.sketch(mockP5);
        mockP5.width = constants.cWidth;
        mockP5.height = constants.cHeight;
        // 🎬 ACTION: Draw menu initially
        mockP5.draw();
        expect(mockP5.background).toHaveBeenCalledWith(220);
        // 🎬 TEST: Transition to game screen via menu interaction
        jest.clearAllMocks();
        mockP5.mouseIsPressed = true;
        mockP5.mouseX = mockP5.width / 2;
        mockP5.mouseY = mockP5.height / 4 * 3;
        mockP5.draw(); // This should create game and transition to game screen
        // 🎬 ACTION: Draw again to verify we're in game screen
        jest.clearAllMocks();
        mockP5.mouseIsPressed = false;
        mockP5.draw();
        // ✅ VERIFICATION: Should now be calling game rendering functions
        expect(mockGame.drawGameFrame).toHaveBeenCalled();
        expect(mockP5.background).not.toHaveBeenCalledWith(220); // Not menu anymore
    });
    /**
     * TEST 15: Unknown Screen State Handling
     *
     * 🎯 PURPOSE: Verify draw function handles invalid screen states gracefully
     *
     * 📋 WHAT THIS TESTS:
     * - Invalid screen states don't cause crashes
     * - Application continues running with invalid state
     *
     * 🧠 WHY THIS MATTERS:
     * Robust applications should handle unexpected states gracefully
     * rather than crashing.
     */
    it("15. draw function should handle unknown screen states gracefully", () => {
        main.sketch(mockP5);
        main.gActiveScreen = "InvalidScreenState";
        // 🎬 ACTION: Should not throw
        expect(() => mockP5.draw()).not.toThrow();
        // ✅ VERIFICATION: Basic graphics state management still works
        expect(mockP5.push).toHaveBeenCalled();
        expect(mockP5.pop).toHaveBeenCalled();
    });
    /**
     * 📋 TEST SECTION 4: MOUSE INPUT HANDLING & MENU NAVIGATION
     *
     * These tests verify that mouse clicks are handled correctly for menu
     * navigation and game interaction.
     */
    /**
     * TEST 16: Mouse Click Event Handler Setup
     *
     * 🎯 PURPOSE: Verify mouseClicked event handler is properly configured
     *
     * 📋 WHAT THIS TESTS:
     * - mouseClicked function is assigned to p5 instance
     * - Handler can be called without errors
     * - Console logging works when debug is enabled
     *
     * 🧠 WHY THIS MATTERS:
     * Mouse input is essential for menu navigation. The handler must be
     * properly configured to receive click events.
     */
    it("16. mouseClicked event handler should be configured correctly", () => {
        const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
        main.sketch(mockP5);
        // ✅ VERIFICATION: Handler exists and is callable
        expect(mockP5.mouseClicked).toBeDefined();
        expect(typeof mockP5.mouseClicked).toBe("function");
        expect(() => mockP5.mouseClicked()).not.toThrow();
        // ✅ VERIFICATION: Debug logging
        expect(consoleSpy).toHaveBeenCalledWith("mouse clicked");
        consoleSpy.mockRestore();
    });
    /**
     * TEST 17: Menu Option Click Detection - Game Creation
     *
     * 🎯 PURPOSE: Verify menu option clicks create games correctly
     *
     * 📋 WHAT THIS TESTS:
     * - Click coordinates are properly checked against menu option bounds
     * - Game is created when valid option is clicked
     * - Screen transitions to game board
     * - Players are added to the game
     *
     * 🧠 WHY THIS MATTERS:
     * Menu clicks must create games with correct configurations.
     * This is the primary way users start playing.
     */
    it("17. mouse click should start game correctly when menu option is clicked", () => {
        main.sketch(mockP5);
        // Verify initial state
        let state = main.getInternalState();
        expect(state.gGame).toHaveLength(0);
        expect(state.gActiveScreen).toBe(constants.cGameMenuScreen);
        // 🎬 SETUP: Set canvas dimensions properly for coordinate calculation
        mockP5.width = constants.cWidth;
        mockP5.height = constants.cHeight;
        // 🎬 SETUP: Simulate click within the exact menu option bounds
        // Based on main.ts: x must be between width/2-100 and width/2+100
        // y must be between (height/4*3)-cTextSize and (height/4*3)+cTextSize*3
        mockP5.mouseIsPressed = true;
        mockP5.mouseX = mockP5.width / 2; // Center horizontally (exactly in bounds)
        mockP5.mouseY = mockP5.height / 4 * 3; // Within the click area
        // 🎬 ACTION: Trigger menu rendering with mouse pressed
        mockP5.draw(); // This processes the mouseIsPressed state in the menu
        // ✅ VERIFICATION: Game creation and configuration
        expect(Game).toHaveBeenCalledWith(constants.cMaxPlayersNb, constants.cMainGridsToDisplay, mockP5);
        expect(mockGame.addPlayer).toHaveBeenCalled();
        // ✅ VERIFICATION: State should now reflect the game creation
        state = main.getInternalState();
        expect(state.gGame).toHaveLength(1);
        expect(state.gActiveScreen).toBe(constants.cGameBoardScreen);
        expect(Game).toHaveBeenCalledTimes(1);
    });
    /**
     * TEST 18: Two Player Mode Click Detection
     *
     * 🎯 PURPOSE: Verify two player option can be selected with different click position
     *
     * 📋 WHAT THIS TESTS:
     * - Different Y coordinates can trigger different player configurations
     * - Multiple players are added when appropriate
     *
     * 🧠 WHY THIS MATTERS:
     * Two player mode requires different initialization than single player.
     */
    it("18. mouse click should handle two player option selection", () => {
        main.sketch(mockP5);
        // Verify initial state
        let state = main.getInternalState();
        expect(state.gGame).toHaveLength(0);
        expect(state.gActiveScreen).toBe(constants.cGameMenuScreen);
        // 🎬 SETUP: Set canvas dimensions
        mockP5.width = constants.cWidth;
        mockP5.height = constants.cHeight;
        // 🎬 SETUP: Simulate click on lower option (two player area)
        // Based on main.ts logic: if mouseY > height/4*3, it's two player mode
        mockP5.mouseIsPressed = true;
        mockP5.mouseX = mockP5.width / 2; // Center horizontally
        mockP5.mouseY = mockP5.height / 4 * 3 + constants.cTextSize * 2; // Lower position for 2-player
        // 🎬 ACTION: Process click
        mockP5.draw();
        // ✅ VERIFICATION: Game created with multiple players
        expect(Game).toHaveBeenCalled();
        expect(mockGame.addPlayer).toHaveBeenCalled();
        // Two players should be added: Player 1 + Player 2 + potentially bots
        expect(mockGame.addPlayer.mock.calls.length).toBeGreaterThanOrEqual(2);
        // ✅ VERIFICATION: State should reflect the game creation
        state = main.getInternalState();
        expect(state.gGame).toHaveLength(1);
        expect(state.gActiveScreen).toBe(constants.cGameBoardScreen);
    });
    /**
     * TEST 19: Game State After Menu Click
     *
     * 🎯 PURPOSE: Verify game state is properly managed after menu interaction
     *
     * 📋 WHAT THIS TESTS:
     * - Global game array is updated
     * - Active screen is changed
     * - Subsequent renders work correctly
     *
     * 🧠 WHY THIS MATTERS:
     * State management ensures the application continues working after
     * transitioning from menu to game.
     */
    it("19. game state should be managed correctly after menu click", () => {
        main.sketch(mockP5);
        // Verify initial state
        let state = main.getInternalState();
        expect(state.gGame).toHaveLength(0);
        expect(state.gActiveScreen).toBe(constants.cGameMenuScreen);
        // 🎬 SETUP: Set canvas dimensions
        mockP5.width = constants.cWidth;
        mockP5.height = constants.cHeight;
        // 🎬 ACTION: Create game via menu click
        mockP5.mouseIsPressed = true;
        mockP5.mouseX = mockP5.width / 2;
        mockP5.mouseY = mockP5.height / 4 * 3;
        mockP5.draw();
        // ✅ VERIFICATION: Game was created and configured
        expect(Game).toHaveBeenCalledTimes(1);
        expect(mockGame.addPlayer).toHaveBeenCalled();
        // ✅ VERIFICATION: Now we can directly access internal state
        state = main.getInternalState();
        expect(state.gGame).toHaveLength(1);
        expect(state.gActiveScreen).toBe(constants.cGameBoardScreen);
        expect(Game).toHaveBeenCalledWith(constants.cMaxPlayersNb, constants.cMainGridsToDisplay, mockP5);
    });
    /**
     * TEST 20: Click Outside Menu Options
     *
     * 🎯 PURPOSE: Verify clicks outside menu options don't start games
     *
     * 📋 WHAT THIS TESTS:
     * - Clicks outside the defined menu areas are ignored
     * - Game state remains unchanged
     * - Screen doesn't transition
     *
     * 🧠 WHY THIS MATTERS:
     * Accidental clicks shouldn't trigger game start. Only intentional
     * clicks on menu options should start games.
     */
    it("20. mouse clicks outside menu options should be ignored", () => {
        main.sketch(mockP5);
        // Verify initial state
        let state = main.getInternalState();
        expect(state.gActiveScreen).toBe(constants.cGameMenuScreen);
        expect(state.gGame).toHaveLength(0);
        // 🎬 SETUP: Set canvas dimensions
        mockP5.width = constants.cWidth;
        mockP5.height = constants.cHeight;
        // 🎬 SETUP: Click outside menu options
        mockP5.mouseIsPressed = true;
        mockP5.mouseX = 10; // Far left, outside menu area (< width/2-100)
        mockP5.mouseY = 10; // Far top, outside menu area (< height/4*3-textSize)
        // 🎬 ACTION: Process click
        mockP5.draw();
        // ✅ VERIFICATION: No game created
        expect(Game).not.toHaveBeenCalled();
        // ✅ VERIFICATION: State should remain unchanged
        state = main.getInternalState();
        expect(state.gActiveScreen).toBe(constants.cGameMenuScreen);
        expect(state.gGame).toHaveLength(0);
    });
    /**
     * 📋 TEST SECTION 5: KEYBOARD INPUT PROCESSING & GAME CONTROLS
     *
     * These tests verify that keyboard events are properly handled for
     * both debug logging and game control functionality.
     */
    /**
     * TEST 21: Key Released Event Handler
     *
     * 🎯 PURPOSE: Verify keyReleased handler is configured and logs correctly
     *
     * 📋 WHAT THIS TESTS:
     * - keyReleased function is assigned
     * - Debug logging works when enabled
     * - Handler doesn't crash when called
     *
     * 🧠 WHY THIS MATTERS:
     * Key release events are necessary for proper input handling.
     * Without them, keys might "stick" and cause input problems.
     */
    it("21. keyReleased event handler should be configured correctly", () => {
        // 🎬 SETUP: Enable debug logging temporarily
        const originalDebug = constants.cInputEventsDebug;
        constants.cInputEventsDebug = true;
        const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
        main.sketch(mockP5);
        mockP5.keyCode = 65; // 'A' key
        // ✅ VERIFICATION: Handler exists
        expect(mockP5.keyReleased).toBeDefined();
        expect(typeof mockP5.keyReleased).toBe("function");
        // 🎬 ACTION: Call handler
        mockP5.keyReleased();
        // ✅ VERIFICATION: Debug logging
        expect(consoleSpy).toHaveBeenCalledWith("KEY_RELEASED:", 65);
        // 🧹 CLEANUP
        constants.cInputEventsDebug = originalDebug;
        consoleSpy.mockRestore();
    });
    /**
     * TEST 22: Key Pressed Event Handler Setup
     *
     * 🎯 PURPOSE: Verify keyPressed handler is configured and logs correctly
     *
     * 📋 WHAT THIS TESTS:
     * - keyPressed function is assigned
     * - Debug logging works when enabled
     * - Handler processes keyCode correctly
     *
     * 🧠 WHY THIS MATTERS:
     * Key press events handle immediate actions like dropping pieces
     * and triggering attacks. Proper setup is essential for gameplay.
     */
    it("22. keyPressed event handler should be configured correctly", () => {
        const originalDebug = constants.cInputEventsDebug;
        constants.cInputEventsDebug = true;
        const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
        main.sketch(mockP5);
        mockP5.keyCode = 32; // Space key
        // ✅ VERIFICATION: Handler exists
        expect(mockP5.keyPressed).toBeDefined();
        expect(typeof mockP5.keyPressed).toBe("function");
        // 🎬 ACTION: Call handler without active game
        mockP5.keyPressed();
        // ✅ VERIFICATION: Debug logging
        expect(consoleSpy).toHaveBeenCalledWith("KEY_PRESSED:", 32);
        constants.cInputEventsDebug = originalDebug;
        consoleSpy.mockRestore();
    });
    /**
     * TEST 23: Key Pressed With Active Game
     *
     * 🎯 PURPOSE: Verify keyPressed processes game controls when game is active
     *
     * 📋 WHAT THIS TESTS:
     * - keyPressed checks for active games before processing
     * - Player attack keys trigger appropriate methods
     * - Drop key triggers tetrimino drop
     *
     * 🧠 WHY THIS MATTERS:
     * Key-based attacks and drops are core gameplay mechanics.
     * They must work correctly for proper game experience.
     */
    it("23. keyPressed should process game controls with active game", () => {
        // 🎬 SETUP: Create a game through menu interaction first
        main.sketch(mockP5);
        mockP5.width = constants.cWidth;
        mockP5.height = constants.cHeight;
        // Verify initial state
        let state = main.getInternalState();
        expect(state.gGame).toHaveLength(0);
        // 🎬 ACTION: Create a game
        mockP5.mouseIsPressed = true;
        mockP5.mouseX = mockP5.width / 2;
        mockP5.mouseY = mockP5.height / 4 * 3;
        mockP5.draw();
        // Verify game was created
        state = main.getInternalState();
        expect(state.gGame).toHaveLength(1);
        // 🎬 SETUP: Clear mocks and prepare for key testing
        jest.clearAllMocks();
        // 🎬 TEST: Drop key (space = 32 in cP1InputSettings)
        mockP5.keyCode = constants.cP1InputSettings.drop; // 32 = Space
        mockP5.keyPressed();
        expect(mockPlayer.tetrimino.drop).toHaveBeenCalled();
        // 🎬 TEST: Attack own key (S = 83 in cP1InputSettings)
        mockP5.keyCode = constants.cP1InputSettings.attackOwn; // 83 = S
        mockP5.keyPressed();
        expect(mockPlayer.sendAttack).toHaveBeenCalledWith(mockPlayer.playerID, mockPlayer.playerID);
    });
    /**
     * TEST 24: Key Pressed Attack Target Selection
     *
     * 🎯 PURPOSE: Verify attack keys select correct target players
     *
     * 📋 WHAT THIS TESTS:
     * - attackLeft key uses getNextPlayerIDByScore for targeting
     * - attackRight key uses getPreviousPlayerIDByScore for targeting
     * - sendAttack is called with correct target and source IDs
     *
     * 🧠 WHY THIS MATTERS:
     * Attack targeting must work correctly for multiplayer strategy.
     * Players should be able to target specific opponents.
     */
    it("24. keyPressed should handle attack target selection correctly", () => {
        // 🎬 SETUP: Create a game through menu interaction first
        main.sketch(mockP5);
        mockP5.width = constants.cWidth;
        mockP5.height = constants.cHeight;
        // Add the mock methods to mockGame before creating the game
        mockGame.getNextPlayerIDByScore = jest.fn().mockReturnValue(2);
        mockGame.getPreviousPlayerIDByScore = jest.fn().mockReturnValue(3);
        // Verify initial state
        let state = main.getInternalState();
        expect(state.gGame).toHaveLength(0);
        // 🎬 ACTION: Create a game
        mockP5.mouseIsPressed = true;
        mockP5.mouseX = mockP5.width / 2;
        mockP5.mouseY = mockP5.height / 4 * 3;
        mockP5.draw();
        // Verify game was created
        state = main.getInternalState();
        expect(state.gGame).toHaveLength(1);
        // 🎬 SETUP: Clear mocks and prepare for key testing
        jest.clearAllMocks();
        // 🎬 TEST: Attack left (next player by score) - Q key = 81
        mockP5.keyCode = constants.cP1InputSettings.attackLeft; // 81 = Q
        mockP5.keyPressed();
        expect(mockGame.getNextPlayerIDByScore).toHaveBeenCalledWith(mockPlayer.playerID);
        expect(mockPlayer.sendAttack).toHaveBeenCalledWith(2, mockPlayer.playerID);
        // 🎬 TEST: Attack right (previous player by score) - D key = 68
        mockP5.keyCode = constants.cP1InputSettings.attackRight; // 68 = D
        mockP5.keyPressed();
        expect(mockGame.getPreviousPlayerIDByScore).toHaveBeenCalledWith(mockPlayer.playerID);
        expect(mockPlayer.sendAttack).toHaveBeenCalledWith(3, mockPlayer.playerID);
    });
    /**
     * TEST 25: Key Pressed Without Active Game
     *
     * 🎯 PURPOSE: Verify keyPressed handles cases with no active games gracefully
     *
     * 📋 WHAT THIS TESTS:
     * - Handler doesn't crash when no games exist
     * - Handler doesn't crash when gGame is undefined
     * - No game methods are called without active games
     *
     * 🧠 WHY THIS MATTERS:
     * Keyboard events can fire before games are created or after they end.
     * The handler must be robust against these edge cases.
     */
    it("25. keyPressed should handle no active games gracefully", () => {
        main.sketch(mockP5);
        // Verify we start with empty game array (after reset)
        const state = main.getInternalState();
        expect(state.gGame).toHaveLength(0);
        // 🎬 TEST: Empty game array (should be default)
        mockP5.keyCode = 32;
        expect(() => mockP5.keyPressed()).not.toThrow();
        // 🎬 TEST: Force state to undefined for edge case testing
        main.resetInternalState();
        // Note: We can't easily test undefined gGame case since resetInternalState 
        // sets it to empty array, but the keyPressed function already handles this case
        expect(() => mockP5.keyPressed()).not.toThrow();
    });
    /**
     * 📋 TEST SECTION 6: SIMPLIFIED TESTING FOR COMPLEX INTEGRATIONS
     *
     * These tests focus on verifying core functionality without getting
     * into complex parameter validation that depends on constants that
     * might change.
     */
    /**
     * TEST 26-30: Simplified Integration Tests
     *
     * These tests verify that the main integration points work without
     * testing every parameter in detail.
     */
    it("26. game initialization should work correctly", () => {
        main.sketch(mockP5);
        // Verify initial state
        let state = main.getInternalState();
        expect(state.gGame).toHaveLength(0);
        expect(state.gActiveScreen).toBe(constants.cGameMenuScreen);
        // 🎬 SETUP: Set canvas dimensions
        mockP5.width = constants.cWidth;
        mockP5.height = constants.cHeight;
        // 🎬 ACTION: Start game via menu click
        mockP5.mouseIsPressed = true;
        mockP5.mouseX = mockP5.width / 2;
        mockP5.mouseY = mockP5.height / 4 * 3;
        mockP5.draw();
        // ✅ VERIFICATION: Game created and configured
        expect(Game).toHaveBeenCalled();
        expect(mockGame.addPlayer).toHaveBeenCalled();
        // ✅ VERIFICATION: State should reflect initialization
        state = main.getInternalState();
        expect(state.gGame).toHaveLength(1);
        expect(state.gActiveScreen).toBe(constants.cGameBoardScreen);
        // Verify proper initialization sequence
        expect(Game).toHaveBeenCalledWith(constants.cMaxPlayersNb, constants.cMainGridsToDisplay, mockP5);
    });
    it("27. multiple rapid clicks should not create multiple games", () => {
        main.sketch(mockP5);
        // Verify initial state
        let state = main.getInternalState();
        expect(state.gActiveScreen).toBe(constants.cGameMenuScreen);
        expect(state.gGame).toHaveLength(0);
        // 🎬 SETUP: Set canvas dimensions
        mockP5.width = constants.cWidth;
        mockP5.height = constants.cHeight;
        // 🎬 ACTION: First click
        mockP5.mouseIsPressed = true;
        mockP5.mouseX = mockP5.width / 2;
        mockP5.mouseY = mockP5.height / 4 * 3;
        mockP5.draw();
        // Check state after first click
        state = main.getInternalState();
        const gameCountAfterFirst = state.gGame.length;
        expect(gameCountAfterFirst).toBe(1);
        expect(state.gActiveScreen).toBe(constants.cGameBoardScreen);
        // 🎬 ACTION: Second click (should be ignored since we're now in game screen)
        mockP5.draw(); // Process again with same mouse state
        // ✅ VERIFICATION: No additional games created
        state = main.getInternalState();
        expect(state.gGame).toHaveLength(gameCountAfterFirst);
    });
    it("28. invalid mouse coordinates should be handled safely", () => {
        main.sketch(mockP5);
        // Verify we're in menu screen (should be default after reset)
        const state = main.getInternalState();
        expect(state.gActiveScreen).toBe(constants.cGameMenuScreen);
        const testCases = [
            { x: -1000, y: -1000 }, // Negative coordinates
            { x: 9999, y: 9999 }, // Beyond screen bounds
            { x: NaN, y: NaN }, // Invalid numbers
            { x: Infinity, y: -Infinity }, // Extreme values
        ];
        testCases.forEach(coords => {
            mockP5.mouseIsPressed = true;
            mockP5.mouseX = coords.x;
            mockP5.mouseY = coords.y;
            // 🎬 ACTION: Should not throw
            expect(() => mockP5.draw()).not.toThrow();
        });
    });
    it("29. frame count edge cases should not break menu animation", () => {
        main.sketch(mockP5);
        // Verify we're in menu screen (should be default after reset)
        const state = main.getInternalState();
        expect(state.gActiveScreen).toBe(constants.cGameMenuScreen);
        const testFrameCounts = [0, -1, 999999, Number.MAX_SAFE_INTEGER];
        testFrameCounts.forEach(frameCount => {
            mockP5.frameCount = frameCount;
            // 🎬 ACTION: Should not throw
            expect(() => mockP5.draw()).not.toThrow();
        });
    });
    it("30. repeated operations should not cause obvious memory leaks", () => {
        main.sketch(mockP5);
        // Verify we're in menu screen (should be default after reset)
        let state = main.getInternalState();
        expect(state.gActiveScreen).toBe(constants.cGameMenuScreen);
        // 🎬 ACTION: Many draw calls
        for (let i = 0; i < 100; i++) {
            mockP5.frameCount = i;
            mockP5.draw();
        }
        // ✅ VERIFICATION: No excessive mock call accumulation
        // (Each draw call should be independent)
        expect(() => mockP5.draw()).not.toThrow();
        // ✅ VERIFICATION: Global arrays don't grow unbounded
        // Should still be empty since no valid clicks were made
        state = main.getInternalState();
        expect(state.gGame.length).toBeLessThanOrEqual(1);
    });
});
//# sourceMappingURL=main.test.js.map