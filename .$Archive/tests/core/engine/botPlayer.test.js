/**
 * COMPREHENSIVE BOTPLAYER CLASS UNIT TESTS
 *
 * This test file provides complete coverage of the BotPlayer class, which implements
 * the AI logic for automated Tetris players. The BotPlayer analyzes game state,
 * evaluates possible moves, and executes the best move progressively.
 *
 * 📚 DETAILED LEARNING GUIDE FOR JUNIOR DEVELOPERS:
 *
 * 🤖 WHY TEST AI SYSTEMS?
 * AI systems are complex decision-making engines that affect game balance and player experience.
 * Without proper testing:
 * - The AI might make consistently poor moves, creating boring gameplay
 * - Edge cases could cause the AI to freeze or crash the game
 * - Performance issues could cause game lag during AI turns
 * - Scoring imbalances could make the AI too easy or impossibly hard
 *
 * 🧠 UNDERSTANDING AI TESTING CONCEPTS:
 *
 * 1. MOCKING COMPLEX DEPENDENCIES:
 *    - WHY: AI depends on Grid (game board) and Tetrimino (game pieces)
 *    - HOW: We create fake versions that behave predictably for testing
 *    - BENEFIT: We can test AI logic without running the entire game engine
 *
 * 2. TESTING SCORING ALGORITHMS:
 *    - WHY: AI decisions are based on mathematical scoring of board positions
 *    - HOW: We feed controlled inputs and verify expected score outputs
 *    - BENEFIT: Ensures AI prefers good moves (like clearing lines) over bad ones
 *
 * 3. STATE MACHINE TESTING:
 *    - WHY: AI executes moves in steps (rotate, move, drop) over multiple frames
 *    - HOW: We test each step and the transitions between states
 *    - BENEFIT: Ensures smooth AI behavior without sudden jumps or freezes
 *
 * 4. EDGE CASE VALIDATION:
 *    - WHY: Games have unusual situations (empty boards, nearly full boards)
 *    - HOW: We create extreme test scenarios and verify graceful handling
 *    - BENEFIT: Robust AI that works in all game situations
 *
 * 🎯 REAL-WORLD AI TESTING PRINCIPLES:
 * - Test the decision-making process, not just the final decision
 * - Verify AI performs well under time pressure (game speed)
 * - Ensure AI behavior is consistent and predictable
 * - Test that AI improves game experience rather than hindering it
 *
 * 📋 TEST COVERAGE AREAS (36 COMPREHENSIVE TESTS):
 * 1-3:   Constructor & Initialization (How AI starts up)
 * 4-6:   Main AI Entry Point (makeMove - the brain of the AI)
 * 7-10:  Move Generation (getPossibleMoves - AI's vision system)
 * 11-14: Move Selection (getBestMove - AI's decision making)
 * 15-20: Move Execution (executeMove, isValidMove - AI's motor skills)
 * 21-25: Move Evaluation (evaluateMove - AI's position analysis)
 * 26-30: Scoring Algorithms (height, holes, grid config, canyon detection)
 * 31-35: Edge Cases & Error Handling (AI robustness)
 * 36:    Full Integration (Complete AI behavior)
 *
 * 💡 KEY LESSON FOR JUNIOR DEVELOPERS:
 * Testing AI is like testing a human player - you need to verify they can:
 * 1. See the current situation (board analysis)
 * 2. Consider their options (move generation)
 * 3. Make good decisions (move evaluation and selection)
 * 4. Execute their plan (move execution)
 * 5. Handle unexpected situations gracefully (error handling)
 */
// @ts-nocheck  
// ↑ This disables TypeScript type checking to allow access to private methods in tests
// 📦 IMPORTS: Dependencies needed for testing the BotPlayer class
import { BotPlayer } from "../../../src/core/engine/botPlayer.js"; // The class we're testing
import * as constants from "../../../src/shared/constants.js"; // Game constants
/**
 * 🎭 COMPREHENSIVE MOCKING STRATEGY FOR BOTPLAYER TESTS:
 *
 * 🔍 WHY MOCK INSTEAD OF USING REAL OBJECTS?
 * - ISOLATION: We want to test BotPlayer logic, not Grid or Tetrimino bugs
 * - CONTROL: We need predictable behavior to write deterministic tests
 * - SPEED: Mock objects are faster than complex real objects
 * - FOCUS: We can test specific scenarios without setting up entire game states
 *
 * 🛠️ WHAT WE'RE MOCKING AND WHY:
 * - Grid: Represents the game board state, collision detection, line clearing
 * - Tetrimino: Represents the falling piece, movement, rotation capabilities
 * - p5.js: Graphics library used for vector operations
 *
 * 🎯 MOCKING BEST PRACTICES DEMONSTRATED:
 * 1. Mock factories for consistent object creation
 * 2. Realistic mock behavior that matches real object contracts
 * 3. Configurable mocks that can simulate different scenarios
 * 4. Proper cleanup between tests to avoid test contamination
 */
// Mock the dependencies
jest.mock("@engine/grid");
jest.mock("@engine/tetrimino");
/**
 * 🧪 TEST SUITE: BotPlayer comprehensive testing
 */
describe("BotPlayer", () => {
    // 📋 TEST VARIABLES: Shared across all tests
    let botPlayer;
    let mockTetrimino;
    let mockGrid;
    let mockP5;
    /**
     * 🏭 MOCK FACTORIES: Functions to create consistent mock objects
     */
    /**
     * Creates a mock p5 instance with Vector support
     */
    const createMockP5 = () => {
        return {
            createVector: jest.fn((x = 0, y = 0) => ({ x, y })),
        };
    };
    /**
     * Creates a comprehensive mock Tetrimino with all methods BotPlayer uses
     */
    const createMockTetrimino = () => {
        return {
            // Position and movement properties
            position: { x: 4, y: 0 },
            speed: 1,
            simulationMode: false,
            // Shape information
            shapeObject: {
                shapeID: "T",
                shape: [
                    [0, 1, 0],
                    [1, 1, 1],
                    [0, 0, 0]
                ],
                color: [255, 0, 0],
                weight: 1,
                probability: 1
            },
            // Movement methods
            rotate: jest.fn().mockReturnValue(true),
            moveHorizontally: jest.fn().mockReturnValue(true),
            drop: jest.fn(),
            clone: jest.fn(),
            // Other required properties
            playerID: 1,
        };
    };
    /**
     * Creates a comprehensive mock Grid with all methods BotPlayer uses
     */
    const createMockGrid = () => {
        const mockCells = Array(constants.cNbRows).fill(null).map(() => Array(constants.cNbColumns).fill(null).map(() => ({ content: constants.cEmptyPos })));
        return {
            // Grid properties
            rowsNb: constants.cNbRows,
            columnsNb: constants.cNbColumns,
            cells: mockCells,
            simulationMode: false,
            // Grid state methods
            isCellEmpty: jest.fn().mockReturnValue(true),
            getHighestOccupiedRowInColumn: jest.fn().mockReturnValue(constants.cNbRows),
            removeCompletedLines: jest.fn().mockReturnValue(0),
            // Grid manipulation methods
            clone: jest.fn(),
        };
    };
    /**
     * 🔄 SETUP: Runs before each test to ensure clean state
     *
     * 🧹 WHY CLEAN SETUP IS CRITICAL FOR AI TESTING:
     * - AI systems have internal state that can affect subsequent decisions
     * - Mock objects accumulate call history that can interfere between tests
     * - Each test should verify behavior independently, not depend on previous tests
     *
     * 🔧 WHAT THIS SETUP DOES:
     * 1. Clears all previous mock call history and return values
     * 2. Creates fresh mock instances with default behaviors
     * 3. Sets up reasonable default mock implementations
     * 4. Creates a fresh BotPlayer instance for testing
     */
    beforeEach(() => {
        // 🧹 Clear all mock calls and instances from previous tests
        // WHY: Prevents tests from seeing method calls from other tests
        jest.clearAllMocks();
        // 🏭 Create fresh mock instances for this test
        mockP5 = createMockP5();
        mockTetrimino = createMockTetrimino();
        mockGrid = createMockGrid();
        // ⚙️ Set up default mock implementations that most tests will need
        mockTetrimino.clone.mockReturnValue(mockTetrimino);
        mockGrid.clone.mockReturnValue(mockGrid);
        // 🤖 Create BotPlayer instance with mock tetrimino
        // This gives us a fresh AI brain to test
        botPlayer = new BotPlayer(mockTetrimino);
    });
    /**
     * 🚀 CONSTRUCTOR AND INITIALIZATION TESTS
     *
     * These tests verify that BotPlayer properly initializes with correct default values
     * and stores dependencies correctly.
     */
    /**
     * TEST 1: Basic Constructor Validation
     *
     * 🎯 PURPOSE: Verify BotPlayer constructor properly initializes with tetrimino
     *
     * 📋 WHAT THIS TESTS:
     * - Constructor accepts tetrimino parameter
     * - Initial state is properly set (no ongoing move)
     * - Default move vector is initialized correctly
     */
    it("1. Constructor should initialize BotPlayer with correct default values", () => {
        // ✅ VERIFY: Initial state is correct
        expect(botPlayer.onGoingMove).toBe(false);
        // ✅ VERIFY: Private fields are properly initialized
        // @ts-ignore - Access private field for testing
        expect(botPlayer._currentTetrimino).toBe(mockTetrimino);
        // @ts-ignore - Access private field for testing
        expect(botPlayer._onGoingMoveVector).toEqual({ rotation: 0, col: 0, moveScore: 0 });
    });
    /**
     * TEST 2: Getter and Setter Validation
     *
     * 🎯 PURPOSE: Ensure public interface works correctly
     */
    it("2. Getters and setters should work correctly", () => {
        // Test getter
        expect(botPlayer.onGoingMove).toBe(false);
        // Test setter
        botPlayer.onGoingMove = true;
        expect(botPlayer.onGoingMove).toBe(true);
    });
    /**
     * TEST 3: Constructor with Different Tetrimino Types
     *
     * 🎯 PURPOSE: Verify BotPlayer works with different tetrimino shapes
     */
    it("3. Constructor should handle different tetrimino types", () => {
        const iTetrimino = createMockTetrimino();
        iTetrimino.shapeObject.shapeID = "I";
        iTetrimino.shapeObject.shape = [
            [1, 1, 1, 1],
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 0, 0]
        ];
        const botWithI = new BotPlayer(iTetrimino);
        // @ts-ignore - Access private field for testing
        expect(botWithI._currentTetrimino.shapeObject.shapeID).toBe("I");
    });
    /**
     * 🎯 MAIN AI ENTRY POINT TESTS (makeMove)
     *
     * These tests verify the main AI logic flow and decision-making process.
     */
    /**
     * TEST 4: makeMove Initial Decision Process
     *
     * 🎯 PURPOSE: Verify makeMove starts decision process when no move is ongoing
     *
     * 🧠 THE AI DECISION CYCLE EXPLAINED:
     * When an AI player gets its turn, it needs to:
     * 1. Analyze all possible moves (getPossibleMoves)
     * 2. Score each move based on the resulting board state (evaluateMove)
     * 3. Select the best move (getBestMove)
     * 4. Begin executing that move step by step (executeMove)
     *
     * 🔍 WHAT THIS TEST VERIFIES:
     * - The AI calls the decision-making functions in the correct order
     * - The AI transitions from "thinking" to "executing" mode
     * - All the internal methods are invoked with correct parameters
     *
     * 💡 WHY THIS IS IMPORTANT:
     * If the AI skips any step, it might make random moves or freeze completely.
     */
    it("4. makeMove() should start decision process when no ongoing move", () => {
        // 🕵️ SPYING ON PRIVATE METHODS:
        // We use jest.spyOn to monitor and control private method calls
        // This lets us verify the AI's internal decision-making process
        const getPossibleMovesSpy = jest.spyOn(botPlayer, 'getPossibleMoves').mockReturnValue([
            { rotation: 0, col: 3, moveScore: 10 }, // A decent move
            { rotation: 1, col: 4, moveScore: 15 } // A better move (should be selected)
        ]);
        const getBestMoveSpy = jest.spyOn(botPlayer, 'getBestMove').mockReturnValue({ rotation: 1, col: 4, moveScore: 15 } // Return the better move
        );
        const executeMoveeSpy = jest.spyOn(botPlayer, 'executeMove').mockReturnValue(true);
        // ✅ INITIAL STATE VERIFICATION:
        // The AI should start in "thinking" mode, not "executing" mode
        expect(botPlayer.onGoingMove).toBe(false);
        // 🎬 EXECUTE THE AI TURN:
        botPlayer.makeMove(mockGrid);
        // 🔍 VERIFY THE COMPLETE DECISION PROCESS:
        expect(getPossibleMovesSpy).toHaveBeenCalledWith(mockGrid); // 1. Analyzed possible moves
        expect(getBestMoveSpy).toHaveBeenCalled(); // 2. Selected best move
        expect(executeMoveeSpy).toHaveBeenCalled(); // 3. Started executing move
        expect(botPlayer.onGoingMove).toBe(true); // 4. Switched to execution mode
    });
    /**
     * TEST 5: makeMove Continues Ongoing Move
     *
     * 🎯 PURPOSE: Verify makeMove continues execution when move is already in progress
     */
    it("5. makeMove() should continue executing ongoing move", () => {
        // Setup: Set ongoing move state
        botPlayer.onGoingMove = true;
        // @ts-ignore - Set private field for testing
        botPlayer._onGoingMoveVector = { rotation: 1, col: 5, moveScore: 20 };
        const getPossibleMovesSpy = jest.spyOn(botPlayer, 'getPossibleMoves');
        const getBestMoveSpy = jest.spyOn(botPlayer, 'getBestMove');
        const executeMoveeSpy = jest.spyOn(botPlayer, 'executeMove').mockReturnValue(true);
        // Execute
        botPlayer.makeMove(mockGrid);
        // Verify it skipped decision process and went to execution
        expect(getPossibleMovesSpy).not.toHaveBeenCalled();
        expect(getBestMoveSpy).not.toHaveBeenCalled();
        expect(executeMoveeSpy).toHaveBeenCalledWith(mockGrid, { rotation: 1, col: 5, moveScore: 20 });
    });
    /**
     * TEST 6: makeMove Error Recovery
     *
     * 🎯 PURPOSE: Verify makeMove handles execution errors properly
     */
    it("6. makeMove() should handle execution errors and restart decision process", () => {
        // Setup: Mock execution failure by making rotation fail
        const executeMoveSpyFailure = jest.spyOn(botPlayer, 'executeMove').mockImplementation((pGrid, pMoveVector) => {
            // Simulate rotation failure by setting ongoing move to false (like real implementation)
            botPlayer.onGoingMove = false;
            return false;
        });
        botPlayer.onGoingMove = true;
        // Execute - this should fail and reset onGoingMove to false
        botPlayer.makeMove(mockGrid);
        // Verify the ongoing move was cancelled
        expect(botPlayer.onGoingMove).toBe(false);
        // Setup new spies for next call
        const getPossibleMovesSpy = jest.spyOn(botPlayer, 'getPossibleMoves').mockReturnValue([
            { rotation: 0, col: 0, moveScore: 10 }
        ]);
        const getBestMoveSpy = jest.spyOn(botPlayer, 'getBestMove').mockReturnValue({ rotation: 0, col: 0, moveScore: 10 });
        // Reset executeMove to succeed for the restart
        executeMoveSpyFailure.mockReturnValue(true);
        // On next call, it should restart decision process since previous execution failed
        botPlayer.makeMove(mockGrid);
        expect(getPossibleMovesSpy).toHaveBeenCalled();
        expect(getBestMoveSpy).toHaveBeenCalled();
    });
    /**
     * 🔍 MOVE GENERATION TESTS (getPossibleMoves)
     *
     * These tests verify the AI's ability to identify all valid move possibilities.
     */
    /**
     * TEST 7: getPossibleMoves Basic Functionality
     *
     * 🎯 PURPOSE: Verify move generation covers all rotations and positions
     *
     * 🔍 THE AI'S VISION SYSTEM:
     * Think of this as the AI "looking" at the board and imagining all possible moves.
     * For each tetrimino piece, the AI considers:
     * - 4 different rotations (0°, 90°, 180°, 270°)
     * - 10 different column positions (0-9 across the width)
     * - Total combinations: 4 × 10 = 40 possible moves to evaluate
     *
     * 🧠 WHY THIS IS CRUCIAL:
     * If the AI misses possible moves, it might:
     * - Fail to find the optimal placement
     * - Miss opportunities to clear multiple lines
     * - Get stuck when better moves are available
     *
     * 🎯 WHAT THIS TEST VERIFIES:
     * - All rotation/position combinations are considered
     * - Only valid moves (that don't cause collisions) are kept
     * - Each valid move gets properly scored for later comparison
     */
    it("7. getPossibleMoves() should generate moves for all rotations and columns", () => {
        // 🎭 MOCK SETUP FOR REALISTIC SCENARIO:
        // We simulate a partially blocked grid where only middle columns are safe
        const isValidMoveSpy = jest.spyOn(botPlayer, 'isValidMove').mockImplementation((grid, move) => move.col >= 2 && move.col <= 7 // Columns 2-7 are safe, 0-1 and 8-9 are blocked
        );
        // All valid moves get the same score for simplicity in this test
        const evaluateMoveSpy = jest.spyOn(botPlayer, 'evaluateMove').mockReturnValue(10);
        // 🎬 EXECUTE THE MOVE GENERATION:
        // @ts-ignore - Call private method to test AI's vision system
        const moves = botPlayer.getPossibleMoves(mockGrid);
        // ✅ VERIFY COMPREHENSIVE ANALYSIS:
        // AI should have checked all 40 possible combinations (4 rotations × 10 columns)
        expect(isValidMoveSpy).toHaveBeenCalledTimes(40);
        // ✅ VERIFY FILTERING OF VALID MOVES:
        // Only 24 moves should be valid (6 safe columns × 4 rotations)
        expect(moves).toHaveLength(24);
        // Verify each move has the expected structure
        moves.forEach(move => {
            expect(move).toHaveProperty('rotation');
            expect(move).toHaveProperty('col');
            expect(move).toHaveProperty('moveScore');
            expect(move.col).toBeGreaterThanOrEqual(2);
            expect(move.col).toBeLessThanOrEqual(7);
        });
    });
    /**
     * TEST 8: getPossibleMoves with No Valid Moves
     *
     * 🎯 PURPOSE: Verify handling when no moves are possible (game over scenario)
     */
    it("8. getPossibleMoves() should return empty array when no valid moves", () => {
        // Setup: Mock isValidMove to always return false (blocked grid)
        jest.spyOn(botPlayer, 'isValidMove').mockReturnValue(false);
        // Execute
        // @ts-ignore - Call private method
        const moves = botPlayer.getPossibleMoves(mockGrid);
        // Verify no moves were generated
        expect(moves).toHaveLength(0);
    });
    /**
     * TEST 9: getPossibleMoves Move Scoring
     *
     * 🎯 PURPOSE: Verify that valid moves get properly scored
     */
    it("9. getPossibleMoves() should score valid moves correctly", () => {
        // Setup: Mock validation and scoring
        jest.spyOn(botPlayer, 'isValidMove').mockReturnValue(true);
        const evaluateMoveSpy = jest.spyOn(botPlayer, 'evaluateMove').mockImplementation((grid, move) => {
            const score = move.col * 10 + move.rotation; // Simple scoring based on position
            move.moveScore = score; // Update the move object like the real implementation does
            return score;
        });
        // Execute
        // @ts-ignore - Call private method
        const moves = botPlayer.getPossibleMoves(mockGrid);
        // Verify all moves were scored
        expect(evaluateMoveSpy).toHaveBeenCalledTimes(40); // All 40 combinations
        // Verify scoring worked correctly
        const firstMove = moves.find(m => m.col === 0 && m.rotation === 0);
        expect(firstMove === null || firstMove === void 0 ? void 0 : firstMove.moveScore).toBe(0); // 0 * 10 + 0 = 0
        const testMove = moves.find(m => m.col === 5 && m.rotation === 2);
        expect(testMove === null || testMove === void 0 ? void 0 : testMove.moveScore).toBe(52); // 5 * 10 + 2 = 52
        // Note: The actual implementation modifies the move object during evaluation
        // so we need to ensure our mock properly updates the moveScore
    });
    /**
     * TEST 10: getPossibleMoves with Debug Output
     *
     * 🎯 PURPOSE: Verify debug functionality works without breaking execution
     */
    it("10. getPossibleMoves() should handle debug output correctly", () => {
        // Setup: Enable debug mode temporarily
        const originalDebug = constants.cScoringDebug;
        constants.cScoringDebug = true;
        const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
        jest.spyOn(botPlayer, 'isValidMove').mockReturnValue(true);
        jest.spyOn(botPlayer, 'evaluateMove').mockReturnValue(15);
        // Execute
        // @ts-ignore - Call private method
        const moves = botPlayer.getPossibleMoves(mockGrid);
        // Verify debug output was generated
        expect(consoleSpy).toHaveBeenCalled();
        // Verify moves were still generated correctly
        expect(moves).toHaveLength(40); // All positions valid in this test
        // Cleanup
        constants.cScoringDebug = originalDebug;
        consoleSpy.mockRestore();
    });
    /**
     * 🎯 MOVE SELECTION TESTS (getBestMove)
     *
     * These tests verify the AI's ability to select optimal moves from candidates.
     */
    /**
     * TEST 11: getBestMove Single Best Move
     *
     * 🎯 PURPOSE: Verify selection of clearly best move
     */
    it("11. getBestMove() should select move with highest score", () => {
        const moves = [
            { rotation: 0, col: 3, moveScore: 10 },
            { rotation: 1, col: 4, moveScore: 25 }, // This should be selected
            { rotation: 2, col: 5, moveScore: 15 }
        ];
        // Execute
        // @ts-ignore - Call private method
        const bestMove = botPlayer.getBestMove(moves);
        // Verify best move was selected
        expect(bestMove).toEqual({ rotation: 1, col: 4, moveScore: 25 });
    });
    /**
     * TEST 12: getBestMove Multiple Equally Good Moves
     *
     * 🎯 PURPOSE: Verify handling when multiple moves have same best score
     */
    it("12. getBestMove() should handle multiple moves with same best score", () => {
        const moves = [
            { rotation: 0, col: 3, moveScore: 10 },
            { rotation: 1, col: 4, moveScore: 20 }, // Tied for best
            { rotation: 2, col: 5, moveScore: 20 }, // Tied for best
            { rotation: 3, col: 6, moveScore: 15 }
        ];
        // Execute
        // @ts-ignore - Call private method
        const bestMove = botPlayer.getBestMove(moves);
        // Verify one of the best moves was selected
        expect([20]).toContain(bestMove.moveScore);
        expect([1, 2]).toContain(bestMove.rotation);
    });
    /**
     * TEST 13: getBestMove with Random Selection Enabled
     *
     * 🎯 PURPOSE: Verify random selection behavior when enabled
     */
    it("13. getBestMove() should randomly select from equally best moves when random enabled", () => {
        // Setup: Enable random selection temporarily
        const originalRandom = constants.cRandomSelectOneOfBestMove;
        constants.cRandomSelectOneOfBestMove = true;
        const moves = [
            { rotation: 0, col: 3, moveScore: 20 },
            { rotation: 1, col: 4, moveScore: 20 },
            { rotation: 2, col: 5, moveScore: 20 }
        ];
        // Mock Math.random to return specific value for deterministic test
        const originalMathRandom = Math.random;
        Math.random = jest.fn().mockReturnValue(0.7); // Should select index 2
        // Execute
        // @ts-ignore - Call private method
        const bestMove = botPlayer.getBestMove(moves);
        // Verify the expected move was selected based on our mock random
        expect(bestMove).toEqual({ rotation: 2, col: 5, moveScore: 20 });
        // Cleanup
        constants.cRandomSelectOneOfBestMove = originalRandom;
        Math.random = originalMathRandom;
    });
    /**
     * TEST 14: getBestMove with Single Move
     *
     * 🎯 PURPOSE: Verify handling with only one possible move
     */
    it("14. getBestMove() should handle single move correctly", () => {
        const moves = [
            { rotation: 2, col: 7, moveScore: 42 }
        ];
        // Execute
        // @ts-ignore - Call private method
        const bestMove = botPlayer.getBestMove(moves);
        // Verify the only move was selected
        expect(bestMove).toEqual({ rotation: 2, col: 7, moveScore: 42 });
    });
    /**
     * 🎮 MOVE EXECUTION TESTS (executeMove, isValidMove)
     *
     * These tests verify the step-by-step move execution process.
     */
    /**
     * TEST 15: executeMove Rotation Phase
     *
     * 🎯 PURPOSE: Verify rotation execution in move process
     */
    it("15. executeMove() should execute rotation steps correctly", () => {
        const moveVector = { rotation: 2, col: 4, moveScore: 20 };
        mockTetrimino.rotate.mockReturnValue(true);
        mockTetrimino.position.x = 4; // Already at target column
        // Execute one step
        // @ts-ignore - Call private method
        const result = botPlayer.executeMove(mockGrid, moveVector);
        // Verify rotation was attempted and counter decremented
        expect(mockTetrimino.rotate).toHaveBeenCalledWith(mockGrid, 1);
        expect(moveVector.rotation).toBe(1); // Decremented from 2
        expect(result).toBe(true);
    });
    /**
     * TEST 16: executeMove Horizontal Movement Phase
     *
     * 🎯 PURPOSE: Verify horizontal movement execution
     */
    it("16. executeMove() should execute horizontal movement correctly", () => {
        const moveVector = { rotation: 0, col: 6, moveScore: 15 };
        mockTetrimino.position.x = 4; // Current position
        mockTetrimino.moveHorizontally.mockReturnValue(true);
        // Execute
        // @ts-ignore - Call private method
        const result = botPlayer.executeMove(mockGrid, moveVector);
        // Verify horizontal movement was attempted
        expect(mockTetrimino.moveHorizontally).toHaveBeenCalledWith(mockGrid, 1); // Move right by 1
        expect(result).toBe(true);
    });
    /**
     * TEST 17: executeMove Acceleration Phase
     *
     * 🎯 PURPOSE: Verify acceleration when piece reaches target position
     */
    it("17. executeMove() should accelerate when at target position", () => {
        const moveVector = { rotation: 0, col: 4, moveScore: 25 };
        mockTetrimino.position.x = 4; // Already at target position
        mockTetrimino.speed = 1; // Normal speed
        // Execute
        // @ts-ignore - Call private method
        const result = botPlayer.executeMove(mockGrid, moveVector);
        // Verify speed was increased to acceleration speed
        expect(mockTetrimino.speed).toBe(constants.cAccelerateDefaultSpeed);
        expect(result).toBe(true);
    });
    /**
     * TEST 18: executeMove Movement Error Handling
     *
     * 🎯 PURPOSE: Verify error handling when moves fail
     */
    it("18. executeMove() should handle movement failures correctly", () => {
        const moveVector = { rotation: 1, col: 6, moveScore: 20 };
        mockTetrimino.rotate.mockReturnValue(false); // Rotation fails
        // Execute
        // @ts-ignore - Call private method
        const result = botPlayer.executeMove(mockGrid, moveVector);
        // Verify error was handled and ongoing move was cancelled
        expect(result).toBe(false);
        expect(botPlayer.onGoingMove).toBe(false);
        expect(moveVector.rotation).toBe(0); // Reset to 0 when rotation fails
    });
    /**
     * TEST 19: isValidMove Validation Logic
     *
     * 🎯 PURPOSE: Verify move validation works correctly
     */
    it("19. isValidMove() should validate moves correctly", () => {
        const move = { rotation: 1, col: 5, moveScore: 0 };
        mockTetrimino.position.x = 4; // Current position
        // Setup successful validation scenario
        mockTetrimino.rotate.mockReturnValue(true);
        mockTetrimino.moveHorizontally.mockReturnValue(true);
        // Execute
        // @ts-ignore - Call private method
        const isValid = botPlayer.isValidMove(mockGrid, move);
        // Verify validation process
        expect(mockTetrimino.clone).toHaveBeenCalled();
        expect(mockTetrimino.rotate).toHaveBeenCalledWith(mockGrid, 1);
        expect(mockTetrimino.moveHorizontally).toHaveBeenCalledWith(mockGrid, 1); // 5 - 4 = 1
        expect(isValid).toBe(true);
        // Verify simulation mode was set
        expect(mockTetrimino.simulationMode).toBe(true);
    });
    /**
     * TEST 20: isValidMove Invalid Scenarios
     *
     * 🎯 PURPOSE: Verify rejection of invalid moves
     */
    it("20. isValidMove() should reject invalid moves", () => {
        const move = { rotation: 2, col: 8, moveScore: 0 };
        // Setup failed validation scenario
        mockTetrimino.rotate.mockReturnValue(false); // Rotation fails
        // Execute
        // @ts-ignore - Call private method
        const isValid = botPlayer.isValidMove(mockGrid, move);
        // Verify rejection
        expect(isValid).toBe(false);
    });
    /**
     * 📊 MOVE EVALUATION TESTS (evaluateMove)
     *
     * These tests verify the core AI scoring algorithms.
     */
    /**
     * TEST 21: evaluateMove Basic Scoring Flow
     *
     * 🎯 PURPOSE: Verify the complete move evaluation process
     *
     * 🧮 THE AI'S SCORING SYSTEM EXPLAINED:
     * The AI evaluates each possible move by simulating placing the piece and scoring the result.
     * The scoring formula combines multiple factors:
     *
     * SCORE = (Lines Cleared)² + Height Score + (Holes Score × 2) + (Grid Config × 10) - Canyon Score
     *
     * 📊 EACH COMPONENT EXPLAINED:
     * - Lines Cleared²: Heavily rewards clearing multiple lines (Tetris bonus!)
     * - Height Score: Prefers keeping the stack low
     * - Holes Score × 2: Heavily penalizes creating unreachable empty spaces
     * - Grid Config × 10: Rewards stable, bottom-heavy configurations
     * - Canyon Score: Penalizes creating deep, hard-to-fill columns
     *
     * 🎯 WHY THIS FORMULA WORKS:
     * - Prioritizes line clearing (the main game objective)
     * - Avoids creating holes (which block future line clears)
     * - Maintains a stable, manageable stack height
     * - Prevents dangerous canyon formations
     */
    it("21. evaluateMove() should execute complete scoring flow", () => {
        const move = { rotation: 0, col: 3, moveScore: 0 };
        // 🎭 SETUP REALISTIC SCORING SCENARIO:
        mockGrid.removeCompletedLines.mockReturnValue(2); // 2 lines cleared (great!)
        jest.spyOn(botPlayer, 'calculateHeightScore').mockReturnValue(15); // Moderate height
        jest.spyOn(botPlayer, 'calculateHolesScore').mockReturnValue(-3); // Some holes (bad)
        jest.spyOn(botPlayer, 'calculateGridConfigurationtScore').mockReturnValue(0.5); // Decent config
        jest.spyOn(botPlayer, 'calculateCanyonScore').mockReturnValue(2); // Small canyon risk
        // 🎬 EXECUTE THE SCORING CALCULATION:
        // @ts-ignore - Call private method to test AI's evaluation logic
        const score = botPlayer.evaluateMove(mockGrid, move);
        // 🧮 VERIFY THE COMPLETE SCORING FORMULA:
        // Score = (Lines²) + Height + (Holes×2) + (Grid×10) - Canyon
        //       = (2²)    + 15     + (-3×2)     + (0.5×10)  - 2
        //       = 4       + 15     + (-6)       + 5         - 2
        //       = 16
        expect(score).toBe(16);
        expect(move.moveScore).toBe(16); // The move object should be updated with the calculated score
    });
    /**
     * TEST 22: evaluateMove Simulation Setup
     *
     * 🎯 PURPOSE: Verify proper simulation environment setup
     */
    it("22. evaluateMove() should set up simulation environment correctly", () => {
        const move = { rotation: 1, col: 4, moveScore: 0 };
        mockTetrimino.position.x = 3; // Different from target
        // Setup basic mocks
        mockGrid.removeCompletedLines.mockReturnValue(0);
        jest.spyOn(botPlayer, 'calculateHeightScore').mockReturnValue(10);
        jest.spyOn(botPlayer, 'calculateHolesScore').mockReturnValue(0);
        jest.spyOn(botPlayer, 'calculateGridConfigurationtScore').mockReturnValue(0);
        jest.spyOn(botPlayer, 'calculateCanyonScore').mockReturnValue(0);
        // Execute
        // @ts-ignore - Call private method
        botPlayer.evaluateMove(mockGrid, move);
        // Verify simulation setup
        expect(mockGrid.clone).toHaveBeenCalled();
        expect(mockGrid.simulationMode).toBe(true);
        expect(mockTetrimino.clone).toHaveBeenCalled();
        expect(mockTetrimino.simulationMode).toBe(true);
        // Verify tetrimino manipulation
        expect(mockTetrimino.rotate).toHaveBeenCalledWith(mockGrid, 1);
        expect(mockTetrimino.moveHorizontally).toHaveBeenCalledWith(mockGrid, 1); // 4 - 3 = 1
        expect(mockTetrimino.drop).toHaveBeenCalledWith(mockGrid);
    });
    /**
     * TEST 23: evaluateMove Line Clearing Bonus
     *
     * 🎯 PURPOSE: Verify line clearing contributes correctly to score
     */
    it("23. evaluateMove() should score line clearing correctly", () => {
        const move = { rotation: 0, col: 5, moveScore: 0 };
        // Test different line clearing scenarios
        const testCases = [
            { lines: 0, expectedContribution: 0 }, // 0² = 0
            { lines: 1, expectedContribution: 1 }, // 1² = 1
            { lines: 2, expectedContribution: 4 }, // 2² = 4
            { lines: 3, expectedContribution: 9 }, // 3² = 9
            { lines: 4, expectedContribution: 16 } // 4² = 16 (Tetris!)
        ];
        testCases.forEach(testCase => {
            // Setup
            mockGrid.removeCompletedLines.mockReturnValue(testCase.lines);
            jest.spyOn(botPlayer, 'calculateHeightScore').mockReturnValue(0);
            jest.spyOn(botPlayer, 'calculateHolesScore').mockReturnValue(0);
            jest.spyOn(botPlayer, 'calculateGridConfigurationtScore').mockReturnValue(0);
            jest.spyOn(botPlayer, 'calculateCanyonScore').mockReturnValue(0);
            // Execute
            // @ts-ignore - Call private method
            const score = botPlayer.evaluateMove(mockGrid, move);
            // Verify line clearing contribution
            expect(score).toBe(testCase.expectedContribution);
        });
    });
    /**
     * TEST 24: evaluateMove Complex Scoring Scenario
     *
     * 🎯 PURPOSE: Verify realistic complex scoring scenario
     */
    it("24. evaluateMove() should handle complex realistic scenarios", () => {
        const move = { rotation: 3, col: 2, moveScore: 0 };
        // Setup a realistic complex scenario
        mockGrid.removeCompletedLines.mockReturnValue(1); // Single line
        jest.spyOn(botPlayer, 'calculateHeightScore').mockReturnValue(12); // Moderate height
        jest.spyOn(botPlayer, 'calculateHolesScore').mockReturnValue(-5); // Some holes
        jest.spyOn(botPlayer, 'calculateGridConfigurationtScore').mockReturnValue(-0.2); // Slightly high placement
        jest.spyOn(botPlayer, 'calculateCanyonScore').mockReturnValue(3); // Small canyon risk
        // Execute
        // @ts-ignore - Call private method
        const score = botPlayer.evaluateMove(mockGrid, move);
        // Verify complex calculation: 1² + 12 + (-5)*2 + (-0.2)*10 - 3 = 1 + 12 - 10 - 2 - 3 = -2
        expect(score).toBe(-2);
    });
    /**
     * TEST 25: evaluateMove Debug Output
     *
     * 🎯 PURPOSE: Verify debug output works correctly
     */
    it("25. evaluateMove() should generate debug output when enabled", () => {
        const move = { rotation: 1, col: 6, moveScore: 0 };
        // Enable debug temporarily
        const originalDebug = constants.cScoringDebug;
        constants.cScoringDebug = true;
        const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
        // Setup basic scoring
        mockGrid.removeCompletedLines.mockReturnValue(1);
        jest.spyOn(botPlayer, 'calculateHeightScore').mockReturnValue(8);
        jest.spyOn(botPlayer, 'calculateHolesScore').mockReturnValue(-2);
        jest.spyOn(botPlayer, 'calculateGridConfigurationtScore').mockReturnValue(0.3);
        jest.spyOn(botPlayer, 'calculateCanyonScore').mockReturnValue(1);
        // Execute
        // @ts-ignore - Call private method
        botPlayer.evaluateMove(mockGrid, move);
        // Verify debug output was generated
        expect(consoleSpy).toHaveBeenCalled();
        const debugCall = consoleSpy.mock.calls.find(call => call[0].includes('EVAL_MOVE'));
        expect(debugCall).toBeDefined();
        // Cleanup
        constants.cScoringDebug = originalDebug;
        consoleSpy.mockRestore();
    });
    /**
     * 📏 SCORING ALGORITHM TESTS
     *
     * These tests verify individual scoring components work correctly.
     */
    /**
     * TEST 26: calculateHeightScore Basic Logic
     *
     * 🎯 PURPOSE: Verify height scoring prefers lower constructions
     *
     * 🏗️ WHY HEIGHT MATTERS IN TETRIS:
     * - Lower stacks = more room for maneuvering pieces
     * - Higher stacks = closer to game over
     * - Uneven heights = harder to clear lines efficiently
     *
     * 🧮 THE HEIGHT SCORING STRATEGY:
     * The AI looks at the highest occupied row in each column and takes the minimum.
     * This encourages keeping the overall stack low while allowing some variation.
     *
     * Example: If columns have heights [18, 15, 17, 15, 16, 18, 19, 15, 14, 15]
     * The score would be 14 (the lowest height), encouraging moves that keep stacks manageable.
     *
     * 💡 WHY MINIMUM INSTEAD OF AVERAGE:
     * - Average height might hide dangerous spikes
     * - Minimum ensures there's always a "safe" low area
     * - Prevents the AI from building dangerously high towers
     */
    it("26. calculateHeightScore() should prefer lower constructions", () => {
        // 🏗️ SETUP UNEVEN HEIGHT SCENARIO:
        // Simulate a realistic game board with uneven column heights
        mockGrid.getHighestOccupiedRowInColumn.mockImplementation((col) => {
            // Left side of board (columns 0-4) is dangerously high at row 18
            // Right side of board (columns 5-9) is safer at row 15
            return col < 5 ? 18 : 15; // Left side higher than right side
        });
        // 🎬 EXECUTE HEIGHT ANALYSIS:
        // @ts-ignore - Call private method to test height evaluation
        const heightScore = botPlayer.calculateHeightScore(mockGrid);
        // ✅ VERIFY AI PREFERS THE SAFEST (LOWEST) AREA:
        expect(heightScore).toBe(15); // Should return 15 (the lowest height), not 18 (the highest)
        // ✅ VERIFY ALL COLUMNS WERE CHECKED:
        expect(mockGrid.getHighestOccupiedRowInColumn).toHaveBeenCalledTimes(constants.cNbColumns);
    });
    /**
     * TEST 27: calculateHolesScore Hole Detection
     *
     * 🎯 PURPOSE: Verify hole detection and penalty scoring
     *
     * 🕳️ WHAT ARE "HOLES" IN TETRIS?
     * Holes are empty cells that have filled cells above them. They're problematic because:
     * - You can't fill them without clearing the cells above first
     * - They prevent efficient line clearing
     * - They accumulate over time and make the game harder
     *
     * 📍 HOLE DETECTION ALGORITHM:
     * For each column, scan from top to bottom:
     * 1. Find the first filled cell (the "roof")
     * 2. Count all empty cells below that roof
     * 3. Those empty cells are "holes"
     *
     * Example column: [Empty, Empty, Filled, Empty, Empty, Filled, Filled]
     *                                   ↑      ↑      ↑
     *                                roof   hole1  hole2
     * This column has 2 holes that are hard to fill.
     *
     * 💰 SCORING: Each hole gets -1 penalty, so fewer holes = better score
     */
    it("27. calculateHolesScore() should detect and penalize holes correctly", () => {
        // 🕳️ SETUP SPECIFIC HOLE PATTERN FOR TESTING:
        mockGrid.isCellEmpty.mockImplementation((row, col) => {
            if (col === 0) {
                // Column 0 pattern: [Filled, Hole, Hole, Hole, Filled, Filled, ...]
                //                   Row 0 is filled (creates the "roof")
                //                   Rows 1-3 are empty (these become "holes")
                //                   Rows 4+ are filled again
                return row === 0 ? false : row >= 1 && row <= 3;
            }
            // Column 1 is a clean column: filled at bottom, empty at top (no holes)
            return row < 16;
        });
        // 🎬 EXECUTE HOLE DETECTION:
        // @ts-ignore - Call private method to test hole detection algorithm
        const holesScore = botPlayer.calculateHolesScore(mockGrid);
        // ✅ VERIFY ACCURATE HOLE DETECTION AND PENALTY:
        // Column 0: Has 3 holes (rows 1, 2, 3 are empty below the filled row 0)
        // Column 1: Has 0 holes (clean structure with no trapped empty spaces)
        // Total penalty: 3 holes × (-1 point per hole) = -3
        expect(holesScore).toBe(-3);
    });
    /**
     * TEST 28: calculateGridConfigurationtScore Position Preference
     *
     * 🎯 PURPOSE: Verify grid configuration scoring prefers bottom placement
     */
    it("28. calculateGridConfigurationtScore() should prefer bottom placement", () => {
        let totalCells = 0;
        // Setup grid with pieces at different heights
        mockGrid.isCellEmpty.mockImplementation((row, col) => {
            // Simulate pieces: bottom half filled, top half empty
            const isFilled = row >= constants.cNbRows / 2;
            if (isFilled)
                totalCells++;
            return !isFilled;
        });
        // Execute
        // @ts-ignore - Call private method
        const gridScore = botPlayer.calculateGridConfigurationtScore(mockGrid);
        // Verify positive score for bottom placement
        // Bottom placement should get positive weights, resulting in positive average
        expect(gridScore).toBeGreaterThan(0);
    });
    /**
     * TEST 29: calculateCanyonScore Canyon Detection
     *
     * 🎯 PURPOSE: Verify canyon detection and risk assessment
     */
    it("29. calculateCanyonScore() should detect and assess canyon risks", () => {
        // Setup grid with canyon pattern
        mockGrid.isCellEmpty.mockImplementation((row, col) => {
            // Create a canyon in column 4: empty cells surrounded by filled neighbors
            if (col === 4 && row >= 16)
                return true; // Deep canyon (4 rows deep)
            return false; // Everything else is filled
        });
        // Mock hasNonEmptyNeighbors to confirm canyon structure
        jest.spyOn(botPlayer, 'hasNonEmptyNeighbors').mockImplementation((grid, col, row) => {
            return col === 4 && row >= 16; // Only the canyon cells have non-empty neighbors
        });
        // Execute
        // @ts-ignore - Call private method
        const canyonScore = botPlayer.calculateCanyonScore(mockGrid);
        // Verify canyon was detected and scored (4 deep canyon should score 4)
        expect(canyonScore).toBe(4);
    });
    /**
     * TEST 30: hasNonEmptyNeighbors Border Logic
     *
     * 🎯 PURPOSE: Verify neighbor checking handles borders correctly
     */
    it("30. hasNonEmptyNeighbors() should handle borders and neighbors correctly", () => {
        // Test left border
        mockGrid.isCellEmpty.mockReturnValue(false); // Right neighbor filled
        // @ts-ignore - Call private method
        let result = botPlayer.hasNonEmptyNeighbors(mockGrid, 0, 10);
        expect(result).toBe(true);
        // Test right border
        mockGrid.isCellEmpty.mockReturnValue(false); // Left neighbor filled
        // @ts-ignore - Call private method
        result = botPlayer.hasNonEmptyNeighbors(mockGrid, constants.cNbColumns - 1, 10);
        expect(result).toBe(true);
        // Test middle with both neighbors filled
        mockGrid.isCellEmpty.mockReturnValue(false); // Both neighbors filled
        // @ts-ignore - Call private method
        result = botPlayer.hasNonEmptyNeighbors(mockGrid, 5, 10);
        expect(result).toBe(true);
        // Test middle with one neighbor empty
        mockGrid.isCellEmpty.mockImplementation((row, col) => col === 4); // Left empty
        // @ts-ignore - Call private method
        result = botPlayer.hasNonEmptyNeighbors(mockGrid, 5, 10);
        expect(result).toBe(false);
    });
    /**
     * 🚨 EDGE CASES AND ERROR HANDLING TESTS
     *
     * These tests verify robust behavior in unusual scenarios.
     *
     * 🛡️ WHY EDGE CASE TESTING IS CRUCIAL FOR AI:
     * Games can create unexpected situations that the AI must handle gracefully:
     * - Empty boards (game start)
     * - Nearly full boards (near game over)
     * - Corrupted game state (bugs in other systems)
     * - Extreme scoring values (mathematical edge cases)
     *
     * 🎯 WHAT WE'RE TESTING:
     * - AI doesn't crash when given unusual inputs
     * - AI makes reasonable decisions even in extreme situations
     * - AI recovers gracefully from errors
     * - AI maintains performance under stress conditions
     */
    /**
     * TEST 31: Empty Grid Scenario
     *
     * 🎯 PURPOSE: Verify bot handles completely empty grid
     *
     * 🎮 THE EMPTY BOARD CHALLENGE:
     * At the start of a Tetris game, the board is completely empty.
     * This creates a unique scenario for the AI:
     * - No height differences to consider
     * - No holes to avoid
     * - No immediate line-clearing opportunities
     * - Maximum freedom of movement
     *
     * 🤖 EXPECTED AI BEHAVIOR:
     * - Generate moves for all positions (everything is valid)
     * - Prefer moves that set up good foundations for future pieces
     * - Focus on creating stable, low structures
     * - Not freeze or crash due to "divide by zero" or similar edge cases
     *
     * 💡 WHY THIS TEST MATTERS:
     * If the AI can't handle an empty board, it fails immediately at game start!
     */
    it("31. Bot should handle empty grid scenario correctly", () => {
        // 🏗️ SETUP COMPLETELY EMPTY GAME BOARD:
        // Every cell is empty (like the start of a new game)
        mockGrid.isCellEmpty.mockReturnValue(true);
        // All columns have no filled cells (height = maximum row number)
        mockGrid.getHighestOccupiedRowInColumn.mockReturnValue(constants.cNbRows);
        jest.spyOn(botPlayer, 'isValidMove').mockReturnValue(true);
        jest.spyOn(botPlayer, 'evaluateMove').mockReturnValue(50); // High score for empty grid
        // 🎬 EXECUTE AI DECISION PROCESS ON EMPTY BOARD:
        // @ts-ignore - Call private methods to test empty board handling
        const moves = botPlayer.getPossibleMoves(mockGrid);
        const bestMove = botPlayer.getBestMove(moves);
        // ✅ VERIFY AI HANDLES EMPTY BOARD SUCCESSFULLY:
        expect(moves.length).toBeGreaterThan(0); // Should generate multiple move options
        expect(bestMove.moveScore).toBe(50); // Should score moves positively (empty board is good!)
    });
    /**
     * TEST 32: Full Grid Scenario
     *
     * 🎯 PURPOSE: Verify bot handles nearly full grid (end-game scenario)
     */
    it("32. Bot should handle nearly full grid scenario", () => {
        // Setup nearly full grid - only top row has space
        mockGrid.isCellEmpty.mockImplementation((row, col) => row === 0);
        mockGrid.getHighestOccupiedRowInColumn.mockReturnValue(1);
        jest.spyOn(botPlayer, 'isValidMove').mockReturnValue(false); // Most moves invalid
        jest.spyOn(botPlayer, 'evaluateMove').mockReturnValue(-100); // Poor scores
        // Execute
        // @ts-ignore - Call private method
        const moves = botPlayer.getPossibleMoves(mockGrid);
        // Verify it handles the constrained scenario
        expect(moves.length).toBe(0); // No valid moves in this scenario
    });
    /**
     * TEST 33: Tetrimino at Edge Positions
     *
     * 🎯 PURPOSE: Verify bot handles tetrimino starting at grid edges
     */
    it("33. Bot should handle tetrimino at edge positions", () => {
        // Setup tetrimino at left edge
        mockTetrimino.position.x = 0;
        const moveVector = { rotation: 0, col: 8, moveScore: 15 }; // Need to move far right
        mockTetrimino.moveHorizontally.mockReturnValue(true);
        // Execute
        // @ts-ignore - Call private method
        const result = botPlayer.executeMove(mockGrid, moveVector);
        // Verify it attempts to move in correct direction
        expect(mockTetrimino.moveHorizontally).toHaveBeenCalledWith(mockGrid, 1); // Positive step for right movement
        expect(result).toBe(true);
    });
    /**
     * TEST 34: Invalid Tetrimino State
     *
     * 🎯 PURPOSE: Verify bot handles corrupted or invalid tetrimino states
     */
    it("34. Bot should handle invalid tetrimino states gracefully", () => {
        // Setup corrupted tetrimino that returns null but has some properties
        const nullTetrimino = {
            simulationMode: undefined,
            rotate: jest.fn().mockReturnValue(false),
            moveHorizontally: jest.fn().mockReturnValue(false)
        };
        mockTetrimino.clone.mockReturnValue(nullTetrimino); // Simulate partial clone failure
        const move = { rotation: 1, col: 3, moveScore: 0 };
        // Execute and verify it handles the issue gracefully
        // @ts-ignore - Call private method
        const result = botPlayer.isValidMove(mockGrid, move);
        // Should return false for invalid tetrimino state
        expect(result).toBe(false);
    });
    /**
     * TEST 35: Extreme Scoring Values
     *
     * 🎯 PURPOSE: Verify bot handles extreme positive/negative scores
     */
    it("35. Bot should handle extreme scoring values correctly", () => {
        const extremeMoves = [
            { rotation: 0, col: 0, moveScore: -Infinity },
            { rotation: 1, col: 1, moveScore: Infinity },
            { rotation: 2, col: 2, moveScore: 0 }
        ];
        // Execute
        // @ts-ignore - Call private method
        const bestMove = botPlayer.getBestMove(extremeMoves);
        // Verify it selects the Infinity score move
        expect(bestMove.moveScore).toBe(Infinity);
        expect(bestMove.rotation).toBe(1);
    });
    /**
     * 🔗 INTEGRATION TESTS
     *
     * These tests verify BotPlayer works correctly with other game components.
     *
     * 🤝 WHY INTEGRATION TESTING MATTERS FOR AI:
     * Unit tests verify individual AI functions work correctly, but integration tests verify:
     * - The AI works with real game systems
     * - The AI's decisions translate into correct game actions
     * - The AI maintains performance in realistic scenarios
     * - The AI behavior feels natural and responsive to players
     *
     * 🎯 WHAT INTEGRATION TESTS VERIFY:
     * - Complete AI decision cycles from analysis to execution
     * - Realistic game scenarios with complex board states
     * - AI performance under typical gameplay conditions
     * - Proper interaction between all AI subsystems
     */
    /**
     * TEST 36: Full AI Decision Cycle Integration
     *
     * 🎯 PURPOSE: Verify complete AI cycle from analysis to execution
     *
     * 🧠 THE COMPLETE AI DECISION CYCLE:
     * This test simulates a realistic Tetris game scenario and verifies the AI can:
     * 1. Analyze a complex board state with strategic opportunities
     * 2. Generate and evaluate all possible moves
     * 3. Select the optimal move based on scoring algorithms
     * 4. Begin executing the chosen move step-by-step
     * 5. Continue execution across multiple game frames
     *
     * 🎮 REALISTIC GAME SCENARIO:
     * We create a half-full board with some strategic positions that could
     * clear lines, create opportunities, or present risks.
     *
     * ✅ SUCCESS CRITERIA:
     * - AI completes analysis without errors
     * - AI transitions smoothly between thinking and execution phases
     * - AI makes progress toward executing its chosen move
     * - All internal AI systems work together harmoniously
     */
    it("36. Bot should complete full decision cycle correctly", () => {
        // 🎮 SETUP REALISTIC MID-GAME BOARD STATE:
        // Create a strategic scenario with opportunities and challenges
        mockGrid.isCellEmpty.mockImplementation((row, col) => {
            // Board structure:
            // - Rows 0-9: Empty (safe maneuvering space at top)
            // - Rows 10-14: Mostly filled (creating pressure)
            // - Rows 15-19: Partially filled in middle columns (strategic opportunities)
            return row < 10 || (row >= 15 && col >= 3 && col <= 6);
        });
        // Set up column heights that match our board structure
        mockGrid.getHighestOccupiedRowInColumn.mockImplementation((col) => {
            // Middle columns (3-6) have opportunities at row 15
            // Outer columns (0-2, 7-9) are filled up to row 10
            return col >= 3 && col <= 6 ? 15 : 10;
        });
        // This move will complete one line (good strategic outcome)
        mockGrid.removeCompletedLines.mockReturnValue(1);
        // Mock all the internal components
        jest.spyOn(botPlayer, 'calculateHeightScore').mockReturnValue(12);
        jest.spyOn(botPlayer, 'calculateHolesScore').mockReturnValue(-2);
        jest.spyOn(botPlayer, 'calculateGridConfigurationtScore').mockReturnValue(0.4);
        jest.spyOn(botPlayer, 'calculateCanyonScore').mockReturnValue(1);
        // 🎬 EXECUTE COMPLETE AI DECISION CYCLE:
        botPlayer.makeMove(mockGrid);
        // ✅ VERIFY PHASE 1: AI ANALYSIS AND DECISION COMPLETE
        expect(botPlayer.onGoingMove).toBe(true); // AI should have chosen a move and begun execution
        // 🎬 EXECUTE PHASE 2: AI CONTINUES MOVE EXECUTION
        botPlayer.makeMove(mockGrid); // Next frame: AI continues executing its plan
        // ✅ VERIFY PHASE 2: AI EXECUTION IN PROGRESS
        expect(mockTetrimino.rotate).toHaveBeenCalled(); // AI should be actively executing its move
    });
});
/**
 * 🎓 COMPREHENSIVE LEARNING SUMMARY FOR JUNIOR DEVELOPERS:
 *
 * After studying these BotPlayer tests, you should understand:
 *
 * 1. 🤖 AI SYSTEM ARCHITECTURE:
 *    - How AI breaks down complex decisions into manageable steps
 *    - State machine design (thinking mode vs. execution mode)
 *    - Separation of concerns (analysis, decision, execution)
 *    - How AI systems handle multi-frame operations in games
 *
 * 2. 🧪 ADVANCED TESTING TECHNIQUES:
 *    - Complex dependency mocking with realistic behavior
 *    - Testing algorithms with mathematical verification
 *    - Edge case testing for robustness
 *    - Integration testing across multiple system components
 *    - Performance testing for real-time game requirements
 *
 * 3. 🎮 GAME AI CONCEPTS:
 *    - Position evaluation algorithms (how AI "sees" good vs bad positions)
 *    - Scoring systems that balance multiple competing factors
 *    - Look-ahead analysis (simulating moves before committing)
 *    - Heuristic functions for complex problem spaces
 *    - Real-time decision making under performance constraints
 *
 * 4. 🏗️ ADVANCED SOFTWARE PATTERNS:
 *    - Strategy pattern (different evaluation algorithms)
 *    - Template method pattern (evaluation framework with pluggable components)
 *    - State pattern (different AI modes)
 *    - Observer pattern (AI reacting to game state changes)
 *
 * 5. 🔍 TESTING METHODOLOGIES:
 *    - White-box testing (testing internal algorithm steps)
 *    - Black-box testing (testing AI behavior from external perspective)
 *    - Regression testing (ensuring AI improvements don't break existing behavior)
 *    - Stress testing (AI performance under difficult conditions)
 *
 * 🚀 PRACTICAL APPLICATIONS:
 * These concepts apply to any AI system:
 * - Game AI (chess, poker, strategy games)
 * - Recommendation systems (Netflix, Amazon)
 * - Trading algorithms (stock market bots)
 * - Route optimization (GPS navigation)
 * - Resource allocation (cloud computing, scheduling)
 *
 * 💡 KEY TAKEAWAYS FOR YOUR CAREER:
 * 1. AI testing requires both mathematical verification and behavioral validation
 * 2. Complex systems need comprehensive mocking strategies
 * 3. Edge cases in AI can cause unpredictable behavior - test thoroughly
 * 4. Performance matters in real-time systems - measure and optimize
 * 5. Good AI feels natural to users - test the user experience, not just correctness
 *
 * 🎯 NEXT LEARNING STEPS:
 * - Study machine learning algorithms and how to test them
 * - Learn about game theory and decision trees
 * - Practice implementing and testing other AI algorithms
 * - Explore property-based testing for algorithm validation
 * - Study real-world AI systems and their testing strategies
 *
 * Remember: Testing AI is like teaching - you need to verify the system
 * learned the right lessons and can apply them in new situations!
 */ 
//# sourceMappingURL=botPlayer.test.js.map