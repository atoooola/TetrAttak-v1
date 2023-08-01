// Tetrimino queue mechanism
// Manages shared Tetrimino sequence and provides methods to get the next Tetrimino and update the queue.

// Import dependencies with Tetrimino class
import * as constants from './constants.js';
import { Tetrimino } from './tetrimino.js';        // Import Tetrimino class from './Tetrimino' file
import { TetriminoShapeID } from './tetrimino.js';  

export class TetriminoQueue {
    private _batchSize: number;
    private _nbTetriminoShapes: number;
    private _tetriminoShapesKeys: TetriminoShapeID[];
    private _sumOfDefinedProbabilities: number;
    private _playersPositions: number[];
    private _playersDone: number;
    private _tetriminoQueue: TetriminoShapeID[];
  
    constructor(pBatchSize: number, pMaxNbPlayers: number) {
      // Queue configuration
      this._batchSize = pBatchSize;
      this._nbTetriminoShapes = this.calculateNbTetriminoShapes();
      // gets all the enumerable property names (keys) of an object and returns them as an array of strings
      // this._tetriminoShapesKeys = Object.keys(Tetrimino.shapesTypes);
      this._tetriminoShapesKeys = Object.values(Tetrimino.shapesTypes).map(shapeType => shapeType.shapeID);
      this._sumOfDefinedProbabilities = 0;
      for (const key of this._tetriminoShapesKeys) {
        this._sumOfDefinedProbabilities += Tetrimino.shapesTypes[key].probability;
      }
  
      // Status
      this._playersPositions = Array(pMaxNbPlayers).fill(0);
      this._playersDone = 0;
  
      // Related Objects handler
      this._tetriminoQueue = [];
  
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
    private getRandomTetriminoID(): TetriminoShapeID  {
      let randomValue = Math.random() * this._sumOfDefinedProbabilities;
      let cumulativeProbability = 0;
  
      for (const key of this._tetriminoShapesKeys) {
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
  
      return "-" as TetriminoShapeID;
    }
  
    // Generate batchSize tetrimino shapes in the queue
    private generateBatch(): void {
      for (let i = 0; i < this._batchSize; i++) {
        if (constants.cDebugSamePiece) {
          this._tetriminoQueue.push(constants.cDebugPieceID);
        } else {
          const tetriminoShapeID = this.getRandomTetriminoID();
          if (tetriminoShapeID != null) {
            this._tetriminoQueue.push(tetriminoShapeID);
          }
        }
      }
    }
  
    // Get the next tetrimino shape in the queue for the PlayerID/index
    // Generate new tetrimino shapes when the queue gets less than batchSize items
    // Remove tetrimino shapes in queue when they have been used by all active players
    public getNext(pPlayerIndex: number): TetriminoShapeID {
      const playerShapePosition = this._playersPositions[pPlayerIndex];
      const nextTetrimino:TetriminoShapeID = this._tetriminoQueue[playerShapePosition];
      this._playersPositions[pPlayerIndex]++;
  
      let allPlayersDone = this._playersPositions.every((pPosition) => {
        return (
          pPosition > playerShapePosition ||
          pPosition === this._tetriminoQueue.length
        );
      });
  
      if (allPlayersDone) {
        this._tetriminoQueue.shift();
  
        this._playersPositions = this._playersPositions.map(
          (pPosition) => pPosition - 1
        );
      }
  
      if (this._playersPositions[pPlayerIndex] >= this._tetriminoQueue.length) {
        this.generateBatch();
      }
  
      return nextTetrimino;
    }
  
    // Return an array with the list of next shapes for the player
    public readNext(pPlayerID: number, pNumberOfShapes: number): TetriminoShapeID[] {
      const playerShapePosition = this._playersPositions[pPlayerID];
      const nextPieces: TetriminoShapeID[] = [];
  
      for (let i = 0; i < pNumberOfShapes; i++) {
        if (playerShapePosition + i >= this._tetriminoQueue.length) {
          this.generateBatch();
        }
  
        nextPieces.push(this._tetriminoQueue[playerShapePosition + i]);
      }
  
      return nextPieces;
    }
  }
  