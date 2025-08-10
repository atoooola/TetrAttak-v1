// ///////////////////////////////////////////////////////////////////
// Constant & parameters definition
// ///////////////////////////////////////////////////////////////////
//import p5 from "p5";
//import { TetriminoShapeID } from './tetrimino.js'; 
// Debug & log
export const cInputEventsDebug = false; // Debug Keyboard detection
export const cScoringDebug = false; // DebudFlag
export const cDebugSamePiece = false; // only use one piece (no random)
export const cDebugPieceID = "I";
export const cDebugBotAttack = true; // activate keyboard to capture attack key
export const cDebugGridClass = false; // dump grid before/after removal position
export const cDumpGrid = false; // dump in console grid content of each player
export const cLogError = true; // Log error message
export const cLogWarning = true; // Log warning message
export const cLogInformation = true; // Log warning message
// Log constants
export const cLogErrorText = "ERRR";
export const cLogWarningText = "WARN";
export const cLogInformationText = "INFO";
export const cLogSeparator = ";";
// Sizing
export const cQueueBatchSize = 10; // #Tetrino batch size for the queue
export const cNbNextTetriminoToDisplay = 3;
// Game sizing
export const cNbRows = 20; // Grid is 20 lines
export const cNbColumns = 10; // Per 10 Columns
export const cDefaultPlayersNb = 2;
export const cMaxPlayersNb = 2; // 3 player max
// Display control - Global
export const cWidth = 800;
export const cHeight = 580;
export const cMainGridsToDisplay = 2; // Number of large grids displayed on the screen
export const cGameMenuScreen = "GameMenuScreen";
export const cGameBoardScreen = "GameBoardScreen";
export let gActiveScreen = cGameMenuScreen;
export const cFrameRate = 60;
// Display control - Tetris game screen
export const cCellSize = 20; // 20 pixels by default
export const cBonusDrawSizeFactor = 0.9; // Bonus is 90% of cellSize
export const cCellSizeSmall = 7;
export const cGridYOffset = 75; // Y offset for players grid
export const cTextSize = 20; // Y offset for players grid
export const cGameOverTextSize = 28; // Y offset for players grid
export const cNextTetriminoGridXOffset = 15; // 15 pixels between grid and next tetriminos
export const cAttackColumnCellSizeFactor = 1.5; // Attack queue display is 1.5 a cell size
export const cNextTetriminoZoomFactor = 0.75;
export const cWeightDarkeningFactor = 0.6; // Darken tetrimino in the grid by 40% for each weight unit above 1
export const cNextTetriminoHeight = cCellSize * 2.5 * cNextTetriminoZoomFactor; // Plan two rows per tetrimino
export const cHoldTetriminoHeight = cCellSize * 4.0 * cNextTetriminoZoomFactor; // Up to four rows for the bat when rotated vertically
// Gameplay
export const cActiveAttacksTimeToLive = cFrameRate * 5; // TimeToLeave between attack reception & ignition
export const cPointPerTetrimino = 1; // 10 points for each valid tetrimino placed
export const cPointPerLine = 10; // 100 points for the first line
// Speed control
export const cRemovedLineDelay = 200; // Delay before removing the lines cleared in ms
export const cStartLevel = 2; // player starting level
export const cKeyRepeatThreshold = 8; // threesold for trigerring left-right key repeatition
export const cAccelerateDefaultSpeed = 20; // when pressing accelerate key, the default speed is level 10 (but can be more depending on active level)
// color
// export type ColorRgb = [number, number, number];
export const cColorRed = [128, 0, 0, 0]; // red color
export const cWhiteColor = [255, 255, 255]; // white color
export const cColorYellow = [255, 255, 0]; // Yellow
export const cColorCyan = [0, 255, 255]; // Cyan
export const cColorPurple = [128, 0, 128]; // Purple
export const cColorGreen = [0, 255, 0]; // Green
export const cColorBlue = [0, 0, 255]; // Blue
export const cColorOrange = [255, 165, 0]; // Orange
export const cColorMediumGrey = [128, 128, 128]; // Medium Grey color
export const cColorHighLightedCell = [240, 160, 160]; // Color for highlighting cells of completed line before they disappear
export const cColorDarkGrey = [80, 80, 80]; // dark grey color for the tetrimino placed in the grid
export const cGreyBackground = [200, 200, 200];
// Grid Cells values & color
export const cTetriminoDefaultColor = cColorRed; // default red for falling te
export const cTetriminoShadowColor = [250, 200, 200]; // default light red color for falling te
export const cBonusQueueColor = [200, 200, 200];
export const cDefaultBonusColor = cColorMediumGrey;
export const cAttackQueueColor = [200, 200, 200];
export const cHighLightedCell = "H"; // Cells to be highlighted before removed
export const cEmptyPos = "0"; // cell grid not filled with a tetrimino
export const cStandardFilledCell = "F"; // medium grey
export const cInfiniteTTL = -1; // infinite time to live
export const cDefaultCellWeight = 1; // each cell weight one per default
export const cDefaultCellTimeToLive = cInfiniteTTL;
export const cDefaultCellEffect = "null";
// player type
export const cLocalPlayer = "local";
export const cLocalBotPlayer = "localBot";
export const cBotPlayer = "bot";
export const cNetworkPlayer = "network";
// PlayerIDs
export const cQueueIDPlayers = Array.from({ length: 8 }, (_, i) => i); // Setup Players IDs with numbers from 1 to 8
// Bot config
export const cRandomSelectOneOfBestMove = false; // when several moves have the same score, randomly select one
// holds player data and provides functions to update the score
export const cEventLinesCleared = "cEventLinesCleared";
export const cEventTetriminoAdded = "cEventTetriminoAdded";
export const cEventGameOver = "cEventGameOver";
export const cEventHoldTetrimino = "cEventHoldTetrimino";
export const cEventBonusesWon = "cEventBonusesWon";
export const cEventAttackReceived = "cEventAttackReceived";
export const cEventSwapGrid = "cEventSwapGrid";
export const cEventSendPlusTetrimino = "cEventSendPlusTetrimino";
// Attack target
export const cAttackOwn = "own"; // send effect to own player
export const cAttackPreviousPlayer = "AttackPrevious"; // send effect to player scoring before
export const cAttackNextPlayer = "AttackNext"; // send effect to next player
// Bonus ID
export const cBonusAttack = "A"; // Adds garbage lines 
export const cBonusSpecialBlocksClear = "B"; // Special block clear
export const cBonusClearLine = "C"; // clear one bottom line
export const cBonusGravity = "G"; // fill all holes with the block above
export const cBonusNuke = "N"; // Clears the entire playfield
export const cBonusSwap = "S"; // Swap game fields
export const cBonusPlus = "P"; // Swap "Hold" area with a "plus" tetrimino
export const cBonusError = "X"; // Error bonus
export const cP1InputSettings = {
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
export const cP1InputSettingsController = {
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
export const cP2iInputSettings = {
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
//# sourceMappingURL=constants.js.map