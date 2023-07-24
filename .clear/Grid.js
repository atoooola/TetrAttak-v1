"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Grid = void 0;
var constants = require("./constants.js");
var Grid = /** @class */ (function () {
    function Grid(pNbRows, pNbColumns, pCellSize, pPlayerID, pEventbus, pBonusHandler, pSimulationMode) {
        if (pSimulationMode === void 0) { pSimulationMode = false; }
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
        for (var i = 0; i < this.rowsNb; i++) {
            // this.cells[i] = new Array(this.columnsNb).fill({ weight: cDefaultCellWeight, content: cEmptyPos, effect: null, timeToLive: cInfiniteTTL });
            this.cells[i] = new Array(this.columnsNb);
            for (var j = 0; j < this.columnsNb; j++) {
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
    Grid.prototype.isCellEmpty = function (pRow, pCol) {
        return this.cells[pRow][pCol].content === constants.cEmptyPos;
    };
    // If all cells in the row satisfy the condition (i.e., their content property is equal to constants.cEmptyPos),
    // the every() method returns true. Otherwise, it returns false.
    Grid.prototype.isLineEmpty = function (row) {
        return this.cells[row].every(function (cell) { return cell.content === constants.cEmptyPos; });
    };
    // Check if a row is complete (at least one constants.cEmptyPos position)
    Grid.prototype.isLineComplete = function (pRow) {
        for (var col = 0; col < this.columnsNb; col++) {
            if (this.cells[pRow][col].content === constants.cEmptyPos) {
                return false;
            }
        }
        return true;
    };
    // Check if the tetrimino can move to the given position
    Grid.prototype.isValidPosition = function (pTetriminoShape, pNewPosition) {
        for (var row = 0; row < pTetriminoShape.shape.length; row++) {
            for (var col = 0; col < pTetriminoShape.shape[row].length; col++) {
                if (pTetriminoShape.shape[row][col] !== 0) {
                    // calculate new position for each non empty tetromino unit
                    var newRow = row + pNewPosition.y;
                    var newCol = col + pNewPosition.x;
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
    };
    // return the row# of the first row in order containing a filled cell
    // return -1 if the grid is empty
    Grid.prototype.firstNonEmptyRow = function () {
        for (var row = 0; row < this.rowsNb; row++) {
            for (var col = 0; col < this.columnsNb; col++) {
                if (this.cells[row][col].content == constants.cStandardFilledCell) {
                    return row;
                }
            }
        }
        return -1; // Return -1 if no non-empty row is found
    };
    // Return the index of the highest occupied row/line the column of the grid passed as parameter
    // Return rowsNb + 1 if the row is empty
    Grid.prototype.getHighestOccupiedRowInColumn = function (pCol) {
        // Iterate from top (0 index) to bottom for the specified column
        for (var row = 0; row < this.rowsNb; row++) {
            // Check if the cell is occupied
            if (this.cells[row][pCol].content !== constants.cEmptyPos) {
                // Return the index of the first occupied cell found
                return row;
            }
        }
        // Return -1 if no occupied cell found in the column
        return this.rowsNb;
    };
    /// ACTIONS ON GRID  /////////////////////////////////////////////////////////////////////
    // setupStandardCell(pRow, pCol, pValue )
    // clone()
    // setup a cell at pRowand pCol position to pValue
    // weight will be cDefaultCellWeight if not set
    // with all other attributes effect and timeToLive to standard values
    Grid.prototype.setupStandardCell = function (pRow, pCol, pValue, pWeight) {
        if (pWeight === void 0) { pWeight = constants.cDefaultCellWeight; }
        this.cells[pRow][pCol] = {
            weight: pWeight,
            content: pValue,
            effect: constants.cDefaultCellEffect,
            timeToLive: constants.cDefaultCellTimeToLive,
        };
    };
    // creates a new instance of the Grid class with the same properties as the original grid
    // useful for the PlayerBot that needs a copy of the grid to simulate moves
    Grid.prototype.clone = function () {
        var clonedGrid = new Grid(this.rowsNb, this.columnsNb, this.cellSize, this.playerID, this.eventBus, this.bonusHandler);
        for (var row = 0; row < this.rowsNb; row++) {
            // copies values of the cells array using the slice() method to creates a shallow copy of the array,.
            // This ensures that the clonedGrid has a separate copy of the cells array.
            clonedGrid.cells[row] = this.cells[row].slice();
        }
        return clonedGrid;
    };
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
    Grid.prototype.removeLine = function (pRow) {
        if (constants.cDebugGridClass == true) {
            this.dumpGrid();
        }
        for (var row = pRow; row > 0; row--) {
            if (row == pRow) {
                this.cells[row].forEach(function (cell, col) {
                    // Decrease the weight by one for the completed row
                    cell.weight -= 1;
                    if (cell.content == constants.cHighLightedCell) {
                        cell.content = constants.cStandardFilledCell;
                    } // Remove the highlighted effect
                });
            }
            for (var col = 0; col < this.columnsNb; col++) {
                // Shift down the cell if its weight is equal to 1
                if (this.cells[row][col].weight <= 0) {
                    for (var i = row; i > 0; i--) {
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
    };
    // Remove a line & reset all cells attributes
    // Then shift down all lines above
    Grid.prototype.removeAllLine = function () {
        // Shift all lines above the given row down by one
        for (var row = 0; row < this.rowsNb; row++) {
            for (var col = 0; col < this.columnsNb; col++) {
                // uses ... spread syntax to create a shallow copy of the cell object into a new object.
                this.cells[row][col] = {
                    weight: constants.cDefaultCellWeight,
                    content: constants.cEmptyPos,
                    effect: null,
                    timeToLive: constants.cInfiniteTTL,
                };
            }
        }
    };
    // Clear all the bonuses in the grid by setting their content to constants.cEmptyPos
    Grid.prototype.clearBonuses = function () {
        for (var row = 0; row < this.rowsNb; row++) {
            for (var col = 0; col < this.columnsNb; col++) {
                if (this.cells[row][col].content in this.bonusHandler.bonusTypes) {
                    this.cells[row][col].content = constants.cStandardFilledCell;
                }
            }
        }
    };
    Grid.prototype.highlightLine = function (pRow) {
        for (var col = 0; col < this.columnsNb; col++) {
            this.cells[pRow][col].content = constants.cHighLightedCell; // Assign cHighLightedCell to indicate a highlighted cell
        }
    };
    // Add a tetrimino to the grid when it cannot move anymore (isValidPosition == false)
    Grid.prototype.addTetriminoToGrid = function (pTetrimino) {
        // Transfer the color of each unit of the tetrimino to the grid cells array
        for (var row = 0; row < pTetrimino.shape.length; row++) {
            for (var col = 0; col < pTetrimino.shape[row].length; col++) {
                if (pTetrimino.shape[row][col] !== 0) {
                    var newRow = row + pTetrimino.position.y;
                    var newCol = col + pTetrimino.position.x;
                    this.setupStandardCell(newRow, newCol, constants.cStandardFilledCell, pTetrimino.shapeObject.weight);
                }
            }
        }
    };
    // Add random bonus in one of the filled cell of the grid
    // taking into account the various probabilities of each bonus
    Grid.prototype.addBonusInActivePlayerGrid = function (pNbBonus) {
        var firstNonEmptyRow = this.firstNonEmptyRow(); // limit bad allocation by limiting search to nonEmpty rows
        // if no bonus can be added because the grid is empty, add enough cells on the last row
        if (firstNonEmptyRow == -1) {
            // cannot provide more bonus than columns
            if (pNbBonus > this.columnsNb) {
                pNbBonus = this.columnsNb;
            }
            firstNonEmptyRow = this.rowsNb - 1;
            for (var col = 0; col < pNbBonus; col++) {
                this.setupStandardCell(firstNonEmptyRow, col, constants.cStandardFilledCell);
            }
        }
        // Limit the number of bonus to be added to the number of standard filled blocks available
        var availableBlocks = 0;
        for (var row = firstNonEmptyRow; row < this.rowsNb; row++) {
            for (var col = 0; col < this.columnsNb; col++) {
                if (this.cells[row][col].content === constants.cStandardFilledCell) {
                    availableBlocks++;
                }
            }
        }
        if (availableBlocks < pNbBonus) {
            pNbBonus = availableBlocks;
        }
        // Process each bonus to be added to player grid
        for (var i = 0; i < pNbBonus; i++) {
            var validPositionFound = false;
            var randomRow = void 0;
            var randomCol = void 0;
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
            var randomBonusID = this.bonusHandler.bonusRandomSelect().bonusID;
            // Assign the bonus type to the position
            this.cells[randomRow][randomCol].content = randomBonusID;
        }
    };
    // raise grid by several lines following another player attack
    Grid.prototype.raiseGrid = function (pNbLinesCleared) {
        if (pNbLinesCleared == 0) {
            return;
        }
        else {
            // If top lines going up are not empty, the game is over
            for (var row = 0; row < pNbLinesCleared; row++) {
                if (!this.isLineEmpty(row)) {
                    this.eventBus.emit(constants.cEventGameOver, this.playerID);
                    return;
                }
            }
            // Shift all existing rows up by pNbLinesCleared
            // and reuse the ones moving out of the grid to the top
            // Step 1: Save the first pNbLinesCleared rows in a new array
            var savedRows = this.cells.slice(0, pNbLinesCleared);
            // Step 2: Shift up the remaining rows in the this.cells array
            for (var row = 0; row < this.rowsNb - pNbLinesCleared; row++) {
                this.cells[row] = this.cells[row + pNbLinesCleared];
            }
            // Step 3: Append the saved pNbLinesCleared rows to the bottom of the this.cells array
            for (var row = this.rowsNb - pNbLinesCleared, savedRowIndex = 0; row < this.cells.length; row++, savedRowIndex++) {
                this.cells[row] = savedRows[savedRowIndex];
            }
            // Add new rows at the bottom with a random missing cell
            // remove +1 since tab rows start at 0
            for (var row = this.cells.length - pNbLinesCleared; row < this.cells.length; row++) {
                // select randomly empty cell position
                var randomMissingCell = Math.floor(Math.random() * this.columnsNb);
                for (var column = 0; column < this.cells[row].length; column++) {
                    if (column === randomMissingCell) {
                        this.cells[row][column] = { weight: 1, content: constants.cEmptyPos, effect: null, timeToLive: constants.cInfiniteTTL };
                    }
                    else {
                        this.cells[row][column] = { weight: 1, content: constants.cStandardFilledCell, effect: null, timeToLive: constants.cInfiniteTTL };
                    }
                }
            }
        }
    };
    // Check for completed lines, remove them and shift the remaining lines down
    // return the number of lines deleted between 0 and 4
    Grid.prototype.removeCompletedLines = function () {
        var linesToBeCleared = 0; // compute the number of lines cleared for bonus score calculation
        for (var row = this.rowsNb - 1; row >= 0;) {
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
    };
    // Return an array with the list of bonusID in the specified row# of the grid
    Grid.prototype.getBonusIntoLine = function (row) {
        var bonuses = [];
        for (var col = 0; col < this.columnsNb; col++) {
            // Create a copy of the cell object
            var cell = __assign({}, this.cells[row][col]);
            if (cell.content in this.bonusHandler.bonusTypes) {
                bonuses.push(cell.content);
            }
        }
        return bonuses;
    };
    // Check for completed lines, remove them and shift the remaining lines down
    // Set completed line to dark gray in the grid for brief display before removal
    // if at least two lines are cleared, generate bonus in the player grid
    // Emit "constants.cEventLinesCleared" event with the number of lines cleared
    // If not in simulation mode, Emit "constants.cEventBonusesWon" event with the Bonus that were present in the lines cleared
    // return the number of lines deleted between 0 and 4
    Grid.prototype.removeCompletedLinesAndDisplayBlink = function (pDisplay) {
        if (pDisplay === void 0) { pDisplay = true; }
        return __awaiter(this, void 0, void 0, function () {
            var linesToBeCleared, bonusesWon, row, lineBonuses;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        linesToBeCleared = 0;
                        bonusesWon = [];
                        // If the code is already waiting, return immediately
                        if (this.isWaiting == true && pDisplay == true) {
                            return [2 /*return*/, linesToBeCleared];
                        }
                        for (row = this.rowsNb - 1; row >= 0; row--) {
                            // Highlight all the rows completed and count the number
                            if (this.isLineComplete(row) == true) {
                                if (this.simulationMode == false) {
                                    lineBonuses = this.getBonusIntoLine(row);
                                    if (lineBonuses.length > 0) {
                                        bonusesWon.push.apply(bonusesWon, lineBonuses); // add the line bonuses to the overall bonuses won
                                    }
                                }
                                this.highlightLine(row);
                                linesToBeCleared++;
                            }
                        }
                        if (!(linesToBeCleared > 0)) return [3 /*break*/, 3];
                        if (!(pDisplay == true)) return [3 /*break*/, 2];
                        this.isWaiting = true; // Prevent multiple execution & score calculation during the waiting delay
                        return [4 /*yield*/, this.delay(constants.cRemovedLineDelay)];
                    case 1:
                        _a.sent(); // Wait for 200 ms
                        this.isWaiting = false; // Reset the flag, allowing the code to be executed again
                        _a.label = 2;
                    case 2:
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
                        _a.label = 3;
                    case 3: return [2 /*return*/, linesToBeCleared];
                }
            });
        });
    };
    Grid.prototype.delay = function (pDelayMs) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // creates a "Promise" object to handle asynchronous operations 
                // A Promise is an object that represents the eventual completion (or failure) of an asynchronous operation and its resulting value.
                // resolve function should be called with the resulting value when the asynchronous operation is successful.
                return [2 /*return*/, new Promise(function (resolve) { return setTimeout(resolve, pDelayMs); })];
            });
        });
    };
    // Display the grid on the canvas
    Grid.prototype.displayGrid = function (pxOffset, pyOffset, pCellsize) {
        // Draw a grey background for the grid
        p5.fill(constants.cColorDarkGrey);
        p5.strokeWeight(1);
        p5.rect(pxOffset, pyOffset, this.columnsNb * pCellsize, this.rowsNb * pCellsize);
        // Draw the grid cells
        p5.stroke(constants.cGreyBackground); // set stroke color to medium grey
        for (var row = 0; row < this.rowsNb; row++) {
            var _loop_1 = function (col) {
                // Calculate top left position of current cell
                var x = col * this_1.cellSize + pxOffset;
                var y = row * this_1.cellSize + pyOffset;
                // Get the cell's weight
                var cellWeight = this_1.cells[row][col].weight;
                // Define the color based on the cell's content and weight
                // for each weight above 1, the cell color will be 20% darker
                var cellColor = void 0;
                if (this_1.cells[row][col].content === constants.cEmptyPos) {
                    cellColor = constants.cWhiteColor;
                }
                else if (this_1.cells[row][col].content === constants.cHighLightedCell) {
                    cellColor = constants.cColorHighLightedCell;
                    //      } else if (this.cells[row][col].content === constants.cStandardFilledCell) {
                }
                else {
                    // otherwize : constants.cStandardFilledCell or bonusTypes         
                    // darken by cWeightDarkeningFactor% the cell each time the weight increase by one (above 1)
                    var colorMultiplier_1 = Math.pow(constants.cWeightDarkeningFactor, cellWeight - 1);
                    cellColor = constants.cColorMediumGrey.map(function (value) { return value * colorMultiplier_1; });
                }
                // Draw the cell with the defined color
                p5.fill(cellColor);
                p5.rect(x, y, this_1.cellSize, this_1.cellSize);
            };
            var this_1 = this;
            for (var col = 0; col < this.columnsNb; col++) {
                _loop_1(col);
            }
        }
        // Draw the bonuses
        for (var row = 0; row < this.rowsNb; row++) {
            for (var col = 0; col < this.columnsNb; col++) {
                var cellValue = this.cells[row][col].content;
                // Check if the cell contains a Bonus
                if (cellValue in this.bonusHandler.bonusTypes) {
                    var bonusX = col * pCellsize + pCellsize / 2 + pxOffset;
                    var bonusY = row * pCellsize + pCellsize / 2 + pyOffset;
                    this.bonusHandler.drawBonus(cellValue, bonusX, bonusY, pCellsize * constants.cBonusDrawSizeFactor);
                }
            }
        }
    };
    Grid.prototype.dumpGrid = function () {
        var _this = this;
        this.cells.forEach(function (rowCells, rowIndex) {
            var rowString = '';
            rowCells.forEach(function (cell, col) {
                if (col < _this.columnsNb) {
                    var cellString = '';
                    if (cell.content in _this.bonusHandler.bonusTypes) {
                        cellString = "".concat(cell.content);
                    }
                    else if (cell.content === constants.cEmptyPos) {
                        cellString = ' ';
                    }
                    else {
                        cellString = "".concat(cell.weight);
                    }
                    rowString += "".concat(cellString[0]) + ' '; // Gets only the first character of cell content
                }
            });
            console.log("Row ".concat((rowIndex + 1).toString().padStart(2, '0'), ": ").concat(rowString)); // Adds leading zero to single-digit row numbers
        });
    };
    return Grid;
}());
exports.Grid = Grid;
