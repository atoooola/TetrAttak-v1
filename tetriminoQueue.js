//Tetrimino queue mechanism
//manages shared Tetrimino sequence and provides methods to get the next Tetrimino and update the queue.
class TetriminoQueue {
  constructor(pBatchSize, pNbTetriminoShapes, pNbPlayers) {
    this.tetriminoQueue = [];
    this.batchSize = pBatchSize;
    this.playersPositions = Array(pNbPlayers).fill(0);   // To manage player position in the queue
    this.playersDone = 0;
    this.nbTetriminoShapes = pNbTetriminoShapes;
    this.generateBatch();
  }

  // returns a random index between 0 and 6 corresponding to the different Tetrimino shapes
  // getRandomTetriminoIndex() {
  //   return Math.floor(Math.random() * 7);
  // }
  
  // Generate batchSize tetrimino shapes in the queue
  generateBatch() {
    for (let i = 0; i < this.batchSize; i++) {     
        if (cScoringDebug && cScoringDebugSamePiece ) {
          this.tetriminoQueue.push(cScoringDebugPieceNum);    // always the same piece for easier debug purpose
        } else { this.tetriminoQueue.push((Math.floor(Math.random() * this.nbTetriminoShapes))); }  

    }
  }

  // Get the next tetrimino shape in the queue for the PlayerID/index
  // Generate new tetrimo shapes when the queue get less than batchSize items
  // Remove tetrimo shapes in queue when they have been used by all active players
  getNext(pPlayerIndex) {
    const cPlayerShapePosition = this.playersPositions[pPlayerIndex];  //Get player position in the queue
    const cNextTetrimino = this.tetriminoQueue[cPlayerShapePosition];           //Get player tetrimino 
    this.playersPositions[pPlayerIndex]++;                              //Increment position for next time
    
    // check whether all active players have taken the current shape from the queue
    // .every() tests whether all elements in the array pass the test function. 
    // return true if all players have taken current tetrimino
    let allPlayersDone = this.playersPositions.every(pPosition => {
      return pPosition > cPlayerShapePosition || pPosition === this.tetriminoQueue.length;
    });
    
    if (allPlayersDone) {
      this.tetriminoQueue.shift();   // remove first shape from the queue

      // Shift left all player positions
      this.playersPositions = this.playersPositions.map(pPosition => pPosition - 1);
    };

    // Add a batch of shapes if needed
    if (this.playersPositions[pPlayerIndex] >= this.tetriminoQueue.length) {
      this.generateBatch();
    }  

    return cNextTetrimino;
  }

  // return an array with the list of next shapes for the player
  readNext(pPlayerID, pNumberOfShapes) {
    const cPlayerShapePosition = this.playersPositions[pPlayerID]; // Get player position in the queue
    const nextPieces = [];

    for (let i = 0; i < pNumberOfShapes; i++) {
      // Check if the requested piece is not in the queue
      if (cPlayerShapePosition + i >= this.tetriminoQueue.length) {
        this.generateBatch();
      }

      // Add the piece to the result array
      nextPieces.push(this.tetriminoQueue[cPlayerShapePosition + i]);
    }

    return nextPieces;
  }


}
