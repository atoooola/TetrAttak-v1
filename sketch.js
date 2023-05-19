// Feature List
// > (done) Detect end of game
// > (done) same shape order for all players
// > (done) Display player score MVP
// > (done) manage events when line is done or tetrimino placed for updating score 
// > (done) manage game over event
// > (done) Enable variable number of players up to 10
// > (done) send line to opponents
// > (done) Display next three shapes
// > (done) Game over blinking on the screen screen
// > (done) Line(s) cleared blink a few moment on the screen before being removed
// > (done) Improve text layout
// > (done) Change levels and speed of fall
//          BasicBot > fix .tetrimino.rotation add parameter with the number of rotation

// > Add color to tetromino for each shape falling & in next preview
// > hold & release one piece
// > Adapt grid size to screen size with minimum size 
// > Display bottom shadow of falling tetrimino
// > Display number of tetrimino placed
// > Display time from beginning & piece per second stats
// > Bonus for combo
// > Menu to select number of players
// > control menu to manage constants
// > Consider speed of fall in each tetrimino score
// > pause  
// > configure keys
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
const cStartLevel               = 12;       // player starting level
const cKeyRepeatThreshold       = 8;        // threesold for trigerring left-right key repeatition

// Grid Cells values
const cHighLightedCell          = 20;       // Cells to be highlightd before removed
const cEmptyPos                 = 0;        // cell grid not filled with  a tetrimino
const cColorDarkGrey            = 80;       // dark grey color for the tetrimino placed in the grid
const cWhiteColor               = 255;      // white color
const cMediumGrey               = 128;      // Medium Grey color

// Player accounts
const cDefaultPlayersNb         = 4;
let gPlayerContexts             = [];       // Store reference for each player context objetc
let gActiveNbOfPlayers          = cDefaultPlayersNb;        // Nb of active players
let gLocalPlayers               = 2;        // #Local players with wide grid

// holds player data and provides functions to update the score
const cPointPerTetrimino        = 1;        // 10 points for each valid tetrimino placed
const cPointPerLine             = 10;       // 100 points for the first line
const cEventLinesCleared        = "cEventLinesCleared";
const cEventTetriminoAdded      = "cEventTetriminoAdded";
const cEventGameOver            = "cEventGameOver";


function setup() {

  // Setup canvas
  createCanvas(cWidth, cHeight);
  frameRate(cFrameRate);

  gActiveNbOfPlayers = cDefaultPlayersNb;             // -------------> Should be dynamic later

  // Create a TetriminoQueue with a batch size of 10
  const cTetriminoQueue = new TetriminoQueue(cQueueBatchSize, cNbTetriminoShapes, gActiveNbOfPlayers); 
  const cEventBus = new EventBus();

  // Setup players' grids, tetriminos, and contexts
  for (let i = 0; i < gActiveNbOfPlayers; i++) {
    let cellsize;
    if ( i < gLocalPlayers) { cellSize = cCellSize}
    else { cellSize = cCellSizeSmall }
    
    const playerContext = new Player(cQueueIDPlayers[i], cTetriminoQueue, cEventBus, cStartLevel, cellSize);
    gPlayerContexts.push(playerContext);
  } 

  // Generate bot for player 1
  // gPlayerContexts[1].bot = new TetrisBot(gPlayerContexts[1].grid);
}

function draw() {
  background(220);

  // Update and display the game for each player
  xOffset = 0;
  yOffset = cGridYOffset;
  for (let i = 0; i < gActiveNbOfPlayers; i++) {
    
    if ( i == 1 ){
      gPlayerContexts[1].bot.makeMove();
    }
    
    updateAndDisplay(gPlayerContexts[i], xOffset, yOffset, i);
    if ( i < gLocalPlayers ){ 
      xOffset += 300; }
    else { xOffset += 100;}

  }
 
  // Handle user input
  handleInput(gPlayerContexts[0],gPlayerContexts[1]);
} 

function updateAndDisplay( pPlayerContext, pXOffset, pYOffset, pPlayerID) {
  // The # frame between each tetrimino move should depends on level
    
  if (!pPlayerContext.gameOver) {
    pPlayerContext.tetrimino.updatePosition(cFrameRate);
  }
  
  pPlayerContext.grid.removeCompletedLinesAndDisplayBlink();
  pPlayerContext.grid.display(pXOffset, pYOffset, pPlayerContext.cellSize);
  pPlayerContext.tetrimino.display(pXOffset, pYOffset, pPlayerContext.cellSize);
  
  if (pPlayerID < gLocalPlayers) {
    pPlayerContext.displayScore(pXOffset, pYOffset, cTextSize);
    pPlayerContext.displayNextTetriminos(pXOffset, pYOffset, cNbNextTetriminoToDisplay, cTextSize);
  }
  
}

//keyIsDown() checks if a specific key down and support continuous input when moving Tetrimino left, right, or down.
function handleInput(pPlayerContext1, pPlayerContext2) {
  // Increment the move delay counters
  pPlayerContext1.keyMoveDelay++;
  pPlayerContext2.keyMoveDelay++;

  // Handle inputs for player 1
  if (pPlayerContext1.keyMoveDelay >= cKeyRepeatThreshold) {
    if (keyIsDown(LEFT_ARROW)) {
      pPlayerContext1.tetrimino.moveHorizontaly(-1);
      pPlayerContext1.keyMoveDelay = 0;
    } else if (keyIsDown(RIGHT_ARROW)) {
      pPlayerContext1.tetrimino.moveHorizontaly(1);
      pPlayerContext1.keyMoveDelay = 0;
    }
  }

  if (keyIsDown(DOWN_ARROW)) {
    pPlayerContext1.tetrimino.speed = 10;
  } else {
    pPlayerContext1.tetrimino.speed = pPlayerContext1.gamelevel;
  }

  // Handle inputs for player 2
  if (pPlayerContext2.keyMoveDelay >= cKeyRepeatThreshold) {
    if (keyIsDown(97)) { // numpad '1' as left
      pPlayerContext2.tetrimino.moveHorizontaly(-1);
      pPlayerContext2.keyMoveDelay = 0;
    } else if (keyIsDown(99)) { //numpad '3' as right
      pPlayerContext2.tetrimino.moveHorizontaly(+1);
      pPlayerContext2.keyMoveDelay = 0;
    }
  }

  if (keyIsDown(98)) { // numpas '2' as down
    pPlayerContext2.tetrimino.speed = 10;
  } else {
    pPlayerContext2.tetrimino.speed = pPlayerContext2.gamelevel;
  }
}

//keyPressed() is a built-in p5.js function only called once to avoid continuous rotation
function keyPressed() {
  // Rotate tetrimino for player 1
  if (keyCode === UP_ARROW) {
    gPlayerContexts[0].tetrimino.rotate();
  } else if (keyCode === 32) { // drop with Space bar
    gPlayerContexts[0].tetrimino.drop();
  }

  // Rotate tetrimino for player 2
  if (keyCode === 101) { // numpad '5'/enter as UP
    gPlayerContexts[1].tetrimino.rotate();
  } else if (keyCode === 96) { // num '0'/enter as Space bar
    gPlayerContexts[1].tetrimino.drop();
  }
}
