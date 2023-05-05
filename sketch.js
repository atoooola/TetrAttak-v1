
// Feature List
// > Display next three shapes
// > (done) Display player score MVP
// > (done) Calculate score based on #lines
// > Calculate score based on #lines cleared simultaneously, time to process tetromino, level or game speed
// > Consider speed of fall in each tetrimino score
// > Change level and speed of fall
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

  // Setup player 1 20x10 grid with cell size of 20 pixels and start level of 1
  gGrid1 = new Grid(20, 10, 20, 1);
  gGrid2 = new Grid(20, 10, 20, 1);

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
  updateAndDisplay(gGrid1, gTetrimino1, 0, 50);
  updateAndDisplay(gGrid2, gTetrimino2, 300, 50);

  
  // Display scores
  textSize(24);
  fill(0);
  text(`P1 Score: ${gGrid1.score}`, 10, 30);
  text(`P2 Score: ${gGrid2.score}`, gGrid1.width + 50, 30);
  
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
    if (keyIsDown(97)) { // numpad '1' as left
      gTetrimino2.move(-1);
      gMoveDelay2 = 0;
    } else if (keyIsDown(99)) { //numpad '3' as right
      gTetrimino2.move(+1);
      gMoveDelay2 = 0;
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
