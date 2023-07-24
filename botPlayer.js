//import p5 from 'p5';
import * as constants from './constants.js';
// Bot class
const cTopGrid = 0.33; // Top of grid = 25% of the top rows. Factor used to score grid configuration
export class BotPlayer {
    constructor(pGrid, pCurrentTetrimino) {
        this._grid = pGrid;
        //this.clonedGrid;
        this._currentTetrimino = pCurrentTetrimino;
        this._onGoingMove = false; // By default no move have started
        this._onGoingMoveVector = { rotation: 0, col: 0, moveScore: 0 }; // Move vector
    }
    // Getter & setter for public access
    get grid() { return this._grid; }
    get onGoingMove() { return this._onGoingMove; }
    set grid(grid) { this._grid = grid; }
    set onGoingMove(onGoingMove) { this._onGoingMove = onGoingMove; }
    // Make the bot move
    makeMove() {
        if (this._onGoingMove == false) {
            // Start processing a new movement
            this._onGoingMove = true;
            const possibleMoves = this.getPossibleMoves();
            // Randomly select move between all best move with the same score
            this._onGoingMoveVector = this.getBestMove(possibleMoves);
        }
        // Start executing the move
        this.executeMove(this._onGoingMoveVector);
    }
    // Get all possible moves and score them
    getPossibleMoves() {
        const moves = [];
        let moveScore = 0;
        // Current shape to be evaluated
        if (constants.cScoringDebug) {
            console.log("EVAL_MOVE_TETR:", this._currentTetrimino.shapeObject.shape[0], this._currentTetrimino.shapeObject.shape[1], this._currentTetrimino.shapeObject.shape[2]);
            console.log("EVAL_MOVE| score |rot|col|linS|heiS| holS  | grdS  | canS | grid");
        }
        // Iterate over all possible rotations and positions
        for (let rotation = 0; rotation < 4; rotation++) {
            for (let col = 0; col < this._grid.columnsNb; col++) {
                let move = { rotation, col, moveScore };
                if (this.isValidMove(this._grid, move)) {
                    moveScore = this.evaluateMove(this._grid, move);
                    moves.push(move);
                }
            }
        }
        return moves;
    }
    // Get the best move based on a simple scoring algorithm
    // If there are several equal best moves, randomly select one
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
    // Execute the best move on the grid one step per screen refresh cycle
    executeMove(pMoveVector) {
        const { rotation, col } = pMoveVector;
        const tetrimino = this._currentTetrimino;
        let moveExecutionError = false;
        // Execute the first rotation step if a rotation needed
        if (rotation > 0) {
            if (tetrimino.rotate(this._grid, 1)) {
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
            if (tetrimino.moveHorizontally(this._grid, step) == false) {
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
    // Simulate the move and check if it's valid on the current grid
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
    // Evaluate a move by assigning a score
    evaluateMove(pGrid, pMove) {
        // Simulate the move on a copy of the grid and calculate a score based on various factors
        const { rotation, col, moveScore } = pMove;
        const clonedGrid = pGrid.clone();
        clonedGrid.simulationMode = true; // block event generation (score, attack...)
        clonedGrid.removeCompletedLines(); // remove pending completed lines from previous move (wait time for display highlight)
        // Drop tetrimino to the end position to be able to evaluate the position
        const clonedTetrimino = this._currentTetrimino.clone();
        clonedTetrimino.simulationMode = true; // block event generation (score, attack...)
        //clonedTetrimino.grid = clonedGrid;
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
    // Calculate the height score between 0 and rowNb. The higher, the better
    // deprecated : Calculate the height score between 0 and 1, 1 being the best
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
    // Calculate the holes score counting the "holes"
    // between 0 and -((rowNb-1) * columnsNb)
    // the lower the better
    // a hole is an empty cell is found below a filled cell (indicating a hole), the holesCount variable is incremented.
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
    // Detect canyon and return a negative score based on their depth
    // a canyon is set from at least 4 or more empty consecutive rows with either grid border or non-empty cells on each of their side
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
//# sourceMappingURL=botPlayer.js.map