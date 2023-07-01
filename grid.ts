class Grid {
    rowsNb: number;
    columnsNb: number;
    cellSize: number;
    isWaiting: boolean;
    simulationMode: boolean;
    cells: { weight: number; content: number | string; effect: null | any; timeToLive: number }[];
    playerID: string;
    eventBus: EventBus;
    bonusHandler: any;
    
    // Manage grid of pNbRows and pNbColumns with each cell of pCellSize pixels
    // Start level is set up at the beginning
    // Level will impact tetrimino speed
    constructor(
      pNbRows: number,
      pNbColumns: number,
      pCellSize: number,
      pPlayerID: number,
      pEventbus: EventBus,
      pBonusHandler: BonusHandler,
      pSimulationMode = false
    ) {
      // Grid definition
      this.rowsNb = pNbRows;
      this.columnsNb = pNbColumns;
      this.cellSize = pCellSize;
  
      // Status
      this.isWaiting = false; // prevent code from being executed multiple times while waiting for async delay
      this.simulationMode = pSimulationMode; // Simulation mode enables blocking event management when simulating bot move
  
      // Grid content
      this.cells = []; // Array containing grid cells
  
      // Context
      this.playerID = pPlayerID;
  
      // Handler
      this.eventBus = pEventbus;
      this.bonusHandler = pBonusHandler;
  
      // Setup an array of arrays with this.rowsNb rows and this.columnsNb columns.
      // Initialize each cell with the value cEmptyPos
      // Array.from() method will create a new array with the length of this.rowsNb.
      // For each row, it will call the arrow function to create a new array with the length of this.columnsNb and fill it with 0.
      // this.cells = Array.from({ length: this.rowsNb }, () => Array(this.columnsNb).fill(0));
      for (let i = 0; i < this.rowsNb; i++) {
        // this.cells[i] = new Array(this.columnsNb).fill({ weight: cDefaultCellWeight, content: cEmptyPos, effect: null, timeToLive: cInfiniteTTL });
        this.cells[i] = new Array(this.columnsNb);
        for (let j = 0; j < this.columnsNb; j++) {
          this.setupStandardCell(i, j, cEmptyPos);
        }
      }
    }
  
    // Test grid states
    // isCellEmpty(pRow, pCol)
    // isLineEmpty(row)
    // isLineComplete(pRow)
    // isValidPosition(pTetrimino, pNewPosition)
    // firstNonEmptyRow()
    // getHighestOccupiedRowInColumn(pCol)
  
    // Checks if a specific cell in the grid is equal to cEmptyPos, indicating an empty cell.
    // If the cell is empty, it returns true; otherwise, it returns false.
    isCellEmpty(pRow: number, pCol: number): boolean {
      return this.cells[pRow][pCol].content === cEmptyPos;
    }
  
    // If all cells in the row satisfy the condition (i.e., their content property is equal to cEmptyPos),
    // the every() method returns true. Otherwise, it returns false.
    isLineEmpty(row: number): boolean {
      return this.cells[row].every((cell) => cell.content === cEmptyPos);
    }
  
    // Check if a row is complete (at least one cEmptyPos position)
    isLineComplete(pRow: number): boolean {
      for (let col = 0; col < this.columnsNb; col++) {
        if (this.cells[pRow][col].content === cEmptyPos) {
          return false;
        }
      }
      return true;
    }
  
    // Check if the tetrimino can move to the given position
    isValidPosition(pTetriminoShape: TetriminoShape, pNewPosition: Position): boolean {
      for (let row = 0; row < pTetriminoShape.shape.length; row++) {
        for (let col = 0; col < pTetriminoShape.shape[row].length; col++) {
          if (pTetriminoShape.shape[row][col] !== 0) {
            // calculate new position for each non-empty tetromino unit
            const newRow = row + pNewPosition.y;
            const newCol = col + pNewPosition.x;
  
            if (
              // if new position is out of the grid
              newRow < 0 || // top & bottom
              newRow >= this.rowsNb ||
              newCol < 0 || // left & right
              newCol >= this.columnsNb ||
              this.cells[newRow][newCol].content !== 0 // or if new cell is non-empty
            ) {
              return false;
            }
          }
        }
      }
      return true;
    }
  
    // return the row number of the first non-empty row in the grid
    // return -1 if the grid is empty
    firstNonEmptyRow(): number {
      for (let row = 0; row < this.rowsNb; row++) {
        for (let col = 0; col < this.columnsNb; col++) {
          if (this.cells[row][col].content == cStandardFilledCell) {
            return row;
          }
        }
      }
      return -1; // Return -1 if no non-empty row is found
    }
  
    // Return the index of the highest occupied row/line in the column of the grid passed as parameter
    // Return rowsNb + 1 if the row is empty
    getHighestOccupiedRowInColumn(pCol: number): number {
      // Iterate from top (0 index) to bottom for the specified column
      for (let row = 0; row < this.rowsNb; row++) {
        // Check if the cell is occupied
        if (this.cells[row][pCol].content !== cEmptyPos) {
          // Return the index of the first occupied cell found
          return row;
        }
      }
      // Return -1 if no occupied cell found in the column
      return this.rowsNb;
    }
  
    // ACTIONS ON GRID
  
    // setup a cell at pRow and pCol position to pValue
    // weight will be cDefaultCellWeight if not set
    // with all other attributes effect and timeToLive to standard values
    setupStandardCell(pRow: number, pCol: number, pValue: number, pWeight: number = cDefaultCellWeight): void {
      this.cells[pRow][pCol] = {
        weight: pWeight,
        content: pValue,
        effect: cDefaultCellEffect,
        timeToLive: cDefaultCellTimeToLive,
      };
    }
  
    // creates a new instance of the Grid class with the same properties as the original grid
    // useful for the PlayerBot that needs a copy of the grid to simulate moves
    clone(): Grid {
      const clonedGrid = new Grid(
        this.rowsNb,
        this.columnsNb,
        this.cellSize,
        this.playerID,
        this.eventBus,
        this.bonusHandler
      );
      for (let row = 0; row < this.rowsNb; row++) {
        // copies values of the cells array using the slice() method to create a shallow copy of the array.
        // This ensures that the clonedGrid has a separate copy of the cells array.
        clonedGrid.cells[row] = this.cells[row].slice();
      }
  
      return clonedGrid;
    }
  
    // ACTIONS ON GRID
  
    // Remove a line by setting all its values to cEmptyPos
    // Then shift down all lines above
    removeLine(pRow: number): void {
      // Shift all lines above the given row down by one
      for (let i = pRow - 1; i >= 0; i--) {
        for (let col = 0; col < this.columnsNb; col++) {
          // uses ... spread syntax to create a shallow copy of the cell object into a new object.
          this.cells[i + 1][col] = { ...this.cells[i][col] };
        }
      }
      // Create a new empty line
      // this.cells[0] = new Array(this.columnsNb).fill({ weight: 1, content: cEmptyPos, effect: null, timeToLive: cInfiniteTTL });
      this.cells[0] = new Array(this.columnsNb);
      for (let col = 0; col < this.columnsNb; col++) {
        this.setupStandardCell(0, col, cEmptyPos);
      }
    }
  
    // Remove a line & reset all cells attributes
    // Then shift down all lines above
    removeAllLine(): void {
      // Shift all lines above the given row down by one
      for (let row = 0; row < this.rowsNb; row++) {
        for (let col = 0; col < this.columnsNb; col++) {
          // uses ... spread syntax to create a shallow copy of the cell object into a new object.
          this.cells[row][col] = { weight: cDefaultCellWeight, content: cEmptyPos, effect: null, timeToLive: cInfiniteTTL };
        }
      }
    }
  
    // Clear all the bonuses in the grid by setting their content to cEmptyPos
    clearBonuses(): void {
      for (let row = 0; row < this.rowsNb; row++) {
        for (let col = 0; col < this.columnsNb; col++) {
          if (this.cells[row][col].content in this.bonusHandler.bonusTypes) {
            this.cells[row][col].content = cStandardFilledCell;
          }
        }
      }
    }
  
    highlightLine(pRow: number): void {
      for (let col = 0; col < this.columnsNb; col++) {
        this.cells[pRow][col].content = cHighLightedCell; // Assign cHighLightedCell to indicate a highlighted cell
      }
    }
  
    // Add a tetrimino to the grid when it cannot move anymore (isValidPosition == false)
    addTetriminoToGrid(pTetrimino: Tetrimino): void {
      // Transfer the color of each non-empty tetromino cell to the grid
      for (let row = 0; row < pTetrimino.shapeObject.shape.length; row++) {
        for (let col = 0; col < pTetrimino.shapeObject.shape[row].length; col++) {
          if (pTetrimino.shapeObject.shape[row][col] !== 0) {
            const newRow = row + pTetrimino.position.y;
            const newCol = col + pTetrimino.position.x;
            this.setupStandardCell(newRow, newCol, cStandardFilledCell, pTetrimino.shapeObject.weight);
          }
        }
      }
    }
  
    // Add random bonus in one of the filled cells of the grid
    // taking into account the various probabilities of each bonus
    addBonusInActivePlayerGrid(pNbBonus: number): void {
      // retrieve an array of all the keys present in the cBonusTypes object.
      // const bonusKeys = Object.keys(cBonusTypes);
      let firstNonEmptyRow = this.firstNonEmptyRow(); // limit bad allocation by limiting search to nonEmpty rows
  
      //if no bonus can be added because the grid is empty, add enough cells on the last row
      if (firstNonEmptyRow == -1) {
        // cannot provide more bonus than columns
        if (pNbBonus > this.columnsNb) {
          pNbBonus = this.columnsNb;
        }
        firstNonEmptyRow = this.rowsNb - 1;
        for (let col = 0; col < pNbBonus; col++) {
          this.setupStandardCell(firstNonEmptyRow, col, cStandardFilledCell);
        }
      }
  
      // Limit the number of bonuses to be added to the number of standard filled blocks available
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
  
      // Process each bonus to be added to the player grid
      for (let i = 0; i < pNbBonus; i++) {
        let validPositionFound = false;
        let randomRow;
        let randomCol;
  
        // Check if random position is filled and so, available for a bonus
        while (validPositionFound == false) {
          // Generate a random position within the grid
          randomRow = firstNonEmptyRow + Math.floor(Math.random() * (this.rowsNb - firstNonEmptyRow));
          randomCol = Math.floor(Math.random() * this.columnsNb);
          if (this.cells[randomRow][randomCol].content == cStandardFilledCell) {
            validPositionFound = true;
          }
        }
  
        // Get a random bonus type
        const randomBonusID = this.bonusHandler.bonusRandomSelect().bonusID;
  
        // Assign the bonus type to the position
        this.cells[randomRow][randomCol].content = randomBonusID;
      }
    }
  
    // Raise the grid by several lines following another player's attack
    raiseGrid(pNbLinesCleared: number): void {
      if (pNbLinesCleared == 0) {
        return;
      } else {
        // If top lines going up are not empty, the game is over
        for (let row = 0; row < pNbLinesCleared; row++) {
          if (!this.isLineEmpty(row)) {
            this.eventBus.emit(cEventGameOver, this.playerID);
            return;
          }
        }
  
        // Shift all existing rows up by pNbLinesCleared
        // and reuse the ones moving out of the grid to the top
  
        // Step 1: Save the first pNbLinesCleared rows in a new array
        const savedRows = this.cells.slice(0, pNbLinesCleared);
        // Step 2: Shift up the remaining rows in the this.cells array
        for (let row = 0; row < this.rowsNb - pNbLinesCleared; row++) {
          this.cells[row] = this.cells[row + pNbLinesCleared];
        }
        // Step 3: Append the saved pNbLinesCleared rows to the bottom of the this.cells array
        for (let row = 0; row < pNbLinesCleared; row++) {
          this.cells[this.rowsNb - pNbLinesCleared + row] = savedRows[row];
        }
  
        // Reset the content of the raised rows to cEmptyPos
        for (let row = 0; row < pNbLinesCleared; row++) {
          for (let col = 0; col < this.columnsNb; col++) {
            this.setupStandardCell(row, col, cEmptyPos);
          }
        }
      }
    }
  
    // Update the grid by removing completed lines, adding bonuses, and raising the grid if necessary
    updateGrid(): void {
      let linesCleared = 0;
  
      for (let row = 0; row < this.rowsNb; row++) {
        if (this.isLineComplete(row)) {
          // Clear the line
          this.removeLine(row);
          linesCleared++;
          row--; // check the same row again after removing it
        }
      }
  
      // Add bonuses to the active player's grid
      this.addBonusInActivePlayerGrid(linesCleared);
  
      // Raise the grid if necessary
      this.raiseGrid(linesCleared);
    }
  }
  