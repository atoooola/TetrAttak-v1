const cEmptyPos = 0;

class Grid {
    constructor(pNbRows, pNbColumns) {
      this.rowsNb     = pNbRows;
      this.columnsNb  = pNbColumns;
      this.cells      = [];

      // setup an empty grid filled with cEmptyPos
      for (let i = 0; i < this.rowsNb; i++) { 
        this.cells[i] = new Array(this.columnsNb).fill(cEmptyPos); 
      }
    }
  
    // Check for completed lines, remove them and shift the remaining lines down
    checkCompletedLines() {
      for (let i = 0; i < this.rowsNb; i++) {
        if (this.isLineComplete(i) == true) {
          this.removeLine(i);
        }
      }
    }
  
    // Check if a row is complete (at least one cEmptyPos)
    isLineComplete(pRow) {
      for (let col = 0; col < this.columnsNb; col++) {
        if (this.cells[pRow][col] === cEmptyPos) {
          return false;
        }
      }
      return true;
    }
  
    // Remove a line by setting all its values to cEmptyPos
    // Then shift down all lines above 
    removeLine(pRow) {
      // for (let col = 0; col < this.columnsNb; col++) {
      //   this.cells[pRow][col] = cEmptyPos;
      // }
    
      // Shift all lines above the given row down by one
      for (let i = (pRow-1); i >= 0; i--) {
        for (let col = 0; col < this.columnsNb; col++) {
          this.cells[i + 1][col] = this.cells[i][col];
        }
      }
    }
  
    // Add a tetrimino to the grid
    addTetriminoToGrid(pTetrimino) {
      // Transfer the color of each non empty tetromino cell to the grid
      for (let row = 0; row < pTetrimino.shape.length; row++) {
        for (let col = 0; col < pTetrimino.shape[row].length; col++) {
          if (pTetrimino.shape[row][col] !== 0) {
            this.cells[pTetrimino.position.y + row][pTetrimino.position.x + col] = pTetrimino.shape[row][col];
          }
        }
      }
    }
  
    // Check if the tetrimino can move to the given position
    isValidPosition(pTetriminoShape, pNewPosition) {
      for (let row = 0; row < pTetriminoShape.length; row++) {
        for (let col = 0; col < pTetriminoShape[row].length; col++) {
          if (pTetriminoShape[row][col] !== 0) {
            // calculate new position for each non empty tetromino unit
            let newRow = row + pNewPosition.y;
            let newCol = col + pNewPosition.x;
      
            if (
              // if new position is out of the grid (left & right) 
              // or if new cells is non empty
              newRow < 0 ||
              newRow >= this.rowsNb ||
              newCol < 0 ||
              newCol >= this.columnsNb ||
              this.cells[newRow][newCol] !== 0
            ) {
              return false;
            }
          }
        }
      }
      return true;
    }
  
// Display the grid on the canvas
show(pxOffset, pyOffset) {
    // Draw a grey background for the grid
    fill(80); 
    rect(pxOffset, pyOffset, this.columnsNb * 20, this.rowsNb * 20);

    stroke(200); // set stroke color to medium grey

    for (let row = 0; row < this.rowsNb; row++) {
      for (let col = 0; col < this.columnsNb; col++) {
        // Calculate top left position of current cell
        let x = col * 20 + pxOffset;
        let y = row * 20 + pyOffset;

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
  