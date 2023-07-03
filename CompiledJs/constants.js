"use strict";
// ///////////////////////////////////////////////////////////////////
// Constant & parameters definition
// ///////////////////////////////////////////////////////////////////
Object.defineProperty(exports, "__esModule", { value: true });
exports.cColorPurple = exports.cColorCyan = exports.cColorYellow = exports.cWhiteColor = exports.cColorRed = exports.cAccelerateDefaultSpeed = exports.cKeyRepeatThreshold = exports.cStartLevel = exports.cRemovedLineDelay = exports.cPointPerLine = exports.cPointPerTetrimino = exports.cActiveAttacksTimeToLive = exports.cHoldTetriminoHeight = exports.cNextTetriminoHeight = exports.cWeightDarkeningFactor = exports.cNextTetriminoZoomFactor = exports.cAttackColumnCellSizeFactor = exports.cNextTetriminoGridXOffset = exports.cGameOverTextSize = exports.cTextSize = exports.cGridYOffset = exports.cCellSizeSmall = exports.cBonusDrawSizeFactor = exports.cCellSize = exports.cFrameRate = exports.gActiveScreen = exports.cGameBoardScreen = exports.cGameMenuScreen = exports.cMainGridsToDisplay = exports.cHeight = exports.cWidth = exports.cMaxPlayersNb = exports.cDefaultPlayersNb = exports.cNbColumns = exports.cNbRows = exports.cNbNextTetriminoToDisplay = exports.cQueueBatchSize = exports.cLogSeparator = exports.cLogInformationText = exports.cLogWarningText = exports.cLogErrorText = exports.cLogInformation = exports.cLogWarning = exports.cLogError = exports.cDebugGridClass = exports.cDebugBotAttack = exports.cDebugPieceID = exports.cDebugSamePiece = exports.cScoringDebug = exports.cInputEventsDebug = void 0;
exports.cTTetriminoID = exports.cOTetriminoID = exports.cJTetriminoID = exports.cZTetriminoID = exports.cITetriminoID = exports.cLTetriminoID = exports.cPlusTetrimino = exports.cBonusPlus = exports.cBonusSwap = exports.cBonusNuke = exports.cBonusGravity = exports.cBonusClearLine = exports.cBonusSpecialBlocksClear = exports.cBonusAttack = exports.cAttackNextPlayer = exports.cAttackPreviousPlayer = exports.cAttackOwn = exports.cEventSendPlusTetrimino = exports.cEventSwapGrid = exports.cEventAttackReceived = exports.cEventBonusesWon = exports.cEventHoldTetrimino = exports.cEventGameOver = exports.cEventTetriminoAdded = exports.cEventLinesCleared = exports.cRandomSelectOneOfBestMove = exports.cQueueIDPlayers = exports.cNetworkPlayer = exports.cBotPlayer = exports.cLocalBotPlayer = exports.cLocalPlayer = exports.cDefaultCellEffect = exports.cDefaultCellTimeToLive = exports.cDefaultCellWeight = exports.cInfiniteTTL = exports.cStandardFilledCell = exports.cEmptyPos = exports.cHighLightedCell = exports.cAttackQueueColor = exports.cDefaultBonusColor = exports.cBonusQueueColor = exports.cTetriminoShadowColor = exports.cTetriminoDefaultColor = exports.cGreyBackground = exports.cColorDarkGrey = exports.cColorHighLightedCell = exports.cColorMediumGrey = exports.cColorOrange = exports.cColorBlue = exports.cColorGreen = void 0;
exports.cP2iInputSettings = exports.cP1InputSettings = exports.cSTetriminoID = void 0;
// Debug & log
exports.cInputEventsDebug = false; // Debug Keyboard detection
exports.cScoringDebug = false; // DebudFlag
exports.cDebugSamePiece = false; // only use one piece (no random)
exports.cDebugPieceID = "P";
exports.cDebugBotAttack = true; // activate keyboard to capture attack key
exports.cDebugGridClass = false; // activate keyboard to capture attack key
exports.cLogError = true; // Log error message
exports.cLogWarning = true; // Log warning message
exports.cLogInformation = true; // Log warning message
// Log constants
exports.cLogErrorText = "ERRR";
exports.cLogWarningText = "WARN";
exports.cLogInformationText = "INFO";
exports.cLogSeparator = ";";
// Sizing
exports.cQueueBatchSize = 10; // #Tetrino batch size for the queue
exports.cNbNextTetriminoToDisplay = 3;
// Game sizing
exports.cNbRows = 20; // Grid is 20 lines
exports.cNbColumns = 10; // Per 10 Columns
exports.cDefaultPlayersNb = 2;
exports.cMaxPlayersNb = 2; // 3 player max
// Display control - Global
exports.cWidth = 800;
exports.cHeight = 550;
exports.cMainGridsToDisplay = 2; // Number of large grids displayed on the screen
exports.cGameMenuScreen = "GameMenuScreen";
exports.cGameBoardScreen = "GameBoardScreen";
exports.gActiveScreen = exports.cGameMenuScreen;
exports.cFrameRate = 60;
// Display control - Tetris game screen
exports.cCellSize = 20; // 20 pixels by default
exports.cBonusDrawSizeFactor = 0.9; // Bonus is 90% of cellSize
exports.cCellSizeSmall = 7;
exports.cGridYOffset = 75; // Y offset for players grid
exports.cTextSize = 20; // Y offset for players grid
exports.cGameOverTextSize = 28; // Y offset for players grid
exports.cNextTetriminoGridXOffset = 15; // 15 pixels between grid and next tetriminos
exports.cAttackColumnCellSizeFactor = 1.5; // Attack queue display is 1.5 a cell size
exports.cNextTetriminoZoomFactor = 0.75;
exports.cWeightDarkeningFactor = 0.6; // Darken tetrimino in the grid by 40% for each weight unit above 1
exports.cNextTetriminoHeight = exports.cCellSize * 2.5 * exports.cNextTetriminoZoomFactor; // Plan two rows per tetrimino
exports.cHoldTetriminoHeight = exports.cCellSize * 4.0 * exports.cNextTetriminoZoomFactor; // Up to four rows for the bat when rotated vertically
// Gameplay
exports.cActiveAttacksTimeToLive = exports.cFrameRate * 5; // TimeToLeave between attack reception & ignition
exports.cPointPerTetrimino = 1; // 10 points for each valid tetrimino placed
exports.cPointPerLine = 10; // 100 points for the first line
// Speed control
exports.cRemovedLineDelay = 200; // Delay before removing the lines cleared in ms
exports.cStartLevel = 2; // player starting level
exports.cKeyRepeatThreshold = 8; // threesold for trigerring left-right key repeatition
exports.cAccelerateDefaultSpeed = 20; // when pressing accelerate key, the default speed is level 10 (but can be more depending on active level)
// color
exports.cColorRed = [128, 0, 0]; // red color
exports.cWhiteColor = [255, 255, 255]; // white color
exports.cColorYellow = [255, 255, 0]; // Yellow
exports.cColorCyan = [0, 255, 255]; // Cyan
exports.cColorPurple = [128, 0, 128]; // Purple
exports.cColorGreen = [0, 255, 0]; // Green
exports.cColorBlue = [0, 0, 255]; // Blue
exports.cColorOrange = [255, 165, 0]; // Orange
exports.cColorMediumGrey = [128, 128, 128]; // Medium Grey color
exports.cColorHighLightedCell = [240, 160, 160]; // Color for highlighting cells of completed line before they disappear
exports.cColorDarkGrey = [80, 80, 80]; // dark grey color for the tetrimino placed in the grid
exports.cGreyBackground = [200, 200, 200];
// Grid Cells values & color
exports.cTetriminoDefaultColor = exports.cColorRed; // default red for falling te
exports.cTetriminoShadowColor = [250, 200, 200]; // default light red color for falling te
exports.cBonusQueueColor = [200, 200, 200];
exports.cDefaultBonusColor = exports.cColorMediumGrey;
exports.cAttackQueueColor = [200, 200, 200];
exports.cHighLightedCell = "H"; // Cells to be highlighted before removed
exports.cEmptyPos = "0"; // cell grid not filled with a tetrimino
exports.cStandardFilledCell = "F"; // medium grey
exports.cInfiniteTTL = -1; // infinite time to live
exports.cDefaultCellWeight = 1; // each cell weight one per default
exports.cDefaultCellTimeToLive = exports.cInfiniteTTL;
exports.cDefaultCellEffect = null;
// player type
exports.cLocalPlayer = "local";
exports.cLocalBotPlayer = "localBot";
exports.cBotPlayer = "bot";
exports.cNetworkPlayer = "network";
// PlayerIDs
exports.cQueueIDPlayers = Array.from({ length: 8 }, function (_, i) { return i; }); // Setup Players IDs with numbers from 1 to 8
// Bot config
exports.cRandomSelectOneOfBestMove = false; // when several moves have the same score, randomly select one
// holds player data and provides functions to update the score
exports.cEventLinesCleared = "cEventLinesCleared";
exports.cEventTetriminoAdded = "cEventTetriminoAdded";
exports.cEventGameOver = "cEventGameOver";
exports.cEventHoldTetrimino = "cEventHoldTetrimino";
exports.cEventBonusesWon = "cEventBonusesWon";
exports.cEventAttackReceived = "cEventAttackReceived";
exports.cEventSwapGrid = "cEventSwapGrid";
exports.cEventSendPlusTetrimino = "cEventSendPlusTetrimino";
// Attack target
exports.cAttackOwn = "own"; // send effect to own player
exports.cAttackPreviousPlayer = "AttackPrevious"; // send effect to player scoring before
exports.cAttackNextPlayer = "AttackNext"; // send effect to next player
// Bonus ID
exports.cBonusAttack = "A"; // Add a line bonus
exports.cBonusSpecialBlocksClear = "B"; // Special block clear
exports.cBonusClearLine = "C"; // clear bottom line
exports.cBonusGravity = "G"; // fill all holes with the block above
exports.cBonusNuke = "N"; // Efface tous les blocs du terrain ciblé
exports.cBonusSwap = "S"; // Swap game fields
exports.cBonusPlus = "P"; // Swap Hold with plus tetrimino
// Tetrimino ID
exports.cPlusTetrimino = "P";
exports.cLTetriminoID = "L";
exports.cITetriminoID = "I";
exports.cZTetriminoID = "Z";
exports.cJTetriminoID = "J";
exports.cOTetriminoID = "O";
exports.cTTetriminoID = "T";
exports.cSTetriminoID = "S";
// Player 1 default keyboard setting
exports.cP1InputSettings = {
    left: 74,
    right: 76,
    rotateLeft: 75,
    rotateRight: 73,
    drop: 32,
    accelerate: 17,
    hold: 72,
    attackLeft: 81,
    attackOwn: 83,
    attackRight: 68 //d
};
// Player 2 default keyboard setting
exports.cP2iInputSettings = {
    left: 97,
    right: 99,
    rotateLeft: 98,
    rotateRight: 101,
    drop: 40,
    accelerate: 38,
    hold: 39,
    attackLeft: 103,
    attackOwn: 104,
    attackRight: 105 //9
};
