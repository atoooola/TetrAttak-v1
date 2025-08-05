// __tests__/eventBus.test.ts
/**
 * Test cases:
 * 1. Should subscribe and emit events.
 * 2. Should unsubscribe from events.
 * 3. Should subscribe multiple callbacks to the same event.
 * 4. Should handle emitting an event with no subscribers.
 * 5. Should handle unsubscribing a callback that was not subscribed.
 * 6. Should subscribe and unsubscribe to multiple events.
 */
//import path from 'path';
//console.log('Resolved Path:', require.resolve('src/eventBus'));
import { EventBus } from '../src/eventBus.js';
describe('EventBus', () => {
    let eventBus;
    // Initialize a new instance of EventBus before each test case
    beforeEach(() => {
        eventBus = new EventBus();
    });
    it('should subscribe and emit events', () => {
        // Create a mock callback function to test event handling
        const callback = jest.fn();
        // Subscribe to an event with the callback
        eventBus.subscribe('myEvent', callback);
        // Emit the event with arguments
        eventBus.emit('myEvent', 'arg1', 'arg2');
        // Verify that the callback was called with the correct arguments
        expect(callback).toHaveBeenCalledWith('arg1', 'arg2');
    });
    it('should unsubscribe from events', () => {
        // Create mock callback functions to test unsubscribing
        const callback1 = jest.fn();
        const callback2 = jest.fn();
        // Subscribe to an event with multiple callbacks
        eventBus.subscribe('myEvent', callback1);
        eventBus.subscribe('myEvent', callback2);
        // Unsubscribe one of the callbacks
        eventBus.unsubscribe('myEvent', callback1);
        // Emit the event with arguments
        eventBus.emit('myEvent', 'arg1', 'arg2');
        // Verify that the unsubscribed callback was not called
        expect(callback1).not.toHaveBeenCalled();
        // Verify that the remaining callback was called with the correct arguments
        expect(callback2).toHaveBeenCalledWith('arg1', 'arg2');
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
});
//# sourceMappingURL=eventBus.test.js.map