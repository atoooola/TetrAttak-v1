
/** TETRIMINOQUEUE CLASS ////////////////////////////////////////////////////////////////////////
  * The tetrimino queue allow to manage a shared queue of tetrimino shapes shared accross players
  * This ensure that each player receive the same sequence of tetrimino  
  * The class expose two public methods to get a new tetrimino shape or to read what's next in the queue
*/
  // ////////////////////////////////////////////////////////////////////////////////////////////
  // QUEUE MANAGEMENT
  // > private calculateNbTetriminoShapes(): number
  // > private getRandomTetriminoID(): TetriminoShapeID 
  // > private generateBatch(): number
  // >> public getNext(pPlayerIndex: number): TetriminoShapeID
  // >> public readNext(pPlayerID: number, pNumberOfShapes: number): TetriminoShapeID[]
  // ////////////////////////////////////////////////////////////////////////////////////////////

// Import dependencies with Tetrimino class
import * as constants from './constants.js';
import { Tetrimino } from './tetrimino.js';        // Import Tetrimino class from './Tetrimino' file
import { TetriminoShapeID } from './tetrimino.js';  

/**
  * The tetrimino queue allow to manage a shared queue of tetrimino shapes shared accross players
  * This ensure that each player receive the same sequence of tetrimino  
  * The class expose two public methods to get a new tetrimino shape or to read what's next in the queue
 * @export
 * @class TetriminoQueue
 */
export class TetriminoQueue {
    private _batchSize: number;
    private _nbTetriminoShapes: number;
    private _tetriminoShapesKeys: TetriminoShapeID[];
    private _sumOfDefinedProbabilities: number;
    private _playersPositions: number[];
    //private _playersDone: number;
    private _tetriminoQueue: TetriminoShapeID[];
  
    /**
     * Creates an instance of TetriminoQueue.
     * @param {number} pBatchSize       Number of new shapesID to add to the queue each time the queue is empty 
     * @param {number} pMaxNbPlayers    Number of players accessing the queue (for which an index need to be me managed) 
     * @memberof TetriminoQueue
     */
    constructor(pBatchSize: number, pMaxNbPlayers: number) {
      // Queue configuration
      this._batchSize = pBatchSize;
      this._nbTetriminoShapes = this.calculateNbTetriminoShapes();
      // gets all the enumerable property names (keys) of an object and returns them as an array of strings
      // this._tetriminoShapesKeys = Object.keys(Tetrimino.shapesTypes);
      this._tetriminoShapesKeys = Object.values(Tetrimino.shapesTypes).map(shapeType => shapeType.shapeID);
      this._sumOfDefinedProbabilities = 0;
      for (const key of this._tetriminoShapesKeys) {
        //this._sumOfDefinedProbabilities += Tetrimino.shapesTypes[key].probability;      
        const shapeType = Object.values(Tetrimino.shapesTypes).find(shape => shape.shapeID === key);
        if (shapeType) {
            this._sumOfDefinedProbabilities += shapeType.probability;
        } else {
            console.warn(`Shape with shapeID ${key} not found.`);
        }
      }
  
      // Status
      this._playersPositions = Array(pMaxNbPlayers).fill(0);
      //this._playersDone = 0;
  
      // Related Objects handler
      this._tetriminoQueue = [];
  
      // Setup Queue
      this.generateBatch();
    }

    // ////////////////////////////////////////////////////////////////////////////////////////////
    // GETTERS & SETTERS FOR PUBLIC EXPOSURE
    // ////////////////////////////////////////////////////////////////////////////////////////////

    // public get batchSize() { return this._batchSize; }
    // public set batchSize(batchSize) { this._batchSize = batchSize; }
  
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // QUEUE MANAGEMENT 
    // ////////////////////////////////////////////////////////////////////////////////////////////
    
    /**
     * Calculate & return the number of active type of shapes to be used (active =  occurence probability greater than 0)
     * @private
     * @return {*}  {number}    number of active shapes type
     * @memberof TetriminoQueue
     */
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

    /**
     * Return a random tetrimino shapeType ID based on each shape's probability
     * Return cNullID if no tetrimino has been found (error state)
     * @private
     * @return {*}  {TetriminoShapeID}
     * @memberof TetriminoQueue
     */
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
  
      return constants.cNullID;
    }
  
    /**
     * Generate batchSize tetrimino shapes and push it in the Tetrimino queue
     * @private
     * @return {*}  {number}    number of shapes added
     * @memberof TetriminoQueue
     */
    private generateBatch(): number {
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
      return this._batchSize;
    }
  
    /**
     * Get the next tetrimino shape in the queue for the PlayerID 
     * If the player reach the last tetrimino shapes available in the queue, the queue is increased by a new cBatchSize
     * tetrimino shapes in queue are removed when all active players have used them
     * @param {number} pPlayerIndex
     * @return {*}  {TetriminoShapeID} next shapeID in the queue for the player 
     * @memberof TetriminoQueue
     */
    public getNext(pPlayerIndex: number): TetriminoShapeID {

      // Collect the next available tetrimino for the playerID
      // An index is managed for each player
      const playerShapePosition = this._playersPositions[pPlayerIndex];
      const nextTetrimino:TetriminoShapeID = this._tetriminoQueue[playerShapePosition];
      this._playersPositions[pPlayerIndex]++;
  
      // Check if PlayerID is the last one to consume the shape
      let allPlayersDone = this._playersPositions.every((pPosition) => {
        return (
          pPosition > playerShapePosition ||
          pPosition === this._tetriminoQueue.length
        );
      });
  
      // When all players have taken the shape, remove it from queue and decrease all indexes
      if (allPlayersDone) {
        this._tetriminoQueue.shift();
        this._playersPositions = this._playersPositions.map(
          (pPosition) => pPosition - 1
        );
      }
  
      // Generate a new batch when the player use the last item available in the queue
      if (this._playersPositions[pPlayerIndex] >= this._tetriminoQueue.length) {
        this.generateBatch();
      }
  
      return nextTetrimino;
    }
  
    /**
     * Return an array with the list of the next incoming shapes for the player
     * The shapes are only read and not removed from the queue
     * @param {number} pPlayerID            ID of the player
     * @param {number} pNumberOfShapes      Numberof shapes to return
     * @return {*}  {TetriminoShapeID[]}    List of next shapesID
     * @memberof TetriminoQueue
     */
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
  /////////////////////////////////////// END OF CODE ///////////////////////////////////////