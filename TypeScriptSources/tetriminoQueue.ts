// Tetrimino queue mechanism
// Manages shared Tetrimino sequence and provides methods to get the next Tetrimino and update the queue.

// Import dependencies with Tetrimino class
import * as constants from './constants.js';
import { Tetrimino } from './tetrimino.js';        // Import Tetrimino class from './Tetrimino' file

export class TetriminoQueue {
    private batchSize: number;
    private nbTetriminoShapes: number;
    private tetriminoShapesKeys: string[];
    private sumOfDefinedProbabilities: number;
    private playersPositions: number[];
    private playersDone: number;
    private tetriminoQueue: string[];
  
    constructor(pBatchSize: number, pMaxNbPlayers: number) {
      // Queue configuration
      this.batchSize = pBatchSize;
      this.nbTetriminoShapes = this.calculateNbTetriminoShapes();
      this.tetriminoShapesKeys = Object.keys(Tetrimino.shapesTypes);
      this.sumOfDefinedProbabilities = 0;
      for (const key of this.tetriminoShapesKeys) {
        this.sumOfDefinedProbabilities += Tetrimino.shapesTypes[key].probability;
      }
  
      // Status
      this.playersPositions = Array(pMaxNbPlayers).fill(0);
      this.playersDone = 0;
  
      // Related Objects handler
      this.tetriminoQueue = [];
  
      // Setup Queue
      this.generateBatch();
    }
  
    // Determine the number of shapes to be used (with probability greater than 0)
    // Return the number of shapes
    private calculateNbTetriminoShapes(): number {
      const shapesTypes = Tetrimino.shapesTypes;
      let count = 0;
      for (const key in shapesTypes) {
        if (shapesTypes.hasOwnProperty(key)) {
          if (shapesTypes[key].probability > 0) {
            count++;
          }
        }
      }
      return count;
    }
  
    // Return a random tetrimino shapeType ID based on each shape's probability
    // Return null if no tetrimino has been found
    private getRandomTetriminoID(): string  {
      let randomValue = Math.random() * this.sumOfDefinedProbabilities;
      let cumulativeProbability = 0;
  
      for (const key of this.tetriminoShapesKeys) {
        cumulativeProbability += Tetrimino.shapesTypes[key].probability;
        if (randomValue < cumulativeProbability) {
          return key;
        }
      }
  
      if (constants.cLogError == true) {
        console.log(
          constants.cLogErrorText +
          constants.cLogSeparator +
          "TetriminoQueue.getRandomTetriminoID()" +
           constants.cLogSeparator +
           "Unable to allocate a tetrimino shape."
        );
      }
  
      return "-";
    }
  
    // Generate batchSize tetrimino shapes in the queue
    private generateBatch(): void {
      for (let i = 0; i < this.batchSize; i++) {
        if (constants.cDebugSamePiece) {
          this.tetriminoQueue.push(constants.cDebugPieceID);
        } else {
          const tetriminoShapeID = this.getRandomTetriminoID();
          if (tetriminoShapeID != null) {
            this.tetriminoQueue.push(tetriminoShapeID);
          }
        }
      }
    }
  
    // Get the next tetrimino shape in the queue for the PlayerID/index
    // Generate new tetrimino shapes when the queue gets less than batchSize items
    // Remove tetrimino shapes in queue when they have been used by all active players
    public getNext(pPlayerIndex: number): string {
      const playerShapePosition = this.playersPositions[pPlayerIndex];
      const nextTetrimino = this.tetriminoQueue[playerShapePosition];
      this.playersPositions[pPlayerIndex]++;
  
      let allPlayersDone = this.playersPositions.every((pPosition) => {
        return (
          pPosition > playerShapePosition ||
          pPosition === this.tetriminoQueue.length
        );
      });
  
      if (allPlayersDone) {
        this.tetriminoQueue.shift();
  
        this.playersPositions = this.playersPositions.map(
          (pPosition) => pPosition - 1
        );
      }
  
      if (this.playersPositions[pPlayerIndex] >= this.tetriminoQueue.length) {
        this.generateBatch();
      }
  
      return nextTetrimino;
    }
  
    // Return an array with the list of next shapes for the player
    public readNext(pPlayerID: number, pNumberOfShapes: number): string[] {
      const playerShapePosition = this.playersPositions[pPlayerID];
      const nextPieces: string[] = [];
  
      for (let i = 0; i < pNumberOfShapes; i++) {
        if (playerShapePosition + i >= this.tetriminoQueue.length) {
          this.generateBatch();
        }
  
        nextPieces.push(this.tetriminoQueue[playerShapePosition + i]);
      }
  
      return nextPieces;
    }
  }
  