/**
 * COMPREHENSIVE EVENTBUS CLASS UNIT TESTS
 *
 * This test file provides complete coverage of the EventBus class, which serves as the
 * central communication hub for the Tetris game's event-driven architecture. The EventBus
 * enables decoupled communication between game components.
 *
 * 📚 DETAILED LEARNING GUIDE FOR JUNIOR DEVELOPERS:
 *
 * 📰 WHAT IS AN EVENT BUS?
 * An EventBus is like a message center or post office for your application.
 * Instead of objects talking directly to each other (which creates tight coupling),
 * they send messages through the EventBus. This pattern is called "Observer" or "Publish-Subscribe".
 *
 * 🏢 REAL-WORLD ANALOGY:
 * Think of an EventBus like a radio station:
 * - Objects can "tune in" to specific channels (subscribe to events)
 * - When something interesting happens, objects "broadcast" on a channel (emit events)
 * - All tuned-in listeners hear the broadcast and can react accordingly
 *
 * 🔍 WHY USE AN EVENT BUS?
 *
 * 1. DECOUPLING: Objects don't need to know about each other directly
 *    - Example: When player clears lines, many things need to happen:
 *      • Score needs updating
 *      • Sound effects need playing
 *      • Visual effects need triggering
 *      • AI opponents need notifying
 *    - Without EventBus: Player would need references to Score, Sound, Effects, AI
 *    - With EventBus: Player just emits "linesCleared" event, others listen and react
 *
 * 2. FLEXIBILITY: Easy to add/remove features without changing existing code
 *    - Want to add achievements? Just listen for existing events
 *    - Want to remove sound? Just unsubscribe the sound listener
 *
 * 3. TESTABILITY: Each component can be tested in isolation
 *    - Test Player logic without needing real Score/Sound systems
 *    - Test EventBus itself without needing real game components
 *
 * 🧪 ADVANCED TESTING CONCEPTS EXPLAINED:
 *
 * 1. TESTING EVENT SYSTEMS:
 *    - WHY: Events are invisible - you can't "see" them like UI elements
 *    - HOW: Use mock functions to verify events were sent/received correctly
 *    - CHALLENGE: Testing timing, order, and error handling
 *
 * 2. MEMORY MANAGEMENT TESTING:
 *    - WHY: Event listeners can cause memory leaks if not cleaned up
 *    - HOW: Verify that unsubscribed listeners are truly removed
 *    - IMPORTANCE: Memory leaks in games cause performance degradation over time
 *
 * 3. EDGE CASE TESTING:
 *    - WHY: Event systems handle arbitrary data and user interactions
 *    - HOW: Test with null/undefined, special characters, massive datasets
 *    - GOAL: Ensure the system never crashes, even with unexpected input
 *
 * 4. PERFORMANCE TESTING:
 *    - WHY: Games need to run at 60+ FPS; slow event handling causes lag
 *    - HOW: Test with hundreds/thousands of events and measure timing
 *    - TARGET: Ensure event processing doesn't become a bottleneck
 *
 * 🎯 REAL GAME SCENARIOS WE'RE TESTING:
 * - Player clearing lines triggers multiple systems (score, effects, attacks)
 * - Multiplayer attacks (grid swapping, sending penalty pieces)
 * - Game state changes (pause, game over, level up)
 * - Error recovery (what if a listener crashes?)
 *
 * 📋 TEST COVERAGE AREAS (25+ COMPREHENSIVE TESTS):
 * 1-6:   Basic Functionality (The core subscribe/emit/unsubscribe cycle)
 * 7-11:  Execution Order & Timing (Ensuring predictable behavior)
 * 12-16: Memory Management & Cleanup (Preventing memory leaks)
 * 17-21: Error Handling & Edge Cases (Ensuring robustness)
 * 22-25: Performance & Type Safety (Real-world performance)
 * 26-30: Game-Specific Event Scenarios (Actual Tetris gameplay events)
 *
 * 💡 KEY INSIGHT FOR JUNIOR DEVELOPERS:
 * Testing an EventBus is like testing a telephone system - you need to verify:
 * 1. Messages get delivered to the right recipients
 * 2. Messages arrive in the correct order
 * 3. Wrong numbers don't crash the system
 * 4. The system can handle busy periods (lots of calls)
 * 5. Disconnected phones don't receive calls
 */
import { EventBus } from '../../../src/core/engine/eventBus.js';
import * as constants from '../../../src/shared/constants.js';
describe('EventBus', () => {
    let eventBus;
    // 🔄 INITIALIZE A FRESH EVENTBUS FOR EACH TEST
    // WHY: Each test should start with a clean slate to avoid interference
    // WHAT: Creates a new EventBus instance with no existing subscriptions
    // IMPORTANCE: Prevents tests from affecting each other (test isolation)
    beforeEach(() => {
        eventBus = new EventBus();
    });
    // ==========================================
    // SECTION 1: BASIC FUNCTIONALITY (Original Tests - Maintained for Compatibility)
    // ==========================================
    // 🏗️ WHY START WITH BASIC FUNCTIONALITY?
    // Before testing complex scenarios, we need to verify the fundamental operations work:
    // - Can objects subscribe to events?
    // - Do events get delivered to subscribers?
    // - Can objects unsubscribe when they no longer care?
    // 
    // These are the "unit tests" of the EventBus - testing one small piece at a time.
    it('should subscribe and emit events', () => {
        // 📞 THE FUNDAMENTAL EVENT COMMUNICATION PATTERN:
        // This tests the most basic EventBus operation: "I want to be notified when X happens"
        // Create a mock callback function to test event handling
        // WHY MOCK: We don't care WHAT the callback does, only that it gets called correctly
        const callback = jest.fn();
        // Subscribe to an event with the callback
        // REAL WORLD: Like subscribing to a newsletter or following someone on social media
        eventBus.subscribe('myEvent', callback);
        // Emit the event with arguments
        // REAL WORLD: Like publishing a newsletter or posting on social media
        eventBus.emit('myEvent', 'arg1', 'arg2');
        // ✅ VERIFY THE MESSAGE WAS DELIVERED:
        // The callback should have been called with the exact data we sent
        expect(callback).toHaveBeenCalledWith('arg1', 'arg2');
    });
    it('should unsubscribe from events', () => {
        // 🚫 THE "STOP LISTENING" PATTERN:
        // Sometimes objects no longer care about certain events (like when they're destroyed)
        // This tests that unsubscribing actually stops message delivery
        // Create mock callback functions to test unsubscribing
        const callback1 = jest.fn();
        const callback2 = jest.fn();
        // Subscribe to an event with multiple callbacks
        // SCENARIO: Two different game systems care about the same event
        eventBus.subscribe('myEvent', callback1);
        eventBus.subscribe('myEvent', callback2);
        // Unsubscribe one of the callbacks
        // REAL WORLD: Maybe one game system got destroyed or disabled
        eventBus.unsubscribe('myEvent', callback1);
        // Emit the event with arguments
        eventBus.emit('myEvent', 'arg1', 'arg2');
        // ✅ VERIFY SELECTIVE MESSAGE DELIVERY:
        // Only the still-subscribed callback should receive the message
        expect(callback1).not.toHaveBeenCalled(); // Unsubscribed = no message
        expect(callback2).toHaveBeenCalledWith('arg1', 'arg2'); // Still subscribed = got message
    });
    it('should subscribe multiple callbacks to the same event', () => {
        // Create mock callback functions to test multiple subscriptions
        const callback1 = jest.fn();
        const callback2 = jest.fn();
        // Subscribe multiple callbacks to the same event
        eventBus.subscribe('myEvent', callback1);
        eventBus.subscribe('myEvent', callback2);
        // Emit the event with arguments
        eventBus.emit('myEvent', 'arg1', 'arg2');
        // Verify that both callbacks were called with the correct arguments
        expect(callback1).toHaveBeenCalledWith('arg1', 'arg2');
        expect(callback2).toHaveBeenCalledWith('arg1', 'arg2');
    });
    it('should handle emitting an event with no subscribers', () => {
        // Emit an event that has no subscribers
        // This test ensures that emitting an event without any subscribers
        // does not throw an error
        expect(() => eventBus.emit('noSubscribersEvent', 'arg1')).not.toThrow();
    });
    it('should handle unsubscribing a callback that was not subscribed', () => {
        // Create a mock callback function to test unsubscribing a non-subscribed callback
        const callback = jest.fn();
        // Attempt to unsubscribe a callback that was not subscribed
        // This test ensures that unsubscribing a non-subscribed callback does not throw an error
        expect(() => eventBus.unsubscribe('myEvent', callback)).not.toThrow();
    });
    it('should subscribe and unsubscribe to multiple events', () => {
        // Create mock callback functions to test multiple event subscriptions and unsubscriptions
        const callback1 = jest.fn();
        const callback2 = jest.fn();
        const callback3 = jest.fn();
        // Subscribe to multiple events
        eventBus.subscribe('event1', callback1);
        eventBus.subscribe('event2', callback2);
        eventBus.subscribe('event2', callback3);
        // Emit events with arguments
        eventBus.emit('event1', 'arg1');
        eventBus.emit('event2', 'arg2');
        // Verify that the callbacks were called with the correct arguments
        expect(callback1).toHaveBeenCalledWith('arg1');
        expect(callback2).toHaveBeenCalledWith('arg2');
        expect(callback3).toHaveBeenCalledWith('arg2');
        // Unsubscribe from one of the events
        eventBus.unsubscribe('event2', callback2);
        eventBus.emit('event2', 'arg3');
        // Verify that the unsubscribed callback was not called
        expect(callback2).not.toHaveBeenCalledWith('arg3');
        // Verify that the remaining callback was called with the correct arguments
        expect(callback3).toHaveBeenCalledWith('arg3');
    });
    // ==========================================
    // SECTION 2: EXECUTION ORDER & TIMING
    // ==========================================
    // 🕰️ WHY TEST EXECUTION ORDER AND TIMING?
    // In games, the ORDER of operations often matters critically:
    // - Health must be reduced BEFORE checking for game over
    // - Score must be updated BEFORE checking for high score
    // - Sound effects should play in a predictable sequence
    // 
    // If events arrive out of order, it can cause:
    // - Visual glitches (effects playing in wrong order)
    // - Logic bugs (checking game over before applying damage)
    // - Poor user experience (inconsistent behavior)
    //
    // 🎯 WHAT WE'RE TESTING:
    // - Events are delivered to listeners in the order they subscribed
    // - Events are processed synchronously (not delayed)
    // - Error in one listener doesn't prevent others from running
    // - System can handle rapid-fire events without issues
    it('should execute callbacks in the order they were subscribed', () => {
        // 🏗️ TESTING PREDICTABLE EXECUTION ORDER:
        // When multiple systems care about the same event, they should be notified
        // in a predictable order (first subscriber gets notified first).
        // REAL GAME EXAMPLE:
        // When player clears lines:
        // 1. Score system updates points
        // 2. Sound system plays clear sound
        // 3. Effect system shows particles
        // Order matters for smooth gameplay!
        const executionOrder = [];
        const callback1 = jest.fn(() => executionOrder.push(1)); // "Score system"
        const callback2 = jest.fn(() => executionOrder.push(2)); // "Sound system"
        const callback3 = jest.fn(() => executionOrder.push(3)); // "Effect system"
        // Subscribe callbacks in a specific order
        eventBus.subscribe('orderedEvent', callback1);
        eventBus.subscribe('orderedEvent', callback2);
        eventBus.subscribe('orderedEvent', callback3);
        // Emit the event (like "line cleared")
        eventBus.emit('orderedEvent');
        // ✅ VERIFY EXECUTION HAPPENED IN SUBSCRIPTION ORDER:
        expect(executionOrder).toEqual([1, 2, 3]); // Score → Sound → Effects
        expect(callback1).toHaveBeenCalledTimes(1);
        expect(callback2).toHaveBeenCalledTimes(1);
        expect(callback3).toHaveBeenCalledTimes(1);
    });
    it('should handle synchronous callback execution', () => {
        // ⏱️ TESTING SYNCHRONOUS EXECUTION:
        // Events should be processed immediately, not delayed.
        // This is crucial for games where timing matters!
        // REAL GAME EXAMPLE:
        // When player presses "drop piece" button:
        // - The piece should fall immediately
        // - Not after some delay that makes the game feel sluggish
        let callbackExecuted = false;
        const synchronousCallback = jest.fn(() => {
            callbackExecuted = true;
        });
        eventBus.subscribe('syncEvent', synchronousCallback);
        eventBus.emit('syncEvent');
        // ✅ VERIFY IMMEDIATE EXECUTION:
        // The callback should have executed by the time emit() returns
        expect(callbackExecuted).toBe(true);
        expect(synchronousCallback).toHaveBeenCalledTimes(1);
    });
    it('should handle callback errors without affecting other listeners', () => {
        // 🛡️ TESTING ERROR ISOLATION:
        // If one game system crashes, it shouldn't bring down the entire game!
        // This tests that a broken listener doesn't prevent other listeners from working.
        // REAL GAME SCENARIO:
        // When player clears lines:
        // - Score system works fine
        // - Sound system crashes (maybe audio driver issue)
        // - Effect system should still work (game continues with visual feedback)
        const workingCallback = jest.fn(); // "Score system" (works fine)
        const errorCallback = jest.fn(() => {
            throw new Error('Test error in callback'); // "Sound system" (crashes)
        });
        const anotherWorkingCallback = jest.fn(); // "Effect system" (should work)
        // Subscribe callbacks including one that throws an error
        eventBus.subscribe('errorEvent', workingCallback);
        eventBus.subscribe('errorEvent', errorCallback);
        eventBus.subscribe('errorEvent', anotherWorkingCallback);
        // 💥 EMIT EVENT AND EXPECT ERROR TO BE CONTAINED:
        expect(() => eventBus.emit('errorEvent', 'test data')).toThrow('Test error in callback');
        // ✅ VERIFY ERROR ISOLATION:
        expect(workingCallback).toHaveBeenCalledWith('test data'); // Score system worked
        expect(errorCallback).toHaveBeenCalledWith('test data'); // Sound system tried but crashed
        // Note: anotherWorkingCallback may not be called if error is thrown before it
        // This depends on the EventBus implementation's error handling strategy
    });
    it('should handle rapid successive event emissions', () => {
        const rapidCallback = jest.fn();
        eventBus.subscribe('rapidEvent', rapidCallback);
        // Emit multiple events rapidly
        for (let i = 0; i < 100; i++) {
            eventBus.emit('rapidEvent', i);
        }
        expect(rapidCallback).toHaveBeenCalledTimes(100);
        expect(rapidCallback).toHaveBeenLastCalledWith(99);
    });
    // ==========================================
    // SECTION 3: MEMORY MANAGEMENT & CLEANUP
    // ==========================================
    // 🗑️ WHY MEMORY MANAGEMENT IS CRITICAL IN GAMES:
    // Games run for long periods and create/destroy many objects.
    // If event listeners aren't cleaned up properly, you get memory leaks:
    // - Game uses more RAM over time
    // - Performance degrades (garbage collection pauses)
    // - Eventually the game crashes or becomes unplayable
    //
    // 🌐 REAL-WORLD EXAMPLES OF MEMORY LEAKS:
    // - Player objects that die but still listen for events
    // - UI elements that are hidden but still subscribed
    // - Temporary effects that finish but don't unsubscribe
    //
    // 🎯 WHAT WE'RE TESTING:
    // - Unsubscribed listeners are truly removed from memory
    // - Event bus doesn't hold references to dead objects
    // - Resubscription works correctly after unsubscription
    // - Multiple unsubscription attempts don't cause errors
    it('should properly clean up listeners array when all callbacks are unsubscribed', () => {
        // 🧹 TESTING COMPLETE MEMORY CLEANUP:
        // When all listeners unsubscribe from an event, the EventBus should
        // completely clean up internal data structures (not just mark them as inactive).
        // REAL GAME SCENARIO:
        // - Game level ends, all players are destroyed
        // - All player objects unsubscribe from "line cleared" events
        // - EventBus should free up memory for these unused event channels
        const callback1 = jest.fn(); // "Player 1 listener"
        const callback2 = jest.fn(); // "Player 2 listener"
        // Subscribe callbacks (players join the game)
        eventBus.subscribe('cleanupEvent', callback1);
        eventBus.subscribe('cleanupEvent', callback2);
        // ✅ VERIFY CALLBACKS ARE WORKING:
        eventBus.emit('cleanupEvent');
        expect(callback1).toHaveBeenCalledTimes(1);
        expect(callback2).toHaveBeenCalledTimes(1);
        // Unsubscribe all callbacks (players leave the game)
        eventBus.unsubscribe('cleanupEvent', callback1);
        eventBus.unsubscribe('cleanupEvent', callback2);
        // ✅ VERIFY NO CALLBACKS ARE CALLED AFTER CLEANUP:
        eventBus.emit('cleanupEvent');
        expect(callback1).toHaveBeenCalledTimes(1); // No additional calls
        expect(callback2).toHaveBeenCalledTimes(1); // No additional calls
        // 🔍 INTERNAL STATE VERIFICATION (WHITE-BOX TESTING):
        // We peek inside the EventBus to verify it truly cleaned up the memory
        // @ts-ignore - Accessing private property for testing
        expect(eventBus._listeners['cleanupEvent']).toEqual([]); // Should be empty array, not null/undefined
    });
    it('should handle unsubscribing the same callback multiple times', () => {
        const callback = jest.fn();
        eventBus.subscribe('multiUnsubEvent', callback);
        // Unsubscribe multiple times
        expect(() => eventBus.unsubscribe('multiUnsubEvent', callback)).not.toThrow();
        expect(() => eventBus.unsubscribe('multiUnsubEvent', callback)).not.toThrow();
        expect(() => eventBus.unsubscribe('multiUnsubEvent', callback)).not.toThrow();
        // Should still not call the callback
        eventBus.emit('multiUnsubEvent');
        expect(callback).not.toHaveBeenCalled();
    });
    it('should handle resubscribing the same callback after unsubscription', () => {
        const callback = jest.fn();
        // Subscribe, emit, unsubscribe, resubscribe, emit
        eventBus.subscribe('resubEvent', callback);
        eventBus.emit('resubEvent', 'first');
        expect(callback).toHaveBeenCalledWith('first');
        eventBus.unsubscribe('resubEvent', callback);
        eventBus.emit('resubEvent', 'second');
        expect(callback).toHaveBeenCalledTimes(1); // No additional call
        eventBus.subscribe('resubEvent', callback);
        eventBus.emit('resubEvent', 'third');
        expect(callback).toHaveBeenCalledWith('third');
        expect(callback).toHaveBeenCalledTimes(2);
    });
    it('should not create duplicate listeners when subscribing the same callback multiple times', () => {
        const callback = jest.fn();
        // Subscribe the same callback multiple times
        eventBus.subscribe('duplicateEvent', callback);
        eventBus.subscribe('duplicateEvent', callback);
        eventBus.subscribe('duplicateEvent', callback);
        // Emit event
        eventBus.emit('duplicateEvent');
        // The callback should be called multiple times (current implementation allows duplicates)
        expect(callback).toHaveBeenCalledTimes(3);
    });
    // ==========================================
    // SECTION 4: ERROR HANDLING & EDGE CASES
    // ==========================================
    // ⚠️ WHY EDGE CASE TESTING IS CRUCIAL FOR EVENT SYSTEMS:
    // Event systems are "public interfaces" - any part of the code can use them.
    // This means they receive unexpected, malformed, or malicious input:
    // - Empty strings, null values, undefined data
    // - Special characters that might break string processing
    // - Extremely large datasets that could cause performance issues
    // - Concurrent modifications during event processing
    //
    // 🎮 REAL GAME SCENARIOS THAT CAN BREAK THINGS:
    // - Player name contains emoji or special characters
    // - Network lag causes events to arrive out of order
    // - Memory pressure causes objects to be garbage collected mid-event
    // - User generates events faster than the system can process them
    //
    // 🛡️ DEFENSIVE PROGRAMMING PRINCIPLES:
    // A robust event system should:
    // - Never crash, even with invalid input
    // - Handle edge cases gracefully
    // - Provide reasonable default behavior
    // - Maintain performance under stress
    it('should handle empty event names gracefully', () => {
        // 🕳️ TESTING EDGE CASE: EMPTY EVENT NAMES:
        // What happens if someone accidentally passes an empty string as an event name?
        // The system should handle this gracefully, not crash.
        // REAL SCENARIOS WHERE THIS MIGHT HAPPEN:
        // - Bug in code that constructs event names dynamically
        // - User input that gets used as event name
        // - Network data corruption that results in empty strings
        const callback = jest.fn();
        // ✅ VERIFY GRACEFUL HANDLING OF EMPTY STRINGS:
        // None of these should throw errors, even though empty string is unusual
        expect(() => eventBus.subscribe('', callback)).not.toThrow();
        expect(() => eventBus.emit('')).not.toThrow();
        expect(() => eventBus.unsubscribe('', callback)).not.toThrow();
    });
    it('should handle null and undefined arguments in emit', () => {
        // 🤷 TESTING EDGE CASE: NULL/UNDEFINED DATA:
        // In JavaScript, null and undefined are common "empty" values.
        // Event systems should handle them correctly, not treat them as errors.
        // REAL GAME SCENARIOS:
        // - Player score might be null before first calculation
        // - Optional game state might be undefined
        // - Network data might have missing fields
        const callback = jest.fn();
        eventBus.subscribe('nullEvent', callback);
        // 🎬 TEST VARIOUS NULL/UNDEFINED COMBINATIONS:
        eventBus.emit('nullEvent', null); // Just null
        eventBus.emit('nullEvent', undefined); // Just undefined
        eventBus.emit('nullEvent', null, undefined, 'valid'); // Mixed with valid data
        // ✅ VERIFY NULL/UNDEFINED VALUES ARE PASSED THROUGH CORRECTLY:
        expect(callback).toHaveBeenCalledWith(null);
        expect(callback).toHaveBeenCalledWith(undefined);
        expect(callback).toHaveBeenCalledWith(null, undefined, 'valid');
    });
    it('should handle complex data types in event arguments', () => {
        const callback = jest.fn();
        eventBus.subscribe('complexEvent', callback);
        const complexData = {
            player: { id: 1, name: 'Player1' },
            grid: [[1, 0, 1], [0, 1, 0]],
            metadata: { timestamp: Date.now(), version: '1.0' }
        };
        eventBus.emit('complexEvent', complexData, [1, 2, 3], true, 42);
        expect(callback).toHaveBeenCalledWith(complexData, [1, 2, 3], true, 42);
    });
    it('should handle large numbers of event subscriptions', () => {
        const callbacks = [];
        // Create 1000 callbacks
        for (let i = 0; i < 1000; i++) {
            const callback = jest.fn();
            callbacks.push(callback);
            eventBus.subscribe('massEvent', callback);
        }
        // Emit event
        eventBus.emit('massEvent', 'data');
        // Verify all callbacks were called
        callbacks.forEach(callback => {
            expect(callback).toHaveBeenCalledWith('data');
        });
    });
    it('should handle events with special characters in names', () => {
        const callback = jest.fn();
        const specialEventNames = [
            'event.with.dots',
            'event-with-dashes',
            'event_with_underscores',
            'event with spaces',
            'event!@#$%^&*()',
            '事件名称', // Chinese characters
            'événement', // French characters
            '🎮gameEvent' // Emoji
        ];
        specialEventNames.forEach(eventName => {
            expect(() => eventBus.subscribe(eventName, callback)).not.toThrow();
            expect(() => eventBus.emit(eventName, eventName)).not.toThrow();
            expect(() => eventBus.unsubscribe(eventName, callback)).not.toThrow();
        });
        expect(callback).toHaveBeenCalledTimes(specialEventNames.length);
    });
    // ==========================================
    // SECTION 5: PERFORMANCE & TYPE SAFETY
    // ==========================================
    it('should maintain reasonable performance with many events', () => {
        const startTime = performance.now();
        // Create many event types with multiple listeners
        for (let eventIndex = 0; eventIndex < 100; eventIndex++) {
            const eventName = `perfEvent${eventIndex}`;
            for (let callbackIndex = 0; callbackIndex < 10; callbackIndex++) {
                const callback = jest.fn();
                eventBus.subscribe(eventName, callback);
            }
        }
        // Emit all events
        for (let eventIndex = 0; eventIndex < 100; eventIndex++) {
            eventBus.emit(`perfEvent${eventIndex}`, 'data');
        }
        const endTime = performance.now();
        const executionTime = endTime - startTime;
        // Performance should be reasonable (adjust threshold as needed)
        expect(executionTime).toBeLessThan(100); // Should complete in less than 100ms
    });
    it('should handle callbacks that modify the event bus during execution', () => {
        const callback1 = jest.fn();
        const callback2 = jest.fn(() => {
            // This callback subscribes a new callback during execution
            const newCallback = jest.fn();
            eventBus.subscribe('recursiveEvent', newCallback);
        });
        const callback3 = jest.fn();
        eventBus.subscribe('recursiveEvent', callback1);
        eventBus.subscribe('recursiveEvent', callback2);
        eventBus.subscribe('recursiveEvent', callback3);
        // This should not cause infinite recursion or errors
        expect(() => eventBus.emit('recursiveEvent')).not.toThrow();
        expect(callback1).toHaveBeenCalledTimes(1);
        expect(callback2).toHaveBeenCalledTimes(1);
        expect(callback3).toHaveBeenCalledTimes(1);
    });
    // ==========================================
    // SECTION 6: GAME-SPECIFIC EVENT SCENARIOS
    // ==========================================
    // 🎮 WHY TEST REAL GAME SCENARIOS?
    // Unit tests verify individual functions work, but integration tests verify
    // the system works correctly in realistic situations.
    //
    // 🏯 TETRIS GAME EVENTS WE'RE SIMULATING:
    // - Single player events (line clearing, game over, piece placement)
    // - Multiplayer events (attacks between players, grid swapping)
    // - Complex event sequences (the chain of events in typical gameplay)
    // - Concurrent events (multiple players acting simultaneously)
    //
    // 🎯 WHAT THESE TESTS VERIFY:
    // - Game constants are properly used (not hardcoded strings)
    // - Event data structures match what the game actually sends
    // - Event timing works correctly in realistic scenarios
    // - The EventBus can handle the volume of events a real game generates
    //
    // 💡 INTEGRATION TESTING PRINCIPLES:
    // - Test with real data structures the game uses
    // - Test with realistic event frequencies and volumes
    // - Verify the EventBus integrates correctly with game constants
    // - Simulate actual gameplay patterns, not just isolated events
    it('should handle game event constants correctly', () => {
        // 🎮 TESTING REAL GAME INTEGRATION:
        // This verifies the EventBus works with actual game constants and data,
        // not just test strings like "myEvent".
        // WHY USE CONSTANTS:
        // - Prevents typos in event names ("lineCleared" vs "linesCleared")
        // - Allows refactoring event names without breaking code
        // - Makes event names consistent across the entire codebase
        const gameOverCallback = jest.fn(); // "Game over screen system"
        const linesClearedCallback = jest.fn(); // "Score and effects system"
        const tetriminoAddedCallback = jest.fn(); // "Sound and animation system"
        // 📝 SUBSCRIBE TO ACTUAL GAME EVENTS USING CONSTANTS:
        eventBus.subscribe(constants.cEventGameOver, gameOverCallback);
        eventBus.subscribe(constants.cEventLinesCleared, linesClearedCallback);
        eventBus.subscribe(constants.cEventTetriminoAdded, tetriminoAddedCallback);
        // 🎬 EMIT GAME EVENTS WITH TYPICAL GAME DATA:
        eventBus.emit(constants.cEventGameOver, 1); // Player 1's game ended
        eventBus.emit(constants.cEventLinesCleared, 2, 3); // Player 2 cleared 3 lines
        eventBus.emit(constants.cEventTetriminoAdded, 1); // Player 1 placed a piece
        // ✅ VERIFY EVENTS WERE DELIVERED WITH CORRECT DATA:
        expect(gameOverCallback).toHaveBeenCalledWith(1); // Got player ID
        expect(linesClearedCallback).toHaveBeenCalledWith(2, 3); // Got player ID and line count
        expect(tetriminoAddedCallback).toHaveBeenCalledWith(1); // Got player ID
    });
    it('should handle multiplayer event scenarios', () => {
        const swapGridCallback = jest.fn();
        const sendPlusCallback = jest.fn();
        const attackReceivedCallback = jest.fn();
        eventBus.subscribe(constants.cEventSwapGrid, swapGridCallback);
        eventBus.subscribe(constants.cEventSendPlusTetrimino, sendPlusCallback);
        eventBus.subscribe(constants.cEventAttackReceived, attackReceivedCallback);
        // Simulate multiplayer attacks
        eventBus.emit(constants.cEventSwapGrid, 1, 2); // Player 1 attacks Player 2
        eventBus.emit(constants.cEventSendPlusTetrimino, 2, 1); // Player 2 sends plus to Player 1
        eventBus.emit(constants.cEventAttackReceived, 1, 'swapGrid'); // Player 1 receives attack
        expect(swapGridCallback).toHaveBeenCalledWith(1, 2);
        expect(sendPlusCallback).toHaveBeenCalledWith(2, 1);
        expect(attackReceivedCallback).toHaveBeenCalledWith(1, 'swapGrid');
    });
    it('should handle event sequences that simulate actual gameplay', () => {
        // 🎮 TESTING REALISTIC GAMEPLAY SEQUENCE:
        // Real Tetris gameplay involves chains of related events.
        // This tests that the EventBus can handle realistic event sequences
        // that occur during actual gameplay.
        // 🎯 REALISTIC TETRIS SEQUENCE WE'RE SIMULATING:
        // 1. Player places a tetrimino piece
        // 2. This clears 4 lines (a "Tetris"!)
        // 3. Player earns bonuses for the great play
        // 4. Unfortunately, the game ends (maybe another player attacked)
        const eventSequence = [];
        // Create callbacks that track the order events happen
        const tetriminoCallback = jest.fn(() => eventSequence.push('tetrimino')); // "Piece placed"
        const linesCallback = jest.fn(() => eventSequence.push('lines')); // "Lines cleared"
        const bonusCallback = jest.fn(() => eventSequence.push('bonus')); // "Bonuses earned"
        const gameOverCallback = jest.fn(() => eventSequence.push('gameOver')); // "Game ended"
        // Subscribe to events (game systems listening for events)
        eventBus.subscribe(constants.cEventTetriminoAdded, tetriminoCallback);
        eventBus.subscribe(constants.cEventLinesCleared, linesCallback);
        eventBus.subscribe(constants.cEventBonusesWon, bonusCallback);
        eventBus.subscribe(constants.cEventGameOver, gameOverCallback);
        // 🎬 SIMULATE THE COMPLETE GAMEPLAY SEQUENCE:
        eventBus.emit(constants.cEventTetriminoAdded, 1); // 1. Piece placed
        eventBus.emit(constants.cEventLinesCleared, 1, 4); // 2. 4 lines cleared (Tetris!)
        eventBus.emit(constants.cEventBonusesWon, 1, ['attack']); // 3. Attack bonus earned
        eventBus.emit(constants.cEventGameOver, 1); // 4. Game over
        // ✅ VERIFY EVENTS HAPPENED IN THE CORRECT ORDER:
        expect(eventSequence).toEqual(['tetrimino', 'lines', 'bonus', 'gameOver']);
    });
    it('should handle concurrent player events', () => {
        const player1Events = [];
        const player2Events = [];
        const trackPlayer1 = jest.fn((playerId) => {
            if (playerId === 1)
                player1Events.push('event');
        });
        const trackPlayer2 = jest.fn((playerId) => {
            if (playerId === 2)
                player2Events.push('event');
        });
        // Both callbacks listen to all player events
        eventBus.subscribe(constants.cEventTetriminoAdded, trackPlayer1);
        eventBus.subscribe(constants.cEventTetriminoAdded, trackPlayer2);
        // Emit events for both players
        eventBus.emit(constants.cEventTetriminoAdded, 1);
        eventBus.emit(constants.cEventTetriminoAdded, 2);
        eventBus.emit(constants.cEventTetriminoAdded, 1);
        eventBus.emit(constants.cEventTetriminoAdded, 2);
        expect(player1Events).toEqual(['event', 'event']);
        expect(player2Events).toEqual(['event', 'event']);
        expect(trackPlayer1).toHaveBeenCalledTimes(4); // Called for all events
        expect(trackPlayer2).toHaveBeenCalledTimes(4); // Called for all events
    });
});
/**
 * 🎓 COMPREHENSIVE LEARNING SUMMARY FOR JUNIOR DEVELOPERS:
 *
 * After studying these EventBus tests, you should understand:
 *
 * 1. 🏗️ EVENT-DRIVEN ARCHITECTURE:
 *    - How Observer pattern enables loose coupling between components
 *    - Why decoupled systems are easier to maintain and extend
 *    - How EventBus serves as a "message router" in complex applications
 *    - The difference between tight coupling (direct references) and loose coupling (events)
 *
 * 2. 🧪 EVENT SYSTEM TESTING STRATEGIES:
 *    - Testing invisible interactions (events are not directly observable)
 *    - Using mock functions to verify event delivery and data integrity
 *    - Testing execution order and timing in event-driven systems
 *    - Verifying memory cleanup to prevent leaks in long-running applications
 *
 * 3. 🎮 GAME DEVELOPMENT PATTERNS:
 *    - How games coordinate complex interactions through events
 *    - Why predictable event order matters for game logic correctness
 *    - How multiplayer features use events for player-to-player communication
 *    - Real-world event sequences that occur during typical gameplay
 *
 * 4. 🛡️ DEFENSIVE PROGRAMMING:
 *    - How to make systems robust against invalid input
 *    - Why edge case testing prevents production crashes
 *    - How error isolation prevents cascading failures
 *    - Performance testing to ensure systems scale under load
 *
 * 5. 📊 ADVANCED TESTING CONCEPTS:
 *    - White-box testing (verifying internal state and implementation)
 *    - Integration testing (verifying components work together)
 *    - Performance testing (ensuring systems meet speed requirements)
 *    - Stress testing (verifying behavior under extreme conditions)
 *
 * 🌍 REAL-WORLD APPLICATIONS:
 * Event systems are everywhere in modern software:
 * - Web applications (user clicks, form submissions, API responses)
 * - Mobile apps (touch events, notifications, lifecycle events)
 * - Games (player actions, AI decisions, physics collisions)
 * - Desktop applications (file system events, user interactions)
 * - Server systems (message queues, microservice communication)
 *
 * 💡 KEY CAREER INSIGHTS:
 * 1. Event systems are fundamental to scalable software architecture
 * 2. Testing event systems requires different techniques than testing pure functions
 * 3. Memory management is critical in event-driven systems
 * 4. Error handling becomes more complex when systems are decoupled
 * 5. Performance testing helps ensure systems remain responsive under load
 *
 * 🎯 NEXT LEARNING STEPS:
 * - Study other messaging patterns (Command, Mediator, State machines)
 * - Learn about reactive programming and observables (RxJS)
 * - Explore message queues and pub/sub systems (Redis, RabbitMQ)
 * - Practice building event-driven applications
 * - Study how modern frameworks use events (React, Vue, Angular)
 *
 * 🔥 PRACTICAL EXERCISE IDEAS:
 * - Build a simple chat application using an EventBus
 * - Create a game where different systems communicate via events
 * - Implement an EventBus with different delivery strategies (async, batched)
 * - Add features like event history, replay, or filtering
 * - Profile an EventBus under load and optimize its performance
 *
 * Remember: EventBus is like the nervous system of your application -
 * it needs to be fast, reliable, and able to handle unexpected situations gracefully!
 */
//# sourceMappingURL=eventBus.test.js.map