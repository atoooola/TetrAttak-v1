"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BotPlayer = void 0;
//import p5 from 'p5';
var constants = require("./constants.js");
// Bot class
var cTopGrid = 0.33; // Top of grid = 25% of the top rows. Factor used to score grid configuration
var BotPlayer = /** @class */ (function () {
    function BotPlayer(pGrid, pCurrentTetrimino) {
        this.grid = pGrid;
        //this.clonedGrid;
        this.currentTetrimino = pCurrentTetrimino;
        this.onGoingMove = false; // By default no move have started
        this.onGoingMoveVector = { rotation: 0, col: 0, moveScore: 0 }; // Move vector
    }
    // Make the bot move
    BotPlayer.prototype.makeMove = function () {
        if (this.onGoingMove == false) {
            // Start processing a new movement
            this.onGoingMove = true;
            var possibleMoves = this.getPossibleMoves();
            // Randomly select move between all best move with the same score
            this.onGoingMoveVector = this.getBestMove(possibleMoves);
        }
        // Start executing the move
        this.executeMove(this.onGoingMoveVector);
    };
    // Get all possible moves and score them
    BotPlayer.prototype.getPossibleMoves = function () {
        var moves = [];
        var moveScore = 0;
        // Current shape to be evaluated
        if (constants.cScoringDebug) {
            console.log("EVAL_MOVE_TETR:", this.currentTetrimino.shape[0], this.currentTetrimino.shape[1], this.currentTetrimino.shape[2]);
            console.log("EVAL_MOVE| score |rot|col|linS|heiS| holS  | grdS  | canS | grid");
        }
        // Iterate over all possible rotations and positions
        for (var rotation = 0; rotation < 4; rotation++) {
            for (var col = 0; col < this.grid.columnsNb; col++) {
                var move = { rotation: rotation, col: col, moveScore: moveScore };
                if (this.isValidMove(this.grid, move)) {
                    moveScore = this.evaluateMove(this.grid, move);
                    moves.push(move);
                }
            }
        }
        return moves;
    };
    // Get the best move based on a simple scoring algorithm
    // If there are several equal best moves, randomly select one
    BotPlayer.prototype.getBestMove = function (pMoves) {
        var bestScore = -Infinity;
        var bestMoves = [];
        // Evaluate each move and find the best score
        for (var _i = 0, pMoves_1 = pMoves; _i < pMoves_1.length; _i++) {
            var move = pMoves_1[_i];
            if (move.moveScore > bestScore) {
                bestScore = move.moveScore;
                bestMoves = [move]; // Start with a new array containing only the current move
            }
            else if (move.moveScore === bestScore) {
                bestMoves.push(move); // Add the move to the array of best moves with equal scores
            }
        }
        // Randomly select one move from the best moves array
        var selectedMove = bestMoves[0]; // by default always the first move
        if (constants.cRandomSelectOneOfBestMove == true) {
            // randomly select one of the best
            var randomIndex = Math.floor(Math.random() * bestMoves.length);
            selectedMove = bestMoves[randomIndex];
        }
        // Current shape to be evaluated
        if (constants.cScoringDebug) {
            console.log("EVAL_BEST_MOVE:", "sco:", Number(selectedMove.moveScore).toFixed(1).toString().padStart(2, "0"), "rot:", selectedMove.rotation.toString().padStart(2, "0"), "col:", selectedMove.col.toString().padStart(2, "0"));
        }
        return selectedMove;
    };
    // Execute the best move on the grid one step per screen refresh cycle
    BotPlayer.prototype.executeMove = function (pMoveVector) {
        var rotation = pMoveVector.rotation, col = pMoveVector.col;
        var tetrimino = this.currentTetrimino;
        var moveExecutionError = false;
        // Execute the first rotation step if any rotation needed
        if (rotation > 0) {
            if (tetrimino.rotate(this.grid, 1)) {
                pMoveVector.rotation--;
            }
            else {
                // the previous rotation cannot be executed. stop rotating anymore
                pMoveVector.rotation = 0;
                moveExecutionError = true;
            }
        }
        var horizontalMove = col - tetrimino.position.x;
        if (Math.abs(horizontalMove) > 0) {
            // if the tetrimino need to move horizontally
            // shift right or left from one unit max
            var step = horizontalMove / Math.abs(horizontalMove);
            if (tetrimino.moveHorizontally(this.grid, step) == false) {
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
            this.onGoingMove = false;
            return false;
        }
        // When the tetrimino is at the right position Accelerate its fall
        if (tetrimino.position.x == col && pMoveVector.rotation == 0) {
            // when the tetrimino is at the right position
            this.currentTetrimino.speed = constants.cAccelerateDefaultSpeed;
        }
        return true;
    };
    // Simulate the move and check if it's valid on the current grid
    BotPlayer.prototype.isValidMove = function (pGrid, move) {
        var rotation = move.rotation, col = move.col, score = move.score;
        var clonedTetrimino = this.currentTetrimino.clone();
        clonedTetrimino.simulationMode = true; // block event generation (score, attack...)
        if (clonedTetrimino.rotate(pGrid, rotation)) {
            if (clonedTetrimino.moveHorizontally(pGrid, col - clonedTetrimino.position.x)) {
                return true;
            }
        }
        return false;
    };
    // Evaluate a move by assigning a score
    BotPlayer.prototype.evaluateMove = function (pGrid, pMove) {
        // Simulate the move on a copy of the grid and calculate a score based on various factors
        var rotation = pMove.rotation, col = pMove.col, score = pMove.score;
        var clonedGrid = pGrid.clone();
        clonedGrid.simulationMode = true; // block event generation (score, attack...)
        clonedGrid.removeCompletedLines(); // remove pending completed lines from previous move (wait time for display highlight)
        // Drop tetrimino to the end position to be able to evaluate the position
        var clonedTetrimino = this.currentTetrimino.clone();
        clonedTetrimino.simulationMode = true; // block event generation (score, attack...)
        //clonedTetrimino.grid = clonedGrid;
        clonedTetrimino.rotate(clonedGrid, rotation);
        // MoveHorizontally works with a vector application on current pos
        clonedTetrimino.moveHorizontally(clonedGrid, col - clonedTetrimino.position.x);
        clonedTetrimino.drop(clonedGrid); // Drop tetrimino to evaluate impact on this position
        // scoring factor 1 : number of completed lines, 4 best and 0 worse
        var completedLines = clonedGrid.removeCompletedLines();
        // scoring factor 2 : height of the columns. 1 best score and 0 worse score
        var heightScore = this.calculateHeightScore(clonedGrid);
        // scoring factor 3 : number of holes
        var holesScore = this.calculateHolesScore(clonedGrid);
        // scoring factor 4 : calculate weight of the full grid organization encouraging the lowest position and discouraging the top grid
        var gridScore = this.calculateGridConfigurationtScore(clonedGrid);
        // scoring factor 5 : avoid doing canyon
        var canyonScore = this.calculateCanyonScore(clonedGrid);
        // Calculate the overall score based on the factors and their respective weights
        pMove.moveScore =
            completedLines * completedLines + // from 0 to 16
                heightScore + // 0-20
                holesScore * 2 + // one hole worth at least two lines raise
                gridScore * 10 - // 
                canyonScore; // 0 or 5+ based on canyon number and depth
        // Calculate the overall score based on the factors and their respective weights
        if (constants.cScoringDebug) {
            var moveScoreDebug = Math.abs(pMove.moveScore);
            var holesScoreDebug = Math.abs(holesScore * 2);
            var completedLinesDebug = completedLines * completedLines;
            var canyonScoreDebug = canyonScore * -1;
            var gridScoreDebug = Math.abs(gridScore * 10);
            var tableSeparator = "| ";
            var tableData = [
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
            var logGridCells = clonedGrid.cells.map(function (row) { return row.map(function (cell) { return (cell.content == constants.cEmptyPos ? " " : "X"); }); });
            // add separator between columns & log message
            var logMessage = tableData.join(tableSeparator);
            console.log(logMessage, "|", logGridCells);
        }
        return pMove.moveScore;
    };
    // Calculate the height score between 0 and rowNb. The higher, the better
    // deprecated : Calculate the height score between 0 and 1, 1 being the best
    BotPlayer.prototype.calculateHeightScore = function (pClonedGrid) {
        // Calculate the lowest height among all columns
        // The lowest the tetrimino assembly the best
        var minHeight = pClonedGrid.rowsNb;
        for (var col = 0; col < pClonedGrid.columnsNb; col++) {
            var height = pClonedGrid.getHighestOccupiedRowInColumn(col);
            minHeight = Math.min(minHeight, height);
        }
        // Calculate the height score based on the maximum height
        // deprecated : const heightScore = minHeight / pClonedGrid.rowsNb;
        var heightScore = minHeight;
        return heightScore;
    };
    // Calculate the holes score counting the "holes"
    // between 0 and -((rowNb-1) * columnsNb)
    // the lower the better
    // a hole is an empty cell is found below a filled cell (indicating a hole), the holesCount variable is incremented.
    BotPlayer.prototype.calculateHolesScore = function (pClonedGrid) {
        var holesCount = 0;
        // Iterate over each column and count the number of holes
        for (var col = 0; col < pClonedGrid.columnsNb; col++) {
            var topCellFound = false;
            for (var row = 0; row < pClonedGrid.rowsNb; row++) {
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
    };
    // Calculate an average grid cell weight for the grid configuration
    // Encourage to play at the lowest possible row by having a higher weight for the bottom cells
    // Discourage to play in the top part of the grid with negative weight
    BotPlayer.prototype.calculateGridConfigurationtScore = function (pClonedGrid) {
        // Calculate top row weight as the lowest
        var rowWeight = Math.floor(pClonedGrid.rowsNb * (1 - cTopGrid)) - pClonedGrid.rowsNb;
        var totalRowWeight = 0;
        var activeCell = 0;
        for (var row = 0; row < pClonedGrid.rowsNb; row++) {
            for (var col = 0; col < pClonedGrid.columnsNb; col++) {
                if (!pClonedGrid.isCellEmpty(row, col)) {
                    totalRowWeight += rowWeight;
                    activeCell++;
                }
            }
            rowWeight++; // decrease the row weight for the next row
        }
        // Calculate the average weight
        var gridConfigScore = totalRowWeight / activeCell;
        return gridConfigScore;
    };
    // Detect canyon and return a negative score based on their depth
    // a canyon is set from at least 4 or more empty consecutive rows with either grid border or non-empty cells on each of their side
    BotPlayer.prototype.calculateCanyonScore = function (pClonedGrid) {
        var canyonScore = 0;
        for (var col = 0; col < pClonedGrid.columnsNb; col++) {
            var canyonDepth = 0;
            for (var row = pClonedGrid.rowsNb - 1; row >= 0; row--) {
                //const cell = pClonedGrid.cells[row][col];
                var hasNonEmptyNeighbors = this.hasNonEmptyNeighbors(pClonedGrid, col, row);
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
    };
    BotPlayer.prototype.hasNonEmptyNeighbors = function (pClonedGrid, pCol, pRow) {
        //  const rowsNb = pClonedGrid.rowsNb;
        //  const columnsNb = pClonedGrid.columnsNb;
        var rightNeighbour;
        var leftNeighbour;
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
    };
    return BotPlayer;
}());
exports.BotPlayer = BotPlayer;
