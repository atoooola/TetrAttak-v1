/**
 * Data validation schemas for the Tetris game
 * This file will contain validation logic for game data, API requests, etc.
 */
export class GameValidation {
    /**
     * Validates player ID is within valid range
     */
    static isValidPlayerID(playerID) {
        return playerID >= 0 && playerID < 4; // Max 4 players
    }
    /**
     * Validates game level is within acceptable range
     */
    static isValidLevel(level) {
        return level >= 0 && level <= 20; // Max level 20
    }
    /**
     * Validates tetrimino position is within grid bounds
     */
    static isValidPosition(x, y, gridWidth, gridHeight) {
        return x >= 0 && x < gridWidth && y >= 0 && y < gridHeight;
    }
    /**
     * Validates input key code
     */
    static isValidKeyCode(keyCode) {
        return keyCode > 0 && keyCode <= 255;
    }
}
// More validation functions will be added as needed
//# sourceMappingURL=validation.js.map