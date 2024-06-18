// __tests__/eventBus.test.ts
//import path from 'path';
//console.log('Resolved Path:', require.resolve('src/eventBus'));
import { EventBus } from '../src/eventBus.js';
describe('EventBus', () => {
    let eventBus;
    beforeEach(() => {
        eventBus = new EventBus();
    });
    it('should subscribe and emit events', () => {
        // Create a mock callback function
        const callback = jest.fn();
        // Subscribe to an event
        eventBus.subscribe('myEvent', callback);
        // Emit the event with arguments
        eventBus.emit('myEvent', 'arg1', 'arg2');
        // Verify that the callback was called with the correct arguments
        expect(callback).toHaveBeenCalledWith('arg1', 'arg2');
    });
    it('should unsubscribe from events', () => {
        // Create mock callback functions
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
});
//# sourceMappingURL=eventBus.test.js.map