/**
 * General utility functions for the Tetris game
 * These helpers can be used across all parts of the application
 */
export class GameHelpers {
    /**
     * Generates a random integer between min (inclusive) and max (exclusive)
     */
    static randomInt(min, max) {
        return Math.floor(Math.random() * (max - min)) + min;
    }
    /**
     * Clamps a value between min and max
     */
    static clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }
    /**
     * Delays execution for specified milliseconds
     */
    static delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    /**
     * Deep clones an object
     */
    static deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }
    /**
     * Formats a number with leading zeros
     */
    static padNumber(num, digits) {
        return num.toString().padStart(digits, '0');
    }
}
export class ArrayHelpers {
    /**
     * Shuffles an array in place using Fisher-Yates algorithm
     */
    static shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
    /**
     * Returns a random element from an array
     */
    static randomElement(array) {
        return array[Math.floor(Math.random() * array.length)];
    }
}
// More utility functions will be added as needed
//# sourceMappingURL=helpers.js.map