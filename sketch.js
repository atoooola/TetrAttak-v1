const width = 800;
const height = 600;

let grid1, grid2;
let tetrimino1, tetrimino2;

function setup() {
  createCanvas(width, height);

  // Setup player 1 20x10 grid
  grid1 = new Grid(20, 10);

  //grid2 = new Grid(20, 10);
  tetrimino1 = new Tetrimino(grid1);
  //tetrimino2 = new Tetrimino(grid2);
}

function draw() {
  background(220);

  // Update and display the game for each player
  updateAndDisplay(grid1, tetrimino1, 0, 0);
  //updateAndDisplay(grid2, tetrimino2, 400, 0);

  // Handle user input
  handleInput();
}

function updateAndDisplay(grid, tetrimino, xOffset, yOffset) {
  tetrimino.update();
  grid.checkCompletedLines();
  grid.show(xOffset, yOffset);
  tetrimino.show(xOffset, yOffset);
}

function handleInput() {
  // Handle inputs for player 1
  if (keyIsDown(LEFT_ARROW)) {
    console.log("Left arrow pressed");
    tetrimino1.move(-1);
  } else if (keyIsDown(RIGHT_ARROW)) {
    console.log("Right arrow pressed");
    tetrimino1.move(1);
  } else if (keyIsDown(DOWN_ARROW)) {
    tetrimino1.speed = 10;
  } else {
    tetrimino1.speed = 1;
  }

  // Handle inputs for player 2
  if (keyIsDown(65)) { // A
    tetrimino2.move(-1);
  } else if (keyIsDown(68)) { // D
    tetrimino2.move(1);
  } else if (keyIsDown(83)) { // S
    tetrimino2.speed = 10;
  } else {
//    tetrimino2.speed = 1;
  }
}

function keyPressed() {
  // Rotate tetrimino for player 1
  if (keyCode === UP_ARROW) {
    tetrimino1.rotate();
  }

  // Rotate tetrimino for player 2
  if (keyCode === 87) { // W
    tetrimino2.rotate();
  }
}
