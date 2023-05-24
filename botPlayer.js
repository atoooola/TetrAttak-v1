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

  // Current shape to be evaluated
  if (cScoringDebug) {
    console.log(
        "EVAL_BEST_MOVE:",  
        "sco:", Number(selectedMove.moveScore).toFixed(1).toString().padStart(2, '0'),
        "rot:", selectedMove.rotation.toString().padStart(2, '0'),
        "col:", selectedMove.col.toString().padStart(2, '0'),
      );

  } 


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
      } else { //pMoveVector.col = tetrimino.position.x;  //keep new position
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
      this.currentTetrimino.speed = cAccelerateDefaultSpeed;
    }

    return true;
  }

  // Simulate the move and check if it's valid on the current grid
  isValidMove(move) {
    const { rotation, col, score } = move;
    const clonedTetrimino = this.currentTetrimino.clone();
    clonedTetrimino.simulationMode = true;      // block event generation (score, attack...)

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
    clonedGrid.simulationMode = true;           // block event generation (score, attack...)

    // Drop tetrino to the end position to be eble to evaluate the position
    const clonedTetrimino = this.currentTetrimino.clone();
    clonedTetrimino.simulationMode = true;      // block event generation (score, attack...)
    clonedTetrimino.grid = clonedGrid;
    clonedTetrimino.rotate(rotation);
    // MoveHorizontally works with a vector application on current pos
    clonedTetrimino.moveHorizontally(col - clonedTetrimino.position.x);
    clonedTetrimino.drop();                      // Drop tetrimino to evaluate impact on this position

    // scoring factor 1 : number of completed lines, 4 best and 0 worse
    const completedLines = clonedGrid.removeCompletedLines();
    // scoring factor 2 : height of the columns. 1 best score and 0 worse score
    const heightScore = this.calculateHeightScore(clonedGrid);
    // scoring factor 3 : number of holes
    const holesScore = this.calculateHolesScore(clonedGrid);
    // scoring factor 4 : avoid doing canyon
    // ---------------------------------------<<<

    // Calculate the overall score based on the factors and their respective weights
    pMove.moveScore = ( completedLines * completedLines )       // from 0 to 16
                    + heightScore                               // 0-20
                    + (holesScore * 2);                         // one hole worth at least two lines raise

    // Calculate the overall score based on the factors and their respective weights
    if (cScoringDebug) {
      const holesScoreDebug = holesScore * 2;
      const completedLinesDebug = completedLines * completedLines ;
      console.log(
        "EVAL_MOVE:", rotation.toString().padStart(2, '0'),
        "sco:", Number(pMove.moveScore).toFixed(1).toString().padStart(2, '0'),
        "rot:", rotation.toString().padStart(2, '0'),
        "col:", col.toString().padStart(2, '0'),
        "linS:", completedLinesDebug.toFixed(3),
        "heiS:", heightScore.toFixed(3),
        "holS:", holesScoreDebug.toFixed(3),
        "grid:", clonedGrid.cells[19], clonedGrid.cells[18], clonedGrid.cells[17], clonedGrid.cells[16], clonedGrid.cells[15]
      );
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
  // a hole is an  empty cell is found below a filled cell (indicating a hole), the holesCount variable is incremented.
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

    // deprecated : let score = 1 - ( holesCount / ( pClonedGrid.rowsNb * pClonedGrid.columnsNb));
    // return score;
    return (holesCount * -1);
  }
}
