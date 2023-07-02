// ///////////////////////////////////////////////////////////////////
// Constant & parameters definition
// ///////////////////////////////////////////////////////////////////

// Debug & log
const cInputEventsDebug         = false;        // Debug Keyboard detection
const cScoringDebug             = false;        // DebudFlag
const cDebugSamePiece           = false;         // only use one piece (no random)
const cDebugPieceID             = "P";          // 
const cDebugBotAttack           = true;         // activate keyboard to capture attack key
const cDebugGridClass           = false;         // activate keyboard to capture attack key

const cLogError                 = true;         // Log error message
const cLogWarning               = true;         // Log warning message
const cLogInformation           = true;         // Log warning message

// Log constants
const cLogErrorText             = "ERRR";
const cLogWarningText           = "WARN";
const cLogInformationText       = "INFO";
const cLogSeparator             = ";"; 


// Sizing 
const cQueueBatchSize             = 10;           // #Tetrino batch size for the queue
const cNbNextTetriminoToDisplay   = 3;

// Game sizing  
const cNbRows                     = 20;           // Grid is 20 lines
const cNbColumns                  = 10;           // Per 10 Columns
const cDefaultPlayersNb           = 2;
const cMaxPlayersNb               = 2;            // 3 player max

// Display control - Global
const cWidth                      = 800;
const cHeight                     = 550;
const cMainGridsToDisplay         = 2;            // Number of large grids displayed on the screen
const cGameMenuScreen             = "GameMenuScreen";
const cGameBoardScreen            = "GameBoardScreen";
let   gActiveScreen               = cGameMenuScreen;
const cFrameRate                  = 60;

// Display control - Tetris game screen
const cCellSize                   = 20;           // 20 pixels by default
const cBonusDrawSizeFactor        = 0.9;          // Bonus is 90% of cellSize
const cCellSizeSmall              = 7;
const cGridYOffset                = 75;           // Y offset for playes grid
const cTextSize                   = 20;           // Y offset for playes grid
const cGameOverTextSize           = 28;           // Y offset for playes grid
const cNextTetriminoGridXOffset   = 15;           // 15 pixels between grid and next tetriminos
const cAttackColumnCellSizeFactor = 1.5;          // Attack queue display is 1.5 a cell size
const cNextTetriminoZoomFactor    = 0.75; 
const cWeightDarkeningFactor      = 0.6;          // Darken tetrimino in the grid by 40% for each weight unit above 1
const cNextTetriminoHeight        = cCellSize * 2.5 * cNextTetriminoZoomFactor; // Plan two rows per tetrimino
const cHoldTetriminoHeight        = cCellSize * 4.0 * cNextTetriminoZoomFactor; // Up to fout rows for the bat when rotated vertically

// Gameplay
const cActiveAttacksTimeToLive   = cFrameRate * 5; // TimeToLeave between attack reception & ignition


// Speed control
const cRemovedLineDelay           = 200;          // Delay before removing the lines cleared in ms
const cStartLevel                 = 2;            // player starting level
const cKeyRepeatThreshold         = 8;            // threesold for trigerring left-right key repeatition
const cAccelerateDefaultSpeed     = 20;           // when presseing accelerate key, the default speed is level 10 (but can be more depending on active level)

// color
const cColorRed                   = [128,0,0];    // red color
const cWhiteColor                 = [255,255,255];// white color
const cColorYellow                = [255, 255, 0];// Yellow
const cColorCyan                  = [0, 255, 255];// Cyan
const cColorPurple                = [128, 0, 128];// Purple
const cColorGreen                 = [0, 255, 0];  // Green
const cColorBlue                  = [0, 0, 255];  // Blue
const cColorOrange                = [255, 165, 0];// Orange
const cColorMediumGrey            = [128,128,128];// Medium Grey color
const cColorHighLightedCell       = [240,160,160]; // Color for highlighing cells of completed line before they deaseper
const cColorDarkGrey              = 80;           // dark grey color for the tetrimino placed in the grid
const cGreyBackground             = 200;


// Grid Cells values & color
const cTetriminoDefaultColor      = cColorRed;    // default red for falling te
const cTetriminoShadowColor       = [250,200,200];// default light red color for falling te
const cBonusQueueColor            = [200,200,200];//  
const cAttackQueueColor           = [200,200,200];//  
const cHighLightedCell            = "H";          // Cells to be highlightd before removed
const cEmptyPos                   = 0;            // cell grid not filled with  a tetrimino
const cStandardFilledCell         = "F";          // medium grey
const cInfiniteTTL                = -1;           // infinite time to live
const cDefaultCellWeight          = 1;            // each cell weight one per default
const cDefaultCellTimeToLive      = cInfiniteTTL; //
const cDefaultCellEffect          = null;

// player type
const cLocalPlayer                = "local";
const cLocalBotPlayer             = "localBot";
const cBotPlayer                  = "bot";
const cNetworkPlayer              = "network";

// PlayerIDs
const cQueueIDPlayers = Array.from({ length: 8 }, (_, i) => i); //Setup Players IDs with numbers from 1 to 8

// Bot config
const cRandomSelectOneOfBestMove= false;          // when several move have the same score, randomly select one


// holds player data and provides functions to update the score
const cPointPerTetrimino          = 1;            // 10 points for each valid tetrimino placed
const cPointPerLine               = 10;           // 100 points for the first line
const cEventLinesCleared          = "cEventLinesCleared";
const cEventTetriminoAdded        = "cEventTetriminoAdded";
const cEventGameOver              = "cEventGameOver";
const cEventHoldTetrimino         = "cEventHoldTetrimino";
const cEventBonusesWon            = "cEventBonusesWon";
const cEventAttackReceived        = "cEventAttackReceived";
const cEventSwapGrid              = "cEventSwapGrid";
const cEventSendPlusTetrimino     = "cEventSendPlusTetrimino";

// Attack target
const cAttackOwn                  = "own";            // send effect to own player
const cAttackPreviousPlayer       = "AttackPrevious"; // send effect to player scoring before
const cAttackNextPlayer           = "AttackNext";     // send effect to next  player

// Bonus ID
const cBonusAttack                = "A";              // Add a line bonus 
const cBonusSpecialBlocksClear    = "B";              // Special block clear
const cBonusClearLine             = "C";              // clear bottom line
const cBonusGravity               = "G";              // fill all holes with the block above
const cBonusNuke                  = "N";              // Efface tous les blocs du terrain ciblé
const cBonusSwap                  = "S";              // Swap game fields
const cBonusPlus                  = "P";              // Swap Hold with plus tetrimino

// Tetrimino ID
const cPlusTetrimino              = "P";              //  
const cLTetriminoID               = "L";              //  
const cITetriminoID               = "I";              //  
const cZTetriminoID               = "Z";              //  
const cJTetriminoID               = "J";              //  
const cOTetriminoID               = "O";              //  
const cTTetriminoID               = "T";              //  
const cSTetriminoID               = "S";              //  

// Player 1 default keyboard setting
const cP1InputSettings = {
  left: 74, // Keycode for "j"
  right: 76, // Keycode for "l"
  rotateLeft: 75, // Keycode for "k"
  rotateRight: 73, // Keycode for "i"  
  drop: 32, // space
  accelerate: 17, // CTRL
  hold : 72, //h
  attackLeft : 81, //q
  attackOwn : 83, //s
  attackRight : 68 //d
};

// Player 2 default keyboard setting
const cP2iInputSettings = {
  left: 97, // Keycode for numpad 1
  right: 99, // Keycode for numpad 3
  rotateLeft: 98, // Keycode for numpad 2
  rotateRight: 101, // Keycode for numpad 5
  drop: 40,      // down arrow
  accelerate: 38, // up arrow
  hold : 39, // right arrow
  attackLeft : 103, //7 for numpad
  attackOwn : 104, //8
  attackRight : 105 //9
};