// Typescript configuration //////////////
// npm install p5                               // Install p5
// npm install -g typescript                    // Install TypeScript
// npm install typescript ts-node --save-dev    // Install dependencies: 
// npx tsc --init                               // Setup Typescript compiler options 
// npx tsc                                      // Compile .ts files and generate .js
// npx tsc --outDir compiledJs                  // Compile .ts files and generate .js in "compiledJS" folder


// Add documentation module JSDoc ?

// Feature List
// > (done) gameplay > same shape order for all players
// > (done) gameplay > manage events when line is done or tetrimino placed for updating score 
// > (done) gameplay > manage game over event
// > (done) gameplay > Enable variable number of players up to 10
// > (done) gameplay > send line to opponents when making two lines or more
// > (done) gameplay > Display next three shapes
// > (done) gameplay > Change levels and speed of fall
// >        gameplay > when a line is added with add(), add two holes instead of just one
// >        gameplay > when a line is completed only remove a cell if the weight is one and only make the above columns fall-down above remove cells
// >        Core > Event Handler, check player applicability at event handler level rather than in the functions called
// > (done) Core > Describes tetrimino not only as a shape but as objectwith color & dureté/weight attribute to tetrimino
// > (done) Core > Describes grill cells not only as a shape but as objectwith color & dureté/weight attribute to tetrimino
// > (done) Core > Split bonus in a specific Class
// > (done) Core > Remove grid reference from tetrimino object
// >        Core > New tetrimino appears from their last row now first row (one row at a time)
// >        Core > remove grid parameter from tetrimo creation. Need to pass grid width & heigth ?
// > (done) Rendering > Line(s) cleared blink a few moment on the screen before being removed
// >        Rendering > Add color to tetromino for each shape falling & in next preview
// >        Rendering > Adapt grid size to screen size with minimum size 
// > (done) Rendering > display color of grid cells taking into account density/weight
// > xxxxx  Rendering > display color of Tetrimino  taking into account density/weight
// > (done) Rendering > Display shadow of bottom position for active  tetrimino
// > (done) Rendering > Game over blinking on the screen screen
// >        Rendering > Place opponent grid depending on their ranking before or after the active player
// > (done) Rendering > Display Grid number / Player name
// > (done) Randering > Next tetriminos display taking into account tetrimino heigth
// > (done) Rendering > (bug) Display bug after Tetris and bonus generated. The grid color on bonus bar + text shift from 3/5 pix
//                      console.log all display parameters. Text size ? Text bold ?                
// > (done) Metrics > Improve text layout
// >        Metrics > nb lines played  
// > (done) Metrics > Display player score MVP (score & level)
// >        Metrics > time since beginning of play & pieces per second
// >        Metrics > Bonus for combo
// >        Matrics > Consider speed of fall in each tetrimino score -> Score higher when dropped
// >        Core >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> 
// >        Tetrimino > Add color & gravity attributes
// >        Grid > Add color attribute, Add display effect attribute
// > (done) UI&Setting >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> 
// >        UI&Setting > configure player profile
// > (done) UI&Setting > configure keys for each player (code conf, not menu)
// >        UI&Setting > Menu to select number of players
// >        UI&Setting > control menu to manage constants
// >        UI&Setting > Hall of fame with 10 best scores
//          BasicBot >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>  
//   (done) BasicBot > drop piece before score calculation, 
//   (done) BasicBot > avoid player score updatewhen simulating moves
//          BasicBot > random select best move if several moves have the same score
//   (done) BasicBot > decompose move execution considering move delay/speed
//   (done) BasicBot > implement gravity instead of lowest column
//   (done) BasicBot > implement malus if canyon and no bar in the next n pieces
//   (done) BasicBot > implement different weigthing after passing 66% of the hight
//   (done) BasicBot > bug / a line is scored even if there should not be...
//          BasicBot > go-down & shift left or right a piece to place it
//          BasicBot > reduce canyon malus by 4x2 units for each of the next bars 
//          BasicBot > simulate the use of the hold (or next if empty) tetrimino and select best of the two
//          BasicBot > acceleration speed account of current level
//          AdvancedBot considering n next moves
// >        Controls >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
// > (done) left&right > left & right control
// > (done) rotate&accelerate > rotate & accelerate controls
// > (done) hold&release > Implement hold feature with display on bottom right of the grid
// > (done) hold&release > bug. store shape instead of shapeID but shapeID is needed for display not shape
// > (done) hold&release > bug. hold keys keeps being down even when released
// > (done) hold&release > bug. hold keys keeps being down even when released
// > (done) hold&release > bug. released piece is added in the middle left or right border if larger than the current tetrimino (=> prevent releasing)
// > (done) drop     > drop tetrimino to the bottom of the grid
// > (done) drop     > bug. gameOver not detected as long as the drop key is pressed                     
// >        controller > support xBox360 controller
// >        pause > pause mode  for all players
// > (done) sendBonus > send bonus to the specified grid
// >        Multiplayer >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
// >        Multiplayer > Multiplayer back-end logic on node.js
// >        bonus mode >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
// > (done) bonus mode > generate bonus when making 2+ lines
// > (done) bonus mode > bug. addBonus() never address line 19  
// > (done) bonus mode > (bug) avoid endless loop when less bloc availables than needed
// > (done) bonus mode > capture Bonus in completed lines in a player fifo queue 
// > (done) bonus mode > display bonus pipe bellow the grid
// > (done) bonus mode > (bug) Bonus not won when four lines are made with bar
// > (done) bonus mode > (bug) Bonus list not properly displayed => add a method to display a bonus with its text
// > (done) bonus mode > Limit bonus Queue to grid width
// > (done) bonus mode > Display an alert when there is the event "Limit bonus Queue to grid width"
// > (done) bonus mode > send active bonus in queue to player N. receivedAttack queue (based on keyboard) 
// > (done) bonus mode > display the queue of attack on the left of the grid
// > (done) bones mode > after n seconds the next available attack becomes active and is removed from the queue
// >        bonus mode > when doing 2+ cEventLinesCleared, the next attack is neutralized
// >        bonus mode > when looking at previous & next players do not consider player whose game is over 
// > (done) bonus mode > A (Add Line) : Empile une ligne en bas du terrain du joueur ciblé. Cette ligne comporte deux trous (ou plus) placés aléatoirement.
// > (done) bonus mode > B (Special Blocks Clear) : Transforme les blocs spéciaux sur le terrain de la cible en blocs normaux. N'affecte pas les blocs de l'inventaire.
// > (done) bonus mode > C (Clear Line) : Supprime la ligne la plus basse du terrain de la cible.
// >        bonus mode > G (Block Gravity) : Fait tomber les blocs en porte-à-faux du terrain ciblé.
// > (done) bonus mode > + (plus shape) : send plus shape (8th shape) in hold or active tetrimino
// >        bonus mode > > (speed) : accelerate speed for 10 seconds
// > (done) bonus mode > N (Nuke Field) : Efface tous les blocs du terrain ciblé.
// >        bonus mode > O (Block Bomb) : Fait exploser les blocs O du terrain ciblé. Si le bloc O est au milieu d'autres blocs, il créera simplement un trou de 3x3. S'il est situé dans les lignes supérieures, certains blocs "voleront" plusieurs lignes au-dessus, isolés.
// >        bonus mode > Q (Block Quake) : Crée une sorte de tremblement de terre sur le terrain ciblé. Les différentes lignes sont décalées d'un ou plusieurs blocs.
// > (2222) bonus mode > R (Random Blocks Clear) : Supprime des blocs aléatoirement sur le terrain ciblé, laissant des trous à la place.
// > (done) bonus mode > S (Switch Fields) : Echange votre terrain avec celui de l'adversaire ciblé. Si l'un des deux terrains est trop haut (à moins de six lignes de la limite supérieure), les blocs correspondant seront supprimés avant l'échange...
// >        bonus mode > L (Left Gravity) : Même effet que Block Gravity, sauf que les pièces "tombent" sur le côté gauche du terrain au lieu de tomber sur le bas.
// >        bonus mode > P (Piece Change) : Change la pièce qui est en train de tomber sur le terrain de la cible en une autre pièce (choisie aléatoirement).
// >        bonus mode > Z (Zebra Field) : Supprime une colonne sur deux dans le terrain ciblé. Il ne reste après que des lignes.
// > (done) bonus mode > BUG - if not enough blocks are filled some/all addBonus are not added
// >        Workflow >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
// >        Documentation > Game documentation using JDoc ?
// ---------------------------------------------------------------------------------------
// > EPIC   hosting > Host game on Nodejs container on NAS
// > EPIC   workflow > Unit test automation for grid class
// > EPIC   typescript migration
// > EPIC   hosting > CI-CD & cloud migration
// > EPIC   observability with open
//
// ---------------------------------------------------------------------------------------

// Note pretty print : ctrl k + ctrl f or shift alt f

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

// ///////////////////////////////////////////////////////////////////
// Global variables
// ///////////////////////////////////////////////////////////////////

let gGame: Game[] = []; // Store all the game

// ///////////////////////////////////////////////////////////////////
// Game management
// ///////////////////////////////////////////////////////////////////

function setup(): void {
  // Setup canvas
  createCanvas(cWidth, cHeight);
  frameRate(cFrameRate);  
}

// ///////////////////////////////////////////////////////////////////
// Display management
// ///////////////////////////////////////////////////////////////////

function draw(): void {
  if (gActiveScreen == cGameMenuScreen) {
    drawMenuScreen();
  } else if (gActiveScreen == cGameBoardScreen) {
    drawGameScreen();
  }
}
  
function drawMenuScreen(): void {
  // Setup context
  push(); // Store default draw context
  background(220); // Flush screen

  // Title
  fill(0);
  textSize(cTextSize*1.6);    //32
  textAlign(CENTER, CENTER);
  // ASCII art title
  fill(0);
  textSize(cTextSize*.8);     //16
  textAlign(CENTER, TOP);
  textFont('Courier New');
  const asciiArt = `
    ______    ___ ______  ____     ____  ______   ____  __  _ 
   |      |  /  _]      ||    \\  /    ||      | /    ||  |/ ]
    |      | /  [_|      ||  D  ) |  o  ||      ||  o  ||  ' / 
    |_|  |_||    _]_|  |_||    /  |     ||_|  |_||     ||    \\ 
      |  |  |   [_  |  |  |    \\ |  _  |  |  |  |  _  ||     |
      |  |  |     | |  |  |  .  \\|  |  |  |  |  |  |  ||  .  |
      |__|  |_____| |__|  |__|\\_||__|__|  |__|  |__|__||__|\\_|'`;

  text(asciiArt, width / 2, height / 8);

  // Display the options
  // Start one player game option
  if (frameCount % cFrameRate < cFrameRate * .75) {
    fill(0);
    textSize(cTextSize);
    textAlign(CENTER, CENTER);
    text("Start one player Game", width / 2, height / 4 * 3);
  }

  // Start two local players game option
  if (frameCount % cFrameRate < cFrameRate * .75) {
    fill(0);
    textSize(cTextSize);
    textAlign(CENTER, CENTER);
    text("Start two local players Game", width / 2, height / 4 * 3 + cTextSize * 2 );
  }

  pop(); // restore default context

  // Check if any option is clicked
  if (
    mouseIsPressed &&
    mouseX >= width / 2 - 100 &&
    mouseX <= width / 2 + 100 &&
    mouseY >= (height / 4 * 3) - cTextSize &&
    mouseY <= (height / 4 * 3) + cTextSize * 3
  ) {
    // Create a game & switch to game mode
    const game: Game = new Game(cMaxPlayersNb, cMainGridsToDisplay);
    gGame.push(game);

    gActiveScreen = cGameBoardScreen;
    // There is always player 1
    game.addPlayer(cQueueIDPlayers[0], cLocalPlayer, cStartLevel, cCellSize, cP1InputSettings);

    if (mouseY <= height / 4 * 3) {
    } else {
      // Start a new two local players game
      // Set the number of local players to 2
      game.addPlayer(cQueueIDPlayers[1], cLocalPlayer, cStartLevel, cCellSize, cP2iInputSettings);
    }

    // Add bot players at the remaining seats
    for (let i = game.playerContexts.length; i < cMaxPlayersNb; i++) {
      let cellSize: number = cCellSizeSmall;
      let inputSettings: InputSettings | null = null;   // by default no keys for bots

      // Bot debug mode where we used player 2 keyboards to generate events
      if (cDebugBotAttack == true) {
        inputSettings = cP2iInputSettings;
      }

      // By default bots have small grids except for the 1st bot in two local player mode
      if (i < game.bigGridsToDisplay) {
        cellSize = cCellSize;
      }
      
      game.addPlayer(
        cQueueIDPlayers[game.activeNbOfPlayers],
        cLocalBotPlayer,
        cStartLevel,
        cellSize,
        inputSettings
      ); 
    }
  }
}


// Draw current frame and capture inputs
function drawGameScreen(): void {
  
  // Draw active game
  gGame[0].drawGameFrame();

  // handle input of every player with keyboard
  for (let i = 0; i < gGame[0].playerContexts.length; i++) {
    if (gGame[0].playerContexts[i].inputSettings !== null) {
      //gGame[0].playerContexts[i].handleInput(gGame[0].playerContexts[i]);
      handleInput(gGame[0].playerContexts[i]);
    }
  } 
}

// ///////////////////////////////////////////////////////////////////
// Input management
// ///////////////////////////////////////////////////////////////////

function mouseClicked(): void {
  // Handle mouse clicks based on the current game state
  if (gActiveScreen === cGameMenuScreen) {
    // Check if menu options are clicked
    if (mouseX >= width / 2 - 100 && mouseX <= width / 2 + 100 &&
        mouseY >= height / 2 - cTextSize && mouseY <= height / 2 + cTextSize) {
          gActiveScreen = cGameBoardScreen; // Switch to the game state
    }
  } else if (gActiveScreen === cGameBoardScreen) {
    // Handle game-specific mouse interactions
    // ...
    // ...
  }
}


// KeyReleased() and keyPressed need to be implemented to avoid porblem witk KeyIsDonw()
// If not implemented, it seems that the key events are not properly consumed and keys stays down even after being released
function keyReleased(): void {
  if (cInputEventsDebug) {
    console.log("KEY_RELEASED:", keyCode);
  }
}

function keyPressed(): void {
  const activeGame: Game = gGame[0];

  if (cInputEventsDebug) {
    console.log("KEY_PRESSED:", keyCode);
  }
  // Check if gGame is defined and contains at least one element
  if (typeof gGame !== 'undefined' && gGame.length > 0) {
    for (let i = 0; i < activeGame.playerContexts.length; i++) {
      const playerContext: PlayerContext = activeGame.playerContexts[i];
      let targetPlayerID: string;

      // Handle input of every player with keyboard
      if (playerContext.inputSettings !== null) {
        if (keyCode === playerContext.inputSettings.attackOwn) {     
          // send to own
          playerContext.sendAttack(playerContext.playerID, playerContext.playerID );
        } else if (keyCode === playerContext.inputSettings.attackLeft) {
          // Send to previous player
          const cNextPlayerID: string = activeGame.getNextPlayerIDByScore(playerContext.playerID);
          playerContext.sendAttack(cNextPlayerID, playerContext.playerID);
        } else if (keyCode === playerContext.inputSettings.attackRight) {
          // Send to previous player
          const cPreviousPlayerID: string = activeGame.getPreviousPlayerIDByScore(playerContext.playerID);
          playerContext.sendAttack(cPreviousPlayerID, playerContext.playerID);
        } else if (keyCode === playerContext.inputSettings.drop) {
          // managed drop as keypressed to avoid fast auto-repeat
          playerContext.tetrimino.drop(playerContext.grid);
        }  
      }
    }
  }
}


//keyIsDown() checks if a specific key down and support continuous input when moving Tetrimino left, right, or down.
function handleInput(pPlayerContext: PlayerContext): void {
  // Increment the move delay counters
  pPlayerContext.keyMoveDelay++;

  // Check if at least one key is down
  // avoid consuming the keyMoveDelay even if no key is pressed
  if (
    keyIsDown(pPlayerContext.inputSettings.left) ||
    keyIsDown(pPlayerContext.inputSettings.right) ||
    keyIsDown(pPlayerContext.inputSettings.rotateRight) ||
    keyIsDown(pPlayerContext.inputSettings.rotateLeft) ||
    //keyIsDown(pPlayerContext.inputSettings.drop) ||
    keyIsDown(pPlayerContext.inputSettings.accelerate) ||
    keyIsDown(pPlayerContext.inputSettings.hold) 
    //keyIsDown(pPlayerContext.inputSettings.leftAttack) ||
    //keyIsDown(pPlayerContext.inputSettings.ownAttack) ||
    //keyIsDown(pPlayerContext.inputSettings.rightAttack) 
  ) {
    // Handle inputs for the player
    if (pPlayerContext.keyMoveDelay >= cKeyRepeatThreshold) {
      pPlayerContext.keyMoveDelay = 0;      // init keyboard wait cycle

      if (keyIsDown(pPlayerContext.inputSettings.left)) {
        pPlayerContext.tetrimino.moveHorizontally(pPlayerContext.grid, -1);
      } else if (keyIsDown(pPlayerContext.inputSettings.right)) {
        pPlayerContext.tetrimino.moveHorizontally(pPlayerContext.grid, 1);
      } else if (keyIsDown(pPlayerContext.inputSettings.rotateRight)) {
        pPlayerContext.tetrimino.rotate(pPlayerContext.grid, 1);
      } else if (keyIsDown(pPlayerContext.inputSettings.rotateLeft)) {
        pPlayerContext.tetrimino.rotate(pPlayerContext.grid, 3);
      } else if (keyIsDown(pPlayerContext.inputSettings.accelerate)) {
        pPlayerContext.tetrimino.speed = Math.max(
          cAccelerateDefaultSpeed,
          pPlayerContext.gamelevel
        );
      } else if (keyIsDown(pPlayerContext.inputSettings.hold)) {
        pPlayerContext.holdTetrimino();
      } 
    }
  }

  if (pPlayerContext.keyMoveDelay >= cKeyRepeatThreshold) {
    // acceleration stop if the accelerate key is not maintained down
    pPlayerContext.tetrimino.speed = pPlayerContext.gamelevel;
  }
}
