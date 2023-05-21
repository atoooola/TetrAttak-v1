// Bot class
class BotPlayer {
    constructor(pGrid, pCurrentTetrimino) {
      this.grid = pGrid;
      this.currentTetrimino = pCurrentTetrimino;
    }
  
    // Make the bot's move
    makeMove() {



      const possibleMoves = this.getPossibleMoves();
      // Randomly select move between all best move with the same score
      const bestMove = this.getBestMove(possibleMoves);
  
      // Execute the best move
      this.executeMove(bestMove);
    }
  
    // Get all possible moves
    getPossibleMoves() {
      const moves = [];
  
      // Iterate over all possible rotations and positions
      for (let rotation = 0; rotation <= 4; rotation++) {
        for (let col = 0; col < this.grid.columnsNb; col++) {
          const move = { rotation, col };
          if (this.isValidMove(move)) {
            moves.push(move);
          }
        }
      }
  
      return moves;
    }
  
    // Check if a move is valid
    isValidMove(move) {
      // Simulate the move and check if it's valid on the current grid
      const { rotation, col } = move;
      //const tetrimino = this.grid.getCurrentTetrimino();
      const position = { x: col, y: this.currentTetrimino.position.y };
      const tetrimino = this.currentTetrimino;
      const isValidMove = tetrimino.rotate(rotation);
      //const position = { x: col, y: this.grid.currentTetriminoPosition.y };
      
      return isValidMove;
    }
  
    // Get the best move based on a simple scoring algorithm
    getBestMove(moves) {
      let bestScore = -Infinity;
      let bestMove = null;
  
      // Evaluate each move and select the one with the highest score
      for (const move of moves) {
        const score = this.evaluateMove(move);
        if (score > bestScore) {
          bestScore = score;
          bestMove = move;
        }
      }
  
      return bestMove;
    }
  
    // Evaluate a move by assigning a score
    evaluateMove(move) {
      // Simulate the move on a copy of the grid and calculate a score based on various factors
      const { rotation, col } = move;
      const clonedGrid = this.grid.clone();
      //const tetrimino = clonedGrid.getCurrentTetrimino();
      const clonedTetrimino = this.currentTetrimino.clone();
      clonedTetrimino.grid = clonedGrid;
      clonedTetrimino.rotate(rotation);
      // MoveHorizontally works with a vector application on current pos
      clonedTetrimino.moveHorizontally(col-clonedTetrimino.position.x);
      // Drop tetrimino to evaluate impact on this position
      clonedTetrimino.drop();
  
      // scoring factor 1 : number of completed lines, 4 best and 0 worse
      const completedLines = clonedGrid.removeCompletedLines();
      // scoring factor 2 : height of the columns. 1 best score and 0 worse score
      const heightScore = this.calculateHeightScore(clonedGrid);
      // scoring factor 3 : number of holes 
      const holesScore = this.calculateHolesScore(clonedGrid);
  
      // Calculate the overall score based on the factors and their respective weights
      const score = completedLines + heightScore * 10 + holesScore * 10;
      return score;
    }
  
    // Execute the best move on the grid
    executeMove(move) {
      const { rotation, col } = move;
      const tetrimino = this.currentTetrimino;
      tetrimino.rotate(rotation);
      // MoveHorizontally works with a vector application on current pos
      tetrimino.moveHorizontally(col-tetrimino.position.x);
  
      // Drop the tetrimino to its final position
      //while (this.grid.isValidPosition(tetrimino, { x: tetrimino.position.x, y: tetrimino.position.y + 1 })) {
      //  tetrimino.moveDown();
      //}
  
      // Place the tetrimino on the grid
      //this.grid.placeTetrimino(tetrimino);
    }
  
    // Calculate the height score between 0 and 1, 1 being the best
    calculateHeightScore(grid) {
      // Calculate the sum of column heights
      const columnHeights = [];
      for (let col = 0; col < grid.columnsNb; col++) {
        const height = grid.getHighestOccupiedRowInColumn(col);
        columnHeights.push(height);
      }
  
      // Calculate the average height
      // reduce() an array to a single value with "sum" being the accumulator and "height" current value and initial sum  set to 0 
      const totalHeight = columnHeights.reduce((sum, height) => sum + height, 0);
      const averageHeight = totalHeight / grid.columnsNb;
  
      // Calculate the height score based on the average height
      const maxHeight = grid.rowsNb;
      const heightScore = averageHeight / maxHeight;
  
      return heightScore;
    }
  
    // Calculate the holes score. 0 being the worst and 1 the best
    // If an empty cell is found below a filled cell (indicating a hole), the holesCount variable is incremented. 
    calculateHolesScore(pGrid) {
      let holesCount = 0;
  
      // Iterate over each column and count the number of holes
      for (let col = 0; col < pGrid.columnsNb; col++) {
        let topCellFound = false;
        for (let row = 0; row < pGrid.rowsNb; row++) {
          if (!pGrid.isCellEmpty(row, col) && !topCellFound) {
            topCellFound = true;
          } else if (pGrid.isCellEmpty(row, col) && topCellFound) {
            holesCount++;
          }
        }
      }
  
      let score = holesCount / pGrid.rowsNb * pGrid.columnsNb;
      return score;
    }
  }
  