/** BOTPLAYER CLASS ////////////////////////////////////////////////////////////////////////
 *  The BotPlayer class simulates the actions of an automated player.
 *  It can make moves by determining possible positions and rotations for a tetrimino
 *  and then evaluating the best option based on a scoring system.
 *  After being determined, a move is executed progressively like a human player
 *  First rotating the tetrimino, then moving it to its destination column then making it fall in accelerated mode
 *  !!! current bot release have limitations :
 *  > only consider the next move to evaluate a position,
 *  > do not handle the "hold" feature
 *  > is not able to fill gaps bellow a filled cells by left/right shifting a piece in its fall
 */
// ////////////////////////////////////////////////////////////////////////////////////////////
// BOTPLAYER MANAGEMENT
// >> public makeMove(pGrid:Grid):void
// > private getPossibleMoves(pGrid:Grid):TetriminoMove[]
// > private getBestMove(pMoves:TetriminoMove[]):TetriminoMove
// > private executeMove(pMoveVector: TetriminoMove):boolean
// > private isValidMove(pGrid: Grid, pMove: TetriminoMove):boolean
// > private evaluateMove(pGrid: Grid, pMove: TetriminoMove):number
// > private calculateHeightScore(pClonedGrid: Grid):number
// > private calculateHolesScore(pClonedGrid: Grid):number
// > private calculateGridConfigurationtScore(pClonedGrid: Grid):number
// > private calculateCanyonScore(pClonedGrid: Grid):number
// > private hasNonEmptyNeighbors(pClonedGrid: Grid, pCol: number, pRow: number):boolean
// ////////////////////////////////////////////////////////////////////////////////////////////
// Import dependencies with Tetrimino class
import * as constants from '../../shared/constants.js';
// Bot class
const cTopGrid = 0.33; // Top of grid = 25% of the top rows. Factor used to score grid configuration
/**
 *  The BotPlayer class simulates the actions of an automated player.
 *  It can make moves by determining possible positions and rotations for a tetrimino
 *  and then evaluating the best option based on a scoring system.
 *  After being determined, a move is executed progressively like a human player
 *  First rotating the tetrimino, then moving it to its destination column then making it fall in accelerated mode
 *  !!! current bot release have limitations :
 *  > only consider the next move to evaluate a position,
 *  > do not handle the "hold" feature
 *  > is not able to fill gaps bellow a filled cells by left/right shifting a piece in its fall
 * @export
 * @class BotPlayer
 */
export class BotPlayer {
    /**
     * Creates an instance of BotPlayer.
     * @param {Tetrimino} pCurrentTetrimino   Handler to the current tetrimino
     * @memberof BotPlayer
     */
    constructor(pCurrentTetrimino) {
        //this._grid = pGrid;
        //this.clonedGrid;
        this._currentTetrimino = pCurrentTetrimino;
        this._onGoingMove = false; // By default no move have started
        this._onGoingMoveVector = { rotation: 0, col: 0, moveScore: 0 }; // Move vector
    }
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // GETTERS & SETTERS FOR PUBLIC EXPOSURE
    // ////////////////////////////////////////////////////////////////////////////////////////////
    //public get grid() { return this._grid; }
    get onGoingMove() { return this._onGoingMove; }
    //public set grid(grid) { this._grid = grid; }
    set onGoingMove(onGoingMove) { this._onGoingMove = onGoingMove; }
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // BOTPLAYER MANAGEMENT
    // ////////////////////////////////////////////////////////////////////////////////////////////
    /**
     * Manage the next bot move
     * If no move has already been defined, Calculate the next best move
     * If a move have already been calculated execute the next step of move; rotate then shift left/rigth then accelerate to end position )
     * @param {Grid} pGrid              Active grid handler
     * @memberof BotPlayer
     */
    makeMove(pGrid) {
        if (this._onGoingMove == false) {
            // Start processing a new movement
            this._onGoingMove = true;
            const possibleMoves = this.getPossibleMoves(pGrid);
            // Randomly select move between all best move with the same score
            this._onGoingMoveVector = this.getBestMove(possibleMoves);
        }
        // Start executing the move
        this.executeMove(pGrid, this._onGoingMoveVector);
    }
    /**
     * Find all possible valid moves and evaluate them through a scoring function
     * A move is defined as the sum of unit movement to place a new tetrimino at an end position on the grid
     * @private
     * @param {Grid} pGrid              Active grid handler
     * @return {*}  {TetriminoMove[]}   List of possible moves
     * @memberof BotPlayer
     */
    getPossibleMoves(pGrid) {
        const moves = [];
        let moveScore = 0;
        // Current shape to be evaluated
        if (constants.cScoringDebug) {
            console.log("EVAL_MOVE_TETR:", this._currentTetrimino.shapeObject.shape[0], this._currentTetrimino.shapeObject.shape[1], this._currentTetrimino.shapeObject.shape[2]);
            console.log("EVAL_MOVE| score |rot|col|linS|heiS| holS  | grdS  | canS | grid");
        }
        // Iterate over all possible rotations and positions
        for (let rotation = 0; rotation < 4; rotation++) {
            for (let col = 0; col < pGrid.columnsNb; col++) {
                let move = { rotation, col, moveScore };
                if (this.isValidMove(pGrid, move)) {
                    moveScore = this.evaluateMove(pGrid, move);
                    moves.push(move);
                }
            }
        }
        return moves;
    }
    /**
     * Identify the best move based on scoring algorithm
     * A move is defined as the sum of unit movement to place a new tetrimino at an end position on the grid
     * When several move have the same score, the best move is chosen randomly to avoid bots all playing the same move
     * @private
     * @param {TetriminoMove[]} pMoves      List of valid moves
     * @return {*}  {TetriminoMove}         Best move to play next
     * @memberof BotPlayer
     */
    getBestMove(pMoves) {
        let bestScore = -Infinity;
        let bestMoves = [];
        // Evaluate each move and find the best score
        for (const move of pMoves) {
            if (move.moveScore > bestScore) {
                bestScore = move.moveScore;
                bestMoves = [move]; // Start with a new array containing only the current move
            }
            else if (move.moveScore === bestScore) {
                bestMoves.push(move); // Add the move to the array of best moves with equal scores
            }
        }
        // Randomly select one move from the best moves array
        let selectedMove = bestMoves[0]; // by default always the first move
        if (constants.cRandomSelectOneOfBestMove == true) {
            // randomly select one of the best
            const randomIndex = Math.floor(Math.random() * bestMoves.length);
            selectedMove = bestMoves[randomIndex];
        }
        // Current shape to be evaluated
        if (constants.cScoringDebug) {
            console.log("EVAL_BEST_MOVE:", "sco:", Number(selectedMove.moveScore).toFixed(1).toString().padStart(2, "0"), "rot:", selectedMove.rotation.toString().padStart(2, "0"), "col:", selectedMove.col.toString().padStart(2, "0"));
        }
        return selectedMove;
    }
    /**
     * Execute the best move on the grid one step per screen refresh cycle
     * A move is defined as the sum of unit movement to place a new tetrimino at an end position on the grid
     * The tetrimino is first rotated step by step, moved to the right column then moves-down using acceleration
     * If the move cannot be executed because the context have changed a new bext move will be calculated
     * Return true as long as the move can be executed as planned
     * @private
     * @param {Grid} pGrid                  Active grid handler
     * @param {TetriminoMove} pMoveVector   Movement to be executed
     * @return {*}  {boolean}               False is the planned move cannot be anymore executed
     * @memberof BotPlayer
     */
    executeMove(pGrid, pMoveVector) {
        const { rotation, col } = pMoveVector;
        const tetrimino = this._currentTetrimino;
        let moveExecutionError = false;
        // Execute the first rotation step if a rotation needed
        if (rotation > 0) {
            if (tetrimino.rotate(pGrid, 1)) {
                pMoveVector.rotation--;
            }
            else {
                // the previous rotation cannot be executed. stop rotating  
                pMoveVector.rotation = 0;
                moveExecutionError = true;
            }
        }
        let horizontalMove = col - tetrimino.position.x;
        if (Math.abs(horizontalMove) > 0) {
            // if the tetrimino need to move horizontally
            // shift right or left from one unit max
            let step = horizontalMove / Math.abs(horizontalMove);
            if (tetrimino.moveHorizontally(pGrid, step) == false) {
                // if the steptetrimino cannot be shift, stop shifting
                pMoveVector.col = 0;
                moveExecutionError = true;
            }
            else {
                //pMoveVector.col = tetrimino.position.x;  //keep new position
            }
        }
        if (moveExecutionError == true) {
            // a new movement will be calculated at next call
            this._onGoingMove = false;
            return false;
        }
        // When the tetrimino is at the right position Accelerate its fall
        if (tetrimino.position.x == col && pMoveVector.rotation == 0) {
            // when the tetrimino is at the right position
            this._currentTetrimino.speed = constants.cAccelerateDefaultSpeed;
        }
        return true;
    }
    /**
     * Evaluate if a unitary movement (rotation, shift) can be executed (is valid) on the current grid
     * Return true if the movement is valid
     * @private
     * @param {Grid} pGrid            Grid used to evaluate the move (a clone of the active grid)
     * @param {TetriminoMove} pMove   The move to be evaluated
     * @return {*}  {boolean}         True if the movement is value
     * @memberof BotPlayer
     */
    isValidMove(pGrid, pMove) {
        const { rotation, col, moveScore } = pMove;
        const clonedTetrimino = this._currentTetrimino.clone();
        clonedTetrimino.simulationMode = true; // block event generation (score, attack...)
        if (clonedTetrimino.rotate(pGrid, rotation)) {
            if (clonedTetrimino.moveHorizontally(pGrid, col - clonedTetrimino.position.x)) {
                return true;
            }
        }
        return false;
    }
    /**
     * Evaluate a move by assigning a score to the grid resulting from this move
     * A move can be defined as the final placement of a shape
     * The highest the score is, the better the move
     * @private
     * @param {Grid} pGrid                    Grid used to evaluate the move (a clone of the active grid)
     * @param {TetriminoMove} pMove           The move to be evaluated
     * @return {*}  {number}                  Score of the resulting position
     * @memberof BotPlayer
     */
    evaluateMove(pGrid, pMove) {
        // Simulate the move on a copy of the grid and calculate a score based on various factors
        const { rotation, col, moveScore } = pMove;
        const clonedGrid = pGrid.clone();
        clonedGrid.simulationMode = true; // block event generation (score, attack...)
        clonedGrid.removeCompletedLines(); // remove pending completed lines from previous move (wait time for display highlight)
        // Drop tetrimino to the end position to be able to evaluate the position
        const clonedTetrimino = this._currentTetrimino.clone();
        clonedTetrimino.simulationMode = true; // block event generation (score, attack...)
        clonedTetrimino.rotate(clonedGrid, rotation);
        // MoveHorizontally works with a vector application on current pos
        clonedTetrimino.moveHorizontally(clonedGrid, col - clonedTetrimino.position.x);
        clonedTetrimino.drop(clonedGrid); // Drop tetrimino to evaluate impact on this position
        // scoring factor 1 : number of completed lines, 4 best and 0 worse
        const completedLines = clonedGrid.removeCompletedLines();
        // scoring factor 2 : height of the columns. 1 best score and 0 worse score
        const heightScore = this.calculateHeightScore(clonedGrid);
        // scoring factor 3 : number of holes
        const holesScore = this.calculateHolesScore(clonedGrid);
        // scoring factor 4 : calculate weight of the full grid organization encouraging the lowest position and discouraging the top grid
        const gridScore = this.calculateGridConfigurationtScore(clonedGrid);
        // scoring factor 5 : avoid doing canyon
        const canyonScore = this.calculateCanyonScore(clonedGrid);
        // Calculate the overall score based on the factors and their respective weights
        pMove.moveScore =
            completedLines * completedLines + // from 0 to 16
                heightScore + // 0-20
                holesScore * 2 + // one hole worth at least two lines raise
                gridScore * 10 - // 
                canyonScore; // 0 or 5+ based on canyon number and depth
        // Calculate the overall score based on the factors and their respective weights
        if (constants.cScoringDebug) {
            const moveScoreDebug = Math.abs(pMove.moveScore);
            const holesScoreDebug = Math.abs(holesScore * 2);
            const completedLinesDebug = completedLines * completedLines;
            const canyonScoreDebug = canyonScore * -1;
            const gridScoreDebug = Math.abs(gridScore * 10);
            const tableSeparator = "| ";
            const tableData = [
                "EVAL_MOVE",
                //        pMove.moveScore < 0 ? '-' + pMove.moveScore.toFixed(2).padStart(5, ' ') : pMove.moveScore.toFixed(2).padStart(6, ' '),
                pMove.moveScore < 0
                    ? "-" + moveScoreDebug.toFixed(3).padStart(5, " ")
                    : moveScoreDebug.toFixed(3).padStart(6, " "),
                rotation.toString().padStart(2, " "),
                col.toString().padStart(2, "0"),
                completedLinesDebug.toFixed(1),
                heightScore.toString().padStart(2, "0"),
                holesScore < 0
                    ? "-" + holesScoreDebug.toFixed(1).padStart(5, " ")
                    : holesScoreDebug.toFixed(1).padStart(6, " "),
                gridScore < 0
                    ? "-" + gridScoreDebug.toFixed(2).padStart(5, " ")
                    : gridScoreDebug.toFixed(2).padStart(6, " "),
                canyonScoreDebug < 0
                    ? "-" + canyonScore.toFixed(1).padStart(3, " ")
                    : canyonScore.toFixed(1).padStart(4, " "),
            ];
            // For better grid legibility,
            // replace 0 by spaces and 1 by X
            // concatenate each column into a single string
            // const logGridCells = clonedGrid.cells.map(row => row.map(cell => (cell === 0 ? ' ' : 'X')).join(''));
            const logGridCells = clonedGrid.cells.map(row => row.map(cell => (cell.content == constants.cEmptyPos ? " " : "X")));
            // add separator between columns & log message
            const logMessage = tableData.join(tableSeparator);
            console.log(logMessage, "|", logGridCells);
        }
        return pMove.moveScore;
    }
    /**
     * Calculate the grid "height" score.
     * Highest grid configuration augment the risk of end-of-game and so are scored less
     * The hight score takes into account the hights position (occupied row) in the grid
     * Return a score between 0 and cRowsNb. The higher the score, the better it is.
     * @private
     * @param {Grid} pClonedGrid    Grid position to be evaluated
     * @return {*}  {number}        Grid position score between 0 and cRowsNb
     * @memberof BotPlayer
     */
    calculateHeightScore(pClonedGrid) {
        // Calculate the lowest height among all columns
        // The lowest the tetrimino assembly the best
        let minHeight = pClonedGrid.rowsNb;
        for (let col = 0; col < pClonedGrid.columnsNb; col++) {
            const height = pClonedGrid.getHighestOccupiedRowInColumn(col);
            minHeight = Math.min(minHeight, height);
        }
        // Calculate the height score based on the maximum height
        // deprecated : const heightScore = minHeight / pClonedGrid.rowsNb;
        const heightScore = minHeight;
        return heightScore;
    }
    /**
     * Calculate a grid "holes score" by counting the # of holes
     * a hole is an empty cell is found below a filled cell (indicating a hole)
     * The more hole there is an grid, the worse the position is
     * Return a negative score between 0 and -((rowNb-1) * columnsNb), the higher the better
     * @private
     * @param {Grid} pClonedGrid      Grid position to be evaluated
     * @return {*}  {number}          Grid position score between 0 and -((rowNb-1)
     * @memberof BotPlayer
     */
    calculateHolesScore(pClonedGrid) {
        let holesCount = 0;
        // Iterate over each column and count the number of holes
        for (let col = 0; col < pClonedGrid.columnsNb; col++) {
            let topCellFound = false;
            for (let row = 0; row < pClonedGrid.rowsNb; row++) {
                if (!pClonedGrid.isCellEmpty(row, col) && !topCellFound) {
                    topCellFound = true;
                }
                else if (pClonedGrid.isCellEmpty(row, col) && topCellFound) {
                    holesCount++;
                }
            }
        }
        // deprecated : let score = 1 - ( holesCount / ( pClonedGrid.rowsNb * pClonedGrid.columnsNb));
        // return score;
        return holesCount * -1;
    }
    // Calculate an average grid cell weight for the grid configuration
    // Encourage to play at the lowest possible row by having a higher weight for the bottom cells
    // Discourage to play in the top part of the grid with negative weight
    /**
     * Calculate an overall grid position score encouraging lowest construction & organization
     * Encourage to play at the lowest possible row by having a higher weight for the bottom cells
     * Discourage to play in the cTopGrid part (33% of rowsNbr) of the grid which will be evaluated with negative weight
     * @private
     * @param {Grid} pClonedGrid      Grid position to be evaluated
     * @return {*}  {number}          position scoring between -n and +m
     * @memberof BotPlayer
     */
    calculateGridConfigurationtScore(pClonedGrid) {
        // Calculate top row weight as the lowest
        let rowWeight = Math.floor(pClonedGrid.rowsNb * (1 - cTopGrid)) - pClonedGrid.rowsNb;
        let totalRowWeight = 0;
        let activeCell = 0;
        for (let row = 0; row < pClonedGrid.rowsNb; row++) {
            for (let col = 0; col < pClonedGrid.columnsNb; col++) {
                if (!pClonedGrid.isCellEmpty(row, col)) {
                    totalRowWeight += rowWeight;
                    activeCell++;
                }
            }
            rowWeight++; // decrease the row weight for the next row
        }
        // Calculate the average weight
        const gridConfigScore = totalRowWeight / activeCell;
        return gridConfigScore;
    }
    /**
     * Calculate a grid "canyon score" by counting the # of holes
     * a canyon is set from at least 4 or more empty consecutive rows with either grid border or non-empty cells on each of their side
     * Up to 4 levels, canyon enables to do "Tetris" but when raising too hight it leads to and-of-game risks
     * canyon score is a negative score ranginf from -n to 0 and depdending on canyons depths >= 4
     * @private
     * @param {Grid} pClonedGrid      Grid position to be evaluated
     * @return {*}  {number}          Score rangeing from -n to 0 based on canyon numbers and depths
     * @memberof BotPlayer
     */
    calculateCanyonScore(pClonedGrid) {
        let canyonScore = 0;
        for (let col = 0; col < pClonedGrid.columnsNb; col++) {
            let canyonDepth = 0;
            for (let row = pClonedGrid.rowsNb - 1; row >= 0; row--) {
                //const cell = pClonedGrid.cells[row][col];
                const hasNonEmptyNeighbors = this.hasNonEmptyNeighbors(pClonedGrid, col, row);
                if (pClonedGrid.isCellEmpty(row, col) && hasNonEmptyNeighbors) {
                    canyonDepth++;
                }
                else {
                    // Calculate canyon score based on the canyon depth
                    if (canyonDepth >= 3) {
                        canyonScore += canyonDepth;
                    }
                    // Current cell is not empty, exit the canyon
                    canyonDepth = 0;
                }
            }
        }
        return canyonScore;
    }
    /**
     * This function helps to identify a canyon topology
     * a canyon is set from at least 4 or more empty consecutive rows with either grid border or non-empty cells on each of their side
     * return true if left & right cells are either non empty or borders positions
     * @private
     * @param {Grid} pClonedGrid      Grid position to be evaluated
     * @param {number} pCol           col position to be evaluated
     * @param {number} pRow           row position to be evaluated
     * @return {*}  {boolean}         true if both neighboor cell are not empty or borders
     * @memberof BotPlayer
     */
    hasNonEmptyNeighbors(pClonedGrid, pCol, pRow) {
        //  const rowsNb = pClonedGrid.rowsNb;
        //  const columnsNb = pClonedGrid.columnsNb;
        let rightNeighbour;
        let leftNeighbour;
        if (pCol == 0) {
            // left border, check if right cell is empty
            if (pClonedGrid.isCellEmpty(pRow, pCol + 1)) {
                return false;
            }
            else {
                return true;
            }
        }
        else if (pCol == pClonedGrid.columnsNb - 1) {
            // right border, check if left cell is empty
            if (pClonedGrid.isCellEmpty(pRow, pCol - 1)) {
                return false;
            }
            else {
                return true;
            }
        }
        else {
            // check both sides
            if (pClonedGrid.isCellEmpty(pRow, pCol - 1) || pClonedGrid.isCellEmpty(pRow, pCol + 1)) {
                return false;
            }
            else {
                return true;
            }
        }
    }
}
/////////////////////////////////////// END OF CODE ///////////////////////////////////////
//# sourceMappingURL=botPlayer.js.map