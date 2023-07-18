var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import * as constants from './constants.js';
export class Grid {
    constructor(pNbRows, pNbColumns, pCellSize, pPlayerID, pEventbus, pBonusHandler, pSimulationMode = false) {
        // Grid definition
        this.rowsNb = pNbRows;
        this.columnsNb = pNbColumns;
        this.cellSize = pCellSize;
        // Status
        this.isWaiting = false;
        this.simulationMode = pSimulationMode;
        // Grid content
        this.cells = []; // Array containing grid cells
        // Context
        this.playerID = pPlayerID;
        // Handler
        this.eventBus = pEventbus;
        this.bonusHandler = pBonusHandler;
        // Setup an array of arrays with this.rowsNb  rows and this.columnsNb  columns.
        // initialized each cell with the value constants.cEmptyPos
        // Array.from() method will create a new array with the length of this.rowsNb.
        // For each row, it will call the arrow function to create a new array with the length of this.columnsNb and fill it with 0.
        // this.cells = Array.from({ length: this.rowsNb }, () => Array(this.columnsNb).fill(0));
        for (let i = 0; i < this.rowsNb; i++) {
            // this.cells[i] = new Array(this.columnsNb).fill({ weight: cDefaultCellWeight, content: cEmptyPos, effect: null, timeToLive: cInfiniteTTL });
            this.cells[i] = new Array(this.columnsNb);
            for (let j = 0; j < this.columnsNb; j++) {
                this.setupStandardCell(i, j, constants.cEmptyPos);
            }
        }
    }
    /// TEST GRID STATES  /////////////////////////////////////////////////////////////////////
    // isCellEmpty(pRow, pCol)
    // isLineEmpty(row)
    // isLineComplete(pRow)
    // isValidPosition(pTetrimino, pNewPosition)
    // firstNonEmptyRow()
    // getHighestOccupiedRowInColumn(pCol)
    // checks if a specific cell in the grid is equal to constants.cEmptyPos, indicating an empty cell.
    // If the cell is empty, it returns true; otherwise, it returns false.
    isCellEmpty(pRow, pCol) {
        return this.cells[pRow][pCol].content === constants.cEmptyPos;
    }
    // If all cells in the row satisfy the condition (i.e., their content property is equal to constants.cEmptyPos),
    // the every() method returns true. Otherwise, it returns false.
    isLineEmpty(row) {
        return this.cells[row].every((cell) => cell.content === constants.cEmptyPos);
    }
    // Check if a row is complete (at least one constants.cEmptyPos position)
    isLineComplete(pRow) {
        for (let col = 0; col < this.columnsNb; col++) {
            if (this.cells[pRow][col].content === constants.cEmptyPos) {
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
                        newRow >= this.rowsNb ||
                        newCol < 0 || // left & right
                        newCol >= this.columnsNb ||
                        this.cells[newRow][newCol].content !== constants.cEmptyPos // or if new cells is non empty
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
        for (let row = 0; row < this.rowsNb; row++) {
            for (let col = 0; col < this.columnsNb; col++) {
                if (this.cells[row][col].content == constants.cStandardFilledCell) {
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
        for (let row = 0; row < this.rowsNb; row++) {
            // Check if the cell is occupied
            if (this.cells[row][pCol].content !== constants.cEmptyPos) {
                // Return the index of the first occupied cell found
                return row;
            }
        }
        // Return -1 if no occupied cell found in the column
        return this.rowsNb;
    }
    /// ACTIONS ON GRID  /////////////////////////////////////////////////////////////////////
    // setupStandardCell(pRow, pCol, pValue )
    // clone()
    // setup a cell at pRowand pCol position to pValue
    // weight will be cDefaultCellWeight if not set
    // with all other attributes effect and timeToLive to standard values
    setupStandardCell(pRow, pCol, pValue, pWeight = constants.cDefaultCellWeight) {
        this.cells[pRow][pCol] = {
            weight: pWeight,
            content: pValue,
            effect: constants.cDefaultCellEffect,
            timeToLive: constants.cDefaultCellTimeToLive,
        };
    }
    // creates a new instance of the Grid class with the same properties as the original grid
    // useful for the PlayerBot that needs a copy of the grid to simulate moves
    clone() {
        const clonedGrid = new Grid(this.rowsNb, this.columnsNb, this.cellSize, this.playerID, this.eventBus, this.bonusHandler);
        for (let row = 0; row < this.rowsNb; row++) {
            // copies values of the cells array using the slice() method to creates a shallow copy of the array,.
            // This ensures that the clonedGrid has a separate copy of the cells array.
            clonedGrid.cells[row] = this.cells[row].slice();
        }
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
        if (constants.cDebugGridClass == true) {
            this.dumpGrid();
        }
        for (let row = pRow; row > 0; row--) {
            if (row == pRow) {
                this.cells[row].forEach((cell, col) => {
                    // Decrease the weight by one for the completed row
                    cell.weight -= 1;
                    if (cell.content == constants.cHighLightedCell) {
                        cell.content = constants.cStandardFilledCell;
                    } // Remove the highlighted effect
                });
            }
            for (let col = 0; col < this.columnsNb; col++) {
                // Shift down the cell if its weight is equal to 1
                if (this.cells[row][col].weight <= 0) {
                    for (let i = row; i > 0; i--) {
                        this.cells[i][col] = this.cells[i - 1][col];
                    }
                    // Create a new first cell
                    this.cells[0][col] = {
                        weight: constants.cDefaultCellWeight,
                        content: constants.cEmptyPos,
                        effect: null,
                        timeToLive: constants.cInfiniteTTL,
                    };
                }
            }
        }
        if (constants.cDebugGridClass == true) {
            this.dumpGrid();
        }
    }
    // Remove a line & reset all cells attributes
    // Then shift down all lines above
    removeAllLine() {
        // Shift all lines above the given row down by one
        for (let row = 0; row < this.rowsNb; row++) {
            for (let col = 0; col < this.columnsNb; col++) {
                // uses ... spread syntax to create a shallow copy of the cell object into a new object.
                this.cells[row][col] = {
                    weight: constants.cDefaultCellWeight,
                    content: constants.cEmptyPos,
                    effect: null,
                    timeToLive: constants.cInfiniteTTL,
                };
            }
        }
    }
    // Clear all the bonuses in the grid by setting their content to constants.cEmptyPos
    clearBonuses() {
        for (let row = 0; row < this.rowsNb; row++) {
            for (let col = 0; col < this.columnsNb; col++) {
                if (this.cells[row][col].content in this.bonusHandler.bonusTypes) {
                    this.cells[row][col].content = constants.cStandardFilledCell;
                }
            }
        }
    }
    highlightLine(pRow) {
        for (let col = 0; col < this.columnsNb; col++) {
            this.cells[pRow][col].content = constants.cHighLightedCell; // Assign cHighLightedCell to indicate a highlighted cell
        }
    }
    // Add a tetrimino to the grid when it cannot move anymore (isValidPosition == false)
    addTetriminoToGrid(pTetrimino) {
        // Transfer the color of each unit of the tetrimino to the grid cells array
        for (let row = 0; row < pTetrimino.shape.length; row++) {
            for (let col = 0; col < pTetrimino.shape[row].length; col++) {
                if (pTetrimino.shape[row][col] !== 0) {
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
            if (pNbBonus > this.columnsNb) {
                pNbBonus = this.columnsNb;
            }
            firstNonEmptyRow = this.rowsNb - 1;
            for (let col = 0; col < pNbBonus; col++) {
                this.setupStandardCell(firstNonEmptyRow, col, constants.cStandardFilledCell);
            }
        }
        // Limit the number of bonus to be added to the number of standard filled blocks available
        let availableBlocks = 0;
        for (let row = firstNonEmptyRow; row < this.rowsNb; row++) {
            for (let col = 0; col < this.columnsNb; col++) {
                if (this.cells[row][col].content === constants.cStandardFilledCell) {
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
            // Check if random position is filled and so, available for a bonus
            while (validPositionFound == false) {
                // Generate a random position within the grid
                randomRow = firstNonEmptyRow + Math.floor(Math.random() * (this.rowsNb - firstNonEmptyRow));
                randomCol = Math.floor(Math.random() * this.columnsNb);
                if (this.cells[randomRow][randomCol].content == constants.cStandardFilledCell) {
                    validPositionFound = true;
                }
            }
            // Get a random bonus type
            const randomBonusID = this.bonusHandler.bonusRandomSelect().bonusID;
            // Assign the bonus type to the position
            this.cells[randomRow][randomCol].content = randomBonusID;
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
                    this.eventBus.emit(constants.cEventGameOver, this.playerID);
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
            for (let row = this.rowsNb - pNbLinesCleared, savedRowIndex = 0; row < this.cells.length; row++, savedRowIndex++) {
                this.cells[row] = savedRows[savedRowIndex];
            }
            // Add new rows at the bottom with a random missing cell
            // remove +1 since tab rows start at 0
            for (let row = this.cells.length - pNbLinesCleared; row < this.cells.length; row++) {
                // select randomly empty cell position
                const randomMissingCell = Math.floor(Math.random() * this.columnsNb);
                for (let column = 0; column < this.cells[row].length; column++) {
                    if (column === randomMissingCell) {
                        this.cells[row][column] = { weight: 1, content: constants.cEmptyPos, effect: null, timeToLive: constants.cInfiniteTTL };
                    }
                    else {
                        this.cells[row][column] = { weight: 1, content: constants.cStandardFilledCell, effect: null, timeToLive: constants.cInfiniteTTL };
                    }
                }
            }
        }
    }
    // Check for completed lines, remove them and shift the remaining lines down
    // return the number of lines deleted between 0 and 4
    removeCompletedLines() {
        let linesToBeCleared = 0; // compute the number of lines cleared for bonus score calculation
        for (let row = this.rowsNb - 1; row >= 0;) {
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
        for (let col = 0; col < this.columnsNb; col++) {
            // Create a copy of the cell object
            const cell = Object.assign({}, this.cells[row][col]);
            if (cell.content in this.bonusHandler.bonusTypes) {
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
    removeCompletedLinesAndDisplayBlink(pDisplay = true) {
        return __awaiter(this, void 0, void 0, function* () {
            let linesToBeCleared = 0; // compute the number of lines cleared for bonus score calculation
            const bonusesWon = []; // array to store the bonuses won in the completed lines
            // If the code is already waiting, return immediately
            if (this.isWaiting == true && pDisplay == true) {
                return linesToBeCleared;
            }
            for (let row = this.rowsNb - 1; row >= 0; row--) {
                // Highlight all the rows completed and count the number
                if (this.isLineComplete(row) == true) {
                    if (this.simulationMode == false) {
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
                    this.isWaiting = true; // Prevent multiple execution & score calculation during the waiting delay
                    yield this.delay(constants.cRemovedLineDelay); // Wait for 200 ms
                    this.isWaiting = false; // Reset the flag, allowing the code to be executed again
                }
                linesToBeCleared = this.removeCompletedLines();
                // if at least two lines are cleared, generate bonus in the player grid
                if (linesToBeCleared > 1) {
                    // Generate bonus when two lines or more are cleared
                    this.addBonusInActivePlayerGrid(linesToBeCleared - 1);
                }
                if (this.simulationMode === false) {
                    this.eventBus.emit(constants.cEventLinesCleared, this.playerID, linesToBeCleared);
                    if (bonusesWon.length > 0) {
                        this.eventBus.emit(constants.cEventBonusesWon, this.playerID, bonusesWon);
                    }
                }
            }
            return linesToBeCleared;
        });
    }
    delay(pDelayMs) {
        return __awaiter(this, void 0, void 0, function* () {
            // creates a "Promise" object to handle asynchronous operations 
            // A Promise is an object that represents the eventual completion (or failure) of an asynchronous operation and its resulting value.
            // resolve function should be called with the resulting value when the asynchronous operation is successful.
            return new Promise((resolve) => setTimeout(resolve, pDelayMs));
        });
    }
    // Display the grid on the canvas
    displayGrid(pxOffset, pyOffset, pCellsize) {
        // Draw a grey background for the grid
        p5.fill(constants.cColorDarkGrey);
        p5.strokeWeight(1);
        p5.rect(pxOffset, pyOffset, this.columnsNb * pCellsize, this.rowsNb * pCellsize);
        // Draw the grid cells
        p5.stroke(constants.cGreyBackground); // set stroke color to medium grey
        for (let row = 0; row < this.rowsNb; row++) {
            for (let col = 0; col < this.columnsNb; col++) {
                // Calculate top left position of current cell
                let x = col * this.cellSize + pxOffset;
                let y = row * this.cellSize + pyOffset;
                // Get the cell's weight
                let cellWeight = this.cells[row][col].weight;
                // Define the color based on the cell's content and weight
                // for each weight above 1, the cell color will be 20% darker
                let cellColor;
                if (this.cells[row][col].content === constants.cEmptyPos) {
                    cellColor = constants.cWhiteColor;
                }
                else if (this.cells[row][col].content === constants.cHighLightedCell) {
                    cellColor = constants.cColorHighLightedCell;
                    //      } else if (this.cells[row][col].content === constants.cStandardFilledCell) {
                }
                else {
                    // otherwize : constants.cStandardFilledCell or bonusTypes         
                    // darken by cWeightDarkeningFactor% the cell each time the weight increase by one (above 1)
                    const colorMultiplier = Math.pow(constants.cWeightDarkeningFactor, cellWeight - 1);
                    cellColor = constants.cColorMediumGrey.map((value) => value * colorMultiplier);
                }
                // Draw the cell with the defined color
                p5.fill(cellColor);
                p5.rect(x, y, this.cellSize, this.cellSize);
            }
        }
        // Draw the bonuses
        for (let row = 0; row < this.rowsNb; row++) {
            for (let col = 0; col < this.columnsNb; col++) {
                const cellValue = this.cells[row][col].content;
                // Check if the cell contains a Bonus
                if (cellValue in this.bonusHandler.bonusTypes) {
                    const bonusX = col * pCellsize + pCellsize / 2 + pxOffset;
                    const bonusY = row * pCellsize + pCellsize / 2 + pyOffset;
                    this.bonusHandler.drawBonus(cellValue, bonusX, bonusY, pCellsize * constants.cBonusDrawSizeFactor);
                }
            }
        }
    }
    dumpGrid() {
        this.cells.forEach((rowCells, rowIndex) => {
            let rowString = '';
            rowCells.forEach((cell, col) => {
                if (col < this.columnsNb) {
                    let cellString = '';
                    if (cell.content in this.bonusHandler.bonusTypes) {
                        cellString = `${cell.content}`;
                    }
                    else if (cell.content === constants.cEmptyPos) {
                        cellString = ' ';
                    }
                    else {
                        cellString = `${cell.weight}`;
                    }
                    rowString += `${cellString[0]}` + ' '; // Gets only the first character of cell content
                }
            });
            console.log(`Row ${(rowIndex + 1).toString().padStart(2, '0')}: ${rowString}`); // Adds leading zero to single-digit row numbers
        });
    }
}
//# sourceMappingURL=grid.js.map