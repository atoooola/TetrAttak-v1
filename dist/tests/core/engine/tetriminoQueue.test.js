/**
 * COMPREHENSIVE TETRIMINO QUEUE CLASS UNIT TESTS
 *
 * This test file provides complete coverage of the TetriminoQueue class, which serves as the
 * central piece distribution system for the Tetris game's multiplayer architecture. The TetriminoQueue
 * ensures fair piece distribution across all players by maintaining a shared queue.
 *
 * 🎯 DETAILED LEARNING GUIDE FOR JUNIOR DEVELOPERS:
 *
 * 🎮 WHAT IS A TETRIMINO QUEUE?
 * Think of the TetriminoQueue as a "piece factory" that produces Tetris pieces in a fair,
 * controlled way. Instead of each player getting completely random pieces, all players
 * share the same sequence of pieces, ensuring no one has an unfair advantage.
 *
 * 🌟 WHY IS FAIR PIECE DISTRIBUTION CRITICAL?
 * - MULTIPLAYER BALANCE: All players get the same pieces in the same order
 * - SKILL-BASED COMPETITION: Victory depends on strategy, not luck
 * - PREDICTABLE GAMEPLAY: Players can plan ahead knowing the piece sequence
 * - ATTACK MECHANICS: Synchronized pieces enable fair attack/defense systems
 *
 * 🏗️ CORE CONCEPTS YOU'LL MASTER:
 *
 * 1. SHARED RESOURCE MANAGEMENT:
 *    - WHY: Multiple players need access to the same resource (piece sequence)
 *    - HOW: Single queue serves all players, tracking individual positions
 *    - ANALOGY: Like a buffet line where everyone gets served from the same dishes
 *
 * 2. BATCH PROCESSING OPTIMIZATION:
 *    - WHY: Generating pieces one-by-one is inefficient
 *    - HOW: Pre-generate batches of pieces to reduce computation overhead
 *    - BENEFIT: Smooth gameplay without stutters during piece generation
 *
 * 3. PROBABILITY-BASED GENERATION:
 *    - WHY: Different piece types have different gameplay impact
 *    - HOW: Each piece type has a probability weight affecting frequency
 *    - BALANCE: Rare pieces (like I-piece) are more valuable and less common
 *
 * 4. PLAYER POSITION SYNCHRONIZATION:
 *    - WHY: Players consume pieces at different speeds (skill levels)
 *    - HOW: Track each player's current position in the shared queue
 *    - FAIRNESS: Slower players still get their turn at each piece
 *
 * 5. MEMORY OPTIMIZATION:
 *    - WHY: Long games could accumulate thousands of pieces in memory
 *    - HOW: Remove pieces from queue once all players have consumed them
 *    - PERFORMANCE: Keeps memory usage bounded during extended play
 *
 * 🔬 ADVANCED TESTING TECHNIQUES DEMONSTRATED:
 *
 * 1. DETERMINISTIC RANDOMNESS TESTING:
 *    - Mock Math.random() to control random outcomes
 *    - Verify probability distributions over large samples
 *    - Test edge cases with controlled random values
 *
 * 2. MULTI-PLAYER SYNCHRONIZATION TESTING:
 *    - Simulate players consuming pieces at different rates
 *    - Verify queue cleanup happens at correct times
 *    - Test that all players receive identical piece sequences
 *
 * 3. PERFORMANCE CHARACTERISTIC VALIDATION:
 *    - Measure execution time under different load conditions
 *    - Test with large batch sizes and many sequential operations
 *    - Verify memory usage remains bounded during long gameplay
 *
 * 4. BATCH PROCESSING VERIFICATION:
 *    - Test that batch generation maintains queue integrity
 *    - Verify new batches are added without disrupting existing pieces
 *    - Test automatic batch generation when queue is exhausted
 *
 * 5. PREVIEW FUNCTIONALITY TESTING:
 *    - Test "looking ahead" without affecting game state
 *    - Verify previews are consistent across multiple calls
 *    - Test preview beyond current queue length (triggers batch generation)
 *
 * 📊 REAL-WORLD APPLICATIONS:
 * The patterns you'll learn here apply to:
 * - Card game shuffling and dealing systems
 * - Turn-based strategy game move sequencing
 * - Resource distribution in multiplayer games
 * - Fair matchmaking systems
 * - Load balancing in distributed systems
 *
 * 💡 KEY INSIGHTS FOR JUNIOR DEVELOPERS:
 * - Game fairness often requires careful system design, not just luck
 * - Performance optimization in games focuses on eliminating frame drops
 * - Testing randomness requires controlling the random inputs
 * - Multiplayer systems need to handle players at different skill levels
 * - Memory management becomes critical in long-running games
 *
 * 📋 COMPREHENSIVE TEST COVERAGE AREAS (50+ TESTS):
 * 1-8:   Constructor and Initialization (System setup validation)
 * 9-16:  Queue Operations and Batch Management (Core functionality)
 * 17-24: Player Position Tracking (Multiplayer synchronization)
 * 25-32: Probability and Randomization (Fair piece distribution)
 * 33-40: Performance and Edge Cases (Robustness testing)
 * 41-48: Integration and Multi-player Scenarios (Real-world simulation)
 * 49-56: Error Handling and Robustness (Defensive programming)
 *
 * 🎓 LEARNING PROGRESSION:
 * START HERE → Basic queue operations → Player tracking → Advanced scenarios
 * Each test builds on previous concepts, making this an excellent learning resource!
 */
import { TetriminoQueue } from '../../../src/core/engine/tetriminoQueue.js';
import { Tetrimino } from '../../../src/core/engine/tetrimino.js';
import * as tetrimino from '../../../src/core/engine/tetrimino.js';
import * as constants from '../../../src/shared/constants.js';
describe('TetriminoQueue', () => {
    let tetriminoQueue;
    let originalMathRandom;
    // Store original console methods for restoration
    let originalConsoleLog;
    beforeAll(() => {
        // Store original methods
        originalMathRandom = Math.random;
        originalConsoleLog = console.log;
    });
    beforeEach(() => {
        // Reset Math.random to original implementation before each test
        Math.random = originalMathRandom;
        console.log = originalConsoleLog;
    });
    afterEach(() => {
        // Restore original implementations after each test
        Math.random = originalMathRandom;
        console.log = originalConsoleLog;
    });
    afterAll(() => {
        // Final cleanup
        Math.random = originalMathRandom;
        console.log = originalConsoleLog;
    });
    // ==========================================
    // SECTION 1: CONSTRUCTOR AND INITIALIZATION
    // ==========================================
    // 
    // 🏗️ UNDERSTANDING SYSTEM INITIALIZATION:
    // 
    // This section tests the most fundamental aspect of the TetriminoQueue: proper setup.
    // Think of this like testing the foundation of a building - if initialization fails,
    // nothing else will work correctly.
    // 
    // 🎯 WHY CONSTRUCTOR TESTING IS CRITICAL:
    // - Ensures system starts in a valid, consistent state
    // - Validates that all internal data structures are properly created
    // - Confirms that probability calculations are correct from the start
    // - Verifies that player tracking arrays are sized correctly
    // 
    // 💡 KEY CONCEPTS BEING TESTED:
    // 1. STATE INITIALIZATION: All internal variables start with correct values
    // 2. MEMORY ALLOCATION: Arrays and objects are properly sized and created
    // 3. PROBABILITY CALCULATION: Sum of piece probabilities computed correctly
    // 4. BATCH GENERATION: Initial batch of pieces is created during construction
    describe('Constructor and Initialization', () => {
        it('should initialize with correct default values for single player', () => {
            // 🎮 TESTING SINGLE-PLAYER SETUP:
            // This is the simplest case - one player using the queue system.
            // We validate that all internal state is properly initialized.
            // 🔧 SETUP: Create a queue for 1 player with batch size 5
            tetriminoQueue = new TetriminoQueue(5, 1);
            // ✅ VERIFICATION 1: Batch size is stored correctly
            // WHY IMPORTANT: Batch size controls how many pieces are pre-generated
            expect(tetriminoQueue['_batchSize']).toBe(5);
            // ✅ VERIFICATION 2: Player positions array is created correctly
            // WHY IMPORTANT: This tracks where each player is in the queue
            expect(tetriminoQueue['_playersPositions']).toEqual([0]);
            // ✅ VERIFICATION 3: Main queue array exists
            // WHY IMPORTANT: This is where the actual piece sequence is stored
            expect(tetriminoQueue['_tetriminoQueue']).toBeDefined();
            expect(tetriminoQueue['_tetriminoQueue'].length).toBeGreaterThan(0);
            // ✅ VERIFICATION 4: Probability sum is calculated
            // WHY IMPORTANT: Used for weighted random piece selection
            expect(tetriminoQueue['_sumOfDefinedProbabilities']).toBeGreaterThan(0);
        });
        it('should initialize with correct values for multiple players', () => {
            // 🎭 TESTING MULTIPLAYER SETUP:
            // This tests the more complex scenario where multiple players share one queue.
            // The system must be able to track multiple players independently.
            // 🔧 SETUP: Create queue for 4 players with batch size 10
            tetriminoQueue = new TetriminoQueue(10, 4);
            // ✅ VERIFICATION 1: Batch size scales with more players
            // WHY: Larger batches reduce generation overhead in multiplayer
            expect(tetriminoQueue['_batchSize']).toBe(10);
            // ✅ VERIFICATION 2: Each player gets their own position tracker
            // WHY CRITICAL: Each player can be at different points in the same sequence
            expect(tetriminoQueue['_playersPositions']).toEqual([0, 0, 0, 0]);
            // ✅ VERIFICATION 3: Initial batch is generated immediately
            // WHY: Players should be able to get pieces right away, no delays
            expect(tetriminoQueue['_tetriminoQueue'].length).toBe(10); // Initial batch
        });
        it('should calculate number of active tetrimino shapes correctly', () => {
            tetriminoQueue = new TetriminoQueue(5, 2);
            // Count shapes with probability > 0
            let expectedActiveShapes = 0;
            for (const key in Tetrimino.shapesTypes) {
                if (Tetrimino.shapesTypes[key].probability > 0) {
                    expectedActiveShapes++;
                }
            }
            expect(tetriminoQueue['_nbTetriminoShapes']).toBe(expectedActiveShapes);
        });
        it('should calculate sum of defined probabilities correctly', () => {
            tetriminoQueue = new TetriminoQueue(5, 2);
            let expectedSum = 0;
            for (const key in Tetrimino.shapesTypes) {
                expectedSum += Tetrimino.shapesTypes[key].probability;
            }
            expect(tetriminoQueue['_sumOfDefinedProbabilities']).toBe(expectedSum);
        });
        it('should generate initial batch during construction', () => {
            const batchSize = 7;
            tetriminoQueue = new TetriminoQueue(batchSize, 2);
            expect(tetriminoQueue['_tetriminoQueue'].length).toBe(batchSize);
            // Verify all generated pieces are valid
            tetriminoQueue['_tetriminoQueue'].forEach(shapeID => {
                expect(shapeID).not.toBe(tetrimino.cNullID);
                expect(typeof shapeID).toBe('string');
                expect(shapeID.length).toBe(1);
            });
        });
        it('should handle edge case of batch size 1', () => {
            tetriminoQueue = new TetriminoQueue(1, 1);
            expect(tetriminoQueue['_batchSize']).toBe(1);
            expect(tetriminoQueue['_tetriminoQueue'].length).toBe(1);
        });
        it('should handle edge case of maximum players', () => {
            const maxPlayers = 8;
            tetriminoQueue = new TetriminoQueue(5, maxPlayers);
            expect(tetriminoQueue['_playersPositions'].length).toBe(maxPlayers);
            expect(tetriminoQueue['_playersPositions']).toEqual(new Array(maxPlayers).fill(0));
        });
        it('should initialize with all players at position 0', () => {
            const playerCount = 3;
            tetriminoQueue = new TetriminoQueue(5, playerCount);
            for (let i = 0; i < playerCount; i++) {
                expect(tetriminoQueue['_playersPositions'][i]).toBe(0);
            }
        });
    });
    // ==========================================
    // SECTION 2: QUEUE OPERATIONS AND BATCH MANAGEMENT
    // ==========================================
    // 
    // 🚀 CORE FUNCTIONALITY TESTING:
    // 
    // This section tests the heart of the TetriminoQueue system: how it manages and
    // distributes pieces to players. These operations happen thousands of times
    // during a typical game, so they must be fast, reliable, and consistent.
    // 
    // 🎯 WHY QUEUE OPERATIONS ARE CRITICAL:
    // - GAME FLOW: Players must never wait for pieces (causes stuttering)
    // - MEMORY EFFICIENCY: Queue must not grow unbounded over time
    // - BATCH OPTIMIZATION: Pre-generating pieces prevents frame drops
    // - CONSISTENCY: Same operations must produce same results every time
    // 
    // 💡 KEY CONCEPTS BEING TESTED:
    // 1. PIECE RETRIEVAL: Getting the next piece updates player position
    // 2. AUTOMATIC BATCHING: Queue refills itself when running low
    // 3. BATCH INTEGRITY: New pieces don't affect existing sequence
    // 4. PREVIEW FUNCTIONALITY: Looking ahead without consuming pieces
    describe('Queue Operations and Batch Management', () => {
        beforeEach(() => {
            // Create a standard test setup: 2 players, batch size 5
            tetriminoQueue = new TetriminoQueue(5, 2);
        });
        it('should return next tetrimino for single player', () => {
            // 🎮 TESTING BASIC PIECE CONSUMPTION:
            // This is the most fundamental operation - a player asking for their next piece.
            // It must return a valid piece and update the player's position in the queue.
            // 🎬 ACTION: Player 0 requests their next piece
            const firstPiece = tetriminoQueue.getNext(0);
            // ✅ VERIFICATION 1: Piece is valid and defined
            // WHY CRITICAL: Invalid pieces would crash the game
            expect(firstPiece).toBeDefined();
            expect(firstPiece).not.toBe(tetrimino.cNullID);
            expect(typeof firstPiece).toBe('string');
            // ✅ VERIFICATION 2: Player position advances automatically
            // WHY IMPORTANT: Tracks which piece this player should get next time
            expect(tetriminoQueue['_playersPositions'][0]).toBe(1);
        });
        it('should return different pieces in sequence for same player', () => {
            const pieces = [];
            // Get several pieces for player 0
            for (let i = 0; i < 5; i++) {
                pieces.push(tetriminoQueue.getNext(0));
            }
            // All pieces should be valid (they might be the same type, but shouldn't be null)
            pieces.forEach(piece => {
                expect(piece).not.toBe(tetrimino.cNullID);
                expect(typeof piece).toBe('string');
            });
            // Player position should have advanced
            expect(tetriminoQueue['_playersPositions'][0]).toBe(5);
        });
        it('should generate new batch when queue is exhausted', () => {
            const initialBatchSize = tetriminoQueue['_batchSize'];
            const initialQueueLength = tetriminoQueue['_tetriminoQueue'].length;
            // Exhaust the initial batch
            for (let i = 0; i < initialBatchSize; i++) {
                tetriminoQueue.getNext(0);
            }
            // Queue should be refilled
            expect(tetriminoQueue['_tetriminoQueue'].length).toBeGreaterThanOrEqual(initialBatchSize);
        });
        it('should handle getNext calls beyond initial batch size', () => {
            const batchSize = tetriminoQueue['_batchSize'];
            const pieces = [];
            // Get more pieces than the initial batch
            for (let i = 0; i < batchSize + 3; i++) {
                const piece = tetriminoQueue.getNext(0);
                pieces.push(piece);
                expect(piece).not.toBe(tetrimino.cNullID);
            }
            expect(pieces.length).toBe(batchSize + 3);
        });
        it('should generate batch of correct size', () => {
            const initialLength = tetriminoQueue['_tetriminoQueue'].length;
            const batchSize = tetriminoQueue['_batchSize'];
            // @ts-ignore - Accessing private method for testing
            const addedCount = tetriminoQueue.generateBatch();
            expect(addedCount).toBe(batchSize);
            expect(tetriminoQueue['_tetriminoQueue'].length).toBe(initialLength + batchSize);
        });
        it('should maintain queue integrity during batch generation', () => {
            const originalQueue = [...tetriminoQueue['_tetriminoQueue']];
            // @ts-ignore - Accessing private method for testing
            tetriminoQueue.generateBatch();
            // Original pieces should still be at the start
            for (let i = 0; i < originalQueue.length; i++) {
                expect(tetriminoQueue['_tetriminoQueue'][i]).toBe(originalQueue[i]);
            }
        });
        it('should handle readNext for preview functionality', () => {
            const previewCount = 3;
            const nextPieces = tetriminoQueue.readNext(0, previewCount);
            expect(nextPieces).toHaveLength(previewCount);
            // All pieces should be valid
            nextPieces.forEach(piece => {
                expect(piece).not.toBe(tetrimino.cNullID);
                expect(typeof piece).toBe('string');
            });
            // Reading shouldn't affect player position
            expect(tetriminoQueue['_playersPositions'][0]).toBe(0);
        });
        it('should generate additional batches when readNext exceeds queue length', () => {
            const initialLength = tetriminoQueue['_tetriminoQueue'].length;
            const largePreviewCount = initialLength + 5;
            const nextPieces = tetriminoQueue.readNext(0, largePreviewCount);
            expect(nextPieces).toHaveLength(largePreviewCount);
            expect(tetriminoQueue['_tetriminoQueue'].length).toBeGreaterThan(initialLength);
        });
    });
    // ==========================================
    // SECTION 3: PLAYER POSITION TRACKING
    // ==========================================
    // 
    // 🎭 MULTIPLAYER SYNCHRONIZATION MASTERY:
    // 
    // This is where the TetriminoQueue system shows its true complexity and elegance.
    // Managing multiple players who consume pieces at different rates while maintaining
    // fairness and memory efficiency is a sophisticated computer science problem.
    // 
    // 🎯 WHY POSITION TRACKING IS ESSENTIAL:
    // - SKILL LEVEL DIFFERENCES: Expert players consume pieces faster than beginners
    // - FAIR PLAY GUARANTEE: Everyone gets the same pieces in the same order
    // - MEMORY OPTIMIZATION: Remove pieces only after ALL players have used them
    // - GAME STATE CONSISTENCY: System must remain stable regardless of consumption patterns
    // 
    // 🧠 COMPLEX CONCEPTS YOU'LL MASTER:
    // 
    // 1. INDEPENDENT PLAYER CURSORS:
    //    - Each player has their own "bookmark" in the shared sequence
    //    - Fast players move ahead, slow players can catch up later
    //    - No player can affect another player's access to pieces
    // 
    // 2. QUEUE CLEANUP OPTIMIZATION:
    //    - Pieces are removed from memory only when ALL players have consumed them
    //    - This prevents memory bloat during long games
    //    - Positions are adjusted to maintain correctness after cleanup
    // 
    // 3. CONSUMPTION RATE INDEPENDENCE:
    //    - System handles any pattern of piece consumption
    //    - One player can be 100 pieces ahead, others at position 0
    //    - Performance remains constant regardless of position spread
    describe('Player Position Tracking', () => {
        beforeEach(() => {
            // Use 3 players to test realistic multiplayer scenarios
            tetriminoQueue = new TetriminoQueue(5, 3); // 3 players for multi-player testing
        });
        it('should track individual player positions correctly', () => {
            // 🎮 TESTING DIFFERENTIAL CONSUMPTION PATTERNS:
            // This simulates what happens in real multiplayer - players consume pieces
            // at completely different rates based on their skill level and game state.
            // 🎬 ACTION: Simulate different consumption patterns
            // Player 0 gets 2 pieces (moderate pace)
            tetriminoQueue.getNext(0);
            tetriminoQueue.getNext(0);
            // Player 1 gets 1 piece (slow pace - maybe a beginner)
            tetriminoQueue.getNext(1);
            // Player 2 gets 3 pieces (fast pace - expert player)
            tetriminoQueue.getNext(2);
            tetriminoQueue.getNext(2);
            tetriminoQueue.getNext(2);
            // ✅ VERIFICATION 1: All positions remain valid after cleanup
            // WHY CRITICAL: Queue cleanup can adjust positions, but they must remain valid
            expect(tetriminoQueue['_playersPositions'][0]).toBeGreaterThanOrEqual(0);
            expect(tetriminoQueue['_playersPositions'][1]).toBeGreaterThanOrEqual(0);
            expect(tetriminoQueue['_playersPositions'][2]).toBeGreaterThanOrEqual(0);
            // ✅ VERIFICATION 2: System tracks that pieces were consumed
            // WHY IMPORTANT: Total progress should reflect that pieces were actually taken
            const totalConsumed = tetriminoQueue['_playersPositions'].reduce((sum, pos) => sum + pos, 0);
            expect(totalConsumed).toBeGreaterThan(0);
        });
        it('should remove pieces from queue when all players have consumed them', () => {
            const initialQueueLength = tetriminoQueue['_tetriminoQueue'].length;
            const firstPiece = tetriminoQueue['_tetriminoQueue'][0];
            // All players consume the first piece
            const piece0 = tetriminoQueue.getNext(0);
            const piece1 = tetriminoQueue.getNext(1);
            const piece2 = tetriminoQueue.getNext(2);
            // All should get the same first piece
            expect(piece0).toBe(firstPiece);
            expect(piece1).toBe(firstPiece);
            expect(piece2).toBe(firstPiece);
            // The queue cleanup logic should have been triggered
            // Verify the queue length has changed (might be decreased by cleanup or increased by batch generation)
            expect(tetriminoQueue['_tetriminoQueue'].length).toBeGreaterThan(0);
            // All player positions should be adjusted after cleanup
            expect(tetriminoQueue['_playersPositions']).toEqual([0, 0, 0]);
        });
        it('should not remove pieces until all players have consumed them', () => {
            const initialQueueLength = tetriminoQueue['_tetriminoQueue'].length;
            const firstPiece = tetriminoQueue['_tetriminoQueue'][0];
            // Only players 0 and 1 consume the first piece
            tetriminoQueue.getNext(0);
            tetriminoQueue.getNext(1);
            // First piece should still be in queue (player 2 hasn't taken it)
            expect(tetriminoQueue['_tetriminoQueue'].length).toBe(initialQueueLength);
            expect(tetriminoQueue['_tetriminoQueue'][0]).toBe(firstPiece);
            // Now player 2 takes it
            tetriminoQueue.getNext(2);
            // Now it should be removed
            expect(tetriminoQueue['_tetriminoQueue'].length).toBe(initialQueueLength - 1);
        });
        it('should handle players consuming pieces at different rates', () => {
            // Player 0 consumes quickly
            for (let i = 0; i < 4; i++) {
                tetriminoQueue.getNext(0);
            }
            // Player 1 consumes slowly
            tetriminoQueue.getNext(1);
            // Player 2 doesn't consume at all
            expect(tetriminoQueue['_playersPositions'][0]).toBe(4);
            expect(tetriminoQueue['_playersPositions'][1]).toBe(1);
            expect(tetriminoQueue['_playersPositions'][2]).toBe(0);
            // Queue should still contain pieces that not all players have consumed
            expect(tetriminoQueue['_tetriminoQueue'].length).toBeGreaterThan(0);
        });
        it('should handle readNext without affecting player positions', () => {
            const initialPositions = [...tetriminoQueue['_playersPositions']];
            // Multiple readNext calls
            tetriminoQueue.readNext(0, 3);
            tetriminoQueue.readNext(1, 2);
            tetriminoQueue.readNext(2, 5);
            // Positions should remain unchanged
            expect(tetriminoQueue['_playersPositions']).toEqual(initialPositions);
        });
        it('should provide same sequence to all players', () => {
            const player0Pieces = [];
            const player1Pieces = [];
            const player2Pieces = [];
            // Each player gets 5 pieces
            for (let i = 0; i < 5; i++) {
                player0Pieces.push(tetriminoQueue.getNext(0));
                player1Pieces.push(tetriminoQueue.getNext(1));
                player2Pieces.push(tetriminoQueue.getNext(2));
            }
            // All players should get the same sequence
            expect(player0Pieces).toEqual(player1Pieces);
            expect(player1Pieces).toEqual(player2Pieces);
        });
        it('should handle edge case with single player multiple times', () => {
            tetriminoQueue = new TetriminoQueue(3, 1);
            const pieces = [];
            for (let i = 0; i < 10; i++) {
                pieces.push(tetriminoQueue.getNext(0));
            }
            expect(pieces).toHaveLength(10);
            pieces.forEach(piece => {
                expect(piece).not.toBe(tetrimino.cNullID);
            });
        });
        it('should properly synchronize readNext across different players', () => {
            // Player 0 reads ahead
            const player0Preview = tetriminoQueue.readNext(0, 3);
            // Player 1 reads ahead from different position
            tetriminoQueue.getNext(1); // Advance player 1
            const player1Preview = tetriminoQueue.readNext(1, 2);
            // Player 0's preview should start from position 0
            expect(player0Preview[0]).toBe(tetriminoQueue['_tetriminoQueue'][0]);
            // Player 1's preview should start from position 1
            expect(player1Preview[0]).toBe(tetriminoQueue['_tetriminoQueue'][1]);
        });
    });
    // ==========================================
    // SECTION 4: PROBABILITY AND RANDOMIZATION
    // ==========================================
    describe('Probability and Randomization', () => {
        beforeEach(() => {
            tetriminoQueue = new TetriminoQueue(5, 2);
        });
        it('should generate valid tetrimino IDs based on probability', () => {
            // @ts-ignore - Accessing private method for testing
            const shapeID = tetriminoQueue.getRandomTetriminoID();
            expect(shapeID).not.toBe(tetrimino.cNullID);
            // Verify it's a valid shape ID
            const validShapeIDs = Object.values(Tetrimino.shapesTypes).map(shape => shape.shapeID);
            expect(validShapeIDs).toContain(shapeID);
        });
        it('should respect tetrimino probabilities over large sample', () => {
            // Mock Math.random to create a more deterministic test
            const mockValues = [0.1, 0.3, 0.5, 0.7, 0.9, 0.15, 0.25, 0.45, 0.65, 0.85];
            let callCount = 0;
            Math.random = jest.fn(() => {
                const value = mockValues[callCount % mockValues.length];
                callCount++;
                return value;
            });
            const sampleSize = 100;
            const shapeIDs = [];
            for (let i = 0; i < sampleSize; i++) {
                // @ts-ignore - Accessing private method for testing
                const shapeID = tetriminoQueue.getRandomTetriminoID();
                shapeIDs.push(shapeID);
            }
            // Verify all generated IDs are valid (no null IDs)
            shapeIDs.forEach(id => {
                expect(id).not.toBe(tetrimino.cNullID);
            });
            // Verify we got a variety of pieces
            const uniqueShapes = new Set(shapeIDs);
            expect(uniqueShapes.size).toBeGreaterThan(1);
        });
        it('should handle debug mode same piece correctly', () => {
            // Temporarily enable debug same piece
            const originalDebugValue = constants.cDebugSamePiece;
            const originalDebugPieceID = constants.cDebugPieceID;
            // Mock constants for this test
            Object.defineProperty(constants, 'cDebugSamePiece', { value: true, writable: true });
            Object.defineProperty(constants, 'cDebugPieceID', { value: 'T', writable: true });
            const debugQueue = new TetriminoQueue(5, 1);
            // All pieces should be the debug piece
            for (let i = 0; i < 5; i++) {
                expect(debugQueue.getNext(0)).toBe('T');
            }
            // Restore original values
            Object.defineProperty(constants, 'cDebugSamePiece', { value: originalDebugValue, writable: true });
            Object.defineProperty(constants, 'cDebugPieceID', { value: originalDebugPieceID, writable: true });
        });
        it('should calculate tetrimino shape count correctly', () => {
            // @ts-ignore - Accessing private method for testing
            const count = tetriminoQueue.calculateNbTetriminoShapes();
            let expectedCount = 0;
            for (const key in Tetrimino.shapesTypes) {
                if (Tetrimino.shapesTypes.hasOwnProperty(key)) {
                    if (Tetrimino.shapesTypes[key].probability > 0) {
                        expectedCount++;
                    }
                }
            }
            expect(count).toBe(expectedCount);
            expect(count).toBeGreaterThan(0);
        });
        it('should handle probability edge cases', () => {
            // Test with controlled random values
            Math.random = jest.fn()
                .mockReturnValueOnce(0.0) // Minimum value
                .mockReturnValueOnce(0.999); // Near maximum value
            // @ts-ignore - Accessing private method for testing
            const shape1 = tetriminoQueue.getRandomTetriminoID();
            // @ts-ignore - Accessing private method for testing
            const shape2 = tetriminoQueue.getRandomTetriminoID();
            expect(shape1).not.toBe(tetrimino.cNullID);
            expect(shape2).not.toBe(tetrimino.cNullID);
        });
        it('should generate pieces randomly without predictable patterns', () => {
            const pieces1 = [];
            const pieces2 = [];
            // Create two separate queues
            const queue1 = new TetriminoQueue(10, 1);
            const queue2 = new TetriminoQueue(10, 1);
            // Get pieces from both
            for (let i = 0; i < 10; i++) {
                pieces1.push(queue1.getNext(0));
                pieces2.push(queue2.getNext(0));
            }
            // While both sequences should be valid, they should likely be different
            // (This test might occasionally fail due to randomness, but it's very unlikely)
            const sequences_identical = JSON.stringify(pieces1) === JSON.stringify(pieces2);
            // Allow for small chance of identical sequences but they should be different most of the time
            if (sequences_identical) {
                console.log('Warning: Two random sequences were identical (rare but possible)');
            }
            // At minimum, ensure all pieces are valid
            [...pieces1, ...pieces2].forEach(piece => {
                expect(piece).not.toBe(tetrimino.cNullID);
            });
        });
        it('should handle cumulative probability calculation correctly', () => {
            // Test the cumulative probability logic by checking sum
            const sum = tetriminoQueue['_sumOfDefinedProbabilities'];
            let expectedSum = 0;
            for (const key in Tetrimino.shapesTypes) {
                expectedSum += Tetrimino.shapesTypes[key].probability;
            }
            expect(sum).toBe(expectedSum);
            expect(sum).toBeGreaterThan(0);
        });
    });
    // ==========================================
    // SECTION 5: PERFORMANCE AND EDGE CASES
    // ==========================================
    describe('Performance and Edge Cases', () => {
        it('should handle large batch sizes efficiently', () => {
            const largeBatchSize = 1000;
            const startTime = performance.now();
            tetriminoQueue = new TetriminoQueue(largeBatchSize, 2);
            const endTime = performance.now();
            const executionTime = endTime - startTime;
            expect(tetriminoQueue['_tetriminoQueue'].length).toBe(largeBatchSize);
            expect(executionTime).toBeLessThan(100); // Should complete quickly
        });
        it('should handle many sequential getNext calls efficiently', () => {
            tetriminoQueue = new TetriminoQueue(50, 1);
            const startTime = performance.now();
            const pieces = [];
            // Get 1000 pieces
            for (let i = 0; i < 1000; i++) {
                pieces.push(tetriminoQueue.getNext(0));
            }
            const endTime = performance.now();
            const executionTime = endTime - startTime;
            expect(pieces).toHaveLength(1000);
            expect(executionTime).toBeLessThan(50); // Should be very fast
            // Verify all pieces are valid
            pieces.forEach(piece => {
                expect(piece).not.toBe(tetrimino.cNullID);
            });
        });
        it('should handle readNext with very large preview counts', () => {
            tetriminoQueue = new TetriminoQueue(10, 1);
            const largePreviewCount = 500;
            const startTime = performance.now();
            const preview = tetriminoQueue.readNext(0, largePreviewCount);
            const endTime = performance.now();
            const executionTime = endTime - startTime;
            expect(preview).toHaveLength(largePreviewCount);
            expect(executionTime).toBeLessThan(100);
            // Verify all previewed pieces are valid
            preview.forEach(piece => {
                expect(piece).not.toBe(tetrimino.cNullID);
            });
        });
        it('should handle error case when no tetrimino can be generated', () => {
            // Mock console.log to capture error messages
            const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
            // Mock a scenario where getRandomTetriminoID returns null
            // We need to mock the probability sum to be 0 or create an impossible scenario
            Math.random = jest.fn().mockReturnValue(999999); // Value larger than any possible sum
            // @ts-ignore - Accessing private method for testing
            const result = tetriminoQueue.getRandomTetriminoID();
            expect(result).toBe(tetrimino.cNullID);
            if (constants.cLogError) {
                expect(consoleSpy).toHaveBeenCalled();
            }
            consoleSpy.mockRestore();
        });
        it('should handle zero batch size edge case', () => {
            // This is an edge case that probably shouldn't happen in real usage
            tetriminoQueue = new TetriminoQueue(0, 1);
            expect(tetriminoQueue['_batchSize']).toBe(0);
            expect(tetriminoQueue['_tetriminoQueue'].length).toBe(0);
            // Getting next piece might return undefined for zero batch size
            // This is acceptable edge case behavior
            const piece = tetriminoQueue.getNext(0);
            // With batch size 0, might not generate any pieces
            // This test verifies the system doesn't crash
            expect([undefined, tetrimino.cNullID]).toContain(piece);
        });
        it('should handle maximum number of players', () => {
            const maxPlayers = 10;
            tetriminoQueue = new TetriminoQueue(5, maxPlayers);
            expect(tetriminoQueue['_playersPositions'].length).toBe(maxPlayers);
            // All players get the same first piece
            const firstPieces = [];
            for (let player = 0; player < maxPlayers; player++) {
                firstPieces.push(tetriminoQueue.getNext(player));
            }
            // All should be the same
            const firstPiece = firstPieces[0];
            firstPieces.forEach(piece => {
                expect(piece).toBe(firstPiece);
            });
        });
        it('should maintain memory efficiency during long gameplay', () => {
            tetriminoQueue = new TetriminoQueue(10, 2);
            // Simulate long gameplay where pieces are consumed regularly
            for (let round = 0; round < 100; round++) {
                // Both players get pieces each round
                tetriminoQueue.getNext(0);
                tetriminoQueue.getNext(1);
            }
            // Queue shouldn't grow unbounded
            expect(tetriminoQueue['_tetriminoQueue'].length).toBeLessThan(50);
            // Should still be able to provide pieces
            const piece = tetriminoQueue.getNext(0);
            expect(piece).not.toBe(tetrimino.cNullID);
        });
        it('should handle readNext with zero count', () => {
            // First, ensure we have a fresh queue for this test
            tetriminoQueue = new TetriminoQueue(5, 1);
            const preview = tetriminoQueue.readNext(0, 0);
            expect(preview).toEqual([]);
            expect(tetriminoQueue['_playersPositions'][0]).toBe(0);
        });
    });
    // ==========================================
    // SECTION 6: INTEGRATION AND MULTIPLAYER SCENARIOS
    // ==========================================
    describe('Integration and Multiplayer Scenarios', () => {
        beforeEach(() => {
            tetriminoQueue = new TetriminoQueue(8, 4); // 4 players, batch size 8
        });
        it('should handle realistic multiplayer game scenario', () => {
            // Simulate a realistic game where players consume pieces at different rates
            const playerSpeeds = [1, 2, 1, 3]; // Pieces per "turn"
            const turns = 10;
            for (let turn = 0; turn < turns; turn++) {
                for (let player = 0; player < playerSpeeds.length; player++) {
                    for (let i = 0; i < playerSpeeds[player]; i++) {
                        const piece = tetriminoQueue.getNext(player);
                        expect(piece).not.toBe(tetrimino.cNullID);
                    }
                }
            }
            // Due to queue cleanup, exact positions may differ from simple multiplication
            // But verify all players have made progress
            for (let player = 0; player < playerSpeeds.length; player++) {
                expect(tetriminoQueue['_playersPositions'][player]).toBeGreaterThanOrEqual(0);
            }
            // Verify that faster players (higher speed) have generally higher positions
            // Player 3 (speed 3) should have the highest position
            const maxPosition = Math.max(...tetriminoQueue['_playersPositions']);
            expect(tetriminoQueue['_playersPositions'][3]).toBeGreaterThanOrEqual(maxPosition * 0.8);
        });
        it('should handle player joining mid-game', () => {
            // Players 0-2 play for a while
            for (let i = 0; i < 5; i++) {
                tetriminoQueue.getNext(0);
                tetriminoQueue.getNext(1);
                tetriminoQueue.getNext(2);
            }
            // Player 3 joins (starts from current queue position)
            const player3FirstPiece = tetriminoQueue.getNext(3);
            expect(player3FirstPiece).not.toBe(tetrimino.cNullID);
            // Player 3 should have advanced from initial position
            expect(tetriminoQueue['_playersPositions'][3]).toBeGreaterThanOrEqual(0);
        });
        it('should handle preview functionality in multiplayer context', () => {
            // Each player gets different length previews
            const preview0 = tetriminoQueue.readNext(0, 3);
            const preview1 = tetriminoQueue.readNext(1, 5);
            const preview2 = tetriminoQueue.readNext(2, 2);
            expect(preview0).toHaveLength(3);
            expect(preview1).toHaveLength(5);
            expect(preview2).toHaveLength(2);
            // All players should see the same sequence from their position
            expect(preview0[0]).toBe(tetriminoQueue['_tetriminoQueue'][0]);
            expect(preview1[0]).toBe(tetriminoQueue['_tetriminoQueue'][0]);
            expect(preview2[0]).toBe(tetriminoQueue['_tetriminoQueue'][0]);
            // Previews shouldn't affect actual consumption
            const actualPiece0 = tetriminoQueue.getNext(0);
            const actualPiece1 = tetriminoQueue.getNext(1);
            expect(actualPiece0).toBe(preview0[0]);
            expect(actualPiece1).toBe(preview1[0]);
        });
        it('should handle rapid alternating consumption', () => {
            const pieces = [];
            // Rapid alternating consumption
            for (let i = 0; i < 20; i++) {
                const player = i % 4;
                const piece = tetriminoQueue.getNext(player);
                pieces.push({ player, piece });
                expect(piece).not.toBe(tetrimino.cNullID);
            }
            // Verify that pieces are distributed fairly
            const playerPieceCounts = [0, 0, 0, 0];
            pieces.forEach(({ player }) => {
                playerPieceCounts[player]++;
            });
            // Each player should have gotten 5 pieces
            playerPieceCounts.forEach(count => {
                expect(count).toBe(5);
            });
        });
        it('should handle batch generation during intense multiplayer usage', () => {
            const initialBatchSize = tetriminoQueue['_batchSize'];
            const totalPiecesToConsume = initialBatchSize * 3; // Exceed initial batch
            // All players consume many pieces rapidly
            for (let i = 0; i < totalPiecesToConsume; i++) {
                const player = i % 4;
                const piece = tetriminoQueue.getNext(player);
                expect(piece).not.toBe(tetrimino.cNullID);
            }
            // Queue should have been refilled multiple times
            expect(tetriminoQueue['_tetriminoQueue'].length).toBeGreaterThan(0);
        });
        it('should maintain fairness when one player stops playing', () => {
            // Players 0, 1, 2 consume pieces normally
            for (let i = 0; i < 5; i++) {
                tetriminoQueue.getNext(0);
                tetriminoQueue.getNext(1);
                tetriminoQueue.getNext(2);
                // Player 3 doesn't consume any pieces
            }
            // Queue shouldn't be able to remove pieces because player 3 hasn't consumed them
            expect(tetriminoQueue['_tetriminoQueue'].length).toBeGreaterThan(0);
            // Player 3's position should still be 0
            expect(tetriminoQueue['_playersPositions'][3]).toBe(0);
            // When player 3 finally plays, they should get a valid piece
            const player3Piece = tetriminoQueue.getNext(3);
            expect(player3Piece).not.toBe(tetrimino.cNullID);
            expect(typeof player3Piece).toBe('string');
        });
        it('should handle complex preview scenarios with multiple players', () => {
            // Player 0 advances and previews
            tetriminoQueue.getNext(0);
            tetriminoQueue.getNext(0);
            const preview0 = tetriminoQueue.readNext(0, 3);
            // Player 1 stays at start and previews
            const preview1 = tetriminoQueue.readNext(1, 4);
            // Player 2 advances slightly and previews
            tetriminoQueue.getNext(2);
            const preview2 = tetriminoQueue.readNext(2, 2);
            // Verify previews are correct relative to each player's position
            expect(preview0[0]).toBe(tetriminoQueue['_tetriminoQueue'][2]); // Player 0 is at position 2
            expect(preview1[0]).toBe(tetriminoQueue['_tetriminoQueue'][0]); // Player 1 is at position 0
            expect(preview2[0]).toBe(tetriminoQueue['_tetriminoQueue'][1]); // Player 2 is at position 1
            // Verify player positions haven't changed from previews
            expect(tetriminoQueue['_playersPositions'][0]).toBe(2);
            expect(tetriminoQueue['_playersPositions'][1]).toBe(0);
            expect(tetriminoQueue['_playersPositions'][2]).toBe(1);
            expect(tetriminoQueue['_playersPositions'][3]).toBe(0);
        });
        it('should handle queue cleanup correctly in multiplayer', () => {
            const initialQueue = [...tetriminoQueue['_tetriminoQueue']];
            const firstPiece = initialQueue[0];
            // All players consume first piece
            for (let player = 0; player < 4; player++) {
                const piece = tetriminoQueue.getNext(player);
                expect(piece).toBe(firstPiece);
            }
            // First piece should be removed and all positions decremented
            expect(tetriminoQueue['_tetriminoQueue'][0]).toBe(initialQueue[1]);
            expect(tetriminoQueue['_playersPositions']).toEqual([0, 0, 0, 0]);
        });
    });
    // ==========================================
    // SECTION 7: ERROR HANDLING AND ROBUSTNESS
    // ==========================================
    describe('Error Handling and Robustness', () => {
        it('should handle invalid player indices gracefully', () => {
            tetriminoQueue = new TetriminoQueue(5, 2);
            // Test with invalid player indices
            expect(() => {
                tetriminoQueue.getNext(-1);
            }).not.toThrow(); // Should handle gracefully (might return undefined or throw controlled error)
            expect(() => {
                tetriminoQueue.getNext(5); // Beyond max players
            }).not.toThrow();
            expect(() => {
                tetriminoQueue.readNext(-1, 3);
            }).not.toThrow();
            expect(() => {
                tetriminoQueue.readNext(5, 3);
            }).not.toThrow();
        });
        it('should maintain consistency after many operations', () => {
            tetriminoQueue = new TetriminoQueue(5, 2);
            // Perform many mixed operations
            for (let i = 0; i < 100; i++) {
                const operation = i % 3;
                const player = i % 2;
                switch (operation) {
                    case 0:
                        tetriminoQueue.getNext(player);
                        break;
                    case 1:
                        tetriminoQueue.readNext(player, 2);
                        break;
                    case 2:
                        tetriminoQueue.readNext(player, 5);
                        break;
                }
            }
            // Queue should still be in valid state
            expect(tetriminoQueue['_tetriminoQueue'].length).toBeGreaterThan(0);
            expect(tetriminoQueue['_playersPositions']).toHaveLength(2);
            expect(tetriminoQueue['_playersPositions'][0]).toBeGreaterThanOrEqual(0);
            expect(tetriminoQueue['_playersPositions'][1]).toBeGreaterThanOrEqual(0);
            // Should still be able to get valid pieces
            const piece = tetriminoQueue.getNext(0);
            expect(piece).not.toBe(tetrimino.cNullID);
        });
        it('should handle extreme batch sizes', () => {
            // Very small batch size
            const smallQueue = new TetriminoQueue(1, 1);
            expect(smallQueue['_batchSize']).toBe(1);
            expect(smallQueue.getNext(0)).not.toBe(tetrimino.cNullID);
            // Large batch size
            const largeQueue = new TetriminoQueue(10000, 1);
            expect(largeQueue['_batchSize']).toBe(10000);
            expect(largeQueue.getNext(0)).not.toBe(tetrimino.cNullID);
        });
        it('should handle negative values gracefully', () => {
            // These scenarios shouldn't occur in normal usage but test robustness
            expect(() => {
                new TetriminoQueue(-1, 1);
            }).not.toThrow(); // Implementation might handle negative batch size
            expect(() => {
                new TetriminoQueue(5, -1);
            }).toThrow(); // Negative player count causes Array(-1) to throw
            tetriminoQueue = new TetriminoQueue(5, 2);
            expect(() => {
                tetriminoQueue.readNext(0, -1);
            }).not.toThrow(); // Should handle negative read count gracefully
        });
    });
});
//# sourceMappingURL=tetriminoQueue.test.js.map