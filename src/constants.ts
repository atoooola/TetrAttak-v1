// ///////////////////////////////////////////////////////////////////
// Constant & parameters definition
// ///////////////////////////////////////////////////////////////////

//import p5 from "p5";
//import { TetriminoShapeID } from './tetrimino'; 

// Debug & log
export const cInputEventsDebug: boolean           = false;          // Debug Keyboard detection
export const cScoringDebug: boolean               = false;          // DebudFlag
export const cDebugSamePiece: boolean             = false;           // only use one piece (no random)
export const cDebugPieceID: string                = "I";
export const cDebugBotAttack: boolean             = true;           // activate keyboard to capture attack key
export const cDebugGridClass: boolean             = false;          // dump grid before/after removal position
export const cDumpGrid: boolean                   = false;           // dump in console grid content of each player

export const cLogError: boolean                   = true;           // Log error message
export const cLogWarning: boolean                 = true;           // Log warning message
export const cLogInformation: boolean             = true;           // Log warning message

// Log constants
export const cLogErrorText: string                = "ERRR";
export const cLogWarningText: string              = "WARN";
export const cLogInformationText: string          = "INFO";
export const cLogSeparator: string                = ";";

// Sizing
export const cQueueBatchSize: number              = 10;             // #Tetrino batch size for the queue
export const cNbNextTetriminoToDisplay: number    = 3;

// Game sizing
export const cNbRows: number                      = 20;             // Grid is 20 lines
export const cNbColumns: number                   = 10;             // Per 10 Columns
export const cDefaultPlayersNb: number            = 2;
export const cMaxPlayersNb: number                = 2;              // 3 player max

// Display control - Global
export const cWidth: number                       = 800;
export const cHeight: number                      = 580;
export const cMainGridsToDisplay: number          = 2;              // Number of large grids displayed on the screen
export const cGameMenuScreen: string              = "GameMenuScreen";
export const cGameBoardScreen: string             = "GameBoardScreen";
export let gActiveScreen: string                  = cGameMenuScreen;
export const cFrameRate: number                   = 60;

// Display control - Tetris game screen
export const cCellSize: number                    = 20;          // 20 pixels by default
export const cBonusDrawSizeFactor: number         = 0.9;         // Bonus is 90% of cellSize
export const cCellSizeSmall: number               = 7;
export const cGridYOffset: number                 = 75;          // Y offset for players grid
export const cTextSize: number                    = 20;          // Y offset for players grid
export const cGameOverTextSize: number            = 28;          // Y offset for players grid
export const cNextTetriminoGridXOffset: number    = 15;          // 15 pixels between grid and next tetriminos
export const cAttackColumnCellSizeFactor: number  = 1.5;         // Attack queue display is 1.5 a cell size
export const cNextTetriminoZoomFactor: number     = 0.75;
export const cWeightDarkeningFactor: number       = 0.6;         // Darken tetrimino in the grid by 40% for each weight unit above 1
export const cNextTetriminoHeight: number         = cCellSize * 2.5 * cNextTetriminoZoomFactor; // Plan two rows per tetrimino
export const cHoldTetriminoHeight: number         = cCellSize * 4.0 * cNextTetriminoZoomFactor; // Up to four rows for the bat when rotated vertically

// Gameplay
export const cActiveAttacksTimeToLive:number      = cFrameRate * 5;   // TimeToLeave between attack reception & ignition
export const cPointPerTetrimino:number            = 1;                // 10 points for each valid tetrimino placed
export const cPointPerLine:number                 = 10;               // 100 points for the first line


// Speed control
export const cRemovedLineDelay:number        = 200;              // Delay before removing the lines cleared in ms
export const cStartLevel:number              = 2;                // player starting level
export const cKeyRepeatThreshold:number      = 8;                // threesold for trigerring left-right key repeatition
export const cAccelerateDefaultSpeed:number  = 20;               // when pressing accelerate key, the default speed is level 10 (but can be more depending on active level)

// color
// export type ColorRgb = [number, number, number];
export const cColorRed:number[]              = [128, 0, 0, 0];   // red color
export const cWhiteColor:number[]            = [255, 255, 255];  // white color
export const cColorYellow:number[]           = [255, 255, 0];    // Yellow
export const cColorCyan:number[]             = [0, 255, 255];    // Cyan
export const cColorPurple:number[]           = [128, 0, 128];    // Purple
export const cColorGreen:number[]            = [0, 255, 0];      // Green
export const cColorBlue:number[]             = [0, 0, 255];      // Blue
export const cColorOrange:number[]           = [255, 165, 0];    // Orange
export const cColorMediumGrey:number[]       = [128, 128, 128];  // Medium Grey color
export const cColorHighLightedCell:number[]  = [240, 160, 160];  // Color for highlighting cells of completed line before they disappear
export const cColorDarkGrey:number[]         = [80, 80, 80];     // dark grey color for the tetrimino placed in the grid
export const cGreyBackground:number[]        = [200, 200, 200];

// Grid Cells values & color
export const cTetriminoDefaultColor:number[]  = cColorRed;        // default red for falling te
export const cTetriminoShadowColor:number[]   = [250, 200, 200];  // default light red color for falling te
export const cBonusQueueColor:number[]        = [200, 200, 200];
export const cDefaultBonusColor:number[]      = cColorMediumGrey;
export const cAttackQueueColor:number[]       = [200, 200, 200];
export const cHighLightedCell:string          = "H";              // Cells to be highlighted before removed
export const cEmptyPos:string                 = "0";              // cell grid not filled with a tetrimino
export const cStandardFilledCell:string       = "F";              // medium grey
export const cInfiniteTTL:number              = -1;               // infinite time to live
export const cDefaultCellWeight:number        = 1;                // each cell weight one per default
export const cDefaultCellTimeToLive:number    = cInfiniteTTL;
export const cDefaultCellEffect:string        = "null";

// player type
export const cLocalPlayer:string              = "local";
export const cLocalBotPlayer:string           = "localBot";
export const cBotPlayer:string                = "bot";
export const cNetworkPlayer:string            = "network";

// PlayerIDs
export const cQueueIDPlayers:number[]         = Array.from({ length: 8 }, (_, i) => i); // Setup Players IDs with numbers from 1 to 8

// Bot config
export const cRandomSelectOneOfBestMove:boolean = false; // when several moves have the same score, randomly select one

// holds player data and provides functions to update the score
export const cEventLinesCleared:string        = "cEventLinesCleared";
export const cEventTetriminoAdded:string      = "cEventTetriminoAdded";
export const cEventGameOver:string            = "cEventGameOver";
export const cEventHoldTetrimino:string       = "cEventHoldTetrimino";
export const cEventBonusesWon:string          = "cEventBonusesWon";
export const cEventAttackReceived:string      = "cEventAttackReceived";
export const cEventSwapGrid:string            = "cEventSwapGrid";
export const cEventSendPlusTetrimino:string   = "cEventSendPlusTetrimino";

// Attack target
export const cAttackOwn:string                = "own"; // send effect to own player
export const cAttackPreviousPlayer:string     = "AttackPrevious"; // send effect to player scoring before
export const cAttackNextPlayer:string         = "AttackNext"; // send effect to next player

// Bonus ID
export const cBonusAttack:string              = "A"; // Adds garbage lines 
export const cBonusSpecialBlocksClear:string  = "B"; // Special block clear
export const cBonusClearLine:string           = "C"; // clear one bottom line
export const cBonusGravity:string             = "G"; // fill all holes with the block above
export const cBonusNuke:string                = "N"; // Clears the entire playfield
export const cBonusSwap:string                = "S"; // Swap game fields
export const cBonusPlus:string                = "P"; // Swap "Hold" area with a "plus" tetrimino
export const cBonusError:string               = "X"; // Error bonus

// // Tetrimino ID
// export const cPlusTetrimino:TetriminoShapeID  = "P";
// export const cLTetriminoID:TetriminoShapeID   = "L";
// export const cITetriminoID:TetriminoShapeID   = "I";
// export const cZTetriminoID:TetriminoShapeID   = "Z";
// export const cJTetriminoID:TetriminoShapeID   = "J";
// export const cOTetriminoID:TetriminoShapeID   = "O";
// export const cTTetriminoID:TetriminoShapeID   = "T";
// export const cSTetriminoID:TetriminoShapeID   = "S";
// export const cNullID:TetriminoShapeID         = "-"; // Null TetriminoID


// Player 1 default keyboard setting
export type InputSettings = {
  left: number;
  right: number;
  rotateLeft: number;
  rotateRight: number;
  drop: number;
  accelerate: number;
  hold: number;
  attackLeft: number;
  attackOwn: number;
  attackRight: number;
}

export const cP1InputSettings: InputSettings = {
  left: 74, // Keycode for "j"
  right: 76, // Keycode for "l"
  rotateLeft: 75, // Keycode for "k"
  rotateRight: 73, // Keycode for "i"
  drop: 32, // space
  accelerate: 17, // CTRL
  hold: 72, //h
  attackLeft: 81, //q
  attackOwn: 83, //s
  attackRight: 68 //d
};

// Input settings for controller
export const cP1InputSettingsController: InputSettings = {
  left: 999, // GamePad axes left
  right: 999, // GamePad axes right
  rotateLeft: 0, // A button 
  rotateRight: 1, // B button
  drop: 6, // LT Button  
  accelerate: 999, // GamePad axes bottom
  hold: 72, // RB Button
  attackLeft: 14, // left cross left
  attackOwn: 12, // feft cross up
  attackRight: 15 // left cross right
};


// Player 2 default keyboard setting
export const cP2iInputSettings:InputSettings = {
  left: 97, // Keycode for numpad 1
  right: 99, // Keycode for numpad 3
  rotateLeft: 98, // Keycode for numpad 2
  rotateRight: 101, // Keycode for numpad 5
  drop: 40, // down arrow
  accelerate: 38, // up arrow
  hold: 39, // right arrow
  attackLeft: 103, //7 for numpad
  attackOwn: 104, //8
  attackRight: 105 //9
};
