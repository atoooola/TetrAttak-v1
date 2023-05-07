//Tetrimino queue mechanism
//manages shared Tetrimino sequence and provides methods to get the next Tetrimino and update the queue.
class TetriminoQueue {
  constructor(pBatchSize, pNbTetriminoShapes, pNbPlayers) {
    this.queue = [];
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
      this.queue.push((Math.floor(Math.random() * this.nbTetriminoShapes)));
    }
  }

  // Get the next tetrimino shape in the queue for the PlayerID/index
  // Generate new tetrimo shapes when the queue get less than batchSize items
  // Remove tetrimo shapes in queue when they have been used by all active players
  getNext(pPlayerIndex, pRemainingActivePlayers) {
    const cPlayerShapePosition = this.playersPositions[pPlayerIndex];  //Get player position in the queue
    const cNextTetrimino = this.queue[cPlayerShapePosition];           //Get player tetrimino 
    this.playersPositions[playerIndex]++;                              //Increment position for next time

    
    // check whether all active players have taken the current shape from the queue
    // .every() tests whether all elements in the array pass the test function. 
    // return true if all players have taken current tetrimino
    let allPlayersDone = this.playersPositions.every(pPosition => {
      return pPosition > cPlayerShapePosition || pPosition === this.queue.length;
    });
    
    if (allPlayersDone) {
      this.queue.shift();   // remove first shape from the queue

      // Reset each player positions that are equal to the queue length
      this.playerPositions = this.playerPositions.map(position => {
        return position === this.queue.length ? 0 : position;
      });
    }

    // Add a batch of shapes if needed
    if (this.playersPositions[pPlayerIndex] >= this.queue.length) {
      this.generateBatch();
    }  

    return cNextTetrimino;
  }
}
