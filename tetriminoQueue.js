//Tetrimino queue mechanism
//manages shared Tetrimino sequence and provides methods to get the next Tetrimino and update the queue.
class TetriminoQueue {
  constructor(pBatchSize) {
    this.queue = [];
    this.batchSize = pBatchSize;
    this.playersDone = 0;
    this.generateBatch();
  }

  // returns a random index between 0 and 6 corresponding to the different Tetrimino shapes
  getRandomTetriminoIndex() {
    return Math.floor(Math.random() * 7);
  }
  

  generateBatch() {
    for (let i = 0; i < this.batchSize; i++) {
      this.queue.push(this.getRandomTetriminoIndex());
    }
  }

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
