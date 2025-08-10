/**
 * General utility functions for the Tetris game
 * These helpers can be used across all parts of the application
 */

export class GameHelpers {
  /**
   * Generates a random integer between min (inclusive) and max (exclusive)
   */
  static randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min)) + min;
  }

  /**
   * Clamps a value between min and max
   */
  static clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
  }

  /**
   * Delays execution for specified milliseconds
   */
  static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Deep clones an object
   */
  static deepClone<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj));
  }

  /**
   * Formats a number with leading zeros
   */
  static padNumber(num: number, digits: number): string {
    return num.toString().padStart(digits, '0');
  }
}

export class ArrayHelpers {
  /**
   * Shuffles an array in place using Fisher-Yates algorithm
   */
  static shuffle<T>(array: T[]): T[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  /**
   * Returns a random element from an array
   */
  static randomElement<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }
}

// More utility functions will be added as needed