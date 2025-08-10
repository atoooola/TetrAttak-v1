import { EventBus } from '../src/core/engine/eventBus.js';
describe('Module Resolution', () => {
    test('should resolve EventBus from src/eventBus', () => {
        expect(EventBus).toBeDefined();
    });
});
//# sourceMappingURL=moduleResolution.test.js.map