const cEmptyPos = 0;

class Grid {
    constructor(rows, columns) {
      this.rows = rows;
      this.columns = columns;
      this.cells = [];

      // setup an empty grid filled with color "0"
      for (let i = 0; i < rows; i++) {
        this.cells[i] = new Array(columns).fill(0);
      }
    }
  
    // Check for completed lines, remove them and shift the remaining lines down
    checkCompletedLines() {
      for (let i = 0; i < this.rows; i++) {
        if (this.isLineComplete(i)) {
          this.removeLine(i);
          this.shiftLinesDown(i - 1);
        }
      }
    }
  
    // Check if a row is complete (full of non-zero values)
    isLineComplete(row) {
      for (let col = 0; col < this.columns; col++) {
        if (this.cells[row][col] === 0) {
          return false;
        }
      }
      return true;
    }
  
    // Remove a line by setting its values to zero
    removeLine(row) {
      for (let col = 0; col < this.columns; col++) {
        this.cells[row][col] = 0;
      }
    }
  
    // Shift all lines above the given row down by one
    shiftLinesDown(row) {
      for (let i = row; i >= 0; i--) {
        for (let col = 0; col < this.columns; col++) {
          this.cells[i + 1][col] = this.cells[i][col];
        }
      }
    }
  
    // Add a tetrimino to the grid
    addToGrid(tetrimino) {
      for (let row = 0; row < tetrimino.shape.length; row++) {
        for (let col = 0; col < tetrimino.shape[row].length; col++) {
          if (tetrimino.shape[row][col] !== 0) {
            this.cells[tetrimino.position.y + row][tetrimino.position.x + col] = tetrimino.shape[row][col];
          }
        }
      }
    }
  
    // Check if the tetrimino can move to the given position
    isValidPosition(tetrimino, newPosition) {
      for (let row = 0; row < tetrimino.shape.length; row++) {
        for (let col = 0; col < tetrimino.shape[row].length; col++) {
          if (tetrimino.shape[row][col] !== 0) {
            let x = newPosition.x + col;
            let y = newPosition.y + row;
  
            if (x < 0 || x >= this.columns || y >= this.rows || this.cells[y][x] !== 0) {
              return false;
            }
          }
        }
      }
      return true;
    }
  
// Display the grid on the canvas
show(xOffset, yOffset) {
    // Draw a grey background for the grid
    fill(80); 
    rect(xOffset, yOffset, this.columns * 20, this.rows * 20);

    stroke(200); // set stroke color to medium grey

    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.columns; col++) {
        let x = col * 20 + xOffset;
        let y = row * 20 + yOffset;

        // Draw the cell if it's not empty
        if (this.cells[row][col] !== 0) {
          //fill(this.cells[row][col]);
          fill(128);
        } else {
          fill(256); // Fill the empty cells with white
        }
        rect(x, y, 20, 20);

        // Draw an outline for the cell
        //stroke(128); // Change the stroke color to white for better visibility
        //noFill();
        //rect(x, y, 20, 20);
      }
    }
  }
  }
  