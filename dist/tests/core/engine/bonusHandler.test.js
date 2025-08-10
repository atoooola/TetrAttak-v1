/**
 * COMPREHENSIVE BONUSHANDLER CLASS UNIT TESTS
 *
 * This test file provides complete coverage of the BonusHandler class, which manages
 * bonus generation, probability-based selection, and rendering for the Tetris game.
 * The BonusHandler creates bonuses that can appear on the grid when clearing 2+ lines,
 * and handles their visual representation.
 *
 * 📚 DETAILED LEARNING GUIDE FOR JUNIOR DEVELOPERS:
 *
 * 🎯 WHY WE TEST THE BONUSHANDLER CLASS:
 * The BonusHandler is a critical game component that affects gameplay balance through
 * probability-based bonus distribution. Testing ensures:
 * - Bonuses are distributed fairly according to configured probabilities
 * - Visual rendering works correctly across different game states
 * - The system handles edge cases without crashing the game
 * - Performance remains good during extended gameplay
 *
 * 🔍 KEY TESTING CONCEPTS EXPLAINED:
 *
 * 1. MOCKING p5.js (Canvas Drawing Library):
 *    - WHY: p5.js requires browser/canvas context which isn't available in Jest
 *    - HOW: We create mock objects that simulate p5.js methods
 *    - BENEFIT: We can verify drawing operations without actual canvas rendering
 *
 * 2. PROBABILITY TESTING:
 *    - WHY: Random systems need verification to ensure fair distribution
 *    - HOW: We control Math.random() to test specific scenarios
 *    - BENEFIT: Deterministic testing of random behavior
 *
 * 3. PRIVATE METHOD TESTING:
 *    - WHY: Some critical logic is in private methods
 *    - HOW: Use @ts-ignore to bypass TypeScript access restrictions
 *    - WHEN: Only when private methods contain complex logic
 *
 * 4. ERROR BOUNDARY TESTING:
 *    - WHY: Games should never crash from bad input
 *    - HOW: Pass invalid data and verify graceful handling
 *    - BENEFIT: Robust game experience for players
 *
 * 🧪 TESTING TECHNIQUES DEMONSTRATED:
 * - Comprehensive p5.js mocking for canvas operations
 * - Probability distribution testing with controlled randomization
 * - Private method testing with TypeScript type assertions
 * - Mock function verification for drawing operations
 * - Constants integration testing
 * - Error handling and edge case coverage
 * - Performance benchmarking for game-critical operations
 *
 * 📋 TEST COVERAGE AREAS (50 COMPREHENSIVE TESTS):
 * 1-8:   Constructor and Initialization (How objects are created)
 * 9-16:  Bonus Type Management and Configuration (Data validation)
 * 17-24: Random Selection and Probability Logic (Core game mechanics)
 * 25-32: Drawing and Rendering Functionality (Visual presentation)
 * 33-42: Error Handling and Edge Cases (Robustness)
 * 43-50: Performance and Integration Testing (Real-world scenarios)
 *
 * ⚠️  ARCHITECTURE NOTE FOR JUNIOR DEVELOPERS:
 * The BonusHandler class has a specific, limited responsibility:
 * - It generates and selects which bonus to show
 * - It handles the visual rendering of bonuses on screen
 *
 * It does NOT handle the actual game effects of bonuses (like swapping grids,
 * sending attack lines, etc.). Those mechanics are implemented in other classes
 * and coordinated through the EventBus system. This separation of concerns
 * makes the code more maintainable and testable.
 */
import { BonusHandler } from '../../../src/core/engine/bonusHandler.js';
import * as constants from '../../../src/shared/constants.js';
describe('BonusHandler', () => {
    let bonusHandler;
    let mockP5;
    let originalMathRandom;
    // Store original console methods for restoration
    let originalConsoleLog;
    beforeAll(() => {
        // 🔧 TEST SETUP EXPLANATION FOR JUNIOR DEVELOPERS:
        // We store original implementations of global functions that we'll mock during tests.
        // This ensures we can restore them later and don't affect other test files.
        // WHY: Some tests need to control random behavior for deterministic results.
        originalMathRandom = Math.random;
        originalConsoleLog = console.log;
    });
    beforeEach(() => {
        // 🔄 FRESH START FOR EACH TEST:
        // Reset Math.random to original implementation before each test
        // WHY: Ensures tests don't interfere with each other's random behavior
        Math.random = originalMathRandom;
        console.log = originalConsoleLog;
        // 🎨 CREATE COMPREHENSIVE p5.js MOCK:
        // p5.js is a graphics library that needs browser/canvas context.
        // In Jest (Node.js environment), we mock these functions to:
        // 1. Avoid "method not found" errors
        // 2. Track whether drawing functions are called correctly
        // 3. Test visual logic without actual rendering
        mockP5 = {
            // Canvas state management (save/restore drawing context)
            push: jest.fn(),
            pop: jest.fn(),
            // Drawing style functions
            fill: jest.fn(),
            stroke: jest.fn(),
            strokeWeight: jest.fn(),
            // Shape drawing functions
            ellipse: jest.fn(),
            text: jest.fn(),
            // Text styling functions
            textSize: jest.fn(),
            textAlign: jest.fn(),
            textStyle: jest.fn(),
            // Constants that p5.js provides
            CENTER: 'center',
            BOLD: 'bold',
        };
        // Create a fresh BonusHandler instance for each test
        // WHY: Ensures test isolation - each test starts with clean state
        bonusHandler = new BonusHandler(1, mockP5);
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
    // 🏗️ WHY TEST CONSTRUCTOR LOGIC?
    // The constructor sets up the foundation for all other operations.
    // If initialization fails, the entire class becomes unusable.
    // We test that all properties are set correctly and the object is ready to use.
    describe('Constructor and Initialization', () => {
        it('should initialize with correct player ID and p5 instance', () => {
            // 🎯 TESTING BASIC PROPERTY ASSIGNMENT:
            // When we create a BonusHandler, it should store the parameters we give it.
            // This test verifies the most basic requirement: "constructor receives and stores input"
            const playerId = 2;
            const testBonusHandler = new BonusHandler(playerId, mockP5);
            // Access private properties using bracket notation for testing
            // WHY ['_player']: TypeScript private properties can still be accessed this way in tests
            expect(testBonusHandler['_player']).toBe(playerId);
            expect(testBonusHandler['_p5']).toBe(mockP5);
        });
        it('should reference static bonus types from instance', () => {
            // 🔗 TESTING STATIC PROPERTY REFERENCE:
            // The BonusHandler should use the same bonus configuration across all instances.
            // This is important for game consistency - all players should have access to the same bonuses.
            // .toEqual() checks content equality, .toBe() checks reference equality
            expect(bonusHandler['_bonusTypes']).toEqual(BonusHandler.bonusTypes);
            expect(bonusHandler['_bonusTypes']).toBe(BonusHandler.bonusTypes); // Should reference the same object
        });
        it('should extract bonus keys correctly', () => {
            const expectedKeys = Object.keys(BonusHandler.bonusTypes);
            expect(bonusHandler['_bonusKeys']).toEqual(expectedKeys);
            expect(bonusHandler['_bonusKeys'].length).toBeGreaterThan(0);
        });
        it('should calculate sum of probabilities correctly during initialization', () => {
            // 🧮 TESTING MATHEMATICAL CALCULATIONS:
            // Probability-based selection requires knowing the total of all probabilities.
            // If this calculation is wrong, some bonuses might never appear or appear too often.
            // We manually calculate what the sum should be and verify it matches.
            let expectedSum = 0;
            for (const key of bonusHandler['_bonusKeys']) {
                expectedSum += BonusHandler.bonusTypes[key].probability;
            }
            // The internal calculation should match our manual calculation
            expect(bonusHandler['_sumOfDefinedProbabilities']).toBe(expectedSum);
            // Sum should be positive (at least some bonuses should be possible)
            expect(bonusHandler['_sumOfDefinedProbabilities']).toBeGreaterThan(0);
        });
        it('should handle edge case with different player IDs', () => {
            const playerIds = [0, 1, 2, 3, 10, 999];
            playerIds.forEach(playerId => {
                const handler = new BonusHandler(playerId, mockP5);
                expect(handler['_player']).toBe(playerId);
            });
        });
        it('should maintain proper bonus type structure', () => {
            const bonusTypes = bonusHandler['_bonusTypes'];
            Object.keys(bonusTypes).forEach(key => {
                const bonus = bonusTypes[key];
                expect(bonus).toHaveProperty('bonusID');
                expect(bonus).toHaveProperty('color');
                expect(bonus).toHaveProperty('name');
                expect(bonus).toHaveProperty('probability');
                expect(typeof bonus.bonusID).toBe('string');
                expect(Array.isArray(bonus.color)).toBe(true);
                expect(bonus.color.length).toBe(3); // RGB values
                expect(typeof bonus.name).toBe('string');
                expect(typeof bonus.probability).toBe('number');
                expect(bonus.probability).toBeGreaterThanOrEqual(0);
            });
        });
        it('should initialize with all defined bonus types from constants', () => {
            const bonusTypes = bonusHandler['_bonusTypes'];
            // Verify all constant bonus types are present
            expect(bonusTypes['A'].bonusID).toBe(constants.cBonusAttack);
            expect(bonusTypes['B'].bonusID).toBe(constants.cBonusSpecialBlocksClear);
            expect(bonusTypes['C'].bonusID).toBe(constants.cBonusClearLine);
            expect(bonusTypes['G'].bonusID).toBe(constants.cBonusGravity);
            expect(bonusTypes['N'].bonusID).toBe(constants.cBonusNuke);
            expect(bonusTypes['S'].bonusID).toBe(constants.cBonusSwap);
            expect(bonusTypes['P'].bonusID).toBe(constants.cBonusPlus);
        });
        it('should handle initialization with null or undefined p5 instance', () => {
            // This tests robustness - real usage should always provide valid p5 instance
            expect(() => new BonusHandler(1, null)).not.toThrow();
            expect(() => new BonusHandler(1, undefined)).not.toThrow();
        });
    });
    // ==========================================
    // SECTION 2: BONUS TYPE MANAGEMENT AND CONFIGURATION
    // ==========================================
    // 📋 WHY TEST DATA MANAGEMENT?
    // Games rely heavily on configuration data (bonus types, probabilities, colors).
    // If this data is corrupted or invalid, it can break game balance or cause crashes.
    // We test that data validation works and the getter/setter pattern is implemented correctly.
    describe('Bonus Type Management and Configuration', () => {
        it('should provide access to bonus types through getter', () => {
            // 🔍 TESTING ENCAPSULATION (GETTER METHOD):
            // Good object-oriented design uses getters to control access to internal data.
            // This test verifies that the getter returns the correct internal data
            // and that we have actual bonus types configured (not an empty object)
            const bonusTypes = bonusHandler.bonusTypes;
            expect(bonusTypes).toEqual(bonusHandler['_bonusTypes']);
            expect(Object.keys(bonusTypes).length).toBeGreaterThan(0);
        });
        it('should allow setting new bonus types through setter', () => {
            const customBonusTypes = {
                'X': {
                    bonusID: 'X',
                    color: [255, 255, 255],
                    name: 'Custom Bonus',
                    probability: 0.5
                }
            };
            bonusHandler.bonusTypes = customBonusTypes;
            expect(bonusHandler.bonusTypes).toEqual(customBonusTypes);
            expect(bonusHandler['_bonusTypes']).toEqual(customBonusTypes);
        });
        it('should verify bonus type color definitions are valid RGB arrays', () => {
            const bonusTypes = bonusHandler.bonusTypes;
            Object.values(bonusTypes).forEach(bonus => {
                expect(Array.isArray(bonus.color)).toBe(true);
                expect(bonus.color.length).toBe(3);
                bonus.color.forEach(colorValue => {
                    expect(typeof colorValue).toBe('number');
                    expect(colorValue).toBeGreaterThanOrEqual(0);
                    expect(colorValue).toBeLessThanOrEqual(255);
                });
            });
        });
        it('should verify all bonus types have unique IDs', () => {
            const bonusTypes = bonusHandler.bonusTypes;
            const bonusIDs = Object.values(bonusTypes).map(bonus => bonus.bonusID);
            const uniqueIDs = new Set(bonusIDs);
            expect(uniqueIDs.size).toBe(bonusIDs.length);
        });
        it('should verify bonus type probabilities are valid', () => {
            const bonusTypes = bonusHandler.bonusTypes;
            Object.values(bonusTypes).forEach(bonus => {
                expect(bonus.probability).toBeGreaterThanOrEqual(0);
                expect(bonus.probability).toBeLessThanOrEqual(1);
            });
        });
        it('should verify bonus names are descriptive', () => {
            const bonusTypes = bonusHandler.bonusTypes;
            Object.values(bonusTypes).forEach(bonus => {
                expect(bonus.name.length).toBeGreaterThan(0);
                expect(typeof bonus.name).toBe('string');
            });
        });
        it('should handle static bonus types reference correctly', () => {
            // Verify static bonus types exist and are properly structured
            expect(BonusHandler.bonusTypes).toBeDefined();
            expect(typeof BonusHandler.bonusTypes).toBe('object');
            expect(Object.keys(BonusHandler.bonusTypes).length).toBeGreaterThan(0);
            // Verify specific bonus types exist
            expect(BonusHandler.bonusTypes['A']).toBeDefined();
            expect(BonusHandler.bonusTypes['B']).toBeDefined();
            expect(BonusHandler.bonusTypes['C']).toBeDefined();
        });
        it('should verify bonus types match game constants', () => {
            const bonusTypes = bonusHandler.bonusTypes;
            // Verify attack bonus
            expect(bonusTypes['A'].bonusID).toBe(constants.cBonusAttack);
            expect(bonusTypes['A'].name).toContain('Add Line');
            // Verify clear line bonus
            expect(bonusTypes['C'].bonusID).toBe(constants.cBonusClearLine);
            expect(bonusTypes['C'].name).toContain('Clear Line');
            // Verify nuke bonus
            expect(bonusTypes['N'].bonusID).toBe(constants.cBonusNuke);
            expect(bonusTypes['N'].name).toContain('Nuke Field');
        });
    });
    // ==========================================
    // SECTION 3: RANDOM SELECTION AND PROBABILITY LOGIC
    // ==========================================
    // 🎲 WHY TEST RANDOM SYSTEMS?
    // Random selection is core to game balance. Players expect fair distribution of bonuses.
    // Testing randomness requires controlling the random source to create predictable scenarios.
    // We verify that probability calculations work correctly and edge cases are handled.
    describe('Random Selection and Probability Logic', () => {
        it('should select bonus based on probability distribution', () => {
            // 🎯 TESTING CONTROLLED RANDOMNESS:
            // Real randomness is unpredictable and hard to test.
            // We replace Math.random with a controlled function that returns specific values.
            // This lets us test different probability ranges deterministically.
            // Test with controlled random values covering different probability ranges
            const controlledValues = [0.0, 0.1, 0.5, 0.9];
            let callCount = 0;
            Math.random = jest.fn(() => {
                // Scale the controlled value by the total probability sum
                // WHY: The selection algorithm expects values in range [0, total_probability]
                const value = controlledValues[callCount % controlledValues.length] *
                    bonusHandler['_sumOfDefinedProbabilities'];
                callCount++;
                return value;
            });
            // Generate multiple bonuses to test different probability ranges
            for (let i = 0; i < 20; i++) {
                const selectedBonus = bonusHandler.bonusRandomSelect();
                // ✅ VERIFY RETURNED BONUS IS VALID:
                // Each bonus should have all required properties
                expect(selectedBonus).toBeDefined();
                expect(selectedBonus.bonusID).toBeDefined();
                expect(selectedBonus.color).toBeDefined();
                expect(selectedBonus.name).toBeDefined();
                expect(selectedBonus.probability).toBeGreaterThan(0);
                // ✅ VERIFY IT'S A LEGITIMATE BONUS TYPE:
                // The selected bonus should be one of the configured bonus types
                const validBonuses = Object.values(bonusHandler.bonusTypes);
                expect(validBonuses).toContainEqual(selectedBonus);
            }
        });
        it('should respect cumulative probability distribution', () => {
            // 📊 TESTING PROBABILITY DISTRIBUTION ALGORITHM:
            // Cumulative probability works like this:
            // - Bonus A: probability 0.3 (selected if random is 0.0-0.3)
            // - Bonus B: probability 0.2 (selected if random is 0.3-0.5)
            // - Bonus C: probability 0.5 (selected if random is 0.5-1.0)
            // We test edge cases to ensure boundaries work correctly.
            const testCases = [
                { random: 0.0, expectedBehavior: 'should select first available bonus' },
                { random: 0.999, expectedBehavior: 'should select last available bonus' },
                { random: 0.5, expectedBehavior: 'should select middle probability bonus' }
            ];
            testCases.forEach(({ random, expectedBehavior }) => {
                // Override Math.random to return our controlled value
                Math.random = jest.fn().mockReturnValue(random);
                const selectedBonus = bonusHandler.bonusRandomSelect();
                // Verify selection is valid regardless of which random value we use
                expect(selectedBonus).toBeDefined();
                expect(selectedBonus.bonusID).toBeDefined();
                // Verify it's a known bonus type (not some corrupted data)
                const bonusKeys = Object.keys(bonusHandler.bonusTypes);
                const isKnownBonus = bonusKeys.some(key => bonusHandler.bonusTypes[key].bonusID === selectedBonus.bonusID);
                expect(isKnownBonus).toBe(true);
            });
        });
        it('should handle probability boundary conditions', () => {
            const bonusTypes = bonusHandler.bonusTypes;
            let cumulativeProbability = 0;
            // Test boundary conditions for each bonus type
            Object.keys(bonusTypes).forEach(key => {
                const bonus = bonusTypes[key];
                const lowerBound = cumulativeProbability;
                const upperBound = cumulativeProbability + bonus.probability;
                // Test just below upper bound
                Math.random = jest.fn().mockReturnValue((upperBound - 0.001) / bonusHandler['_sumOfDefinedProbabilities']);
                const selectedBonus1 = bonusHandler.bonusRandomSelect();
                // Test at upper bound
                Math.random = jest.fn().mockReturnValue(upperBound / bonusHandler['_sumOfDefinedProbabilities']);
                const selectedBonus2 = bonusHandler.bonusRandomSelect();
                // Both should be valid selections
                expect(selectedBonus1).toBeDefined();
                expect(selectedBonus2).toBeDefined();
                cumulativeProbability += bonus.probability;
            });
        });
        it('should generate varied bonus selections over large sample', () => {
            const sampleSize = 1000;
            const bonusCount = {};
            // Generate large sample
            for (let i = 0; i < sampleSize; i++) {
                const selectedBonus = bonusHandler.bonusRandomSelect();
                const bonusID = selectedBonus.bonusID;
                bonusCount[bonusID] = (bonusCount[bonusID] || 0) + 1;
            }
            // Verify variety in selection
            const selectedBonusTypes = Object.keys(bonusCount);
            expect(selectedBonusTypes.length).toBeGreaterThan(1);
            // Verify all counts are reasonable (no single bonus dominates excessively)
            Object.values(bonusCount).forEach(count => {
                expect(count).toBeGreaterThan(0);
                expect(count).toBeLessThan(sampleSize); // No single bonus should be selected every time
            });
        });
        it('should handle zero probability bonuses correctly', () => {
            // Create modified bonus types with one zero probability bonus
            const modifiedBonusTypes = Object.assign({}, bonusHandler.bonusTypes);
            modifiedBonusTypes['ZERO'] = {
                bonusID: 'ZERO',
                color: [0, 0, 0],
                name: 'Zero Probability Bonus',
                probability: 0
            };
            bonusHandler.bonusTypes = modifiedBonusTypes;
            // Regenerate probability calculation
            bonusHandler['_bonusKeys'] = Object.keys(modifiedBonusTypes);
            bonusHandler['_sumOfDefinedProbabilities'] = 0;
            for (const key of bonusHandler['_bonusKeys']) {
                bonusHandler['_sumOfDefinedProbabilities'] += modifiedBonusTypes[key].probability;
            }
            // Generate many bonuses
            const sampleSize = 100;
            const bonusSelections = [];
            for (let i = 0; i < sampleSize; i++) {
                const selectedBonus = bonusHandler.bonusRandomSelect();
                bonusSelections.push(selectedBonus.bonusID);
            }
            // Zero probability bonus should never be selected
            expect(bonusSelections).not.toContain('ZERO');
        });
        it('should handle edge case where random value equals sum of probabilities', () => {
            // Test with random value exactly at the sum boundary
            Math.random = jest.fn().mockReturnValue(0.9999999);
            const selectedBonus = bonusHandler.bonusRandomSelect();
            expect(selectedBonus).toBeDefined();
            expect(selectedBonus.bonusID).toBeDefined();
        });
        it('should maintain consistency in probability calculation', () => {
            const initialSum = bonusHandler['_sumOfDefinedProbabilities'];
            // Calculate sum manually
            let manualSum = 0;
            bonusHandler['_bonusKeys'].forEach(key => {
                manualSum += bonusHandler.bonusTypes[key].probability;
            });
            expect(initialSum).toBe(manualSum);
            expect(initialSum).toBeGreaterThan(0);
        });
        it('should handle bonus selection when all probabilities are equal', () => {
            // Create bonus types with equal probabilities
            const equalProbabilityTypes = {
                'A': { bonusID: 'A', color: [255, 0, 0], name: 'Bonus A', probability: 0.25 },
                'B': { bonusID: 'B', color: [0, 255, 0], name: 'Bonus B', probability: 0.25 },
                'C': { bonusID: 'C', color: [0, 0, 255], name: 'Bonus C', probability: 0.25 },
                'D': { bonusID: 'D', color: [255, 255, 0], name: 'Bonus D', probability: 0.25 }
            };
            bonusHandler.bonusTypes = equalProbabilityTypes;
            bonusHandler['_bonusKeys'] = Object.keys(equalProbabilityTypes);
            bonusHandler['_sumOfDefinedProbabilities'] = 1.0;
            // Test selection with various random values
            const testValues = [0.1, 0.3, 0.6, 0.9];
            testValues.forEach(randomValue => {
                Math.random = jest.fn().mockReturnValue(randomValue);
                const selectedBonus = bonusHandler.bonusRandomSelect();
                expect(['A', 'B', 'C', 'D']).toContain(selectedBonus.bonusID);
            });
        });
    });
    // ==========================================
    // SECTION 4: DRAWING AND RENDERING FUNCTIONALITY
    // ==========================================
    // 🎨 WHY TEST VISUAL RENDERING?
    // Visual feedback is crucial for player experience. Players need to see bonuses clearly.
    // We test that drawing operations are called in the correct order with correct parameters.
    // Since we can't see actual pixels in Jest, we verify the drawing function calls.
    describe('Drawing and Rendering Functionality', () => {
        it('should draw bonus correctly with valid bonus ID', () => {
            // 📏 TESTING COMPLETE DRAWING SEQUENCE:
            // Drawing a bonus involves multiple steps that must happen in the right order:
            // 1. Save current drawing state (push)
            // 2. Set colors and styles
            // 3. Draw the background circle
            // 4. Set text properties and draw the bonus letter
            // 5. Restore previous drawing state (pop)
            const bonusID = 'A';
            const x = 100;
            const y = 150;
            const bonusSize = 20;
            bonusHandler.drawBonus(bonusID, x, y, bonusSize);
            // ✅ VERIFY EACH DRAWING OPERATION:
            expect(mockP5.push).toHaveBeenCalledTimes(1); // Save state
            expect(mockP5.fill).toHaveBeenCalledTimes(2); // Color for circle + text
            expect(mockP5.stroke).toHaveBeenCalledWith(255); // White border
            expect(mockP5.strokeWeight).toHaveBeenCalledWith(1); // Thin border
            expect(mockP5.ellipse).toHaveBeenCalledWith(x, y, bonusSize, bonusSize); // Circle shape
            expect(mockP5.textSize).toHaveBeenCalledWith(bonusSize * 0.8); // Proportional text
            expect(mockP5.textAlign).toHaveBeenCalledWith(mockP5.CENTER, mockP5.CENTER); // Centered text
            expect(mockP5.textStyle).toHaveBeenCalledWith(mockP5.BOLD); // Bold text
            expect(mockP5.text).toHaveBeenCalledWith(bonusID, x, y + 1); // Bonus letter
            expect(mockP5.pop).toHaveBeenCalledTimes(1); // Restore state
        });
        it('should use correct colors for different bonus types', () => {
            const testCases = [
                { bonusID: 'A', expectedColor: [180, 0, 0] },
                { bonusID: 'C', expectedColor: [0, 0, 180] },
                { bonusID: 'G', expectedColor: [0, 0, 180] }
            ];
            testCases.forEach(({ bonusID, expectedColor }) => {
                mockP5.fill.mockClear();
                bonusHandler.drawBonus(bonusID, 50, 50, 20);
                // Check that fill was called with the expected color
                expect(mockP5.fill).toHaveBeenCalledWith(expectedColor);
            });
        });
        it('should not draw anything for invalid bonus ID', () => {
            const invalidBonusID = 'INVALID';
            bonusHandler.drawBonus(invalidBonusID, 100, 100, 20);
            // No drawing operations should be performed
            expect(mockP5.push).not.toHaveBeenCalled();
            expect(mockP5.ellipse).not.toHaveBeenCalled();
            expect(mockP5.text).not.toHaveBeenCalled();
            expect(mockP5.pop).not.toHaveBeenCalled();
        });
        it('should handle drawing with various position coordinates', () => {
            const testPositions = [
                { x: 0, y: 0 },
                { x: -50, y: -100 },
                { x: 1000, y: 2000 },
                { x: 50.5, y: 75.7 }
            ];
            testPositions.forEach(({ x, y }) => {
                mockP5.ellipse.mockClear();
                mockP5.text.mockClear();
                bonusHandler.drawBonus('A', x, y, 20);
                expect(mockP5.ellipse).toHaveBeenCalledWith(x, y, 20, 20);
                expect(mockP5.text).toHaveBeenCalledWith('A', x, y + 1);
            });
        });
        it('should handle drawing with various bonus sizes', () => {
            const testSizes = [1, 10, 20, 50, 100];
            testSizes.forEach(size => {
                mockP5.ellipse.mockClear();
                mockP5.textSize.mockClear();
                bonusHandler.drawBonus('A', 100, 100, size);
                expect(mockP5.ellipse).toHaveBeenCalledWith(100, 100, size, size);
                expect(mockP5.textSize).toHaveBeenCalledWith(size * 0.8);
            });
        });
        it('should preserve drawing context with push/pop', () => {
            // 📋 TESTING DRAWING CONTEXT MANAGEMENT:
            // push() saves the current drawing state (colors, stroke, etc.)
            // pop() restores the previous state
            // WHY: Without this, bonus drawing might change colors for other game elements
            // This is like "undo" functionality for drawing operations.
            bonusHandler.drawBonus('A', 100, 100, 20);
            // Verify context preservation calls happened
            expect(mockP5.push).toHaveBeenCalledTimes(1);
            expect(mockP5.pop).toHaveBeenCalledTimes(1);
            // 🕰️ VERIFY CALL ORDER (very important for drawing):
            // push() must happen before any drawing, pop() must happen after
            const pushCallOrder = mockP5.push.mock.invocationCallOrder[0];
            const fillCallOrder = mockP5.fill.mock.invocationCallOrder[0];
            const popCallOrder = mockP5.pop.mock.invocationCallOrder[0];
            expect(pushCallOrder).toBeLessThan(fillCallOrder); // push before drawing
            expect(popCallOrder).toBeGreaterThan(fillCallOrder); // pop after drawing
        });
        it('should apply correct text styling for bonus letter', () => {
            bonusHandler.drawBonus('P', 200, 300, 30);
            expect(mockP5.textAlign).toHaveBeenCalledWith(mockP5.CENTER, mockP5.CENTER);
            expect(mockP5.textStyle).toHaveBeenCalledWith(mockP5.BOLD);
            expect(mockP5.fill).toHaveBeenLastCalledWith(255); // White text
        });
        it('should handle getBonusColor private method correctly', () => {
            // 🔒 TESTING PRIVATE METHODS:
            // Sometimes private methods contain important logic that needs testing.
            // @ts-ignore tells TypeScript to ignore access restrictions for testing.
            // WHY TEST PRIVATE METHODS: Color logic affects visual consistency
            // Test private method through reflection (bracket notation)
            // @ts-ignore - Accessing private method for testing
            const colorA = bonusHandler.getBonusColor('A');
            expect(colorA).toEqual([180, 0, 0]); // Red-ish color for attack bonus
            // @ts-ignore - Accessing private method for testing
            const colorC = bonusHandler.getBonusColor('C');
            expect(colorC).toEqual([0, 0, 180]); // Blue-ish color for clear line bonus
            // Test fallback behavior with invalid ID
            // @ts-ignore - Accessing private method for testing
            const invalidColor = bonusHandler.getBonusColor('INVALID');
            expect(invalidColor).toEqual(constants.cDefaultBonusColor); // Should use default color
        });
        it('should handle edge case with zero bonus size', () => {
            bonusHandler.drawBonus('A', 100, 100, 0);
            expect(mockP5.ellipse).toHaveBeenCalledWith(100, 100, 0, 0);
            expect(mockP5.textSize).toHaveBeenCalledWith(0);
        });
    });
    // ==========================================
    // SECTION 5: ERROR HANDLING AND EDGE CASES
    // ==========================================
    // ⚠️ WHY TEST ERROR SCENARIOS?
    // Games receive unpredictable input from users, network, and other systems.
    // Robust software should handle invalid input gracefully without crashing.
    // We test with null, undefined, invalid, and extreme values to ensure stability.
    describe('Error Handling and Edge Cases', () => {
        it('should handle missing bonus type gracefully in drawing', () => {
            // 🛡️ TESTING GRACEFUL FAILURE:
            // What happens when someone tries to draw a bonus that doesn't exist?
            // Good software should fail gracefully, not crash the entire game.
            // The expected behavior: do nothing, but don't throw an error.
            const nonExistentBonusID = 'NONEXISTENT';
            expect(() => {
                bonusHandler.drawBonus(nonExistentBonusID, 100, 100, 20);
            }).not.toThrow(); // Should not crash the game
            // Should not perform any drawing operations for invalid bonus
            expect(mockP5.push).not.toHaveBeenCalled();
        });
        it('should handle empty string bonus ID', () => {
            expect(() => {
                bonusHandler.drawBonus('', 100, 100, 20);
            }).not.toThrow();
            // Should not draw anything
            expect(mockP5.push).not.toHaveBeenCalled();
        });
        it('should handle null and undefined parameters in drawing', () => {
            expect(() => {
                bonusHandler.drawBonus(null, 100, 100, 20);
            }).not.toThrow();
            expect(() => {
                bonusHandler.drawBonus(undefined, 100, 100, 20);
            }).not.toThrow();
            expect(() => {
                bonusHandler.drawBonus('A', null, 100, 20);
            }).not.toThrow();
            expect(() => {
                bonusHandler.drawBonus('A', 100, undefined, 20);
            }).not.toThrow();
        });
        it('should handle p5.js drawing method failures gracefully', () => {
            // Mock p5 methods to throw errors
            mockP5.ellipse.mockImplementation(() => {
                throw new Error('Canvas error');
            });
            expect(() => {
                bonusHandler.drawBonus('A', 100, 100, 20);
            }).toThrow('Canvas error');
            // Verify push was called but pop might not be reached due to error
            expect(mockP5.push).toHaveBeenCalled();
        });
        it('should handle modified bonus types that break probability assumptions', () => {
            // Set all probabilities to 0
            const zeroProbabilityTypes = Object.assign({}, bonusHandler.bonusTypes);
            Object.keys(zeroProbabilityTypes).forEach(key => {
                zeroProbabilityTypes[key] = Object.assign(Object.assign({}, zeroProbabilityTypes[key]), { probability: 0 });
            });
            bonusHandler.bonusTypes = zeroProbabilityTypes;
            bonusHandler['_bonusKeys'] = Object.keys(zeroProbabilityTypes);
            bonusHandler['_sumOfDefinedProbabilities'] = 0;
            // This should not crash but may return undefined or last bonus
            const result = bonusHandler.bonusRandomSelect();
            // Should either be undefined or one of the defined bonuses
            if (result !== undefined) {
                const validBonusIDs = Object.values(zeroProbabilityTypes).map(b => b.bonusID);
                expect(validBonusIDs).toContain(result.bonusID);
            }
        });
        it('should handle negative coordinates in drawing', () => {
            const negativeCoords = [
                { x: -100, y: -200 },
                { x: -50, y: 100 },
                { x: 150, y: -75 }
            ];
            negativeCoords.forEach(({ x, y }) => {
                expect(() => {
                    bonusHandler.drawBonus('A', x, y, 20);
                }).not.toThrow();
            });
        });
        it('should handle very large coordinates and sizes', () => {
            const extremeValues = [
                { x: 999999, y: 999999, size: 1000 },
                { x: Number.MAX_SAFE_INTEGER, y: 1000, size: 50 },
                { x: 100, y: Number.MAX_SAFE_INTEGER, size: 20 }
            ];
            extremeValues.forEach(({ x, y, size }) => {
                expect(() => {
                    bonusHandler.drawBonus('A', x, y, size);
                }).not.toThrow();
            });
        });
        it('should handle corrupted bonus type data', () => {
            const corruptedBonusTypes = {
                'CORRUPT': {
                    bonusID: 'CORRUPT',
                    color: null, // Invalid color
                    name: '',
                    probability: -1 // Invalid probability
                }
            };
            bonusHandler.bonusTypes = corruptedBonusTypes;
            expect(() => {
                bonusHandler.drawBonus('CORRUPT', 100, 100, 20);
            }).not.toThrow(); // Should handle gracefully
        });
        it('should handle extreme probability values', () => {
            const extremeBonusTypes = {
                'EXTREME1': { bonusID: 'E1', color: [255, 0, 0], name: 'Extreme 1', probability: Number.MAX_VALUE },
                'EXTREME2': { bonusID: 'E2', color: [0, 255, 0], name: 'Extreme 2', probability: Number.MIN_VALUE },
                'EXTREME3': { bonusID: 'E3', color: [0, 0, 255], name: 'Extreme 3', probability: Infinity }
            };
            bonusHandler.bonusTypes = extremeBonusTypes;
            bonusHandler['_bonusKeys'] = Object.keys(extremeBonusTypes);
            // Recalculate sum with extreme values
            bonusHandler['_sumOfDefinedProbabilities'] = Object.values(extremeBonusTypes)
                .reduce((sum, bonus) => sum + bonus.probability, 0);
            expect(() => {
                bonusHandler.bonusRandomSelect();
            }).not.toThrow();
        });
    });
    // ==========================================
    // SECTION 6: PERFORMANCE AND INTEGRATION TESTING
    // ==========================================
    // ⚡ WHY TEST PERFORMANCE?
    // Games need to run smoothly at 60+ FPS. Slow operations cause lag and ruin player experience.
    // We test that critical operations complete quickly even with high usage.
    // Integration tests verify the class works correctly with other game systems.
    describe('Performance and Integration Testing', () => {
        it('should perform bonus selection efficiently', () => {
            // 🗒️ PERFORMANCE BENCHMARKING:
            // In a typical Tetris game, bonuses might be selected hundreds or thousands of times.
            // Each selection must be fast to avoid frame drops.
            // We test with 10,000 iterations to simulate heavy usage and measure execution time.
            const startTime = performance.now();
            const iterations = 10000;
            for (let i = 0; i < iterations; i++) {
                bonusHandler.bonusRandomSelect();
            }
            const endTime = performance.now();
            const executionTime = endTime - startTime;
            // PERFORMANCE REQUIREMENT: Should complete 10,000 selections quickly
            // 100ms = acceptable for this volume (10ms per 1000 operations)
            expect(executionTime).toBeLessThan(100); // Less than 100ms
        });
        it('should handle rapid successive drawing operations', () => {
            const startTime = performance.now();
            const iterations = 1000;
            for (let i = 0; i < iterations; i++) {
                bonusHandler.drawBonus('A', i % 800, i % 600, 20);
            }
            const endTime = performance.now();
            const executionTime = endTime - startTime;
            // Drawing operations should be fast
            expect(executionTime).toBeLessThan(200);
            expect(mockP5.ellipse).toHaveBeenCalledTimes(iterations);
        });
        it('should maintain memory efficiency during extended usage', () => {
            // Simulate extended gameplay with many bonus selections and drawings
            for (let round = 0; round < 1000; round++) {
                const selectedBonus = bonusHandler.bonusRandomSelect();
                bonusHandler.drawBonus(selectedBonus.bonusID, Math.random() * 800, Math.random() * 600, 20);
            }
            // Should not have memory leaks or excessive object creation
            // This test mainly ensures no errors occur during extended use
            expect(bonusHandler).toBeDefined();
            expect(bonusHandler['_bonusKeys'].length).toBeGreaterThan(0);
        });
        it('should integrate correctly with constants module', () => {
            // 🔗 INTEGRATION TESTING WITH CONSTANTS:
            // The BonusHandler should use the same constants as the rest of the game.
            // This prevents bugs where the UI shows one bonus ID but the game logic uses another.
            // We verify that all bonus IDs match the constants defined in the constants module.
            const bonusTypes = bonusHandler.bonusTypes;
            // Each bonus type should reference the correct constant
            expect(bonusTypes['A'].bonusID).toBe(constants.cBonusAttack);
            expect(bonusTypes['B'].bonusID).toBe(constants.cBonusSpecialBlocksClear);
            expect(bonusTypes['C'].bonusID).toBe(constants.cBonusClearLine);
            expect(bonusTypes['G'].bonusID).toBe(constants.cBonusGravity);
            expect(bonusTypes['N'].bonusID).toBe(constants.cBonusNuke);
            expect(bonusTypes['S'].bonusID).toBe(constants.cBonusSwap);
            expect(bonusTypes['P'].bonusID).toBe(constants.cBonusPlus);
        });
        it('should work correctly with different p5.js instances', () => {
            const mockP5_2 = {
                push: jest.fn(),
                pop: jest.fn(),
                fill: jest.fn(),
                stroke: jest.fn(),
                strokeWeight: jest.fn(),
                ellipse: jest.fn(),
                text: jest.fn(),
                textSize: jest.fn(),
                textAlign: jest.fn(),
                textStyle: jest.fn(),
                CENTER: 'center',
                BOLD: 'bold',
            };
            const bonusHandler2 = new BonusHandler(2, mockP5_2);
            bonusHandler2.drawBonus('B', 200, 300, 25);
            // Verify operations were called on the correct p5 instance
            expect(mockP5_2.ellipse).toHaveBeenCalledWith(200, 300, 25, 25);
            expect(mockP5.ellipse).not.toHaveBeenCalled(); // Original mock should not be called
        });
        it('should handle concurrent bonus handler instances', () => {
            const handlers = [];
            const mockInstances = [];
            // Create multiple handlers with different p5 instances
            for (let i = 0; i < 5; i++) {
                const mockP5Instance = {
                    push: jest.fn(),
                    pop: jest.fn(),
                    fill: jest.fn(),
                    stroke: jest.fn(),
                    strokeWeight: jest.fn(),
                    ellipse: jest.fn(),
                    text: jest.fn(),
                    textSize: jest.fn(),
                    textAlign: jest.fn(),
                    textStyle: jest.fn(),
                    CENTER: 'center',
                    BOLD: 'bold',
                };
                mockInstances.push(mockP5Instance);
                handlers.push(new BonusHandler(i, mockP5Instance));
            }
            // All handlers should work independently
            handlers.forEach((handler, index) => {
                const bonus = handler.bonusRandomSelect();
                handler.drawBonus(bonus.bonusID, index * 100, index * 50, 20);
                expect(mockInstances[index].ellipse).toHaveBeenCalled();
            });
        });
        it('should maintain consistency across multiple selections and drawings', () => {
            const iterations = 100;
            const bonusSelections = [];
            for (let i = 0; i < iterations; i++) {
                const selectedBonus = bonusHandler.bonusRandomSelect();
                bonusSelections.push(selectedBonus);
                // Draw each selected bonus
                bonusHandler.drawBonus(selectedBonus.bonusID, i * 5, i * 3, 20);
                // Verify selection is valid
                expect(selectedBonus.bonusID).toBeDefined();
                expect(selectedBonus.color).toBeDefined();
                expect(selectedBonus.name).toBeDefined();
                expect(selectedBonus.probability).toBeGreaterThanOrEqual(0);
            }
            // Verify drawing operations were called for all selections
            expect(mockP5.ellipse).toHaveBeenCalledTimes(iterations);
            expect(mockP5.text).toHaveBeenCalledTimes(iterations);
            // Verify variety in selections
            const uniqueBonusIDs = new Set(bonusSelections.map(b => b.bonusID));
            expect(uniqueBonusIDs.size).toBeGreaterThan(1);
        });
        it('should validate bonus type interface compliance', () => {
            // Verify all bonus types comply with the Bonus interface
            const bonusTypes = bonusHandler.bonusTypes;
            Object.values(bonusTypes).forEach((bonus) => {
                expect(typeof bonus.bonusID).toBe('string');
                expect(Array.isArray(bonus.color)).toBe(true);
                expect(bonus.color.length).toBe(3);
                expect(typeof bonus.name).toBe('string');
                expect(typeof bonus.probability).toBe('number');
                expect(bonus.probability).toBeGreaterThanOrEqual(0);
                // Verify color values are valid RGB
                bonus.color.forEach(colorValue => {
                    expect(colorValue).toBeGreaterThanOrEqual(0);
                    expect(colorValue).toBeLessThanOrEqual(255);
                });
            });
        });
    });
});
/**
 * 🎓 FINAL LEARNING SUMMARY FOR JUNIOR DEVELOPERS:
 *
 * After studying these tests, you should understand:
 *
 * 1. 📚 TESTING FUNDAMENTALS:
 *    - How to structure test files with describe/it blocks
 *    - beforeEach/afterEach for test setup and cleanup
 *    - Mocking external dependencies (p5.js, Math.random)
 *    - Testing both public interfaces and critical private methods
 *
 * 2. 🎮 GAME DEVELOPMENT TESTING:
 *    - How to test probability-based systems deterministically
 *    - Verifying visual rendering without actual graphics
 *    - Performance testing for game-critical operations
 *    - Error handling to prevent game crashes
 *
 * 3. 🏗️ SOFTWARE DESIGN PRINCIPLES:
 *    - Separation of concerns (BonusHandler only handles selection/rendering)
 *    - Encapsulation (private properties, public getters/setters)
 *    - Integration testing (verifying constants module usage)
 *    - Graceful error handling (invalid input shouldn't crash)
 *
 * 4. 💡 TESTING STRATEGIES:
 *    - Test the happy path (normal usage)
 *    - Test edge cases (boundary conditions, invalid input)
 *    - Test performance requirements
 *    - Test integration with other system components
 *
 * 🚀 NEXT STEPS:
 * - Try writing similar tests for other game classes
 * - Practice mocking different types of dependencies
 * - Learn about integration testing across multiple classes
 * - Study test-driven development (TDD) approaches
 *
 * Remember: Good tests are like good documentation - they explain not just
 * what the code does, but why it does it and how it handles problems.
 */ 
//# sourceMappingURL=bonusHandler.test.js.map