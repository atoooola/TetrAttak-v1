class Grid {
  //Manage of grid of pNbRows and pNbColumns with each cell of pCellSize pixels
  //Start level is setup at the beginning
  //Level will impact tetrimino speed
  constructor(pNbRows, pNbColumns, pCellSize, pPlayerID, pEventbus, pSimulationMode = false) {
    this.rowsNb = pNbRows;
    this.columnsNb = pNbColumns;
    this.cellSize = pCellSize;
    //this.playerContext = pPlayerContext;
    this.playerID = pPlayerID;
    this.cells = [];                // Array containing grid cells
    this.eventBus = pEventbus;
    this.isWaiting = false;         // prevent code to be executed several time while waiting async delay
    this.simulationMode = pSimulationMode;  // Simulation mode enable to bloc event management when simulating bot move

    // Setup an array of arrays with this.rowsNb  rows and this.columnsNb  columns.
    // initialized each cell with the value cEmptyPos
    // Array.from() method will create a new array with the length of this.rowsNb.
    // For each row, it will call the arrow function to create a new array with the length of this.columnsNb and fill it with 0.
    // this.cells = Array.from({ length: this.rowsNb }, () => Array(this.columnsNb).fill(0));
    for (let i = 0; i < this.rowsNb; i++) {
      this.cells[i] = new Array(this.columnsNb).fill(cEmptyPos);
    }
  }

  isCellEmpty(pRow, pCol) {
    // Check if the specified cell at (row, col) is empty
    // Return true if the cell value is equal to cEmptyPos, indicating an empty cell
    return this.cells[pRow][pCol] === cEmptyPos;
  }
    
  isLineEmpty(row) {
    return this.cells[row].every((cell) => cell === cEmptyPos);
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
  // return the  number of lines deleted between 0 and 4
  removeCompletedLines() {
    let linesToBeCleared = 0; // compute the number of lines cleared for bonus score calculation
  
    for (let row = this.rowsNb - 1; row >= 0; ) {
      if (this.isLineComplete(row) == true) {
        this.removeLine(row);
        //do not decrease row because .removeline shift up
        linesToBeCleared++;
      }
      else { row--; }
    }
    if ( linesToBeCleared && this.simulationMode==false) { 
        // if not in simulation mode and more than a line have been cleared
        // Update score calculation & metrics
        this.eventBus.emit( cEventLinesCleared, this.playerID, linesToBeCleared );   
    }
    return linesToBeCleared;
  }

  async removeCompletedLinesAndDisplayBlink(pDisplay = true) {
    let linesToBeCleared = 0; // compute the number of lines cleared for bonus score calculation
    // If the code is already waiting, return immediately
    if (this.isWaiting == true && pDisplay == true) {
      return linesToBeCleared;
    }

    //for (let i = 0; i < this.rowsNb; i++) {
    for (let row = this.rowsNb - 1; row >= 0; row-- ) {
      // Highlight all the rows completed and count the nb
      if (this.isLineComplete(row) == true) {
        this.highlightLine(row);
        linesToBeCleared++;
      }
    }

    // When line(s) are completed
    // wait to highlight lines cleared
    // emit an event so the score can be updated by player
    // then remove the completed lines
    if (linesToBeCleared > 0) {
      
      if (pDisplay == true ) {
        this.isWaiting = true;                 // Prevent multiple execution & score calculation during the waiting delay
        await this.delay(cRemovedLineDelay)  ; // Wait for 200 ms
        this.isWaiting = false;                // Reset the flag, allowing the code to be executed again
      }
      linesToBeCleared = this.removeCompletedLines();
    }
    return linesToBeCleared;
  }

  // 
  async delay(pDelayMs) {
    // creates a "Promise" object to handle asynchronous operations 
    // A Promise is an object that represents the eventual completion (or failure) of an asynchronous operation and its resulting value.
    // resolve function should be called with the resulting value when the asynchronous operation is successful.
    return new Promise(resolve => setTimeout(resolve, pDelayMs));
  }


  highlightLine(pRow) {
    for (let col = 0; col < this.columnsNb; col++) {
      this.cells[pRow][col] = cHighLightedCell; // Assign cHighLightedCell to indicate a highlighted cell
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

  // creates a new instance of the Grid class with the same properties as the original grid
  // usefull for the PlayerBot that need a copy of the grid to simulate moves
  clone() {
    const clonedGrid = new Grid(
      this.rowsNb,
      this.columnsNb,
      this.cellSize,
      this.playerID,
      this.eventBus
    ); 
    for (let row = 0; row < this.rowsNb; row++) {
      // copies  values of the cells array using the slice() method to creates a shallow copy of the array,.
      // This ensures that the clonedGrid has a separate copy of the cells array.
      clonedGrid.cells[row] = this.cells[row].slice();  
    }

    return clonedGrid;
  }

  // Return the index of the highest occupied row/line the column of the grid passed as parameter
  // Return rowsNb + 1 if the row is empty
  getHighestOccupiedRowInColumn(pCol) {
    // Iterate from top (0 index) to bottom for the specified column
    for (let row = 0; row < this.rowsNb; row++) {
      // Check if the cell is occupied
      if (this.cells[row][pCol] !== cEmptyPos) {
        // Return the index of the first occupied cell found
        return row;
      }
    }
    // Return -1 if no occupied cell found in the column
    return (this.rowsNb);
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
        if (this.cells[row][col] == cEmptyPos) {
          //fill(this.cells[row][col]);
          fill(cWhiteColor);
        } else if (this.cells[row][col] == cHighLightedCell) {
          // Cell to highlight
          fill(50);
        }  
        else {
          fill(cMediumGrey); // Fill the empty cells with white
        }
        rect(x, y, this.cellSize, this.cellSize);

        // Draw an outline for the cell
        //stroke(128); // Change the stroke color to white for better visibility
        //noFill();
        //rect(x, y, 20, 20);
      }
    }
  }

  // Display the shadow of the current tetrimino where it will  fall if dropped
  displayShadow(xOffset, yOffset, pCellSize) {
    let shadowPosition = this.position.copy();
    while (
      this.grid.isValidPosition(this.shape, {
        x: shadowPosition.x,
        y: shadowPosition.y + 1,
      })
    ) {
      shadowPosition.y++;
    }

    for (let row = 0; row < this.shape.length; row++) {
      for (let col = 0; col < this.shape[row].length; col++) {
        if (this.shape[row][col] !== 0) {
          fill(64); // Shadow color
          rect(
            (shadowPosition.x + col) * pCellSize + xOffset,
            (shadowPosition.y + row) * pCellSize + yOffset,
            pCellSize,
            pCellSize
          );
        }
      }
    }
  }

}
