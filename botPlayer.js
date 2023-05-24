// Bot class
class BotPlayer {
  constructor(pGrid, pCurrentTetrimino) {
    this.grid = pGrid;
    this.currentTetrimino = pCurrentTetrimino;
    this.onGoingMove = false; // By default no move have started
    this.onGoingMoveVector = { rotation:0, col:0, moveScore:0 }; // Move vector
  }

  // Make the bot move
  makeMove() {
        
    if (this.onGoingMove == false) {
      // Start processing a new movement
      this.onGoingMove = true;      
      const possibleMoves = this.getPossibleMoves();
      // Randomly select move between all best move with the same score
      this.onGoingMoveVector = this.getBestMove(possibleMoves);
    }

    // Start executing the move
    this.executeMove(this.onGoingMoveVector);

    // When the tetrimino is well oriented and reach its maximum down position, start a new move
    if ( this.onGoingMoveVector.col == this.currentTetrimino.position.x && 
         this.onGoingMoveVector.rotation == 0 &&
         !this.grid.isValidPosition( this.currentTetrimino.shape, createVector(this.currentTetrimino.position.x, this.currentTetrimino.position.y + 1))) {
      this.onGoingMove = false;        
    }
    
  }

  // Get all possible moves and score them
  getPossibleMoves() {
    const moves = [];
    let moveScore = 0;

    // Current shape to be evaluated
    if (cScoringDebug) {
      console.log(
        "EVAL_MOVE_TETR:", this.currentTetrimino.shape[0], this.currentTetrimino.shape[1], this.currentTetrimino.shape[2] 
      );
    } 
  
    // Iterate over all possible rotations and positions
    for (let rotation = 0; rotation < 4; rotation++) {
      for (let col = 0; col < this.grid.columnsNb; col++) {
        let move = { rotation, col, moveScore };
        if (this.isValidMove(move)) {
          moveScore = this.evaluateMove(move);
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
    } else if (move.moveScore === bestScore) {
      bestMoves.push(move); // Add the move to the array of best moves with equal scores
    }
  }

  // Randomly select one move from the best moves array
  //const randomIndex = Math.floor(Math.random() * bestMoves.length);
  const randomIndex = 0;
  const selectedMove = bestMoves[randomIndex];

  return selectedMove;
}

  // Execute the best move on the grid one step per screen refresh cycle
  executeMove(pMoveVector) {
    const { rotation, col } = pMoveVector;
    const tetrimino = this.currentTetrimino;
    let moveExecutionError = false;

    // Execute the first rotation step if any rotation needed
    if (rotation > 0) {
      if (tetrimino.rotate(1)) {
        pMoveVector.rotation--;
      } else {
        // the previous rotation cannot be executed. stop rotating anymore
        pMoveVector.rotation = 0;
        moveExecutionError = true;
      }
    }

    let horizontalMove = col - tetrimino.position.x;
    if (Math.abs(horizontalMove) > 0) {
      // if the tetrimino need to move horizontally
      // shift right or left from one unit max
      let step = horizontalMove / Math.abs(horizontalMove);
      if (tetrimino.moveHorizontally(step) == false) {
        // if the steptetrimino cannot be shift, stop shifting
        pMoveVector.col = 0;
        moveExecutionError = true;
      } else { pMoveVector.col = tetrimino.position.x; } //keep new position
    }

    if (moveExecutionError == true) {
      // a new movement will be calculated at next call
      this.onGoingMove = false;
      return false;
    }

    // When the tetrimino is at the right position Accelerate its fall
    if (tetrimino.position.x == col && pMoveVector.rotation == 0) {
      // when the tetrimino is at the right position
      this.currentTetrimino.speed = cAccelerateDefaultSpeed;
    }

    return true;
  }

  // Simulate the move and check if it's valid on the current grid
  isValidMove(move) {
    const { rotation, col, score } = move;
    const clonedTetrimino = this.currentTetrimino.clone();

    if (clonedTetrimino.rotate(rotation)) {
      if (clonedTetrimino.moveHorizontally(col-clonedTetrimino.position.x)) {
        return true;
      }
    }
    return false;
  }

  // Evaluate a move by assigning a score
  evaluateMove(pMove) {
    // Simulate the move on a copy of the grid and calculate a score based on various factors
    const { rotation, col, score } = pMove;
    const clonedGrid = this.grid.clone();
    //const tetrimino = clonedGrid.getCurrentTetrimino();
    const clonedTetrimino = this.currentTetrimino.clone();
    clonedTetrimino.grid = clonedGrid;
    clonedTetrimino.rotate(rotation);
    // MoveHorizontally works with a vector application on current pos
    clonedTetrimino.moveHorizontally(col - clonedTetrimino.position.x);
    // Drop tetrimino to evaluate impact on this position
    clonedTetrimino.drop();

    // scoring factor 1 : number of completed lines, 4 best and 0 worse
    const completedLines = clonedGrid.removeCompletedLines();
    // scoring factor 2 : height of the columns. 1 best score and 0 worse score
    const heightScore = this.calculateHeightScore(clonedGrid);
    // scoring factor 3 : number of holes
    const holesScore = this.calculateHolesScore(clonedGrid);

    // Calculate the overall score based on the factors and their respective weights
<<<<<<< HEAD
    pMove.moveScore = ( completedLines * completedLines ) * 2   // from 0 to 32
                    + heightScore * 10                          // 0-10
                    + holesScore * 10;                          // 2-3 to 10
=======
    pMove.moveScore = (completedLines * completedLines)*2  + heightScore * 10 + holesScore * 10;

    // Calculate the overall score based on the factors and their respective weights
    if (cScoringDebug) {
      console.log(
        "EVAL_MOVE:", rotation.toString().padStart(2, '0'),
        "sco:", pMove.moveScore.toFixed(1),
        "rot:", rotation.toString().padStart(2, '0'),
        "col:", col.toString().padStart(2, '0'),
        "linS:", completedLines.toFixed(3),
        "heiS:", heightScore.toFixed(3),
        "holS:", holesScore.toFixed(3),
        "grid:", clonedGrid.cells[19], clonedGrid.cells[18], clonedGrid.cells[17], clonedGrid.cells[16], clonedGrid.cells[15]
      );
    }
>>>>>>> f4fb26a04026af33a471575f55e1dd9b02e81ba1
        
    return pMove.moveScore;
  }

// Calculate the height score between 0 and 1, 1 being the best
calculateHeightScore(pClonedGrid) {
  // Calculate the lowest height among all columns
  // The lowest the tetrimino assembly the best
  let minHeight = pClonedGrid.rowsNb;
  for (let col = 0; col < pClonedGrid.columnsNb; col++) {
    const height = pClonedGrid.getHighestOccupiedRowInColumn(col);
    minHeight = Math.min(minHeight, height);
  }

  // Calculate the height score based on the maximum height
  const heightScore = minHeight / pClonedGrid.rowsNb;

  return heightScore;
}

  // Calculate the holes score. 0 being the worst and 1 the best
  // If an empty cell is found below a filled cell (indicating a hole), the holesCount variable is incremented.
  calculateHolesScore(pClonedGrid) {
    let holesCount = 0;

    // Iterate over each column and count the number of holes
    for (let col = 0; col < pClonedGrid.columnsNb; col++) {
      let topCellFound = false;
      for (let row = 0; row < pClonedGrid.rowsNb; row++) {
        if (!pClonedGrid.isCellEmpty(row, col) && !topCellFound) {
          topCellFound = true;
        } else if (pClonedGrid.isCellEmpty(row, col) && topCellFound) {
          holesCount++;
        }
      }
    }

    let score = 1 - ( holesCount / ( pClonedGrid.rowsNb * pClonedGrid.columnsNb));
    return score;
  }
}
