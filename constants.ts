// ///////////////////////////////////////////////////////////////////
// Constant & parameters definition
// ///////////////////////////////////////////////////////////////////

// Debug & log
export const cInputEventsDebug: boolean = false; // Debug Keyboard detection
export const cScoringDebug: boolean = false; // DebudFlag
export const cDebugSamePiece: boolean = false; // only use one piece (no random)
export const cDebugPieceID: string = "P";
export const cDebugBotAttack: boolean = true; // activate keyboard to capture attack key
export const cDebugGridClass: boolean = false; // activate keyboard to capture attack key

export const cLogError: boolean = true; // Log error message
export const cLogWarning: boolean = true; // Log warning message
export const cLogInformation: boolean = true; // Log warning message

// Log constants
export const cLogErrorText: string = "ERRR";
export const cLogWarningText: string = "WARN";
export const cLogInformationText: string = "INFO";
export const cLogSeparator: string = ";";

// Sizing
export const cQueueBatchSize: number = 10; // #Tetrino batch size for the queue
export const cNbNextTetriminoToDisplay: number = 3;

// Game sizing
export const cNbRows: number = 20; // Grid is 20 lines
export const cNbColumns: number = 10; // Per 10 Columns
export const cDefaultPlayersNb: number = 2;
export const cMaxPlayersNb: number = 2; // 3 player max

// Display control - Global
export const cWidth: number = 800;
export const cHeight: number = 550;
export const cMainGridsToDisplay: number = 2; // Number of large grids displayed on the screen
export const cGameMenuScreen: string = "GameMenuScreen";
export const cGameBoardScreen: string = "GameBoardScreen";
export let gActiveScreen: string = cGameMenuScreen;
export const cFrameRate: number = 60;

// Display control - Tetris game screen
export const cCellSize: number = 20; // 20 pixels by default
export const cBonusDrawSizeFactor: number = 0.9; // Bonus is 90% of cellSize
export const cCellSizeSmall: number = 7;
export const cGridYOffset: number = 75; // Y offset for players grid
export const cTextSize: number = 20; // Y offset for players grid
export const cGameOverTextSize: number = 28; // Y offset for players grid
export const cNextTetriminoGridXOffset: number = 15; // 15 pixels between grid and next tetriminos
export const cAttackColumnCellSizeFactor: number = 1.5; // Attack queue display is 1.5 a cell size
export const cNextTetriminoZoomFactor: number = 0.75;
export const cWeightDarkeningFactor: number = 0.6; // Darken tetrimino in the grid by 40% for each weight unit above 1
export const cNextTetriminoHeight: number = cCellSize * 2.5 * cNextTetriminoZoomFactor; // Plan two rows per tetrimino
export const cHoldTetriminoHeight: number = cCellSize * 4.0 * cNextTetriminoZoomFactor; // Up to four rows for the bat when rotated vertically

// Gameplay
export const cActiveAttacksTimeToLive = cFrameRate * 5; // TimeToLeave between attack reception & ignition

// Speed control
export const cRemovedLineDelay = 200; // Delay before removing the lines cleared in ms
export const cStartLevel = 2; // player starting level
export const cKeyRepeatThreshold = 8; // threesold for trigerring left-right key repeatition
export const cAccelerateDefaultSpeed = 20; // when pressing accelerate key, the default speed is level 10 (but can be more depending on active level)

// color
export const cColorRed = [128, 0, 0]; // red color
export const cWhiteColor = [255, 255, 255]; // white color
export const cColorYellow = [255, 255, 0]; // Yellow
export const cColorCyan = [0, 255, 255]; // Cyan
export const cColorPurple = [128, 0, 128]; // Purple
export const cColorGreen = [0, 255, 0]; // Green
export const cColorBlue = [0, 0, 255]; // Blue
export const cColorOrange = [255, 165, 0]; // Orange
export const cColorMediumGrey = [128, 128, 128]; // Medium Grey color
export const cColorHighLightedCell = [240, 160, 160]; // Color for highlighting cells of completed line before they disappear
export const cColorDarkGrey = 80; // dark grey color for the tetrimino placed in the grid
export const cGreyBackground = 200;

// Grid Cells values & color
export const cTetriminoDefaultColor = cColorRed;        // default red for falling te
export const cTetriminoShadowColor  = [250, 200, 200];  // default light red color for falling te
export const cBonusQueueColor       = [200, 200, 200];
export const cDefaultBonusColor     = cColorMediumGrey;
export const cAttackQueueColor      = [200, 200, 200];
export const cHighLightedCell       = "H";              // Cells to be highlighted before removed
export const cEmptyPos              = 0;                // cell grid not filled with a tetrimino
export const cStandardFilledCell    = "F";              // medium grey
export const cInfiniteTTL           = -1;               // infinite time to live
export const cDefaultCellWeight     = 1;                // each cell weight one per default
export const cDefaultCellTimeToLive = cInfiniteTTL;
export const cDefaultCellEffect     = null;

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
export const cPointPerTetrimino = 1; // 10 points for each valid tetrimino placed
export const cPointPerLine = 10; // 100 points for the first line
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
export const cBonusAttack = "A"; // Add a line bonus
export const cBonusSpecialBlocksClear = "B"; // Special block clear
export const cBonusClearLine = "C"; // clear bottom line
export const cBonusGravity = "G"; // fill all holes with the block above
export const cBonusNuke = "N"; // Efface tous les blocs du terrain ciblé
export const cBonusSwap = "S"; // Swap game fields
export const cBonusPlus = "P"; // Swap Hold with plus tetrimino

// Tetrimino ID
export const cPlusTetrimino = "P";
export const cLTetriminoID = "L";
export const cITetriminoID = "I";
export const cZTetriminoID = "Z";
export const cJTetriminoID = "J";
export const cOTetriminoID = "O";
export const cTTetriminoID = "T";
export const cSTetriminoID = "S";


// Player 1 default keyboard setting
export const cP1InputSettings: {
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
} = {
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

// Player 2 default keyboard setting
export const cP2iInputSettings: {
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
} = {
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
