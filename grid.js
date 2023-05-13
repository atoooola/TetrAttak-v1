const cEmptyPos = 0; // cell grid not filled with  a tetrimino
const cColorDarkGrey = 80; // dark grey color for the tetrimino placed in the grid

class Grid {
  //Manage of grid of pNbRows and pNbColumns with each cell of pCellSize pixels
  //Start level is setup at the beginning
  //Level will impact tetrimino speed
  constructor(pNbRows, pNbColumns, pCellSize, pPlayerID, pEventbus) {
    this.rowsNb = pNbRows;
    this.columnsNb = pNbColumns;
    this.cellSize = pCellSize;
    //this.playerContext = pPlayerContext;
    this.playerID = pPlayerID;
    this.cells = [];
    this.eventBus = pEventbus;

    // Setup an array of arrays with this.rowsNb  rows and this.columnsNb  columns.
    // initialized each cell with the value cEmptyPos
    // Array.from() method will create a new array with the length of this.rowsNb.
    // For each row, it will call the arrow function to create a new array with the length of this.columnsNb and fill it with 0.
    // this.cells = Array.from({ length: this.rowsNb }, () => Array(this.columnsNb).fill(0));
    for (let i = 0; i < this.rowsNb; i++) {
      this.cells[i] = new Array(this.columnsNb).fill(cEmptyPos);
    }
  }

  isLineEmpty(row) {
    return this.cells[row].every((cell) => cell === 0);
  }

  // raise grid by several lines following another player attack
  raiseGrid(pNbLinesCleared) {
    if (pNbLinesCleared == 0) {
      return;
    } else {
      // If top lines going up are not empty, the game is over
      for (let row = 0; row < pNbLinesCleared; row++) {
        if (!this.isLineEmpty(row)) {
          this.eventBus.emit( cEventGameOver, this.playerID );
          return;
        }
      }

      // Shift all zxisting existing rows up by pNbLinesCleared
      // and reuse the one moving out of the grig to the top

      // Step 1: Save the first pNbLinesCleared rows in a new array
      const savedRows = this.cells.slice(0, pNbLinesCleared);
      // Step 2: Shift up the remaining rows in the this.cells array
      for (let row = 0; row < this.rowsNb - pNbLinesCleared; row++) {
        this.cells[row] = this.cells[row + pNbLinesCleared];
      }
      // Step 3: Append the saved pNbLinesCleared rows to the bottom of the this.cells array
      for (let row = (this.rowsNb - pNbLinesCleared), savedRowIndex = 0; row < this.cells.length; row++, savedRowIndex++) {
        this.cells[row] = savedRows[savedRowIndex];
      }

      // Add new rows at the bottom with a random missing cell
      // remove +1 since tab rows start at 0
      for ( let row = (this.cells.length - pNbLinesCleared); row < this.cells.length; row++ ) {
        // select randomly empty cell position
        const randomMissingCell = Math.floor(Math.random() * this.columnsNb);

        for (let column = 0; column < this.cells[row].length; column++) {
          if (column === randomMissingCell) {
            this.cells[row][column] = cEmptyPos;
          } else {
            this.cells[row][column] = cColorDarkGrey;
          }
        }
      }
    }
  }

  // Check for completed lines, remove them and shift the remaining lines down
  removeCompletedLines() {
    let linesCleared = 0; // compute the number of lines cleared for bonus score calculation

    //for (let i = 0; i < this.rowsNb; i++) {
    for (let row = this.rowsNb - 1; row >= 0; ) {
      //if (this.cells[row].every(cell => cell !== 0)) {
      //.every()  tests whether all elements in the array pass the test implemented by callback function
      //'cell => cell !== 0' arrow function  checks if the cell value is not equal to 0 and returns true otherwise false.
      if (this.isLineComplete(row) == true) {
        this.removeLine(row);
        linesCleared++;
        //do not decrease row because .removeline shift up
      } else {
        row--;
      }
    }

    // When line(s) are cleared, emit an event so the score can be updated by player
    if (linesCleared > 0) {
      this.eventBus.emit( cEventLinesCleared, this.playerID, linesCleared );
    }
  }

  // Check if a row is complete (at least one cEmptyPos position)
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
    for (let i = pRow - 1; i >= 0; i--) {
      for (let col = 0; col < this.columnsNb; col++) {
        this.cells[i + 1][col] = this.cells[i][col];
      }
    }
  }

  // Add a tetrimino to the grid when it canot move anymore (isValidPosition == false)
  addTetriminoToGrid(pTetrimino) {
    // Transfer the color of each non empty tetromino cell to the grid
    for (let row = 0; row < pTetrimino.shape.length; row++) {
      for (let col = 0; col < pTetrimino.shape[row].length; col++) {
        if (pTetrimino.shape[row][col] !== 0) {
          this.cells[pTetrimino.position.y + row][pTetrimino.position.x + col] =
            pTetrimino.shape[row][col];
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
            // if new position is out of the grid
            newRow < 0 || // top & bottom
            newRow >= this.rowsNb ||
            newCol < 0 || // left & right
            newCol >= this.columnsNb ||
            this.cells[newRow][newCol] !== 0 // or if new cells is non empty
          ) {
            return false;
          }
        }
      }
    }
    return true;
  }

  // Display the grid on the canvas
  display(pxOffset, pyOffset, pCellsize) {
    // Draw a grey background for the grid
    fill(cColorDarkGrey);
    rect(pxOffset, pyOffset, this.columnsNb * pCellsize, this.rowsNb * pCellsize);

    stroke(200); // set stroke color to medium grey

    for (let row = 0; row < this.rowsNb; row++) {
      for (let col = 0; col < this.columnsNb; col++) {
        // Calculate top left position of current cell
        let x = col * this.cellSize + pxOffset;
        let y = row * this.cellSize + pyOffset;

        // Draw the cell if it's not empty
        if (this.cells[row][col] !== 0) {
          //fill(this.cells[row][col]);
          fill(128);
        } else {
          fill(256); // Fill the empty cells with white
        }
        rect(x, y, this.cellSize, this.cellSize);

        // Draw an outline for the cell
        //stroke(128); // Change the stroke color to white for better visibility
        //noFill();
        //rect(x, y, 20, 20);
      }
    }
  }
}
