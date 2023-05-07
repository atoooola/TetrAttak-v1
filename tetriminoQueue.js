//Tetrimino queue mechanism
//manages shared Tetrimino sequence and provides methods to get the next Tetrimino and update the queue.
class TetriminoQueue {
  constructor(pBatchSize, pNbTetriminoShapes) {
    this.queue = [];
    this.batchSize = pBatchSize;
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
      this.queue.push(Math.floor(Math.random() * this.nbTetriminoShapes));
    }
  }

  // Get the next tetrimino shape in the queue
  // Generate new tetrimo shapes when the queue get less than batchSize items
  // Remove tetrimo shapes in queue when they have been used by all  players
  getNext() {
    const cNextTetrimino = this.queue[0];
    this.playersDone++;

    if (this.playersDone >= 2) {
      this.queue.shift();
      this.playersDone = 0;

      if (this.queue.length < this.batchSize) {
        this.generateBatch();
      }
    }

    return cNextTetrimino;
  }
}
