/** GRID class //////////////////////////////////////////////////////////////////////////////////
 * A grid is a two dimentional matrix containing the tetrimino pieces
 * A grid provides all the method de move, store, detect events and display its contents
 * A simulation mode is available to desactivate events generations when simulating moves for bot players
 */
/// TEST GRID STATES  /////////////////////////////////////////////////////////////////////
//  >> public isCellEmpty(pRow: number, pCol: number):boolean
//  > private isLineEmpty(pRow: number):Boolean
//  > private isLineComplete(pRow: number):boolean
//  >> public isValidPosition(pTetriminoShape: TetriminoShapeType, pNewPosition: p5.Vector):boolean
//  > private firstNonEmptyRow():number
//  >> public getHighestOccupiedRowInColumn(pCol: number):number
/// ACTIONS ON GRID  /////////////////////////////////////////////////////////////////////
//  > private setupStandardCell(pRow: number, pCol: number, pValue: string, pWeight:number = constants.cDefaultCellWeight):Cell
//  >> public clone():Grid
/// //////////////////////////////////////////////////////////////////////////////////////
/// ACTIONS ON GRID  /////////////////////////////////////////////////////////////////////
//  >> public removeLine(pRow: number):Boolean
//  >> public removeAllLine():void
//  >> public clearBonuses():void
//  > private highlightLine(pRow: number):void
//  >> public addTetriminoToGrid(pTetrimino: Tetrimino):void
//  >> public addBonusInActivePlayerGrid(pNbBonus: number): void
//  >> public raiseGrid(pNbLinesToAdd: number): Boolean
//  >> public removeCompletedLines(): number
//  >> public addTetriminoToGrid(pTetrimino: Tetrimino):void
//  > private getBonusIntoLine(row: number): string[]
//  >> public async removeCompletedLinesAndDisplayBlink(pDisplay:boolean = true): Promise<number>
//  > private async delay(pDelayMs: number): Promise<void>
/// ////////////////////////////////////////////////////////////////////////////////////
// PLAYER GRID DISPLAY  
// >> public  displayGrid(pxOffset: number, pyOffset: number, pCellsize: number): void
// >> public  dumpGrid(): void
// ////////////////////////////////////////////////////////////////////////////////////////////
// Import dependencies
import * as constants from '../../shared/constants.js';
/**
 * GRID class. A grid is a two dimentional matrix containing the tetrimino pieces
 * A grid provides all the method de move, store, detect events and display its contents
 * A simulation mode is available to desactivate events generations when simulating moves for bot players
 * @export
 * @class Grid
 */
export class Grid {
    constructor(pNbRows, pNbColumns, pCellSize, pPlayerID, pEventbus, pBonusHandler, pP5Handler, pSimulationMode = false) {
        // Parameter validation
        if (!Number.isInteger(pNbRows) || pNbRows <= 0 || pNbRows > 50) {
            throw new Error(`Grid constructor: Invalid rows count: ${pNbRows}. Must be positive integer <= 50`);
        }
        if (!Number.isInteger(pNbColumns) || pNbColumns <= 0 || pNbColumns > 20) {
            throw new Error(`Grid constructor: Invalid columns count: ${pNbColumns}. Must be positive integer <= 20`);
        }
        if (!Number.isFinite(pCellSize) || pCellSize <= 0) {
            throw new Error(`Grid constructor: Invalid cell size: ${pCellSize}. Must be positive number`);
        }
        if (!Number.isInteger(pPlayerID) || pPlayerID < 0) {
            throw new Error(`Grid constructor: Invalid player ID: ${pPlayerID}. Must be non-negative integer`);
        }
        if (!pEventbus || typeof pEventbus.emit !== 'function') {
            throw new Error(`Grid constructor: Invalid EventBus instance`);
        }
        if (!pBonusHandler) {
            throw new Error(`Grid constructor: BonusHandler is required`);
        }
        if (!pP5Handler) {
            throw new Error(`Grid constructor: p5 handler is required`);
        }
        // Safe assignment after validation
        this._rowsNb = pNbRows;
        this._columnsNb = pNbColumns;
        this._cellSize = pCellSize;
        this._playerID = pPlayerID;
        this._eventBus = pEventbus;
        this._bonusHandler = pBonusHandler;
        this._p5 = pP5Handler;
        this._isWaiting = false;
        this._simulationMode = Boolean(pSimulationMode);
        // Initialize grid with validation
        this._cells = this.initializeGrid();
    }
    /**
     * Initialize the grid with empty cells
     * @private
     * @returns {Cell[][]} Initialized 2D cell array
     */
    initializeGrid() {
        try {
            const cells = [];
            for (let i = 0; i < this._rowsNb; i++) {
                cells[i] = new Array(this._columnsNb);
                for (let j = 0; j < this._columnsNb; j++) {
                    cells[i][j] = this.createDefaultCell();
                }
            }
            return cells;
        }
        catch (error) {
            throw new Error(`Grid initialization failed: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
    /**
     * Create a default empty cell
     * @private
     * @returns {Cell} Default cell object
     */
    createDefaultCell() {
        return {
            weight: constants.cDefaultCellWeight,
            content: constants.cEmptyPos,
            effect: constants.cDefaultCellEffect,
            timeToLive: constants.cDefaultCellTimeToLive,
        };
    }
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // GETTER & SETTER FOR PUBLIC ATTRIBUTES
    // ////////////////////////////////////////////////////////////////////////////////////////////
    get rowsNb() { return this._rowsNb; }
    get columnsNb() { return this._columnsNb; }
    get cellSize() { return this._cellSize; }
    get simulationMode() { return this._simulationMode; }
    /**
     * Returns the grid cells for external access.
     * WARNING: Direct access allows mutation. Consider using getCellsSafe() for read-only access.
     * @returns {Cell[][]} The cells array
     */
    get cells() {
        return this._cells;
    }
    /**
     * Returns a deep copy of the grid cells for safe external access.
     * This prevents external code from accidentally mutating the grid state.
     * @returns {ReadonlyArray<ReadonlyArray<Readonly<Cell>>>} Read-only deep copy of cells
     */
    getCellsSafe() {
        return this.safeDeepCopy(this._cells);
    }
    get bonusHandler() { return this._bonusHandler; }
    set rowsNb(value) {
        if (!Number.isInteger(value) || value <= 0 || value > 50) {
            throw new Error(`Invalid rows count: ${value}. Must be positive integer <= 50`);
        }
        // Changing grid dimensions requires reinitialization
        if (value !== this._rowsNb) {
            console.warn(`Grid.rowsNb: Changing grid dimensions requires reinitialization`);
            this._rowsNb = value;
            this.reinitializeGrid();
        }
    }
    set columnsNb(value) {
        if (!Number.isInteger(value) || value <= 0 || value > 20) {
            throw new Error(`Invalid columns count: ${value}. Must be positive integer <= 20`);
        }
        // Changing grid dimensions requires reinitialization
        if (value !== this._columnsNb) {
            console.warn(`Grid.columnsNb: Changing grid dimensions requires reinitialization`);
            this._columnsNb = value;
            this.reinitializeGrid();
        }
    }
    set cellSize(value) {
        if (!Number.isFinite(value) || value <= 0) {
            throw new Error(`Invalid cell size: ${value}. Must be positive number`);
        }
        this._cellSize = value;
    }
    set simulationMode(value) {
        this._simulationMode = Boolean(value);
    }
    set cells(newCells) {
        const validatedCells = this.validateAndSanitizeCells(newCells);
        this._cells = validatedCells;
    }
    set bonusHandler(value) {
        if (!value) {
            throw new Error(`Grid.bonusHandler: BonusHandler is required`);
        }
        this._bonusHandler = value;
    }
    /**
     * Validation helper methods
     */
    validateRowIndex(row) {
        if (!Number.isInteger(row) || row < 0 || row >= this._rowsNb) {
            throw new Error(`Invalid row index: ${row}. Must be integer between 0 and ${this._rowsNb - 1}`);
        }
    }
    validateColumnIndex(col) {
        if (!Number.isInteger(col) || col < 0 || col >= this._columnsNb) {
            throw new Error(`Invalid column index: ${col}. Must be integer between 0 and ${this._columnsNb - 1}`);
        }
    }
    reinitializeGrid() {
        var _a;
        const oldCells = this._cells;
        this._cells = this.initializeGrid();
        // Preserve existing data where possible
        const maxRows = Math.min(oldCells.length, this._rowsNb);
        const maxCols = Math.min(((_a = oldCells[0]) === null || _a === void 0 ? void 0 : _a.length) || 0, this._columnsNb);
        for (let i = 0; i < maxRows; i++) {
            for (let j = 0; j < maxCols; j++) {
                if (oldCells[i] && oldCells[i][j]) {
                    this._cells[i][j] = Object.assign({}, oldCells[i][j]);
                }
            }
        }
    }
    validateAndSanitizeCells(cells) {
        if (!Array.isArray(cells)) {
            throw new Error('Cells must be a 2D array');
        }
        if (cells.length !== this._rowsNb) {
            throw new Error(`Invalid row count: expected ${this._rowsNb}, got ${cells.length}`);
        }
        const validatedCells = [];
        for (let i = 0; i < cells.length; i++) {
            if (!Array.isArray(cells[i])) {
                throw new Error(`Row ${i} is not an array`);
            }
            if (cells[i].length !== this._columnsNb) {
                throw new Error(`Row ${i}: invalid column count: expected ${this._columnsNb}, got ${cells[i].length}`);
            }
            validatedCells[i] = [];
            for (let j = 0; j < cells[i].length; j++) {
                validatedCells[i][j] = this.validateAndSanitizeCell(cells[i][j], i, j);
            }
        }
        return validatedCells;
    }
    validateAndSanitizeCell(cell, row, col) {
        if (!cell || typeof cell !== 'object') {
            throw new Error(`Invalid cell at [${row}][${col}]: not an object`);
        }
        // Sanitize and validate each property
        const weight = this.validateWeight(cell.weight, row, col);
        const content = this.validateContent(cell.content, row, col);
        const effect = this.validateEffect(cell.effect, row, col);
        const timeToLive = this.validateTimeToLive(cell.timeToLive, row, col);
        return { weight, content, effect, timeToLive };
    }
    validateWeight(weight, row, col) {
        const numWeight = Number(weight);
        if (!Number.isInteger(numWeight) || numWeight < 0 || numWeight > 10) {
            throw new Error(`Invalid weight at [${row}][${col}]: ${weight}. Must be integer 0-10`);
        }
        return numWeight;
    }
    validateContent(content, row, col) {
        const strContent = String(content);
        const validContent = [
            constants.cEmptyPos,
            constants.cStandardFilledCell,
            constants.cHighLightedCell,
            // Add bonus type validation if needed
        ];
        // Allow any string content for now, but ensure it's a string
        return strContent;
    }
    validateEffect(effect, row, col) {
        return String(effect || constants.cDefaultCellEffect);
    }
    validateTimeToLive(timeToLive, row, col) {
        const numTTL = Number(timeToLive);
        if (!Number.isFinite(numTTL)) {
            throw new Error(`Invalid timeToLive at [${row}][${col}]: ${timeToLive}. Must be finite number`);
        }
        return numTTL;
    }
    /// TEST GRID STATES  /////////////////////////////////////////////////////////////////////
    //  >> public isCellEmpty(pRow: number, pCol: number):boolean
    //  > private isLineEmpty(pRow: number):Boolean
    //  > private isLineComplete(pRow: number):boolean
    //  >> public isValidPosition(pTetriminoShape: TetriminoShapeType, pNewPosition: p5.Vector):boolean
    //  > private firstNonEmptyRow():number
    //  >>public  getHighestOccupiedRowInColumn(pCol: number):number
    /// ///////////////////////////////////////////////////////////////////////////////////////
    /**
     * Return "true" if the cell in the grid is empty (==constants.cEmptyPos)
     * @param {number} pRow cell row# (0 to rowsNb-1)
     * @param {number} pCol cell col# (0 to columnsNb-1)
     * @return {*} {boolean} True if cell is empty, false otherwise
     * @throws {Error} If pRow or pCol are invalid or out of bounds
     * @memberof Grid
     */
    isCellEmpty(pRow, pCol) {
        var _a;
        // Input validation
        if (!Number.isInteger(pRow) || !Number.isInteger(pCol)) {
            throw new Error(`Grid.isCellEmpty: Invalid parameters - row: ${pRow}, col: ${pCol} must be integers`);
        }
        if (pRow < 0 || pRow >= this._rowsNb || pCol < 0 || pCol >= this._columnsNb) {
            throw new Error(`Grid.isCellEmpty: Index out of bounds - row: ${pRow} (0-${this._rowsNb - 1}), col: ${pCol} (0-${this._columnsNb - 1})`);
        }
        const cell = (_a = this._cells[pRow]) === null || _a === void 0 ? void 0 : _a[pCol];
        if (!cell) {
            throw new Error(`Grid.isCellEmpty: Cell not initialized at [${pRow}][${pCol}]`);
        }
        return cell.content === constants.cEmptyPos;
    }
    /**
     * Return "true" if all cells in the row are empty (equal to constants.cEmptyPos)
     * @private
     * @param {number} pRow row# (0 to rowsNb-1)
     * @return {*} {Boolean} True if entire line is empty, false otherwise
     * @throws {Error} If pRow is invalid or out of bounds
     * @memberof Grid
     */
    isLineEmpty(pRow) {
        try {
            this.validateRowIndex(pRow);
            const row = this._cells[pRow];
            if (!Array.isArray(row)) {
                throw new Error(`Row ${pRow} is not properly initialized`);
            }
            // If all cells in the row satisfy the condition, the every() method returns true
            return row.every((cell) => cell && cell.content === constants.cEmptyPos);
        }
        catch (error) {
            throw new Error(`Grid.isLineEmpty(${pRow}) failed: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
    /**
     * Check if a row is completely filled (and so, can be cleared)
     * Return "true" if all cells in the row are filled (not equal to constants.cEmptyPos)
     * @private
     * @param {number} pRow row# (0 to rowsNb-1)
     * @return {*} {Boolean} True if line is complete, false otherwise
     * @throws {Error} If pRow is invalid or out of bounds
     * @memberof Grid
     */
    isLineComplete(pRow) {
        try {
            this.validateRowIndex(pRow);
            const row = this._cells[pRow];
            if (!Array.isArray(row)) {
                throw new Error(`Row ${pRow} is not properly initialized`);
            }
            for (let col = 0; col < this._columnsNb; col++) {
                const cell = row[col];
                if (!cell) {
                    throw new Error(`Cell at [${pRow}][${col}] is not initialized`);
                }
                if (cell.content === constants.cEmptyPos) {
                    // at least one cell is empty
                    return false;
                }
            }
            return true;
        }
        catch (error) {
            throw new Error(`Grid.isLineComplete(${pRow}) failed: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
    /**
     * Check if the tetrimino which shape is given as paramer can move to the given position
     * return true is the target position is valid (empty or not out of grid boundaries)
     * @param {TetriminoShapeType} pTetriminoShape
     * @param {p5.Vector} pNewPosition
     * @return {*}  {boolean}
     * @memberof Grid
     */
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
    /**
     * Return the first non empty row# starting from the top
     * This can be used to accelerate grid simulation & scoring calculation
     * @private
     * @return {*}  {number}  row# between 0 & cNbRows
     * @memberof Grid
     */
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
    /**
     * for the column provided as a parameter, return the first non empty row# starting from top
     * This information can be used in simulation & scoring calculation
     * @param {number} pCol col# between 0 and cNbColumns
     * @return {*}  {number}   highest occupied row [0-cNbRows]
     * @memberof Grid
     */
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
    //  > private setupStandardCell(pRow: number, pCol: number, pValue: string, pWeight:number = constants.cDefaultCellWeight):Cell
    //  >> public clone():Grid
    /// //////////////////////////////////////////////////////////////////////////////////////
    /**
     * Create & setup a cell at pRowand pCol position to pValue
     * weight will be cDefaultCellWeight if not set and other attributes effect and timeToLive to standard values
     * @private
     * @param {number} pRow
     * @param {number} pCol
     * @param {string} pValue
     * @param {number} [pWeight=constants.cDefaultCellWeight]
     * @return {*}  {Cell}
     * @memberof Grid
     */
    setupStandardCell(pRow, pCol, pValue, pWeight = constants.cDefaultCellWeight) {
        return this._cells[pRow][pCol] = {
            weight: pWeight,
            content: pValue,
            effect: constants.cDefaultCellEffect,
            timeToLive: constants.cDefaultCellTimeToLive,
        };
    }
    /** creates a new instance of the active Grid with the same properties as the original grid AND a DEEP COPY of the cells
     *  This is used by the BotPlayer to simulate and evaluate moves
     *  @return {*}  {Grid}
     *  @memberof Grid
     */
    clone() {
        try {
            const clonedGrid = new Grid(this._rowsNb, this._columnsNb, this._cellSize, this._playerID, this._eventBus, this._bonusHandler, this._p5, this._simulationMode);
            // Safe deep copy with error handling
            clonedGrid._cells = this.safeDeepCopy(this._cells);
            return clonedGrid;
        }
        catch (error) {
            throw new Error(`Grid clone failed: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
    /**
     * Safely creates a deep copy of the cells array with comprehensive error handling
     * @private
     * @param cells The cells array to copy
     * @returns Deep copy of the cells array
     */
    safeDeepCopy(cells) {
        try {
            // Validate input
            if (!Array.isArray(cells)) {
                throw new Error('Invalid cells array');
            }
            const clonedCells = [];
            for (let i = 0; i < cells.length; i++) {
                if (!Array.isArray(cells[i])) {
                    throw new Error(`Invalid row at index ${i}`);
                }
                clonedCells[i] = [];
                for (let j = 0; j < cells[i].length; j++) {
                    const cell = cells[i][j];
                    if (!cell || typeof cell !== 'object') {
                        throw new Error(`Invalid cell at [${i}][${j}]`);
                    }
                    clonedCells[i][j] = {
                        weight: Number(cell.weight) || constants.cDefaultCellWeight,
                        content: String(cell.content) || constants.cEmptyPos,
                        effect: String(cell.effect) || constants.cDefaultCellEffect,
                        timeToLive: Number(cell.timeToLive) || constants.cDefaultCellTimeToLive,
                    };
                }
            }
            return clonedCells;
        }
        catch (error) {
            // Fallback to JSON method with additional error handling
            try {
                return JSON.parse(JSON.stringify(cells));
            }
            catch (jsonError) {
                throw new Error(`Both deep copy methods failed: ${error instanceof Error ? error.message : String(error)}, JSON: ${jsonError instanceof Error ? jsonError.message : String(jsonError)}`);
            }
        }
    }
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
    /// ACTIONS ON GRID  /////////////////////////////////////////////////////////////////////
    //  >> public removeLine(pRow: number):Boolean
    //  >> public removeAllLine():void
    //  >> public clearBonuses():void
    //  > private highlightLine(pRow: number):void
    //  >> public addTetriminoToGrid(pTetrimino: Tetrimino):void
    //  >> public addBonusInActivePlayerGrid(pNbBonus: number): void
    //  >> public raiseGrid(pNbLinesToAdd: number): Boolean
    //  >> public removeCompletedLines(): number
    //  >> public addTetriminoToGrid(pTetrimino: Tetrimino):void
    //  > private getBonusIntoLine(row: number): string[]
    //  >> public async removeCompletedLinesAndDisplayBlink(pDisplay:boolean = true): Promise<number>
    //  > private async delay(pDelayMs: number): Promise<void>
    /// ////////////////////////////////////////////////////////////////////////////////////
    /**
     * Remove a weight of 1 on each cells of the line provided as pRow parameter
     * When the weight of a cell reach 0, the cell is cleared and all the cells above fall down by 1 unit and an empty cell
     * is added at the top
     * return true if the line have been completly cleared (all cells removed) or false instead
     * @param {number} pRow row# where a line need to be cleared by removing 1 unit to each cell weigth
     * @return {*}  {Boolean}   true if the line have been completly cleared
     * @memberof Grid
     */
    removeLine(pRow) {
        //if (constants.cDebugGridClass == true) {
        //  this.dumpGrid();
        //}
        let lineCompletlyCleared = true;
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
                else if (row == pRow) {
                    // if at least one cell cannot be removed on the lien to clear do not count the line as completed
                    lineCompletlyCleared = false;
                }
            }
        }
        if (constants.cDebugGridClass == true) {
            console.log('removeline(' + pRow + ')');
            this.dumpGrid();
        }
        return lineCompletlyCleared;
    }
    /**
     * Remove all grid lines & cells initializing removed cells with new cells with properties to default values
     * @memberof Grid
     */
    removeAllLine() {
        // Shift all lines above the given row down by one
        for (let row = 0; row < this._rowsNb; row++) {
            for (let col = 0; col < this._columnsNb; col++) {
                this.setupStandardCell(row, col, constants.cEmptyPos, constants.cDefaultCellWeight);
                //this._cells[row][col] = {
                //  weight: constants.cDefaultCellWeight,
                //  content: constants.cEmptyPos,
                //  effect: constants.cDefaultCellEffect,
                //  timeToLive: constants.cInfiniteTTL,
            }
        }
    }
    /**
     * Clear all the bonuses in the active grid by setting their cell content to constants.cEmptyPos
     * @memberof Grid
     */
    clearBonuses() {
        for (let row = 0; row < this._rowsNb; row++) {
            for (let col = 0; col < this._columnsNb; col++) {
                if (this._cells[row][col].content in this._bonusHandler.bonusTypes) {
                    this._cells[row][col].content = constants.cStandardFilledCell;
                }
            }
        }
    }
    /**
     * Change the state/content of the cells before removing them so they can are rendered as "highlighted"
     * before disappearing
     * All the cells of the line where one unit of weight will be removed are highlighted, including the cell that will remain
     * because of weight greater than 0
     * @private
     * @param {number} pRow
     * @memberof Grid
     */
    highlightLine(pRow) {
        for (let col = 0; col < this._columnsNb; col++) {
            this._cells[pRow][col].content = constants.cHighLightedCell; // Assign cHighLightedCell to indicate a highlighted cell
        }
    }
    /**
     * Add a tetrimino to the grid when it reach the bottom or is blocked by a cell already filled
     * weight depending on tetrimino shapes, it is transfered to each grid cells
     * @param {Tetrimino} pTetrimino
     * @memberof Grid
     */
    addTetriminoToGrid(pTetrimino) {
        // Transfer the color of each unit of the tetrimino to the grid cells array
        for (let row = 0; row < pTetrimino.shapeObject.shape.length; row++) {
            for (let col = 0; col < pTetrimino.shapeObject.shape[row].length; col++) {
                if (pTetrimino.shapeObject.shape[row][col] !== 0) {
                    // for each active cell of the active tetrimino calculate the absolute position  
                    const newRow = row + pTetrimino.position.y;
                    const newCol = col + pTetrimino.position.x;
                    // and setup a cell with default value and tetrimo weight (can varies depending on tetrimino shape)
                    this.setupStandardCell(newRow, newCol, constants.cStandardFilledCell, pTetrimino.shapeObject.weight);
                }
            }
        }
    }
    /**
     * Add the number of bonuses provided as parameter in one of the filled cell of the grid
     * Bonus is randomly selected taking into account the probabilities of each bonus
     * If not enough fileld cells are available, bonuses are added on the bottom row
     * @param {number} pNbBonus bonus# to be added
     * @memberof Grid
     */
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
    // 
    /**
     * Raise/Shift player grid by the number of lines provided as input parameter
     * each line added will have two empty cells
     * if the top non non empty rows goes above grid limit an cEventGameOver event is raised
     * @param {number} pNbLinesToAdd #lines to be added
     * @return {*}  {Boolean}  "true" if end of game position, false otherwise
     * @memberof Grid
     */
    raiseGrid(pNbLinesToAdd) {
        if (pNbLinesToAdd == 0) {
            return false; // no lines to be added
        }
        else {
            // If top lines going up are not empty, the game is over
            for (let row = 0; row < pNbLinesToAdd; row++) {
                if (!this.isLineEmpty(row)) {
                    this._eventBus.emit(constants.cEventGameOver, this._playerID);
                    return true; // game over event
                }
            }
            // Shift all existing rows up by pNbLinesCleared
            // and reuse the ones moving out of the grid to the top
            // Step 1: Save the first pNbLinesCleared rows in a new array
            const savedRows = this._cells.slice(0, pNbLinesToAdd);
            // Step 2: Shift up the remaining rows in the this._cells array
            for (let row = 0; row < this._rowsNb - pNbLinesToAdd; row++) {
                this._cells[row] = this._cells[row + pNbLinesToAdd];
            }
            // Step 3: Append the saved pNbLinesCleared rows to the bottom of the this._cells array
            for (let row = this._rowsNb - pNbLinesToAdd, savedRowIndex = 0; row < this._cells.length; row++, savedRowIndex++) {
                this._cells[row] = savedRows[savedRowIndex];
            }
            // Add new rows at the bottom with two random missing cells
            // remove +1 since tab rows start at 0
            for (let row = this._cells.length - pNbLinesToAdd; row < this._cells.length; row++) {
                // select randomly empty cell position
                const randomMissingCell1 = Math.floor(Math.random() * this._columnsNb);
                const randomMissingCell2 = Math.floor(Math.random() * this._columnsNb);
                for (let column = 0; column < this._cells[row].length; column++) {
                    if (column === randomMissingCell1 || column === randomMissingCell2) {
                        this._cells[row][column] = { weight: 1, content: constants.cEmptyPos, effect: constants.cDefaultCellEffect, timeToLive: constants.cInfiniteTTL };
                    }
                    else {
                        this._cells[row][column] = { weight: 1, content: constants.cStandardFilledCell, effect: constants.cDefaultCellEffect, timeToLive: constants.cInfiniteTTL };
                    }
                }
            }
        }
        return false;
    }
    /**
     * Check for completed lines in the grid and remove all of them
     * Line removal logic is based on each cell weighting
     * When a line is completed, one unit of weigth is removed for each cell of the line
     * and the cells above shift down for each cell cleared (weight of 0)
     * @return {*}  {number}  #of line(s) cleared [0-4]
     * @memberof Grid
     */
    removeCompletedLines() {
        let linesCleared = 0; // compute the number of lines cleared for bonus score calculation
        for (let row = this._rowsNb - 1; row >= 0;) {
            if (this.isLineComplete(row)) {
                // remove the line in the grid & increase removedline
                if (this.removeLine(row) == true) {
                    linesCleared++;
                }
                ; // Only if the line have been completly cleared
            }
            else {
                row--;
            }
        }
        return linesCleared;
    }
    /**
     * Return an array with the list of bonusID in the specified row# of the grid
     * This is used when a line is cleared to collect the bonuses
     * @private
     * @param {number} row
     * @return {*}  {string[]}   array of bonusID
     * @memberof Grid
     */
    getBonusIntoLine(row) {
        const bonuses = [];
        for (let col = 0; col < this._columnsNb; col++) {
            // Create a copy of the cell object
            const cell = Object.assign({}, this._cells[row][col]);
            if (cell.content in this._bonusHandler.bonusTypes) {
                // if the cell content a bonus, add its BonusID to the bonus lists
                bonuses.push(cell.content);
            }
        }
        return bonuses;
    }
    /**
     * Check for completed lines, remove them and shift the remaining lines down
     * Set completed line to dark gray in the grid for brief display before removal
     * if at least two lines are cleared, generate bonus in the player grid
     * Emit "constants.cEventLinesCleared" event with the number of lines cleared
     * If not in simulation mode, Emit "constants.cEventBonusesWon" event with the Bonus that were present in the lines cleared
     * return through the promise the number of lines deleted between 0 and 4
     * @param {boolean} [pDisplay=true]  flag to desactive the highlighting display of completed lines (for bot simulation)
     * @return {*}  {Promise<number>}    async function promise
     * @memberof Grid
     */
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
    /**
     * creates a "Promise" object to handle asynchronous operations
     * A Promise is an object that represents the eventual completion (or failure) of an asynchronous operation and its resulting value.
     * resolve function should be called with the resulting value when the asynchronous operation is successful.
     * @private
     * @param {number} pDelayMs     Duration in ms before the promise resolution
     * @return {*}  {Promise<void>}
     * @memberof Grid
     */
    async delay(pDelayMs) {
        // creates a "Promise" object to handle asynchronous operations 
        // A Promise is an object that represents the eventual completion (or failure) of an asynchronous operation and its resulting value.
        // resolve function should be called with the resulting value when the asynchronous operation is successful.
        return new Promise((resolve) => setTimeout(resolve, pDelayMs));
    }
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // PLAYER GRID DISPLAY  
    // > public displayGrid(pxOffset: number, pyOffset: number, pCellsize: number): void
    // > public dumpGrid(): void
    // ////////////////////////////////////////////////////////////////////////////////////////////
    /**
     * Display the grid and its content on the active P5.js instance canvas considering the X/Y offset provided as input
     * @param {number} pxOffset
     * @param {number} pyOffset
     * @param {number} pCellsize
     * @memberof Grid
     */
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
    /**
     * Dump grid content in the console displaying in text mode the .content and .weight attributes
     * @memberof Grid
     */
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
////////////////////////////////////////////////// END OF FILE ////////////////////////////////////////////////
//# sourceMappingURL=grid.js.map