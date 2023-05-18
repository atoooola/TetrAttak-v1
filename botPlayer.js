// Bot class
class BotPlayer {
    constructor(pGrid, pCurrentTetrimino) {
      this.grid = pGrid;
      this.currentTetrimino = pCurrentTetrimino;
    }
  
    // Make the bot's move
    makeMove() {
      const possibleMoves = this.getPossibleMoves();
      const bestMove = this.getBestMove(possibleMoves);
  
      // Execute the best move
      this.executeMove(bestMove);
    }
  
    // Get all possible moves
    getPossibleMoves() {
      const moves = [];
  
      // Iterate over all possible rotations and positions
      for (let rotation = 1; rotation <= 4; rotation++) {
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
      const tetrimino = this.currentTetrimino;
      tetrimino.rotate(rotation);
      // MoveHorizontally works with a vector application on current pos
      tetrimino.moveHorizontaly(col-tetrimino.position.x);
  
      // Example scoring factors: number of completed lines, height of the columns, number of holes, etc.
      const completedLines = clonedGrid.removeCompletedLines();
      
      //
      // create a function to count completed lines since there is async & wait time in delete completed lines
      //

      const heightScore = this.calculateHeightScore(clonedGrid);
      const holesScore = this.calculateHolesScore(clonedGrid);
  
      // Calculate the overall score based on the factors and their respective weights
      const score = completedLines * 100 + heightScore * 10 + holesScore;
      return score;
    }
  
    // Execute the best move on the grid
    executeMove(move) {
      const { rotation, col } = move;
      const tetrimino = this.grid.getCurrentTetrimino();
      tetrimino.rotate(rotation);
      tetrimino.moveHorizontal(col);
  
      // Drop the tetrimino to its final position
      while (this.grid.isValidMove(tetrimino, { x: tetrimino.position.x, y: tetrimino.position.y + 1 })) {
        tetrimino.moveDown();
      }
  
      // Place the tetrimino on the grid
      this.grid.placeTetrimino(tetrimino);
    }
  
    // Calculate the height score
    calculateHeightScore(grid) {
      // Calculate the sum of column heights
      const columnHeights = [];
      for (let col = 0; col < grid.columns; col++) {
        const height = grid.getHighestOccupiedRowInColumn(col);
        columnHeights.push(height);
      }
  
      // Calculate the average height
      const totalHeight = columnHeights.reduce((sum, height) => sum + height, 0);
      const averageHeight = totalHeight / grid.columns;
  
      // Calculate the height score based on the average height
      const maxHeight = grid.rows;
      const heightScore = 1 - averageHeight / maxHeight;
  
      return heightScore;
    }
  
    // Calculate the holes score
    calculateHolesScore(grid) {
      let holesCount = 0;
  
      // Iterate over each column and count the number of holes
      for (let col = 0; col < grid.columns; col++) {
        let holeFound = false;
        for (let row = 0; row < grid.rows; row++) {
          if (grid.isEmptyCell(row, col) && !holeFound) {
            holeFound = true;
          } else if (grid.isOccupiedCell(row, col) && holeFound) {
            holesCount++;
          }
        }
      }
  
      return holesCount;
    }
  }
  