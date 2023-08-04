// Define the ShapesTypes so it can be accessed from other classes as Tetrimino.shapesTypes


/** TETRIMINO CLASS ////////////////////////////////////////////////////////////////////////
 *   
 */
// ////////////////////////////////////////////////////////////////////////////////////////////
// TETRIMINO MANAGEMENT
// >> public spawnNewTetrimino(pShapeID:TetriminoShapeID):TetriminoShapeType 
// >> public isEndGameTetriminoPosition(pGrid:Grid):boolean
// >> public clone():Tetrimino
// >> public updatePosition(pGrid:Grid, pFrameBetweenUpdate:number, pSkipTimeCounterControl:boolean = false):boolean
// >> public drop(pGrid:Grid):boolean




// Import dependencies
import * as constants from './constants.js';
import { EventBus } from './eventBus.js';
import { TetriminoQueue } from './tetriminoQueue.js';
import { Grid } from './grid.js';
import p5 from 'p5';

export type TetriminoShape = number[][];                                /// Define a type for tetriminoShape
export type TetriminoShapeID = "I" | "O" | "T" | "S" | "Z" | "J" | "L" | "P" | "-";
export type TetriminoShapeType = {
  shapeID: TetriminoShapeID;
  shape: TetriminoShape;
  color: number[];
  weight: number;
  probability: number;
}

export class Tetrimino {
  // Define shapes characteristics at Class level
  // The key cannot be of type TetriminoShapeID so a conversion will be needed when using a shapeID to access a specific object
  public static readonly shapesTypes: { [key: string]: TetriminoShapeType } = {
      I: {
        shapeID: "I",
        shape: [[1, 1, 1, 1]],
        color: constants.cColorMediumGrey, 
        weight: 1,
        probability: 1,
      },
      O: {
        shapeID: "O",
        shape: [
          [1, 1],
          [1, 1],
        ],
        color: constants.cColorMediumGrey, 
        weight: 1,
        probability: 1,
      },
      T: {
        shapeID: "T",
        shape: [
          [0, 1, 0],
          [1, 1, 1],
        ],
        color: constants.cColorPurple, // Purple
        weight: 1,
        probability: 1,
      },
      S: {
        shapeID: "S",
        shape: [
          [0, 1, 1],
          [1, 1, 0],
        ],
        color: constants.cColorGreen, // Green
        weight: 1,
        probability: 1,
      },
      Z: {
        shapeID: "Z",
        shape: [
          [1, 1, 0],
          [0, 1, 1],
        ],
        color: constants.cColorRed, // Red
        weight: 1,
        probability: 1,
      },     
      J: {
        shapeID: "J",
        shape: [
          [1, 0, 0],
          [1, 1, 1],
        ],
        color: constants.cColorBlue, // Blue
        weight: 1,
        probability: 1,
      },
      L: {
        shapeID: "L",
        shape: [
          [0, 0, 1],
          [1, 1, 1],
        ],
        color: [255, 165, 0], // Orange
        weight: 1,
        probability: 1,
      },
      P: {
        shapeID: "P",
        shape: [
          [0, 1, 0],
          [1, 1, 1],
          [0, 1, 0],
        ],
        color: constants.cColorMediumGrey, 
        weight: 2,
        probability: 5,
      },
    };

    private _tetriminoQueue: TetriminoQueue;              // Shared pool of tetriminos to play
    private _eventBus: EventBus;                          // shared Event queue between players
    private _playerID: number;                            // Player ID between 0 & 99
    private _shapeID: TetriminoShapeID;                   // Tetrimino Shaped ID
    private _speed: number;                               // Current game speed of Tetrimino
    private _position: p5.Vector;                         // current Tetrimino position  
    private _sprawnPosition: p5.Vector;                   // position where the tetrimino should sprawn
    private _color: number[];                             //  
    private _timeCounter: number;                         // Time counter controlling tetrimino fall to the next row
    private _simulationMode: boolean;                     // Used in simulation mode to avoid raising events
    private _shapeObject: TetriminoShapeType;             // Tetrimino shape
    private _shapesTypes: typeof Tetrimino.shapesTypes;   // Reference to the static member shapesTypes for reverse compatibility
    private _p5: p5;                                      // this._p5.js handler
  
    constructor(
      pTetriminoQueue: TetriminoQueue,                    // Shared tetrimino queue handler
      pEventBus: EventBus,                                // Shared bus event handler
      pPlayerID: number,                                  // ID of the player
      pShapeID: TetriminoShapeID,                         // ID of the shape
      pPlayerLevel: number,                               // Current player level
      pColor: number[],                                   // tetrimino color
      pPosition: p5.Vector,                               // Position of the new tetrimino
      pP5Handler: p5,                                     // this._p5.js handler
      pSimulationMode = false                             // Optional simulation mode for Not desabling events
    ) {
      // Other object handlers  
      this._tetriminoQueue = pTetriminoQueue;
      this._eventBus = pEventBus;
      this._p5 = pP5Handler;
  
      // Context
      this._playerID = pPlayerID;
  
      // Tetrimino characteristics
      this._shapeID = pShapeID;                            // ID of the shape
      this._speed = pPlayerLevel;
      this._position = pPosition;                          // default position will be replaced by calling sprawnNewTetrimino()
      this._color = pColor;
      this._timeCounter = 0;                               // Time counter controlling tetrimino fall to the next row
  
      // Status
      this._simulationMode = pSimulationMode;
  
      // Tetrimino shapes reference definition
      this._shapesTypes = Tetrimino.shapesTypes;           // for reverse compatibility
      
      // spawn an active tetrimino
      this._sprawnPosition = pPosition;                    // Use a copy 
      // current shape (cells and rotations applied) will be set by the sprawnNew Tetrimino method()
      this._shapeObject = this.spawnNewTetrimino(pShapeID);
    }

    // Getter & setter for public access
    public get shapesTypes() { return this._shapesTypes; }
    public get playerID() { return this._playerID; }
    public get shapeID() { return this._shapeID; }
    public get speed() { return this._speed; }
    public get position() { return this._position; }
    public get color() { return this._color; }
    public get timeCounter() { return this._timeCounter; }
    public get simulationMode() { return this._simulationMode; }
    public get shapeObject() { return this._shapeObject; }
    
    public set shapesTypes(shapesTypes) { this._shapesTypes = shapesTypes; }
    public set shapeID(shapeID) { this._shapeID = shapeID; }
    public set speed(speed) { this._speed = speed; }
    public set timeCounter(timeCounter) { this._timeCounter = timeCounter; }
    public set simulationMode(simulationMode) { this._simulationMode = simulationMode; }
    public set shapeObject(shapeObject) { this._shapeObject = shapeObject; }
  
    /**
     * Update existing tetrimino instance with a new Tetrimino shape whose shapeTypeID is provided as parameter 
     * to the default sprawn position at the center of the grid.
     * The timeCounter to calculate the fall is also reset
     * !!! The tetrimino object envelop is reused, only the shape and position is reset 
     * @param {TetriminoShapeID} pShapeID   // Shape ID
     * @return {*}  {TetriminoShapeType}    // Tetrimino ShapeType handlet (shapeID, shape[], color, weight)
     * @memberof Tetrimino
     */
    public spawnNewTetrimino(pShapeID:TetriminoShapeID):TetriminoShapeType {
      this._shapeID = pShapeID;
      this._shapeObject = this._shapesTypes[pShapeID];
      //this._position = createVector(floor(pGrid.columnsNb / 2) - 1, 0);
      this._position = Object.assign({}, this._sprawnPosition); // Use a copy 
      this._timeCounter = 0;
      return (this._shapeObject);
    }
  
    /**
     * Check if the tetrimino is in an end-game situation (invalid position)
     * Return true if this is an end-of game situation
     * @param {Grid} pGrid
     * @return {*}  {boolean}   true : endgame situation
     * @memberof Tetrimino
     */
    public isEndGameTetriminoPosition(pGrid:Grid):boolean {
      // check end of game situation where new tetrimino is invalid and we not in simulation mode
      if (!pGrid.isValidPosition(this._shapeObject, this._position) && this._simulationMode == false) {
        this._eventBus.emit(constants.cEventGameOver, this._playerID);
        return true;
      } else {
        return false;
      }
    }

    /**
     * Clone a tetrimino object and its shape matrix (deep copy)
     * @return {*}  {Tetrimino}       // Handler to the clone instance
     * @memberof Tetrimino
     */
    public clone():Tetrimino {
      const clone = new Tetrimino(
        this._tetriminoQueue,
        this._eventBus,
        this._playerID,
        this._shapeID,
        this._speed,
        this._color,
        this._position,
        this._p5
      );
  
      clone.timeCounter = this._timeCounter;
      clone.shapesTypes = this._shapesTypes;
  
      // create a deep copy of the this._shapeObject and assign it to the shapeObject property of the clone object
      // "JSON.stringify(this.shape)" converts object into a JSON string
      // JSON.parse() convert the JSON string back into a JavaScript object
      clone.shapeObject = JSON.parse(JSON.stringify(this._shapeObject));
  
      return clone;
    }
  
    /**
     * Update active tetrimino position. The vertical position is automatically increased every pFrameBetweenUpdate frames 
     * If the next position is not valid, the tetrimino is added to the grid if this is possible or an end-game events is generated  
     * When used in BOT move simulation, the paramer pSkipTimeCounterControl enable to by-pass wait cycle.
     * @param {Grid} pGrid                                // active grid handler
     * @param {number} pFrameBetweenUpdate                // number of frame between two vertical positions (fall speed) 
     * @param {boolean} [pSkipTimeCounterControl=false]   // desactivate the wait period of pFrameBetweenUpdate frame
     * @return {*}  {boolean}                             // true if the position have been updated
     * @memberof Tetrimino
     */
    public updatePosition(pGrid:Grid, pFrameBetweenUpdate:number, pSkipTimeCounterControl:boolean = false):boolean {
      
      // Update wait cycle counter
      if (!pSkipTimeCounterControl) { 
        this._timeCounter += this._speed; 
      }
  
      // If the time/frame interval have been passed then move the shape one line down
      if (this._timeCounter >= pFrameBetweenUpdate || pSkipTimeCounterControl == true) {
        if (pGrid.isValidPosition(this._shapeObject, this._p5.createVector(this._position.x, this._position.y + 1))) {
          // Valid position on the next row => Move one line down
          if (!pSkipTimeCounterControl) { 
            this._position.y++; 
          }
        } else {
          // no valid position on the next line
          // Add to shape to the grid then generate a new tetrimino on the top
          pGrid.addTetriminoToGrid(this);
          this.spawnNewTetrimino(this._tetriminoQueue.getNext(this._playerID));
          this._eventBus.emit(constants.cEventTetriminoAdded, this._playerID); // Emit event for updating score       
          this.isEndGameTetriminoPosition(pGrid); // check end of game situation where new tetrimino is invalid
        }
        if (!pSkipTimeCounterControl) { 
          this._timeCounter = 0; 
        }

        return true; // position have changed
      }
      return false; // position have not changed
    }
  
    /**
     * move the Tetrimino down as long as it has a valid position.
     * When it reaches an invalid position, the Tetrimino will be added to the grid, and the reset() method will be called to spawn a new Tetrimino.
     * return true if the drop is successfull and false if an end-game situation have arised
     * @param {Grid} pGrid        // active grid handler 
     * @return {*}  {boolean}     // true if the drop has been successfull or false if end-game situation
     * @memberof Tetrimino
     */
    public drop(pGrid:Grid):boolean {
      while (pGrid.isValidPosition(this._shapeObject, this._p5.createVector( this._position.x, this._position.y + 1 ))) {
        this._position.y++;
      }
      pGrid.addTetriminoToGrid(this);
      this.spawnNewTetrimino(this._tetriminoQueue.getNext(this._playerID));
      if (this._simulationMode == false) { 
        // if not in simulation mode generate event for player metrics update and sending attack events
        this._eventBus.emit(constants.cEventTetriminoAdded, this._playerID); // Emit event for updating score       
        return this.isEndGameTetriminoPosition(pGrid); // check end of game situation where new tetrimino is invalid
      }
      return true;
    }
  
    // Move horizontally from pXVector (typically -1 or +1)
    // return "false" if the move cannot be executed
    public moveHorizontally(pGrid:Grid, pXVector:number):boolean {
      let newPosition = this._p5.createVector(this._position.x + pXVector, this._position.y);
      if (pGrid.isValidPosition(this._shapeObject, newPosition)) {
        this._position = newPosition;
        return true;
      } else {
        return false;
      }
    }
  
    // Rotate a tetrimino pRotationsNb times
    // return "false" if the rotation cannot occurs
    public rotate(pGrid:Grid, pRotationsNb:number = 1):boolean {
      for (let i = 0; i < pRotationsNb; i++) {
        //let newShapeObject = this._shapeObject;
        let newShapeObject = Object.assign({}, this._shapeObject); // Create a copy of the shapeObject
        newShapeObject.shape = this.transpose(this._shapeObject.shape, true);
        if (pGrid.isValidPosition(newShapeObject, this._position)) {
          this._shapeObject = newShapeObject;
        } else {
          return false;
        }
      }
      return true;
    }
  
    // Transpose a matrix once in clockwise direction
    public transpose(pMatrix:TetriminoShape, pClockwise:boolean = true):TetriminoShape {
      const rows = pMatrix.length;
      const cols = pMatrix[0].length;
  
      // creates a new array with a length of cols of the transposed matrix.
      const transposed = new Array(cols)
        .fill(null)                             // fill each element with null
        .map(() => new Array(rows).fill(0));    // for each row, create an array of rows elements 
  
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          if (pClockwise) {
            transposed[col][rows - row - 1] = pMatrix[row][col];
          } else {
            transposed[cols - col - 1][row] = pMatrix[row][col];
          }
        }
      }
      return transposed;
    }
  
    // show current tetrimino
    // pPosition enables to use a different position of the tetrimino one (for shadow)
    // pTakeWeightIntoAccount enable to activate or not tetrimiono weight to change its color
    public display(xOffset:number, yOffset:number, pCellSize:number, pColor:number[] = this._color, pPosition = this._position, pTakeWeightIntoAccount = true):void {
  
      this._p5.push();
      
      let cellColor:number[] = pColor;
      if (pTakeWeightIntoAccount == true) {
        // darken by cWeightDarkeningFactor% the cell each time the weight increases by one (above 1)
        const colorMultiplier = Math.pow(constants.cWeightDarkeningFactor, this._shapeObject.weight - 1);
        cellColor = pColor.map((value) => value * colorMultiplier);
      }
  
      for (let row = 0; row < this._shapeObject.shape.length; row++) {
        for (let col = 0; col < this._shapeObject.shape[row].length; col++) {
          if (this._shapeObject.shape[row][col] !== 0) {
            
            // Convert to p5.color type expected by the p5.fill()
            //this._p5.fill.apply(null, cellColor);
            const p5Color:p5.Color = this._p5.color(cellColor[0], cellColor[1], cellColor[2]);  
            this._p5.fill(p5Color);
            
            this._p5.rect(
              (pPosition.x + col) * pCellSize + xOffset,
              (pPosition.y + row) * pCellSize + yOffset,
              pCellSize,
              pCellSize
            );
          }
        }
      }
      this._p5.pop();
    }
  
    // Display the shadow of the current tetrimino where it will fall if dropped
    public displayShadow(pGrid:Grid, pXOffset:number, pYOffset:number, pColor:number[]):void {
     
      // clone this._position object 
      // The cloned object is then assigned to the variable shadowPositionCopy.
      let shadowPositionCopy = Object.assign({}, this._position);
        
      //while (pGrid.isValidPosition(this._shapeObject, { x: shadowPositionCopy.x, y: shadowPositionCopy.y + 1 })) {
      while (pGrid.isValidPosition(this._shapeObject, this._p5.createVector( shadowPositionCopy.x, shadowPositionCopy.y + 1 ))) {
        shadowPositionCopy.y++;
      }
  
      // display shadow at a different position from the one of tetrimino without taking weight into account
      this.display(pXOffset, pYOffset, pGrid.cellSize, pColor, shadowPositionCopy, false);
    }
  }
  