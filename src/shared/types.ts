/**
 * Shared TypeScript type definitions for the Tetris game
 * These types can be used across frontend, backend, and core modules
 */

// Re-export types that may be defined in other modules
// This will be expanded as we extract types from existing files

export interface GameConfig {
  maxPlayersNb: number;
  frameRate: number;
  cellSize: number;
  width: number;
  height: number;
}

export interface PlayerConfig {
  playerID: string;
  playerType: string;
  startLevel: number;
  cellSize: number;
}

export interface GameState {
  activeScreen: string;
  totalScore: number;
  playersCount: number;
}

// Input-related types
export interface InputSettings {
  left: number;
  right: number;
  down: number;
  rotateClockwise: number;
  rotateCounterClockwise: number;
  hold: number;
  drop: number;
  attackOwn: number;
  attackLeft: number;
  attackRight: number;
}

// Game events types
export type GameEventType = 
  | 'LINES_CLEARED'
  | 'TETRIMINO_ADDED' 
  | 'GAME_OVER'
  | 'HOLD_TETRIMINO'
  | 'ATTACK_RECEIVED'
  | 'SWAP_GRID'
  | 'BONUS_WON';

export interface GameEvent {
  type: GameEventType;
  playerID: number;
  data?: any;
}

// More types will be added as we extract them from existing files