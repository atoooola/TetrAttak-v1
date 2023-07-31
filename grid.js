import * as constants from './constants.js';
export class Grid {
    constructor(pNbRows, pNbColumns, pCellSize, pPlayerID, pEventbus, pBonusHandler, pP5Handler, pSimulationMode = false) {
        // Grid definition
        this._rowsNb = pNbRows;
        this._columnsNb = pNbColumns;
        this._cellSize = pCellSize;
        // Status
        this._isWaiting = false;
        this._simulationMode = pSimulationMode;
        // Grid content
        this._cells = []; // Array containing grid cells
        // Context
        this._playerID = pPlayerID;
        // Handler
        this._eventBus = pEventbus;
        this._bonusHandler = pBonusHandler;
        this._p5 = pP5Handler;
        // Setup an array of arrays with this._rowsNb  rows and this._columnsNb  columns.
        // initialized each cell with the value constants.cEmptyPos
        // Array.from() method will create a new array with the length of this._rowsNb.
        // For each row, it will call the arrow function to create a new array with the length of this._columnsNb and fill it with 0.
        // this._cells = Array.from({ length: this._rowsNb }, () => Array(this._columnsNb).fill(0));
        for (let i = 0; i < this._rowsNb; i++) {
            // this._cells[i] = new Array(this._columnsNb).fill({ weight: cDefaultCellWeight, content: cEmptyPos, effect: null, timeToLive: cInfiniteTTL });
            this._cells[i] = new Array(this._columnsNb);
            for (let j = 0; j < this._columnsNb; j++) {
                this.setupStandardCell(i, j, constants.cEmptyPos);
            }
        }
    }
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // Getter & Setter for public parameters
    // ////////////////////////////////////////////////////////////////////////////////////////////
    get rowsNb() { return this._rowsNb; }
    get columnsNb() { return this._columnsNb; }
    get cellSize() { return this._cellSize; }
    get simulationMode() { return this._simulationMode; }
    get cells() { return this._cells; }
    get bonusHandler() { return this._bonusHandler; }
    set rowsNb(rowsNb) { this._rowsNb = rowsNb; }
    set columnsNb(columnsNb) { this._columnsNb = columnsNb; }
    set cellSize(cellSize) { this._cellSize = cellSize; }
    set simulationMode(simulationMode) { this._simulationMode = simulationMode; }
    set cells(cells) { this._cells = cells; }
    set bonusHandler(bonusHandler) { this._bonusHandler = bonusHandler; }
    /// TEST GRID STATES  /////////////////////////////////////////////////////////////////////
    // isCellEmpty(pRow, pCol)
    // isLineEmpty(row)
    // isLineComplete(pRow)
    // isValidPosition(pTetrimino, pNewPosition)
    // firstNonEmptyRow()
    // getHighestOccupiedRowInColumn(pCol)
    /**
     * return "true" if the cell in the grid is equal is empty (==constants.cEmptyPos)
     * @param {number} pRow cell row#
     * @param {number} pCol cell col#
     * @return {*}  {boolean}
     * @memberof Grid
     */
    isCellEmpty(pRow, pCol) {
        return this._cells[pRow][pCol].content === constants.cEmptyPos;
    }
    // 
    /**
     * return "true" If all cells in the row  are empty  (iequal to constants.cEmptyPos),
     * @private
     * @param {number} pRow row#
     * @return {*}  {Boolean}
     * @memberof Grid
     */
    isLineEmpty(pRow) {
        // If all cells in the row satisfie the condition, the every() method returns true. Otherwise, it returns false.
        return this._cells[pRow].every((cell) => cell.content === constants.cEmptyPos);
    }
    // Check if a row is complete (at least one constants.cEmptyPos position)
    isLineComplete(pRow) {
        for (let col = 0; col < this._columnsNb; col++) {
            if (this._cells[pRow][col].content === constants.cEmptyPos) {
                return false;
            }
        }
        return true;
    }
    // Check if the tetrimino can move to the given position
    isValidPosition(pTetriminoShape, pNewPosition) {
        for (let row = 0; row < pTetriminoShape.shape.length; row++) {
            for (let col = 0; col < pTetriminoShape.shape[row].length; col++) {
                if (pTetriminoShape.shape[row][col] !== 0) {
                    // calculate new position for each non empty tetromino unit
                    let newRow = row + pNewPosition.y;
                    let newCol = col + pNewPosition.x;
                    if (
                    // if new position is out of the grid
                    newRow < 0 || // top & bottom
                        newRow >= this._rowsNb ||
                        newCol < 0 || // left & right
                        newCol >= this._columnsNb ||
                        this._cells[newRow][newCol].content !== constants.cEmptyPos // or if new cells is non empty
                    ) {
                        return false;
                    }
                }
            }
        }
        return true;
    }
    // return the row# of the first row in order containing a filled cell
    // return -1 if the grid is empty
    firstNonEmptyRow() {
        for (let row = 0; row < this._rowsNb; row++) {
            for (let col = 0; col < this._columnsNb; col++) {
                if (this._cells[row][col].content == constants.cStandardFilledCell) {
                    return row;
                }
            }
        }
        return -1; // Return -1 if no non-empty row is found
    }
    // Return the index of the highest occupied row/line the column of the grid passed as parameter
    // Return rowsNb + 1 if the row is empty
    getHighestOccupiedRowInColumn(pCol) {
        // Iterate from top (0 index) to bottom for the specified column
        for (let row = 0; row < this._rowsNb; row++) {
            // Check if the cell is occupied
            if (this._cells[row][pCol].content !== constants.cEmptyPos) {
                // Return the index of the first occupied cell found
                return row;
            }
        }
        // Return -1 if no occupied cell found in the column
        return this._rowsNb;
    }
    /// ACTIONS ON GRID  /////////////////////////////////////////////////////////////////////
    // setupStandardCell(pRow, pCol, pValue )
    // clone()
    // setup a cell at pRowand pCol position to pValue
    // weight will be cDefaultCellWeight if not set
    // with all other attributes effect and timeToLive to standard values
    setupStandardCell(pRow, pCol, pValue, pWeight = constants.cDefaultCellWeight) {
        this._cells[pRow][pCol] = {
            weight: pWeight,
            content: pValue,
            effect: constants.cDefaultCellEffect,
            timeToLive: constants.cDefaultCellTimeToLive,
        };
    }
    // creates a new instance of the Grid class with the same properties as the original grid
    // useful for the PlayerBot that needs a copy of the grid to simulate moves
    clone() {
        const clonedGrid = new Grid(this._rowsNb, this._columnsNb, this._cellSize, this._playerID, this._eventBus, this._bonusHandler, this._p5);
        // Create a deep copy using JSON.parse() and JSON.stringify()
        // This is working since there is no ethod() or prototypes definition to copy
        //const clonedGridCells = JSON.parse(JSON.stringify(this._cells));
        // Copy the _cells data to the clonedGrid
        clonedGrid._cells = JSON.parse(JSON.stringify(this._cells));
        // for (let row = 0; row < this._rowsNb; row++) {
        //   // copies values of the cells array using the slice() method to creates a shallow copy of the array,.
        //   // This ensures that the clonedGrid has a separate copy of the cells array.
        //   clonedGrid.cells[row] = this._cells[row].slice();
        // }
        // // Make a deep copy of the grid
        // for (let row = 0; row < this._rowsNb; row++) {
        //   clonedGrid.cells[row] = [];
        //   for (let col = 0; col < this._columnsNb; col++) {
        //       const cell:Cell = this._cells[row][col];
        //       // Manually copying each property of the Cell object.
        //       clonedGrid.cells[row][col] = {
        //           weight: cell.weight,
        //           content: cell.content,
        //           effect: cell.effect,
        //           timeToLive: cell.timeToLive
        //       };
        //   }
        // }
        return clonedGrid;
    }
    /// ACTIONS ON GRID  /////////////////////////////////////////////////////////////////////
    // removeCompletedLines()
    // removeLine(pRow)
    // removeAllLine()
    // clearBonuses()
    // highlightLine(pRow)
    // addTetriminoToGrid(pTetrimino)
    // addBonus(pNbBonus)
    // raiseGrid(pNbLinesCleared)
    // removeCompletedLines()
    // getLineBonuses(row)
    // async removeCompletedLinesAndDisplayBlink(pDisplay = true)
    // Remove a line by setting all its values to constants.cEmptyPos
    // Then shift down all lines above
    removeLine(pRow) {
        //if (constants.cDebugGridClass == true) {
        //  this.dumpGrid();
        //}
        for (let row = pRow; row > 0; row--) {
            if (row == pRow) {
                this._cells[row].forEach((cell, col) => {
                    // Decrease the weight by one for the completed row
                    cell.weight -= 1;
                    if (cell.content == constants.cHighLightedCell) {
                        cell.content = constants.cStandardFilledCell;
                    } // Remove the highlighted effect
                });
            }
            for (let col = 0; col < this._columnsNb; col++) {
                // Shift down the cell if all its weight can be removed (==0)
                if (this._cells[row][col].weight <= 0) {
                    for (let iRow = row; iRow > 0; iRow--) {
                        this._cells[iRow][col] = this._cells[iRow - 1][col];
                    }
                    // Create a new first cell
                    this._cells[0][col] = {
                        weight: constants.cDefaultCellWeight,
                        content: constants.cEmptyPos,
                        effect: constants.cDefaultCellEffect,
                        timeToLive: constants.cInfiniteTTL,
                    };
                }
            }
        }
        if (constants.cDebugGridClass == true) {
            console.log('removeline(' + pRow + ')');
            this.dumpGrid();
        }
    }
    // Remove a line & reset all cells attributes
    // Then shift down all lines above
    removeAllLine() {
        // Shift all lines above the given row down by one
        for (let row = 0; row < this._rowsNb; row++) {
            for (let col = 0; col < this._columnsNb; col++) {
                // uses ... spread syntax to create a shallow copy of the cell object into a new object.
                this._cells[row][col] = {
                    weight: constants.cDefaultCellWeight,
                    content: constants.cEmptyPos,
                    effect: constants.cDefaultCellEffect,
                    timeToLive: constants.cInfiniteTTL,
                };
            }
        }
    }
    // Clear all the bonuses in the grid by setting their content to constants.cEmptyPos
    clearBonuses() {
        for (let row = 0; row < this._rowsNb; row++) {
            for (let col = 0; col < this._columnsNb; col++) {
                if (this._cells[row][col].content in this._bonusHandler.bonusTypes) {
                    this._cells[row][col].content = constants.cStandardFilledCell;
                }
            }
        }
    }
    highlightLine(pRow) {
        for (let col = 0; col < this._columnsNb; col++) {
            this._cells[pRow][col].content = constants.cHighLightedCell; // Assign cHighLightedCell to indicate a highlighted cell
        }
    }
    // Add a tetrimino to the grid when it reach bottom or blocked (isValidPosition == false)
    addTetriminoToGrid(pTetrimino) {
        // Transfer the color of each unit of the tetrimino to the grid cells array
        for (let row = 0; row < pTetrimino.shapeObject.shape.length; row++) {
            for (let col = 0; col < pTetrimino.shapeObject.shape[row].length; col++) {
                if (pTetrimino.shapeObject.shape[row][col] !== 0) {
                    const newRow = row + pTetrimino.position.y;
                    const newCol = col + pTetrimino.position.x;
                    this.setupStandardCell(newRow, newCol, constants.cStandardFilledCell, pTetrimino.shapeObject.weight);
                }
            }
        }
    }
    // Add random bonus in one of the filled cell of the grid
    // taking into account the various probabilities of each bonus
    addBonusInActivePlayerGrid(pNbBonus) {
        let firstNonEmptyRow = this.firstNonEmptyRow(); // limit bad allocation by limiting search to nonEmpty rows
        // if no bonus can be added because the grid is empty, add enough cells on the last row
        if (firstNonEmptyRow == -1) {
            // cannot provide more bonus than columns
            if (pNbBonus > this._columnsNb) {
                pNbBonus = this._columnsNb;
            }
            firstNonEmptyRow = this._rowsNb - 1;
            for (let col = 0; col < pNbBonus; col++) {
                this.setupStandardCell(firstNonEmptyRow, col, constants.cStandardFilledCell);
            }
        }
        // Limit the number of bonus to be added to the number of standard filled blocks available
        let availableBlocks = 0;
        for (let row = firstNonEmptyRow; row < this._rowsNb; row++) {
            for (let col = 0; col < this._columnsNb; col++) {
                if (this._cells[row][col].content === constants.cStandardFilledCell) {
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
            let randomRow = 0;
            let randomCol = 0;
            // Check if random position is filled and so, available for a bonus
            while (validPositionFound == false) {
                // Generate a random position within the grid
                randomRow = firstNonEmptyRow + Math.floor(Math.random() * (this._rowsNb - firstNonEmptyRow));
                randomCol = Math.floor(Math.random() * this._columnsNb);
                if (this._cells[randomRow][randomCol].content == constants.cStandardFilledCell) {
                    validPositionFound = true;
                }
            }
            // Get a random bonus type
            const randomBonusID = this._bonusHandler.bonusRandomSelect().bonusID;
            // Assign the bonus type to the position
            this._cells[randomRow][randomCol].content = randomBonusID;
        }
    }
    // raise grid by several lines following another player attack
    raiseGrid(pNbLinesCleared) {
        if (pNbLinesCleared == 0) {
            return;
        }
        else {
            // If top lines going up are not empty, the game is over
            for (let row = 0; row < pNbLinesCleared; row++) {
                if (!this.isLineEmpty(row)) {
                    this._eventBus.emit(constants.cEventGameOver, this._playerID);
                    return;
                }
            }
            // Shift all existing rows up by pNbLinesCleared
            // and reuse the ones moving out of the grid to the top
            // Step 1: Save the first pNbLinesCleared rows in a new array
            const savedRows = this._cells.slice(0, pNbLinesCleared);
            // Step 2: Shift up the remaining rows in the this._cells array
            for (let row = 0; row < this._rowsNb - pNbLinesCleared; row++) {
                this._cells[row] = this._cells[row + pNbLinesCleared];
            }
            // Step 3: Append the saved pNbLinesCleared rows to the bottom of the this._cells array
            for (let row = this._rowsNb - pNbLinesCleared, savedRowIndex = 0; row < this._cells.length; row++, savedRowIndex++) {
                this._cells[row] = savedRows[savedRowIndex];
            }
            // Add new rows at the bottom with a random missing cell
            // remove +1 since tab rows start at 0
            for (let row = this._cells.length - pNbLinesCleared; row < this._cells.length; row++) {
                // select randomly empty cell position
                const randomMissingCell = Math.floor(Math.random() * this._columnsNb);
                for (let column = 0; column < this._cells[row].length; column++) {
                    if (column === randomMissingCell) {
                        this._cells[row][column] = { weight: 1, content: constants.cEmptyPos, effect: constants.cDefaultCellEffect, timeToLive: constants.cInfiniteTTL };
                    }
                    else {
                        this._cells[row][column] = { weight: 1, content: constants.cStandardFilledCell, effect: constants.cDefaultCellEffect, timeToLive: constants.cInfiniteTTL };
                    }
                }
            }
        }
    }
    // Check for completed lines, remove them and shift the remaining lines down
    // return the number of lines deleted between 0 and 4
    removeCompletedLines() {
        let linesToBeCleared = 0; // compute the number of lines cleared for bonus score calculation
        for (let row = this._rowsNb - 1; row >= 0;) {
            if (this.isLineComplete(row)) {
                // remove the line in the grid & increase removedline
                this.removeLine(row);
                linesToBeCleared++;
            }
            else {
                row--;
            }
        }
        return linesToBeCleared;
    }
    // Return an array with the list of bonusID in the specified row# of the grid
    getBonusIntoLine(row) {
        const bonuses = [];
        for (let col = 0; col < this._columnsNb; col++) {
            // Create a copy of the cell object
            const cell = Object.assign({}, this._cells[row][col]);
            if (cell.content in this._bonusHandler.bonusTypes) {
                bonuses.push(cell.content);
            }
        }
        return bonuses;
    }
    // Check for completed lines, remove them and shift the remaining lines down
    // Set completed line to dark gray in the grid for brief display before removal
    // if at least two lines are cleared, generate bonus in the player grid
    // Emit "constants.cEventLinesCleared" event with the number of lines cleared
    // If not in simulation mode, Emit "constants.cEventBonusesWon" event with the Bonus that were present in the lines cleared
    // return the number of lines deleted between 0 and 4
    async removeCompletedLinesAndDisplayBlink(pDisplay = true) {
        let linesToBeCleared = 0; // compute the number of lines cleared for bonus score calculation
        const bonusesWon = []; // array to store the bonuses won in the completed lines
        // If the code is already waiting, return immediately
        if (this._isWaiting == true && pDisplay == true) {
            return linesToBeCleared;
        }
        for (let row = this._rowsNb - 1; row >= 0; row--) {
            // Highlight all the rows completed and count the number
            if (this.isLineComplete(row) == true) {
                if (this._simulationMode == false) {
                    const lineBonuses = this.getBonusIntoLine(row); // get the bonuses present in the completed line
                    if (lineBonuses.length > 0) {
                        bonusesWon.push(...lineBonuses); // add the line bonuses to the overall bonuses won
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
            if (pDisplay == true) {
                this._isWaiting = true; // Prevent multiple execution & score calculation during the waiting delay
                await this.delay(constants.cRemovedLineDelay); // Wait for 200 ms
                this._isWaiting = false; // Reset the flag, allowing the code to be executed again
            }
            linesToBeCleared = this.removeCompletedLines();
            // if at least two lines are cleared, generate bonus in the player grid
            if (linesToBeCleared > 1) {
                // Generate bonus when two lines or more are cleared
                this.addBonusInActivePlayerGrid(linesToBeCleared - 1);
            }
            if (this._simulationMode === false) {
                this._eventBus.emit(constants.cEventLinesCleared, this._playerID, linesToBeCleared);
                if (bonusesWon.length > 0) {
                    this._eventBus.emit(constants.cEventBonusesWon, this._playerID, bonusesWon);
                }
            }
        }
        return linesToBeCleared;
    }
    async delay(pDelayMs) {
        // creates a "Promise" object to handle asynchronous operations 
        // A Promise is an object that represents the eventual completion (or failure) of an asynchronous operation and its resulting value.
        // resolve function should be called with the resulting value when the asynchronous operation is successful.
        return new Promise((resolve) => setTimeout(resolve, pDelayMs));
    }
    // Display the grid on the canvas
    displayGrid(pxOffset, pyOffset, pCellsize) {
        // Draw a grey background for the grid
        this._p5.fill(constants.cColorDarkGrey);
        this._p5.strokeWeight(1);
        this._p5.rect(pxOffset, pyOffset, this._columnsNb * pCellsize, this._rowsNb * pCellsize);
        // Draw the grid cells
        this._p5.stroke(constants.cGreyBackground); // set stroke color to medium grey
        for (let row = 0; row < this._rowsNb; row++) {
            for (let col = 0; col < this._columnsNb; col++) {
                // Calculate top left position of current cell
                let x = col * this._cellSize + pxOffset;
                let y = row * this._cellSize + pyOffset;
                // Get the cell's weight
                let cellWeight = this._cells[row][col].weight;
                // Define the color based on the cell's content and weight
                // for each weight above 1, the cell color will be 20% darker
                let cellColor;
                if (this._cells[row][col].content === constants.cEmptyPos) {
                    cellColor = constants.cWhiteColor;
                }
                else if (this._cells[row][col].content === constants.cHighLightedCell) {
                    cellColor = constants.cColorHighLightedCell;
                    //      } else if (this._cells[row][col].content === constants.cStandardFilledCell) {
                }
                else {
                    // otherwize : constants.cStandardFilledCell or bonusTypes         
                    // darken by cWeightDarkeningFactor% the cell each time the weight increase by one (above 1)
                    const colorMultiplier = Math.pow(constants.cWeightDarkeningFactor, cellWeight - 1);
                    cellColor = constants.cColorMediumGrey.map((value) => value * colorMultiplier);
                }
                // Draw the cell with the defined color
                this._p5.fill(cellColor);
                this._p5.rect(x, y, this._cellSize, this._cellSize);
            }
        }
        // Draw the bonuses
        for (let row = 0; row < this._rowsNb; row++) {
            for (let col = 0; col < this._columnsNb; col++) {
                const cellValue = this._cells[row][col].content;
                // Check if the cell contains a Bonus
                if (cellValue in this._bonusHandler.bonusTypes) {
                    const bonusX = col * pCellsize + pCellsize / 2 + pxOffset;
                    const bonusY = row * pCellsize + pCellsize / 2 + pyOffset;
                    this._bonusHandler.drawBonus(cellValue, bonusX, bonusY, pCellsize * constants.cBonusDrawSizeFactor);
                }
            }
        }
    }
    dumpGrid() {
        this._cells.forEach((rowCells, rowIndex) => {
            let rowString = '';
            // Display cell content
            rowCells.forEach((cell, col) => {
                if (col < this._columnsNb) {
                    let cellString = '';
                    if (cell.content in this._bonusHandler.bonusTypes) {
                        cellString = `${cell.content}`;
                    }
                    else if (cell.content === constants.cEmptyPos) {
                        cellString = ' ';
                    }
                    else if (cell.content === constants.cStandardFilledCell) {
                        cellString = `${cell.content}`;
                    }
                    else {
                        // cellString = `${cell.weight}`;
                        cellString = `${cell.content}`;
                    }
                    rowString += `${cellString[0]}` + ' '; // Gets only the first character of cell content
                }
            });
            // add separator
            rowString += " \\\ ";
            // add weight on the same line
            rowCells.forEach((cell, col) => {
                if (col < this._columnsNb) {
                    let cellString;
                    if (cell.weight < 0) {
                        cellString = `${cell.weight}`; // This will produce "-1"
                    }
                    else {
                        cellString = `0${cell.weight}`; // This will produce "00", "01", "02", ... "09"
                    }
                    rowString += `${cellString}` + ' '; // Gets only the first character of cell content
                }
            });
            console.log(`Row ${(rowIndex + 1).toString().padStart(2, '0')}: ${rowString}`); // Adds leading zero to single-digit row numbers
        });
    }
}
//# sourceMappingURL=grid.js.map