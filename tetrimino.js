class Tetrimino {
  constructor(grid) {
    this.grid = grid;
    this.shapes = [
      // I
      [
        [1, 1, 1, 1]
      ],
      // O
      [
        [1, 1],
        [1, 1]
      ],
      // T
      [
        [0, 1, 0],
        [1, 1, 1]
      ],
      // S
      [
        [0, 1, 1],
        [1, 1, 0]
      ],
      // Z
      [
        [1, 1, 0],
        [0, 1, 1]
      ],
      // J
      [
        [1, 0, 0],
        [1, 1, 1]
      ],
      // L
      [
        [0, 0, 1],
        [1, 1, 1]
      ]
    ];
    this.shape = this.shapes[floor(random(this.shapes.length))];
    this.position = createVector(floor(this.grid.columns / 2) - 1, 0);
    this.speed = 1;
    this.timeCounter = 0;
  }

  update() {
    this.timeCounter += this.speed;

    if (this.timeCounter >= 60) {
      if (this.grid.isValidPosition(this.shape, createVector(this.position.x, this.position.y + 1))) {
        this.position.y++;
      } else {
        this.grid.addToGrid(this);
        this.shape = this.shapes[floor(random(this.shapes.length))];
        this.position = createVector(floor(this.grid.columns / 2) - 1, 0);
      }
      this.timeCounter = 0;
    }
  }

  move(direction) {
    let newPosition = createVector(this.position.x + direction, this.position.y);
    if (this.grid.isValidPosition(this.Shape, newPosition)) {
      this.position = newPosition;
    }
  }

  rotate() {
    const newShape = this.transpose(this.shape, true);
    if (this.grid.isValidPosition( newShape, this.position )) {
      this.shape = newShape;
    }
  }

  transpose(pMatrix, pClockwise = true) {
    const rows = pMatrix.length;
    const cols = pMatrix[0].length;
    const transposed = new Array(cols).fill(null).map(() => new Array(rows).fill(0));

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        if (pClockwise) {
          transposed[col][rows - row - 1] = pMatrix[row][col];
        } else {
          transposed[cols - col - 1][row] = pMatrix[row][col];
        }
      }
    }

    return transposed;
  }

  // show current tetromino
  show(xOffset, yOffset) {
    for (let row = 0; row < this.shape.length; row++) {
      for (let col = 0; col < this.shape[row].length; col++) {
        if (this.shape[row][col] !== 0) {
          fill(128,0,0);
          rect((this.position.x + col) * 20 + xOffset, (this.position.y + row) * 20 + yOffset, 20, 20);
        }
      }
    }
  }
}
