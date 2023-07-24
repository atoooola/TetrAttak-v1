// Define the ShapesTypes so it can be accessed from other classes as Tetrimino.shapesTypes


// Import dependencies
import * as constants from './constants.js';
//import p5 from 'p5';
import { EventBus } from './eventBus.js';
import { TetriminoQueue } from './tetriminoQueue.js';
import { Grid } from './grid.js';
import p5 from 'p5';
//import p5 from 'p5';

/// Define a type for tetriminoShape
type TetriminoShape = number[][];
//interface TetriminoShapeType {
export type TetriminoShapeType = {
  shapeID: string;
  shape: TetriminoShape;
  color: number[];
  weight: number;
  probability: number;
}

export class Tetrimino {
  // type annotation indicates that shapesTypes is an object with string keys and values of type TetriminoShapeType.
  static shapesTypes: { [key: string]: TetriminoShapeType } = {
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
      'P': {
        shapeID: "+",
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

    private tetriminoQueue: TetriminoQueue;               // Shared pool of tetriminos to play
    private eventBus: EventBus;                           // shared Event queue between players
    public  playerID: number;                             // Player ID between 0 & 99
    public  shapeID: string;                              // Tetrimino Shaped ID
    public  speed: number;                                // Current game speed of Tetrimino
    public  position: p5.Vector;                          // current Tetrimino position  
    private sprawnPosition: p5.Vector;                    // position where the tetrimino should sprawn
    public  color: number[];                    //  
    public  timeCounter: number;                          // Time counter controlling tetrimino fall to the next row
    public  simulationMode: boolean;                      // Used in simulation mode to avoid raising events
    public  shapeObject: TetriminoShapeType;              // Tetrimino shape
    private shapesTypes: typeof Tetrimino.shapesTypes;    // Reference to the static member shapesTypes for reverse compatibility
    private _p5: p5;                                      // this._p5.js handler
  
    constructor(
      pTetriminoQueue: TetriminoQueue,                    // Shared tetrimino queue handler
      pEventBus: EventBus,                                // Shared bus event handler
      pPlayerID: number,                                  // ID of the player
      pShapeID: string,                                   // ID of the shape
      pPlayerLevel: number,                               // Current player level
      pColor: number[],                         // tetrimino color
      pPosition: p5.Vector,                               // Position of the new tetrimino
      pP5Handler: p5,                                     // this._p5.js handler
      pSimulationMode = false                             // Optional simulation mode for Not desabling events
    ) {
      // Other object handlers  
      this.tetriminoQueue = pTetriminoQueue;
      this.eventBus = pEventBus;
      this._p5 = pP5Handler;
  
      // Context
      this.playerID = pPlayerID;
  
      // Tetrimino characteristics
      this.shapeID = pShapeID;                            // ID of the shape
      this.speed = pPlayerLevel;
      this.position = pPosition;                          // default position will be replaced by calling sprawnNewTetrimino()
      this.color = pColor;
      this.timeCounter = 0;                               // Time counter controlling tetrimino fall to the next row
  
      // Status
      this.simulationMode = pSimulationMode;
  
      // Tetrimino shapes reference definition
      this.shapesTypes = Tetrimino.shapesTypes;           // for reverse compatibility
      
      // spawn an active tetrimino
      this.sprawnPosition = pPosition;                    // Use a copy 
      // current shape (cells and rotations applied) will be set by the sprawnNew Tetrimino method()
      this.shapeObject = this.spawnNewTetrimino(pShapeID);
    }
  
    // Add the Tetrimino with ID provided as parameter
    // sets the initial position at the top center of the grid,
    // and initializes the speed and elapsedTime properties.
    public spawnNewTetrimino(pShapeID:string):TetriminoShapeType {
      this.shapeID = pShapeID;
      this.shapeObject = this.shapesTypes[pShapeID];
      //this.position = createVector(floor(pGrid.columnsNb / 2) - 1, 0);
      this.position = Object.assign({}, this.sprawnPosition); // Use a copy 
      this.timeCounter = 0;
      return (this.shapeObject);
    }
  
    // Check if tetrimino is in end-game situation
    public isEndGameTetriminoPosition(pGrid:Grid) {
      // check end of game situation where new tetrimino is invalid and we not in simulation mode
      if (!pGrid.isValidPosition(this.shapeObject, this.position) && this.simulationMode == false) {
        this.eventBus.emit(constants.cEventGameOver, this.playerID);
        return true;
      } else {
        return false;
      }
    }
  
    // Clone a tetrimino and its shapes
    // Shapes remains a shared reference
    public clone() {
      const clone = new Tetrimino(
        this.tetriminoQueue,
        this.eventBus,
        this.playerID,
        this.shapeID,
        this.speed,
        this.color,
        this.position,
        this._p5
      );
  
      clone.timeCounter = this.timeCounter;
      clone.shapesTypes = this.shapesTypes;
  
      // create a deep copy of the this.shapeObject and assign it to the shapeObject property of the clone object
      // "JSON.stringify(this.shape)" converts object into a JSON string
      // JSON.parse() convert the JSON string back into a JavaScript object
      clone.shapeObject = JSON.parse(JSON.stringify(this.shapeObject));
  
      return clone;
    }
  
    // Update active tetrimino position every pFrameBetweenUpdate frames
    // pSkipTimeCounterControl boolean enable to by-pass wait cycle for simulation purpose
    public updatePosition(pGrid:Grid, pFrameBetweenUpdate:number, pSkipTimeCounterControl:boolean = false) {
      
      // Update wait cycle counter
      if (!pSkipTimeCounterControl) { 
        this.timeCounter += this.speed; 
      }
  
      // If the time/frame interval have been passed then move the shape one line down
      if (this.timeCounter >= pFrameBetweenUpdate || pSkipTimeCounterControl == true) {
        if (pGrid.isValidPosition(this.shapeObject, this._p5.createVector(this.position.x, this.position.y + 1))) {
          // Valid position on the next row => Move one line down
          if (!pSkipTimeCounterControl) { 
            this.position.y++; 
          }
        } else {
          // no valid position on the next line
          // Add to shape to the grid then generate a new tetrimino on the top
          pGrid.addTetriminoToGrid(this);
          this.spawnNewTetrimino(this.tetriminoQueue.getNext(this.playerID));
          this.eventBus.emit(constants.cEventTetriminoAdded, this.playerID); // Emit event for updating score       
          this.isEndGameTetriminoPosition(pGrid); // check end of game situation where new tetrimino is invalid
        }
        if (!pSkipTimeCounterControl) { 
          this.timeCounter = 0; 
        }
      }
    }
  
    // move the Tetrimino down as long as it has a valid position.
    // When it reaches an invalid position, the Tetrimino will be added to the grid, and the reset() method will be called to spawn a new Tetrimino.
    public drop(pGrid:Grid) {
//    while (pGrid.isValidPosition(this.shapeObject, { x: this.position.x, y: this.position.y + 1 })) {
      while (pGrid.isValidPosition(this.shapeObject, this._p5.createVector( this.position.x, this.position.y + 1 ))) {
        this.position.y++;
      }
      pGrid.addTetriminoToGrid(this);
      this.spawnNewTetrimino(this.tetriminoQueue.getNext(this.playerID));
      if (this.simulationMode == false) { 
        // if not in simulation mode generate event for player metrics update and sending attack events
        this.eventBus.emit(constants.cEventTetriminoAdded, this.playerID); // Emit event for updating score       
        this.isEndGameTetriminoPosition(pGrid); // check end of game situation where new tetrimino is invalid
      }
    }
  
    // Move horizontally from pXVector (typically -1 or +1)
    // return "false" if the move cannot be executed
    public moveHorizontally(pGrid:Grid, pXVector:number) {
      let newPosition = this._p5.createVector(this.position.x + pXVector, this.position.y);
      if (pGrid.isValidPosition(this.shapeObject, newPosition)) {
        this.position = newPosition;
        return true;
      } else {
        return false;
      }
    }
  
    // Rotate a tetrimino pRotationsNb times
    // return "false" if the rotation 
    public rotate(pGrid:Grid, pRotationsNb:number = 1) {
      for (let i = 0; i < pRotationsNb; i++) {
        //let newShapeObject = this.shapeObject;
        let newShapeObject = Object.assign({}, this.shapeObject); // Create a copy of the shapeObject
        newShapeObject.shape = this.transpose(this.shapeObject.shape, true);
        if (pGrid.isValidPosition(newShapeObject, this.position)) {
          this.shapeObject = newShapeObject;
        } else {
          return false;
        }
      }
      return true;
    }
  
    // Transpose a matrix once in clockwise direction
    public transpose(pMatrix:TetriminoShape, pClockwise:boolean = true) {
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
    public display(xOffset:number, yOffset:number, pCellSize:number, pColor:number[] = this.color, pPosition = this.position, pTakeWeightIntoAccount = true) {
  
      this._p5.push();
      
      let cellColor:number[] = pColor;
      if (pTakeWeightIntoAccount == true) {
        // darken by cWeightDarkeningFactor% the cell each time the weight increases by one (above 1)
        const colorMultiplier = Math.pow(constants.cWeightDarkeningFactor, this.shapeObject.weight - 1);
        cellColor = pColor.map((value) => value * colorMultiplier);
      }
  
      for (let row = 0; row < this.shapeObject.shape.length; row++) {
        for (let col = 0; col < this.shapeObject.shape[row].length; col++) {
          if (this.shapeObject.shape[row][col] !== 0) {
            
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
    public displayShadow(pGrid:Grid, pXOffset:number, pYOffset:number, pColor:number[]) {
     
      // clone this.position object 
      // The cloned object is then assigned to the variable shadowPositionCopy.
      let shadowPositionCopy = Object.assign({}, this.position);
        
      //while (pGrid.isValidPosition(this.shapeObject, { x: shadowPositionCopy.x, y: shadowPositionCopy.y + 1 })) {
      while (pGrid.isValidPosition(this.shapeObject, this._p5.createVector( shadowPositionCopy.x, shadowPositionCopy.y + 1 ))) {
        shadowPositionCopy.y++;
      }
  
      // display shadow at a different position from the one of tetrimino without taking weight into account
      this.display(pXOffset, pYOffset, pGrid.cellSize, pColor, shadowPositionCopy, false);
    }
  }
  