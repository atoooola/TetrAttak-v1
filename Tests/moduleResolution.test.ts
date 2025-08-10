import { EventBus } from '@engine/eventBus';

describe('Module Resolution', () => {
  test('should resolve EventBus from src/eventBus', () => {
    expect(EventBus).toBeDefined();
  });
});
