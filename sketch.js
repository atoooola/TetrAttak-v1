// Feature List
// > (done) Detect end of game
// > (done) same shape order for all players
// > (done) manage events when line is done or tetrimino placed for updating score 
// > (done) manage game over event
// > (done) Enable variable number of players up to 10
// > (done) send line to opponents
// > (done) Display next three shapes
// > (done) Game over blinking on the screen screen
// > (done) Rendering > Line(s) cleared blink a few moment on the screen before being removed
// > (done) Metrics > Improve text layout
// >        Metrics > nb lines played  
// >        Metrics > pieces per second
// > (done) Metrics > Display player score MVP (score & level)
// > (done) Change levels and speed of fall
// > (done) configure keys for each player (code conf, not menu)
//          BasicBot >  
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
//          BasicBot > acceleration speed account of current level
//          AdvancedBot considering n next moves
// >        gameplay > hold & release one piece
// >                 > bug. store shape instead of shapeID but shapeID is needed for display not shape


// > (done) bug gameOver not detected as long as the drop key is pressed                     
// > Add color to tetromino for each shape falling & in next preview

// > Adapt grid size to screen size with minimum size 
// > Display bottom shadow of falling tetrimino
// > Display number of tetrimino placed
// > Display time from beginning & piece per second stats
// > Bonus for combo
// > Menu to select number of players
// > control menu to manage constants
// > Consider speed of fall in each tetrimino score -> Score higher when dropped
// > Event Handler, check player applicability at event handler level rather than in the functions called
// > pause  
// > Hall of fame with 10 best scores
// > Host game on http server
// > Host game on container on NAS
// > Lan multiplayer mode
// > Unit test automation for grid class
// > Place opponent grid depending on their ranking before or after the active player
// > Computer bot
// > A (Add Line) : Empile une ligne en bas du terrain du joueur ciblé. Cette ligne comporte deux trous (ou plus) placés aléatoirement.
// > B (Special Blocks Clear) : Transforme les blocs spéciaux sur le terrain de la cible en blocs normaux. N'affecte pas les blocs de l'inventaire.
// > C (Clear Line) : Supprime la ligne la plus basse du terrain de la cible.
// > G (Block Gravity) : Fait tomber les blocs en porte-à-faux du terrain ciblé.
// > N (Nuke Field) : Efface tous les blocs du terrain ciblé.
// > O (Block Bomb) : Fait exploser les blocs O du terrain ciblé. Si le bloc O est au milieu d'autres blocs, il créera simplement un trou de 3x3. S'il est situé dans les lignes supérieures, certains blocs "voleront" plusieurs lignes au-dessus, isolés.
// > Q (Block Quake) : Crée une sorte de tremblement de terre sur le terrain ciblé. Les différentes lignes sont décalées d'un ou plusieurs blocs.
// > R (Random Blocks Clear) : Supprime des blocs aléatoirement sur le terrain ciblé, laissant des trous à la place.
// > S (Switch Fields) : Echange votre terrain avec celui de l'adversaire ciblé. Si l'un des deux terrains est trop haut (à moins de six lignes de la limite supérieure), les blocs correspondant seront supprimés avant l'échange...
// > L (Left Gravity) : Même effet que Block Gravity, sauf que les pièces "tombent" sur le côté gauche du terrain au lieu de tomber sur le bas.
// > P (Piece Change) : Change la pièce qui est en train de tomber sur le terrain de la cible en une autre pièce (choisie aléatoirement).
// > Z (Zebra Field) : Supprime une colonne sur deux dans le terrain ciblé. Il ne reste après que des lignes.

// Note pretty print : ctrl k + ctrl f or shift alt f


// Debug
const cScoringDebug             = false;     // DebudFlag
const cScoringDebugSamePiece    = false;     // only use one piece (no random)
const cScoringDebugPieceNum     = 5;        // L

// Sizing 
const cQueueBatchSize           = 10;       // #Tetrino batch size for the queue
const cNbTetriminoShapes        = 7;        // #of different tetrimino shaped
const cQueueIDPlayers           = Array.from({ length: 8 }, (_, i) => i); //Setup Players IDs with numbers from 1 to 8
const cNbNextTetriminoToDisplay = 3;

// Game sizing  
const cNbRows                   = 20;       // Grid is 20 lines
const cNbColumns                = 10;       // Per 10 Columns

// Display control
const cWidth                    = 800;
const cHeight                   = 500;
const cCellSize                 = 20;       // 20 pixels by default
const cCellSizeSmall            = 7;
const cGridYOffset              = 75;       // Y offset for playes grid
const cTextSize                 = 20;       // Y offset for playes grid
const cGameOverTextSize         = 28;       // Y offset for playes grid
const cNextTetriminoGridXOffset = 15;       // 15 pixels between grid and next tetriminos
const cNextTetriminoZoomFactor  = 0.75; 

// Speed control
const cRemovedLineDelay         = 200;      // Delay before removing the lines cleared in ms
const cFrameRate                = 60;
const cStartLevel               = 2;        // player starting level
const cKeyRepeatThreshold       = 8;        // threesold for trigerring left-right key repeatition
const cAccelerateDefaultSpeed   = 20;       // when presseing accelerate key, the default speed is level 10 (but can be more depending on active level)

// Grid Cells values
const cHighLightedCell          = 20;       // Cells to be highlightd before removed
const cEmptyPos                 = 0;        // cell grid not filled with  a tetrimino
const cColorDarkGrey            = 80;       // dark grey color for the tetrimino placed in the grid
const cWhiteColor               = 255;      // white color
const cMediumGrey               = 128;      // Medium Grey color

// Player accounts
const cDefaultPlayersNb         = 2;
let gPlayerContexts             = [];       // Store reference for each player context objetc
let gActiveNbOfPlayers          = cDefaultPlayersNb;        // Nb of active players
let gLocalPlayers               = 2;        // #Local players with wide grid

// player type
const cLocalPlayer              = "local";
const cLocalBotPlayer           = "localBot";
const cBotPlayer                = "bot";
const cNetworkPlayer            = "network";


// holds player data and provides functions to update the score
const cPointPerTetrimino        = 1;        // 10 points for each valid tetrimino placed
const cPointPerLine             = 10;       // 100 points for the first line
const cEventLinesCleared        = "cEventLinesCleared";
const cEventTetriminoAdded      = "cEventTetriminoAdded";
const cEventGameOver            = "cEventGameOver";
const cEventHoldTetrimino       = "cEventHoldTetrimino";

// Player 1 default keyboard setting
const cP1InputSettings = {
  left: 74, // Keycode for "j"
  right: 76, // Keycode for "l"
  rotateLeft: 75, // Keycode for "k"
  rotateRight: 73, // Keycode for "i"  
  drop: 32, // space
  accelerate: 17, // CTRL
  hold : 72 //h
};

// Player 2 default keyboard setting
const cP2iInputSettings = {
  left: 97, // Keycode for numpad 1
  right: 99, // Keycode for numpad 3
  rotateLeft: 98, // Keycode for numpad 2
  rotateRight: 101, // Keycode for numpad 5
  drop: 40,      // down arrow
  accelerate: 38, // up arrow
  hold : 39 // right arrow
};

function setup() {
  // Setup canvas
  createCanvas(cWidth, cHeight);
  frameRate(cFrameRate);
  let playerType = cLocalPlayer; // local player by default
  let inputSettings = cP1InputSettings; // Defauylt input setting for local players

  gActiveNbOfPlayers = cDefaultPlayersNb; // -------------> Should be dynamic later

  // Create a TetriminoQueue with a batch size of 10
  const cTetriminoQueue = new TetriminoQueue(
    cQueueBatchSize,
    cNbTetriminoShapes,
    gActiveNbOfPlayers
  );
  const cEventBus = new EventBus();

  // Setup players' grids, tetriminos, and contexts
  for (let i = 0; i < gActiveNbOfPlayers; i++) {
    let cellsize;
    if (i == 0) {
      cellSize = cCellSize;
      inputSettings = cP1InputSettings;
      playerType = cLocalPlayer;
    } else if (i == 1) {
      cellSize = cCellSize;
      inputSettings = cP2iInputSettings;
      playerType = cLocalBotPlayer;
//      playerType = cLocalPlayer;    

    } else {
      cellSize = cCellSizeSmall;
      playerType = cBotPlayer;
      inputSettings = null; // no input settings
    }
    const playerContext = new Player(
      cQueueIDPlayers[i],
      playerType,
      cTetriminoQueue,
      cEventBus,
      cStartLevel,
      cellSize,
      inputSettings
    );
    gPlayerContexts.push(playerContext);
  }
}

function draw() {
  background(220);

  // Update and display the game for each player
  xOffset = 0;
  yOffset = cGridYOffset;
  for (let i = 0; i < gPlayerContexts.length; i++) {
    pPlayerContext = gPlayerContexts[i];

    // Update player position
    if (!pPlayerContext.gameOver) {
      pPlayerContext.tetrimino.updatePosition(cFrameRate);
    }

    // Refresh grid
    pPlayerContext.grid.removeCompletedLinesAndDisplayBlink();
    pPlayerContext.grid.display(xOffset, yOffset, pPlayerContext.cellSize);
    pPlayerContext.tetrimino.display(xOffset, yOffset, pPlayerContext.cellSize);

    // Display context
    if (
      pPlayerContext.playerType == cLocalPlayer ||
      pPlayerContext.playerType == cLocalBotPlayer
    ) {
      pPlayerContext.displayScore(xOffset, yOffset, cTextSize);
      pPlayerContext.displayNextTetriminos(
        xOffset,
        yOffset,
        cNbNextTetriminoToDisplay,
        cTextSize
      );
      pPlayerContext.displayHoldTetrimino(
        xOffset,
        yOffset,
        cTextSize
      );

    }

    // Determine next move
    if (!pPlayerContext.gameOver) {
      if (pPlayerContext.playerType == cLocalPlayer) {
        handleInput(pPlayerContext);
      } else if (
        pPlayerContext.playerType == cLocalBotPlayer ||
        pPlayerContext.playerType == cBotPlayer
      ) {
        pPlayerContext.bot.makeMove();
      }
    }

    // Update display Offset
    if (
      pPlayerContext.playerType == cLocalPlayer ||
      pPlayerContext.playerType == cLocalBotPlayer
    ) {
      xOffset += 300;
    } else {
      xOffset += 100;
    }
  }
}


function keyReleased() {
  console.log("keyReleased",keyCode);
  if (keyCode === pPlayerContext.inputSettings.hold) {
    isHoldKeyReleased = true;
    // Your other key release handling code here
  }
}

function keyPressed() {
  console.log("keyPressed",keyCode);
  if (keyCode === pPlayerContext.inputSettings.hold) {
    isHoldKeyReleased = false;
    // Your other key press handling code here
  }
}


//keyIsDown() checks if a specific key down and support continuous input when moving Tetrimino left, right, or down.
function handleInput(pPlayerContext) {
  // Increment the move delay counters
  pPlayerContext.keyMoveDelay++;

  // Check if at least one key is down
  // avoid consuming the keyMoveDelay even if no key is pressed
  if (
    keyIsDown(pPlayerContext.inputSettings.left) ||
    keyIsDown(pPlayerContext.inputSettings.right) ||
    keyIsDown(pPlayerContext.inputSettings.rotateRight) ||
    keyIsDown(pPlayerContext.inputSettings.rotateLeft) ||
    keyIsDown(pPlayerContext.inputSettings.drop) ||
    keyIsDown(pPlayerContext.inputSettings.accelerate) ||
    keyIsDown(pPlayerContext.inputSettings.hold) 
  ) {
    
    //console.log ("h",keyIsDown(pPlayerContext.inputSettings.hold), pPlayerContext.keyMoveDelay);

    
    // Handle inputs for the player
    if (pPlayerContext.keyMoveDelay >= cKeyRepeatThreshold) {
      pPlayerContext.keyMoveDelay = 0;
      console.log ("h2",keyIsDown(pPlayerContext.inputSettings.hold), pPlayerContext.keyMoveDelay);
      //console.log ("j",keyIsDown(pPlayerContext.inputSettings.left));

      if (keyIsDown(pPlayerContext.inputSettings.left)) {
        pPlayerContext.tetrimino.moveHorizontally(-1);
      } else if (keyIsDown(pPlayerContext.inputSettings.right)) {
        pPlayerContext.tetrimino.moveHorizontally(1);
      } else if (keyIsDown(pPlayerContext.inputSettings.rotateRight)) {
        pPlayerContext.tetrimino.rotate(1);
      } else if (keyIsDown(pPlayerContext.inputSettings.rotateLeft)) {
        pPlayerContext.tetrimino.rotate(3);
      } else if (keyIsDown(pPlayerContext.inputSettings.drop)) {
        pPlayerContext.tetrimino.drop();
      } else if (keyIsDown(pPlayerContext.inputSettings.accelerate)) {
        pPlayerContext.tetrimino.speed = Math.max(
          cAccelerateDefaultSpeed,
          pPlayerContext.gamelevel
        );
//      } else if (keyIsDown(pPlayerContext.inputSettings.hold) && pPlayerContext.tetrimino.canHoldTetrimino) {
      } else if (keyIsDown(pPlayerContext.inputSettings.hold)) {
        pPlayerContext.holdTetrimino();
//        pPlayerContext.tetrimino.canHoldTetrimino = false;
      }
    }
  }

  if (pPlayerContext.keyMoveDelay >= cKeyRepeatThreshold) {
    // acceleration stop if the accelerate key is not maintained down
    pPlayerContext.tetrimino.speed = pPlayerContext.gamelevel;
  }
}