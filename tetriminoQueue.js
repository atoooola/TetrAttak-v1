//Tetrimino queue mechanism
//manages shared Tetrimino sequence and provides methods to get the next Tetrimino and update the queue.
class TetriminoQueue {
  constructor(pBatchSize, pMaxNbPlayers) {

    // Queue configuration
    this.batchSize = pBatchSize;
    this.nbTetriminoShapes = this.calculateNbTetriminoShapes();         // Number of tetrimino shapes to use
    // Calculate sum of probabilities set for all tetriminos to avoid doing it in each new attribution
    this.tetriminoShapesKeys = Object.keys(Tetrimino.shapesTypes);          // Array with each bonus keys
    this.sumOfDefinedProbabilities = 0;
    for (const key of this.tetriminoShapesKeys) {
      this.sumOfDefinedProbabilities += Tetrimino.shapesTypes[key].probability;
    }
    
    // Status
    this.playersPositions = Array(pMaxNbPlayers).fill(0);   // To manage player position in the queue
    this.playersDone = 0;
    
    // Related Objects handler
    this.tetriminoQueue = [];                            // Queue of shapes
    //this.tetrimino = new Tetrimino();                    // Setup a broken Tetrimino just to access default shapesTypes

    // SetupQueue
    this.generateBatch();
  }

  // Determine the number of shapes to be used (with probability greater than 0)
  // return the number of shapes
  calculateNbTetriminoShapes() {
    const shapesTypes = Tetrimino.shapesTypes;
    let count = 0;
    for (const key in shapesTypes) {
      if (shapesTypes.hasOwnProperty(key)) {   //Check that shapesType have this property
        if (shapesTypes[key].probability > 0) {
          count++;
        }
      }
    }
    return count;
  }
  

  // return a random tetrimino shapeType ID based on each shapes probability
  // return null of no tetrimino have been found
  getRandomTetriminoID() { 
    // this.tetriminoQueue.push((Math.floor(Math.random() * this.nbTetriminoShapes))); 
    let randomValue = Math.random() * this.sumOfDefinedProbabilities;
    let cumulativeProbability = 0;
    //const iterableShapesTypes = Tetrimino.shapesTypes;
  
    // Select the proper bonus based on its probability
    for (const key of this.tetriminoShapesKeys) {
        cumulativeProbability += Tetrimino.shapesTypes[key].probability;
        if (randomValue < cumulativeProbability) {
          // this.tetriminoQueue.push(Tetrimino.shapesTypes[key]); // Return the entire shape object
          return key;
        }
    }
    if (cLogError == true ) {
      console.log(cLogErrorText + cLogSeparator + "TetriminoQueue.getRandomTetriminoID()" + cLogSeparator + this.player.playerID + cLogSeparator + "Unable to allocate a tetrimino shape.");
    }
    return null;
  }


  // Generate batchSize tetrimino shapes in the queue
  generateBatch() {
    for (let i = 0; i < this.batchSize; i++) {     
      if (cDebugSamePiece ) {
        //this.tetriminoQueue.push(Tetrimino.shapesTypes[cDebugPieceID]);    // always the same piece for easier debug purpose
        this.tetriminoQueue.push(cDebugPieceID);    // always the same piece for easier debug purpose
      } else { 
          const tetriminoShapeID =this.getRandomTetriminoID();
          if (tetriminoShapeID != null) {
            this.tetriminoQueue.push(tetriminoShapeID);             
          } 
      }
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
