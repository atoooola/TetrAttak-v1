
// Feature List
// > Display next three shapes
// > Display player score
// > Change level and speed
// > Calculate score based on #lines
// > Calculate score based on #lines cleared simultaneously, time to process tetromino, level or game speed
// > Detect end of game
// > Adapt grid size to screen size
// > Add color to tetromino for each shape
// > send line to opponents
// > pause mode
// > Hall of fame with 10 best scores
// > Host game on http server
// > Host game on container on NAS
// > Lan multiplayer mode
// > Up to 10 players in multiplayer mode

const cWidth = 550;
const cHeight = 500;

let gGrid1, gGrid2;
let gTetrimino1, gTetrimino2;
let gMoveDelay1, gMoveDelay2;
const cMoveThreshold = 8;

function setup() {
  createCanvas(cWidth, cHeight);

  // Setup player 1 20x10 grid
  gGrid1 = new Grid(20, 10);
  gGrid2 = new Grid(20, 10);

  // Create a TetriminoQueue with a batch size of 10
  const cTetriminoQueue = new TetriminoQueue(10); 
 
  //grid2 = new Grid(20, 10);
  gTetrimino1 = new Tetrimino(gGrid1, cTetriminoQueue);
  gTetrimino2 = new Tetrimino(gGrid2, cTetriminoQueue);

  gMoveDelay1 = gMoveDelay2 = 0;
}

function draw() {
  background(220);

  // Update and display the game for each player
  updateAndDisplay(gGrid1, gTetrimino1, 0, 0);
  updateAndDisplay(gGrid2, gTetrimino2, 300, 0);

  // Handle user input
  handleInput();
}

function updateAndDisplay(pGrid, pTetrimino, pXOffset, pYOffset) {
  pTetrimino.update();
  pGrid.checkCompletedLines();
  pGrid.show(pXOffset, pYOffset);
  pTetrimino.show(pXOffset, pYOffset);
}

//keyIsDown() checks if a specific key down and support continuous input when moving Tetrimino left, right, or down.
function handleInput() {
  // Increment the move delay counters
  gMoveDelay1++;
  gMoveDelay2++;

  // Handle inputs for player 1
  if (gMoveDelay1 >= cMoveThreshold) {
    if (keyIsDown(LEFT_ARROW)) {
      gTetrimino1.move(-1);
      gMoveDelay1 = 0;
    } else if (keyIsDown(RIGHT_ARROW)) {
      gTetrimino1.move(1);
      gMoveDelay1 = 0;
    }
  }

  if (keyIsDown(DOWN_ARROW)) {
    gTetrimino1.speed = 10;
  } else {
    gTetrimino1.speed = 1;
  }

  // Handle inputs for player 2
  if (gMoveDelay2 >= cMoveThreshold) {
    if (keyIsDown(65)) { // A
      gTetrimino2.move(-1);
      gMoveDelay2 = 0;
    } else if (keyIsDown(68)) { // D
      tetrimino2.move(1);
      gMoveDelay2 = 0;
    }
  }

  if (keyIsDown(83)) { // S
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
  if (keyCode === 87) { // W
    gTetrimino2.rotate();
  }
}
