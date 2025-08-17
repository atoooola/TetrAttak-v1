import '@testing-library/jest-dom';
// Mock p5.js for tests
global.p5 = class MockP5 {
    constructor(sketch, element) {
        this.width = 400;
        this.height = 600;
        this.canvas = document.createElement('canvas');
        setTimeout(() => {
            if (sketch) {
                const mockInstance = {
                    setup: () => { },
                    draw: () => { },
                    keyPressed: () => { },
                    keyReleased: () => { },
                    createCanvas: (w, h) => {
                        this.width = w;
                        this.height = h;
                        return this.canvas;
                    },
                    background: () => { },
                    fill: () => { },
                    stroke: () => { },
                    rect: () => { },
                    text: () => { },
                    frameRate: () => 60,
                    remove: () => { }
                };
                if (typeof sketch === 'function') {
                    sketch(mockInstance);
                    if (mockInstance.setup)
                        mockInstance.setup();
                }
            }
        }, 0);
    }
    remove() { }
};
// Mock crypto for tests (used in Redux slices)
Object.defineProperty(global, 'crypto', {
    value: {
        randomUUID: () => 'test-uuid-' + Math.random().toString(36).substring(7)
    }
});
// Mock localStorage
Object.defineProperty(window, 'localStorage', {
    value: {
        getItem: jest.fn(() => null),
        setItem: jest.fn(() => null),
        removeItem: jest.fn(() => null),
        clear: jest.fn(() => null),
    },
    writable: true,
});
// Mock matchMedia for responsive tests
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
    })),
});
// Suppress console warnings in tests
const originalError = console.error;
beforeAll(() => {
    console.error = (...args) => {
        if (typeof args[0] === 'string' &&
            args[0].includes('Warning: ReactDOM.render is no longer supported')) {
            return;
        }
        originalError.call(console, ...args);
    };
});
afterAll(() => {
    console.error = originalError;
});
//# sourceMappingURL=setup.js.map