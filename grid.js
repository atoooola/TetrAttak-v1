// const cBonusTypes = {
//   A: {
//     bonusID: cBonusAttack,
//     color: [180, 0, 0], // Red
//     name: "Add Line",
//     probability: 0.3,
//   },
//   B: {
//     bonusID: cBonusSpecialBlocksClear,
//     color: [120, 0, 0], // Red
//     name: "Special Blocks Clear",
//     probability: 0.3,
//   },
//   C: {
//     bonusID: cBonusClearLine,
//     color: [0, 0, 180], // Blue
//     name: "Clear Line",
//     probability: 0.2,
//   },
//   G: {
//     bonusID: cBonusGravity,
//     color: [0, 0, 180], // Blue
//     name: "Block Gravity",
//     probability: 0.1,
//   },
//   N: {
//     bonusID: cBonusNuke,
//     color: [0, 0, 180], // Blue
//     name: "Nuke Field",
//     probability: 0.1,
//   },
//   S: {
//     bonusID: cBonusSwap,
//     color: [180, 0, 0], // Red
//     name: "Nuke Field",
//     probability: 0.1,
//   },
//   S: {
//     bonusID: cBonusPlus,
//     color: [180, 0, 0], // Red
//     name: "Plus in hold",
//     probability: 5.1,
//   },
// };

class Grid {
  //Manage of grid of pNbRows and pNbColumns with each cell of pCellSize pixels
  //Start level is setup at the beginning
  //Level will impact tetrimino speed
  constructor(pNbRows, pNbColumns, pCellSize, pPlayerID, pEventbus, pBonusHandler, pSimulationMode = false) {
    // Grid definition
    this.rowsNb = pNbRows;
    this.columnsNb = pNbColumns;
    this.cellSize = pCellSize;
    // Status
    this.isWaiting = false;         // prevent code to be executed several time while waiting async delay
    this.simulationMode = pSimulationMode;  // Simulation mode enable to bloc event management when simulating bot move
    // Grid content
    this.cells = [];                // Array containing grid cells
    // Context
    this.playerID = pPlayerID;
    // Handler
    this.eventBus = pEventbus;
    this.bonusHandler = pBonusHandler;

    // Setup an array of arrays with this.rowsNb  rows and this.columnsNb  columns.
    // initialized each cell with the value cEmptyPos
    // Array.from() method will create a new array with the length of this.rowsNb.
    // For each row, it will call the arrow function to create a new array with the length of this.columnsNb and fill it with 0.
    // this.cells = Array.from({ length: this.rowsNb }, () => Array(this.columnsNb).fill(0));
    for (let i = 0; i < this.rowsNb; i++) {
      // this.cells[i] = new Array(this.columnsNb).fill({ weight: cDefaultCellWeight, content: cEmptyPos, effect: null, timeToLive: cInfiniteTTL });
      this.cells[i] = new Array(this.columnsNb);
      for (let j = 0; j < this.columnsNb; j++) { this.setupStandardCell(i, j, cEmptyPos); }
    }
  }

  // setup a cell at pRowand pCol position to pValue
  // with all other attributes weight, effect and timeToLive to standard values
  setupStandardCell(pRow, pCol, pValue ){
      this.cells[pRow][pCol] = {
        weight: cDefaultCellWeight,
        content: pValue,
        effect: cDefaultCellEffect,
        timeToLive: cDefaultCellTimeToLive
      };
  }
  
  // checks if a specific cell in the grid is equal to cEmptyPos, indicating an empty cell. 
  // If the cell is empty, it returns true; otherwise, it returns false.
  isCellEmpty(pRow, pCol) {
    return this.cells[pRow][pCol].content === cEmptyPos;
  }
    
  // If all cells in the row satisfy the condition (i.e., their content property is equal to cEmptyPos),
  // the every() method returns true. Otherwise, it returns false.
  isLineEmpty(row) {
    return this.cells[row].every((cell) => cell.content === cEmptyPos);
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
            this.cells[row][column] = { weight: 1, content: cEmptyPos, effect: null, timeToLive: cInfiniteTTL };
          } else {
            this.cells[row][column] = { weight: 1, content: cStandardFilledCell, effect: null, timeToLive: cInfiniteTTL };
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
      if (this.isLineComplete(row)) {
        // remove the line in the grid & increase removedline
        this.removeLine(row);
        linesToBeCleared++;
      } else {
        row--;
      }
    }
  
    return linesToBeCleared;
  }
  
  // Return the an array with the list of bonuses in hte specified row# of the grid
  getLineBonuses(row) {
    const bonuses = [];
    for (let col = 0; col < this.columnsNb; col++) {
      // Create a copy of the cell object
      const cell = { ...this.cells[row][col] }; 
      if (cell.content in cBonusTypes) {
        bonuses.push(cell);
      }
    }
    return bonuses;
  }

  // Check for completed lines, remove them and shift the remaining lines down
  // Set completed line to dark gray in the grid for brief display before removal
  // if at least two lines are cleared, generate bonus in the player grid
  // Emit "cEventLinesCleared" event with the number of lines cleared
  // If not in simulation mode, Emit "cEventBonusesWon" event with the Bonus that were presents in the lines cleared
  // return the  number of lines deleted between 0 and 4
  async removeCompletedLinesAndDisplayBlink(pDisplay = true) {

    let linesToBeCleared = 0; // compute the number of lines cleared for bonus score calculation
    const bonusesWon = []; // array to store the bonuses won in the completed lines

    // If the code is already waiting, return immediately
    if (this.isWaiting == true && pDisplay == true) {
      return linesToBeCleared;
    }

    //for (let i = 0; i < this.rowsNb; i++) {
    for (let row = this.rowsNb - 1; row >= 0; row-- ) {
      // Highlight all the rows completed and count the nb
      if (this.isLineComplete(row) == true) {

        if ( this.simulationMode == false ) {
          const lineBonuses = this.getLineBonuses(row); // get the bonuses present in the completed line
          if (lineBonuses.length > 0) {
            bonusesWon. push(...lineBonuses); // add the line bonuses to the overall bonuses won
          }
        }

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

      // if at least two lines are cleared, generate bonus in the player grid
      if (linesToBeCleared>1) {
        // Generate bonux when two lines or more are cleared
        this.addBonus( linesToBeCleared-1 );   
      }

      if (this.simulationMode === false) {
        this.eventBus.emit(cEventLinesCleared, this.playerID, linesToBeCleared);
        if (bonusesWon.length > 0 ) {
          this.eventBus.emit(cEventBonusesWon, this.playerID, bonusesWon);
        }
      }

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
      this.cells[pRow][col].content = cHighLightedCell; // Assign cHighLightedCell to indicate a highlighted cell
    }
  }

  // Check if a row is complete (at least one cEmptyPos position)
  isLineComplete(pRow) {
    for (let col = 0; col < this.columnsNb; col++) {
      if (this.cells[pRow][col].content === cEmptyPos) {
        return false;
      }
    }
    return true;
  }

  // Remove a line by setting all its values to cEmptyPos
  // Then shift down all lines above
  removeLine(pRow) {
    // Shift all lines above the given row down by one
    for (let i = pRow - 1; i >= 0; i--) {
      for (let col = 0; col < this.columnsNb; col++) {
        // uses ... spread syntax to create a shallow copy of the cell object into a new object.
        this.cells[i + 1][col] = { ...this.cells[i][col] };
      }
    }
    // Create a new empty line
    //this.cells[0] = new Array(this.columnsNb).fill({ weight: 1, content: cEmptyPos, effect: null, timeToLive: cInfiniteTTL });
    this.cells[0] = new Array(this.columnsNb);
    for (let col = 0; col < this.columnsNb; col++) { 
      this.setupStandardCell(0, col, cEmptyPos); 
    }
  }

  // Remove a line & reset all cells attributes
  // Then shift down all lines above
  removeAllLine() {
    // Shift all lines above the given row down by one
    for (let row = 0; row < this.rowsNb; row++) {
      for (let col = 0; col < this.columnsNb; col++) {
        // uses ... spread syntax to create a shallow copy of the cell object into a new object.
        this.cells[row][col] = { weight: cDefaultCellWeight, content: cEmptyPos, effect: null, timeToLive: cInfiniteTTL };
      }
    }
  }

  // Clear all the bonuses in the grid by setting their content to cEmptyPos
  clearBonuses() {
    for (let row = 0; row < this.rowsNb; row++) {
      for (let col = 0; col < this.columnsNb; col++) {
        if (this.cells[row][col].content in cBonusTypes) {
          this.cells[row][col].content = cStandardFilledCell;
        }
      }
    }
  }  

  // Add a tetrimino to the grid when it canot move anymore (isValidPosition == false) 
  addTetriminoToGrid(pTetrimino) {
    // Transfer the color of each non empty tetromino cell to the grid
    for (let row = 0; row < pTetrimino.shapeObject.shape.length; row++) {
      for (let col = 0; col < pTetrimino.shapeObject.shape[row].length; col++) {
        if (pTetrimino.shapeObject.shape[row][col] !== 0) {
          const newRow = row + pTetrimino.position.y;
          const newCol = col + pTetrimino.position.x;
          this.setupStandardCell(newRow, newCol, cStandardFilledCell);
        }
      }
    }
  }

  // return the row# of the first row in order containing a filled cell
  // return -1 if the grid is empty
  firstNonEmptyRow() {
    for (let row = 0; row < this.rowsNb; row++) {
      for (let col = 0; col < this.columnsNb; col++) {
        if (this.cells[row][col].content == cStandardFilledCell) {
          return row;
        }
      }
    }
    return -1; // Return -1 if no non-empty row is found
  }

  // // randomly select a bonus in cBonusTypes  taking into account the probabilities defined for each bonus
  // bonusRandomSelect() {
  //   // retrieve an array[] of keys from an object
  //   const bonusKeys = Object.keys(cBonusTypes);  
  //   // build an array with all probabilities using .map iterator 
  //   const probabilities = bonusKeys.map((key) => cBonusTypes[key].probability);
  //   // reduce the list of probabilities to their sum
  //   const totalProbability = probabilities.reduce((sum, probability) => sum + probability, 0);
  
  //   let randomValue = Math.random() * totalProbability;
  //   let cumulativeProbability = 0;
  
  //   // select the proper bonus based on its probability
  //   for (let i = 0; i < bonusKeys.length; i++) {
  //     const key = bonusKeys[i];
  //     cumulativeProbability += probabilities[i];
  
  //     if (randomValue < cumulativeProbability) {
  //       //return cBonusTypes[key];
  //       return key;   // only return the key
  //     }
  //   }
  
  //   // If no bonus is selected, return null or handle it as desired
  //   return null;
  // } 

  // Add random bonus in one of the filled cell of the grid
  // taking into account the various probabilities of each bonus
  addBonus(pNbBonus) {
    // retrieve an array[] of all the keys present in the cBonusTypes object.
    // const bonusKeys = Object.keys(cBonusTypes);
    let firstNonEmptyRow = this.firstNonEmptyRow();  // limit bad allocation by limiting search to nonEmpty rows
  
    //if no bonus can be added because the grid is empty, add enough cells on the last row
    if (  firstNonEmptyRow == -1) { 
       // cannot provide more bonus than columns 
       if ( pNbBonus > this.columnsNb) { pNbBonus = this.columnsNb; }
       firstNonEmptyRow = this.rowsNb-1;
       for (let col = 0; col < pNbBonus; col++) {
          this.setupStandardCell(firstNonEmptyRow, col, cStandardFilledCell);
       }     
    }   
    
    // Limit the number of bonus to be added to the number of standard filled blocks available
    let availableBlocks = 0;
    for (let row = firstNonEmptyRow; row < this.rowsNb; row++) {
      for (let col = 0; col < this.columnsNb; col++) {
        if (this.cells[row][col].content === cStandardFilledCell) {
          availableBlocks++;
        }
      }
    }
    if (availableBlocks < pNbBonus) {
      pNbBonus = availableBlocks;
    }

    // Process each bonus to be added to player grid
    for (let i = 0; i < pNbBonus; i++) {
      let validPositionFound = false;
      let randomRow;
      let randomCol;
        
      // Check if random position is filled annd so, available for a bonus
      while ( validPositionFound == false) {
        // Generate a random position within the grid
        randomRow = firstNonEmptyRow + Math.floor(Math.random() * ((this.rowsNb) - firstNonEmptyRow));
        randomCol = Math.floor(Math.random() * (this.columnsNb));
        if (this.cells[randomRow][randomCol].content == cStandardFilledCell) { validPositionFound = true; }
      }
          
      // Get a random bonus type
      const randomBonus = this.bonusHandler.bonusRandomSelect().bonusID;
      //assigned  randomBonus.bonusID if randomBonus is not null, otherwise assign null
      const randomBonusKey = randomBonus ? randomBonus.bonusID : null;  
      
      // Assign the bonus type to the position
      this.cells[randomRow][randomCol].content = randomBonusKey;
    }
  }

  // Check if the tetrimino can move to the given position
  isValidPosition(pTetrimino, pNewPosition) {
    for (let row = 0; row < pTetrimino.shape.length; row++) {
      for (let col = 0; col < pTetrimino.shape[row].length; col++) {
        if (pTetrimino.shape[row][col] !== 0) {
          // calculate new position for each non empty tetromino unit
          let newRow = row + pNewPosition.y;
          let newCol = col + pNewPosition.x;

          if (
            // if new position is out of the grid
            newRow < 0 || // top & bottom
            newRow >= this.rowsNb ||
            newCol < 0 || // left & right
            newCol >= this.columnsNb ||
            this.cells[newRow][newCol].content !== 0 // or if new cells is non empty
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
      if (this.cells[row][pCol].content !== cEmptyPos) {
        // Return the index of the first occupied cell found
        return row;
      }
    }
    // Return -1 if no occupied cell found in the column
    return (this.rowsNb);
  }

  // if pBonusKey exists,  it retrieves the corresponding color value from the cBonusTypes 
  getBonusColor(pBonusKey) {
    if (cBonusTypes.hasOwnProperty(pBonusKey)) {
      return cBonusTypes[pBonusKey].color;
    }
    return cDefaultBonusColor;
  }

  // Draw a bonus at the defined position with its letter in the middle
  drawBonus(pBonusID, pX, pY, pBonusSize) {
    
    if (pBonusID in cBonusTypes) {
      const bonusColor = this.getBonusColor(pBonusID);
      
      push(); // Save current drawing context

      // Set the fill and stroke properties for the bonus pastille
      fill(bonusColor);
      stroke(255);
      strokeWeight(1);

      // Draw the bonus pastille
      ellipse(pX, pY, pBonusSize, pBonusSize);

      // Set the text properties for the bonus letter
      textSize(pBonusSize * 0.8);
      textAlign(CENTER, CENTER);
      textStyle(BOLD);

      // Set the fill color for the bonus letter to white
      fill(255);

      // Draw the bonus letter at the center of the pastille
      text(pBonusID, pX, pY + 1);

      pop();    // restore context
    }
  }

  // Display the grid on the canvas
  displayGrid(pxOffset, pyOffset, pCellsize) {

    // Draw a grey background for the grid
    fill(cColorDarkGrey);
    strokeWeight(1);
    rect(pxOffset, pyOffset, this.columnsNb * pCellsize, this.rowsNb * pCellsize);

    // Draw the grid cells
    stroke(cGreyBackground); // set stroke color to medium grey

    for (let row = 0; row < this.rowsNb; row++) {
      for (let col = 0; col < this.columnsNb; col++) {
        // Calculate top left position of current cell
        let x = col * this.cellSize + pxOffset;
        let y = row * this.cellSize + pyOffset;

        // Draw the cell if it's not empty
        if (this.cells[row][col].content == cEmptyPos) {
          //fill(this.cells[row][col]);
          fill(cWhiteColor);
        } else if (this.cells[row][col].content == cHighLightedCell) {
          // Cell to highlight
          fill(50);
        } else if (this.cells[row][col].content == cStandardFilledCell) {
          fill(cMediumGrey); // Fill the empty cells with white
        }
        rect(x, y, this.cellSize, this.cellSize);
      }
    }

    // Draw the bonuses
    for (let row = 0; row < this.rowsNb; row++) {
      for (let col = 0; col < this.columnsNb; col++) {
        const cellValue = this.cells[row][col].content;      
        const bonusX = col * pCellsize + pCellsize / 2 + pxOffset ;
        const bonusY = row * pCellsize + pCellsize / 2 + pyOffset ;
        this.drawBonus(cellValue, bonusX, bonusY, pCellsize);

      }
    }
  }
}
