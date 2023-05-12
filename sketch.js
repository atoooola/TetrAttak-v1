// Feature List
// > (done) Detect end of game
// > (done) same shape order for all players
// > (done) Display player score MVP
// > Variable number of players 
// > dynamically change number of players
// > Display next three shapes
// > Adapt grid size to screen size with minimum size 
// > Line cleared blink a few moment on the screen before being removed
// > Calculate score based on #lines cleared simultaneously, time to process tetromino, level or game speed
// > Consider speed of fall in each tetrimino score
// > Change level and speed of fall
// > Add color to tetromino for each shape
// > send line to opponents
// > Menu to select #of player
// > control menu
// > pause mode
// > Hall of fame with 10 best scores
// > Host game on http server
// > Host game on container on NAS
// > Lan multiplayer mode
// > Up to 10 players in multiplayer mode
// > Unit test automation for grid class

// Note pretty print : ctrl k + ctrl f

const cWidth              = 550;
const cHeight             = 500;
const cQueueBatchSize     = 10;       // #Tetrino batch size for the queue
const cNbTetriminoShapes  = 7;        // #of different tetrimino shaped
const cKeyRepeatThreshold = 8;        // threesold for trigerring left-right key repeatition
const cNbRows             = 20;       // Grid is 20 lines
const cNbColumns          = 10;       // Per 10 Columns
const cCellSize           = 20;       // 20 pixels by default
const cStartLevel         = 1;        // player starting level
const cGridYOffset        = 75;       // Y offset for playes grid
const cTextSize           = 22;       // Y offset for playes grid
const cQueueIDPlayer1     = 0;        // Player1 ID for the queue mecanism. Start from 0 since used to address position in a table
const cQueueIDPlayer2     = 1;        // Player2 ID for the queue mecanism

let gGrid1, gGrid2;                   // Grid for each local players
let gTetrimino1, gTetrimino2;         // Active tetrimno for each player
let gKeyMoveDelay1, gKeyMoveDelay2;   // Manage delay for key repeatition
let gPlayerContext1, gPlayerContext2; // Player context  
let gActiveNbOfPlayers    = 2;        // Nb of active players


function setup() {

  // Setup canvas
  createCanvas(cWidth, cHeight);

  gActiveNbOfPlayers = 2;
  gKeyMoveDelay1 = gKeyMoveDelay2 = 0;

  // Create a TetriminoQueue with a batch size of 10
  const cTetriminoQueue = new TetriminoQueue(cQueueBatchSize, cNbTetriminoShapes, gActiveNbOfPlayers); 
  const cEventBus = new EventBus();

  // Setup player 1 grid
  gGrid1 = new Grid(cNbRows, cNbColumns, cCellSize, gPlayerContext1, cEventBus);
  gGrid2 = new Grid(cNbRows, cNbColumns, cCellSize, gPlayerContext2, cEventBus);

  // Setup first tetrimino for each grid
  gTetrimino1 = new Tetrimino(gGrid1, cTetriminoQueue, cQueueIDPlayer1);
  gTetrimino2 = new Tetrimino(gGrid2, cTetriminoQueue, cQueueIDPlayer2);
  
  // Setup player context 
  gPlayerContext1 = new Player(cQueueIDPlayer1, gGrid1, gTetrimino1, cEventBus, cStartLevel);
  gPlayerContext2 = new Player(cQueueIDPlayer2, gGrid2, gTetrimino2, cEventBus, cStartLevel);

  //Setup player context in each Grid
  gGrid1.playerContext = gPlayerContext1;
  gGrid2.playerContext = gPlayerContext2;
  
}

function draw() {
  background(220);

  // Update and display the game for each player
  updateAndDisplay(gGrid1, gTetrimino1, gGrid1.playerContext, 0, cGridYOffset);
  updateAndDisplay(gGrid2, gTetrimino2, gGrid2.playerContext, 300, cGridYOffset);
 
  // Handle user input
  handleInput();
} 

function updateAndDisplay(pGrid, pTetrimino, pPlayerContext, pXOffset, pYOffset) {
  // The # frame between each tetrimino move should depends on level
  const lFrameBetweenUpdate = 60;
  
  if (!pPlayerContext.gameOver) {
    pTetrimino.updatePosition(lFrameBetweenUpdate, gActiveNbOfPlayers);
    gActiveNbOfPlayers--; 
  }
  pGrid.removeCompletedLines();
  pGrid.display(pXOffset, pYOffset);
  pTetrimino.display(pXOffset, pYOffset);
  pPlayerContext.displayScore(pXOffset, pYOffset, cTextSize);
  
}

//keyIsDown() checks if a specific key down and support continuous input when moving Tetrimino left, right, or down.
function handleInput() {
  // Increment the move delay counters
  gKeyMoveDelay1++;
  gKeyMoveDelay2++;

  // Handle inputs for player 1
  if (gKeyMoveDelay1 >= cKeyRepeatThreshold) {
    if (keyIsDown(LEFT_ARROW)) {
      gTetrimino1.move(-1);
      gKeyMoveDelay1 = 0;
    } else if (keyIsDown(RIGHT_ARROW)) {
      gTetrimino1.move(1);
      gKeyMoveDelay1 = 0;
    }
  }

  if (keyIsDown(DOWN_ARROW)) {
    gTetrimino1.speed = 10;
  } else {
    gTetrimino1.speed = 1;
  }

  // Handle inputs for player 2
  if (gKeyMoveDelay2 >= cKeyRepeatThreshold) {
    if (keyIsDown(97)) { // numpad '1' as left
      gTetrimino2.move(-1);
      gKeyMoveDelay2 = 0;
    } else if (keyIsDown(99)) { //numpad '3' as right
      gTetrimino2.move(+1);
      gKeyMoveDelay2 = 0;
    }
  }

  if (keyIsDown(98)) { // numpas '2' as down
    gTetrimino2.speed = 10;
  } else {
    gTetrimino2.speed = 1;
  }
}

//keyPressed() is a built-in p5.js function only called once to avoid continuous rotation
function keyPressed() {
  // Rotate tetrimino for player 1
  if (keyCode === UP_ARROW) {
    gTetrimino1.rotate();
  } else if (keyCode === 32) { // drop with Space bar
    gTetrimino1.drop();
  }

  // Rotate tetrimino for player 2
  if (keyCode === 101) { // numpad '5'/enter as UP
    gTetrimino2.rotate();
  } else if (keyCode === 96) { // num '0'/enter as Space bar
    gTetrimino2.drop();
  }
}
