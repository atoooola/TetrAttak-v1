import { EventBus } from 'src/eventBus';
describe('Module Resolution', () => {
    test('should resolve EventBus from src/eventBus', () => {
        expect(EventBus).toBeDefined();
    });
});
//# sourceMappingURL=moduleResolution.test.js.map