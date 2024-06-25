// @ts-nocheck  to desactivate TypeScript's type checking to access private methods directly in your tests

///// TEST GRID STATES  //////////////////////////////////////////////////////////////////////////////////
/* 1. grid.isCellEmpty(pRow:number, pCol:number) Should return true if the cell in the grid is empty
 * 2a. isLineEmpty(pRow:number) should return TRUE if all cells in the row are empty
 * 3a. isLineComplete(pRow: number):boolean should return TRUE if all cells in the row are not empty
 * 3b. isLineComplete(pRow: number):boolean should return FALSE if at least one cell in the row is empty
 * 4a. isValidPosition(pTetriminoShape: TetriminoShapeType, pNewPosition: p5.Vector):boolean should return TRUE for a valid position
 * 4b. isValidPosition(pTetriminoShape: TetriminoShapeType, pNewPosition: p5.Vector):boolean should return FALSE for an invalid position
 * 5.  firstNonEmptyRow():number should return the index of the first non-empty row
 * 6.  getHighestOccupiedRowInColumn(pCol: number) should return the index of the highest occupied row in the column

///// ACTIONS ON GRID  /////////////////////////////////////////////////////////////////////
 * 7.  setupStandardCell(pRow: number, pCol: number, pValue: string, pWeight:number = constants.cDefaultCellWeight):Cell
 * 8.  clone():Grid should create a deep copy of the Grid object
 * 9a. removeLine(pRow: number):Boolean should remove a line and shift the cells down
 * 9b. removeLine(pRow: number):Boolean should return false if the line is not completely cleared
 * 10. removeAllLine():void should remove all lines from the grid
 * 11. clearBonuses():void should handle a grid without any bonuses  
 * 12. highlightLine(pRow: number) should highlight the specified row 
 * 
 * 
 
 * 9. Should setup and return a cell with the specified parameters.
 * 10. Should highlight the specified row.
 * 11. Should return an array of bonuses for the specified row.
 * 12. Should resolve after the specified delay.
 */

// Import the Grid class and any other dependencies you need for the tests
//import { GridProxy } from 'tests/grid';
import { Grid } from "src/grid";
import { TetriminoShapeType } from "src/tetrimino";
import { TetriminoQueue } from "src/tetriminoQueue";
import { EventBus } from "src/eventBus";
import { BonusHandler } from "src/bonusHandler";
import * as constants from "src/constants";
import p5 from "p5";

// Mock dependencies
// jest.mock('../Source/eventBus');
// jest.mock('../Source/bonusHandler');

// Create a test suite for the Grid class
describe("Grid", () => {
  //let grid:GridProxy;
  let grid: Grid;
  let eventBus: EventBus;
  let bonusHandler: BonusHandler;
  let p5Handler: p5;
  let playerID: number = 0;
  let tetriminoQueue: TetriminoQueue;

  // Set up a new Grid instance before each test
  beforeEach(() => {
    p5Handler = new p5(() => {});
    eventBus = new EventBus();
    bonusHandler = new BonusHandler(pPlayerID, p5Handler);
    tetriminoQueue = new TetriminoQueue(constants.cQueueBatchSize, 1);
  
    //grid = new GridProxy(
    grid = new Grid(
      constants.cNbRows,
      constants.cNbColumns,
      constants.cCellSize,
      pPlayerID,
      eventBus,
      bonusHandler,
      p5Handler,
      false
    );
    // You may need to set up the grid cells with empty content depending on your Grid class implementation
  });

  ///// TEST GRID STATES  //////////////////////////////////////////////////////////////////////////////////

  it("1.  grid.isCellEmpty(pRow:number, pCol:number) Should return true if the cell in the grid is empty", () => {
    // Set up test data
    const pRow = 0; // Replace with the desired row number for testing
    const pCol = 0; // Replace with the desired column number for testing

    // Assuming the cell content is set to constants.cEmptyPos in the grid cells
    // You may need to set up the grid cells with empty content depending on your Grid class implementation
    // @ts-ignore
    grid.setupStandardCell(
      pRow,
      pCol,
      constants.cEmptyPos,
      constants.cDefaultCellWeight
    );

    // Call the method being tested
    // @ts-ignore
    const result = grid.isCellEmpty(pRow, pCol);

    // Assert that the result is true (indicating that the cell is empty)
    expect(result).toBe(true);
  });

  it("2a. isLineEmpty(pRow:number) should return TRUE if all cells in the row are empty", () => {
    // Set up test data
    const pRow = 0; // Replace with the desired row number for testing

    // Assuming all cells in the row are set to constants.cEmptyPos in the grid cells
    // You may need to set up the grid cells with empty content depending on your Grid class implementation
    grid._cells[pRow].forEach((cell) => (cell.content = constants.cEmptyPos));

    // Call the method being tested
    // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests
    const result = grid.isLineEmpty(pRow);

    // Assert that the result is true (indicating that all cells in the row are empty)
    expect(result).toBe(true);
  });

  it("2b. isLineEmpty(pRow:number) should return FALSE if only one cell in the row is not empty", () => {
    // Set up test data
    const pRow = 0; // Replace with the desired row number for testing

    // Assuming only one cell in the row is not empty, the rest are set to constants.cEmptyPos in the grid cells
    // You may need to set up the grid cells with empty content depending on your Grid class implementation
    grid._cells[pRow].forEach((cell, index) => {
      cell.content = index === 2 ? "not empty" : constants.cEmptyPos;
    });

    // Call the method being tested
    // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests
    const result = grid.isLineEmpty(pRow);

    // Assert that the result is false (indicating that only one cell is not empty)
    expect(result).toBe(false);
  });

  it("3a. isLineComplete(pRow: number):boolean should return TRUE if all cells in the row are not empty", () => {
    // Set up test data
    const pRow = 0; // Replace with the desired row number for testing

    // Assuming all cells in the row are set to non-empty content in the grid cells
    // You may need to set up the grid cells with non-empty content depending on your Grid class implementation
    grid._cells[pRow].forEach(
      (cell) => (cell.content = constants.cStandardFilledCell)
    );

    // Call the method being tested
    // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests
    const result = grid.isLineComplete(pRow);

    // Assert that the result is true (indicating that all cells in the row are not empty)
    expect(result).toBe(true);
  });

  it("3b. isLineComplete(pRow: number):boolean should return FALSE if at least one cell in the row is empty", () => {
    // Set up test data
    const pRow = 0; // Replace with the desired row number for testing

    // Set up one grid cells with non-empty content depending on your Grid class implementation
    grid._cells[pRow].forEach((cell, index) => {
      cell.content =
        index === 2 ? constants.cEmptyPos : constants.cStandardFilledCell;
    });

    // Call the method being tested
    // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests
    const result = grid.isLineComplete(pRow);

    // Assert that the result is false (indicating that at least one cell in the row is empty)
    expect(result).toBe(false);
  });

  it("4a. isValidPosition(pTetriminoShape: TetriminoShapeType, pNewPosition: p5.Vector):boolean should return TRUE for a valid position", () => {
    // Set up test data
    const cTetriminoShape: TetriminoShapeType = {
      shapeID: "I",
      shape: [
        [1, 1, 1],
        [0, 1, 0],
      ],
      color: [255, 0, 0],
      weight: 1,
      probability: 1,
    }; // Replace with a valid Tetrimino shape
    const lNewPosition = new p5.Vector(1, 1); // Replace with a valid position

    // Call the method being tested
    const result = grid.isValidPosition(cTetriminoShape, lNewPosition);

    // Assert that the result is true (indicating the position is valid)
    expect(result).toBe(true);
  });

  it("4b. isValidPosition(pTetriminoShape: TetriminoShapeType, pNewPosition: p5.Vector):boolean should return FALSE for an invalid position", () => {
    // Set up test data
    const cTetriminoShape: TetriminoShapeType = {
      shapeID: "I",
      shape: [
        [1, 1, 1],
        [0, 1, 0],
      ],
      color: [255, 0, 0],
      weight: 1,
      probability: 1,
    }; // Replace with a valid Tetrimino shape
    const lNewPosition = new p5.Vector(constants.cNbRows, 1); // Replace with an invalid position

    // Call the method being tested
    const result = grid.isValidPosition(cTetriminoShape, lNewPosition);

    // Assert that the result is false (indicating the position is invalid)
    expect(result).toBe(false);
  });

  it("5.  firstNonEmptyRow():number should return the index of the first non-empty row", () => {
    // Set up test data
    const nonEmptyRowIndex: number = 2; // Replace with the index of the first non-empty row
    const nonEmptyColIndex: number = 3; // Replace with the index of the first non-empty row

    // Set all cells in the first non-empty row to non-empty content
    // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests
    grid.setupStandardCell(
      nonEmptyRowIndex,
      nonEmptyColIndex,
      constants.cStandardFilledCell,
      constants.cDefaultCellWeight
    );

    // Call the method being tested
    // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests
    const result = grid.firstNonEmptyRow();

    // Assert that the result matches the index of the first non-empty row
    expect(result).toBe(nonEmptyRowIndex);
  });

  it("6. getHighestOccupiedRowInColumn(pCol: number) should return the index of the highest occupied row in the column", () => {
    // Set up test data
    const pCol = 0; // Replace with the desired column number for testing
    const highestOccupiedRowIndex = 2; // Replace with the index of the highest occupied row in the column
    // Set the highest occupied row in the column to non-empty content
    // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests
    grid.setupStandardCell(
      highestOccupiedRowIndex,
      pCol,
      constants.cStandardFilledCell,
      constants.cDefaultCellWeight
    );

    // Call the method being tested
    // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests
    const result = grid.getHighestOccupiedRowInColumn(pCol);

    // Assert that the result matches the index of the highest occupied row
    expect(result).toBe(highestOccupiedRowIndex);
  });

  ///// ACTIONS ON GRID  /////////////////////////////////////////////////////////////////////

  it("7.  setupStandardCell(pRow: number, pCol: number, pValue: string, pWeight:number = constants.cDefaultCellWeight):Cell should setup and return a cell with the specified parameters", () => {
    // Set up test data
    const pRow = 0; // Replace with the desired row number for testing
    const pCol = 0; // Replace with the desired column number for testing
    const pValue = "test"; // Replace with the desired cell value
    const pWeight = 1; // Replace with the desired cell weight

    // Call the method being tested
    // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests
    const result = grid.setupStandardCell(pRow, pCol, pValue, pWeight);

    // Assert that the result matches the specified parameters
    expect(result.content).toBe(pValue);
    expect(result.weight).toBe(pWeight);
  });

  it("8.  clone():Grid should create a deep copy of the Grid object", () => {
    // Step 1: Create an instance of Grid
    const originalGrid = new Grid(
      constants.cNbRows,
      constants.cNbColumns,
      constants.cCellSize,
      pPlayerID,
      eventBus,
      bonusHandler,
      p5Handler,
      false
    );

    // Setp 1: Setup test grid
    originalGrid.setupStandardCell(
      0,
      1,
      constants.cStandardFilledCell,
      constants.cDefaultCellWeight
    );
    originalGrid.setupStandardCell(
      0,
      2,
      constants.cStandardFilledCell,
      constants.cDefaultCellWeight
    );
    originalGrid.setupStandardCell(
      0,
      3,
      constants.cStandardFilledCell,
      constants.cDefaultCellWeight
    );
    originalGrid.setupStandardCell(
      constants.cNbColumns - 1,
      1,
      constants.cStandardFilledCell,
      constants.cDefaultCellWeight
    );
    originalGrid.setupStandardCell(
      constants.cNbColumns - 1,
      2,
      constants.cStandardFilledCell,
      constants.cDefaultCellWeight
    );
    originalGrid.setupStandardCell(
      constants.cNbColumns - 1,
      3,
      constants.cStandardFilledCell,
      constants.cDefaultCellWeight
    );

    // Step 2: Clone the Grid
    const clonedGrid = originalGrid.clone();

    // Step 3: Verify that the cloned object is a new instance
    expect(clonedGrid).not.toBe(originalGrid);

    // Step 4: Verify that the properties are identical
    expect(clonedGrid.cells).toEqual(originalGrid.cells);

    // Step 5: Ensure nested objects/arrays are distinct
    expect(clonedGrid.cells).not.toBe(originalGrid.cells);
    for (let i = 0; i < originalGrid.cells.length; i++) {
      expect(clonedGrid.cells[i]).not.toBe(originalGrid.cells[i]);
      expect(clonedGrid.cells[i]).toEqual(originalGrid.cells[i]);
    }
  });

  it("9a. removeLine(pRow: number):Boolean should remove a line and shift the cells down", () => {
    // Step 1: Create an instance of Grid
    // Step 2: Set up the grid with a line to be removed
    for (let col = 0; col < constants.cNbColumns; col++) {
      grid.setupStandardCell(
        1,
        col,
        constants.cStandardFilledCell,
        constants.cDefaultCellWeight
      );
    }

    // Verify the line is filled
    expect(
      grid.cells[1].every(
        (cell) => cell.content === constants.cStandardFilledCell
      )
    ).toBe(true);

    // Step 3: Call the removeLine method
    const result = grid.removeLine(1);

    // Step 4: Verify the line has been removed and cells shifted down
    expect(result).toBe(true);
    expect(grid.cells[1].every((cell) => cell.content === constants.cEmptyPos)).toBe(true);

    for (let col = 0; col < constants.cNbColumns; col++) {
      expect(grid.cells[1][col].content).toBe(constants.cEmptyPos);
    }
  });

  it("9b. removeLine(pRow: number):Boolean should return false if the line is not completely cleared", () => {
    // Step 1: Create an instance of Grid
    // Step 2: Set up the grid with a line with a weight of 2
    for (let col = 0; col < constants.cNbColumns - 1; col++) {
      grid.setupStandardCell(
        1,
        col,
        constants.cStandardFilledCell,
        constants.cDefaultCellWeight + 1
      );
    }

    // Verify the line is partially filled
    expect(grid.cells[1].some((cell) => cell.content === constants.cEmptyPos)).toBe(true);

    // Step 3: Call the removeLine method to remove a weight of one
    let result = grid.removeLine(1);

    // Step 4: Verify the line has not been completely cleared
    // prettier-ignore
    expect(result).toBe(false);
    expect(grid.cells[1].some((cell) => cell.content === constants.cStandardFilledCell)).toBe(true);

    // Step 5: Remove another weight of one
    result = grid.removeLine(1);

    // Step 6: Verify the line is now cleared
    expect(result).toBe(true);
    expect(
      grid.cells[1].some((cell) => cell.content === constants.cEmptyPos)
    ).toBe(true);
  });

  it("10. removeAllLine():void should remove all lines from the grid", () => {
    // Arrange
    // Populate the grid with some data
    for (let lLine = 0; lLine < 2; lLine++) {
      for (let lCol = 0; lCol < constants.cNbColumns - 1; lCol++) {
        // prettier-ignore
        grid.setupStandardCell(lLine, lCol, constants.cStandardFilledCell, constants.cDefaultCellWeight + 1 );
      }
    }

    // Act
    grid.removeAllLine();

    // Assert: Verify that all cells in the grid are empty
    grid._cells.forEach((row) => {
      // Loop through each cell in the current row
      row.forEach((cell) => {
        // Check if the content of the cell is equal to the empty position constant
        expect(cell.content).toBe(constants.cEmptyPos);
      });
    });
  });

  it('11. clearBonuses():void should handle a grid without any bonuses', () => {
    
    // Ensure that all the cells of the grid are empty
    grid._cells.forEach(row => {
      // Loop through each cell in the current row
      row.forEach(cell => {
        // Check if the content of one of the cell is empty
        expect(cell.content).toBe(constants.cEmptyPos);
      });
    });
    
    //Add a bonus to the grid
    grid.addBonusInActivePlayerGrid(1)

    // Ensure there is a bonus in the grid checking that one of the cells is not empty
    let bonusAdded = false;
    grid._cells.forEach(row => {
      row.forEach(cell => {
        if (cell.content !== constants.cEmptyPos) {
          bonusAdded = true;
        }
      });
    });
    expect(bonusAdded).toBe(true);

    
    // Clear all bonuses in the grid 
    grid.clearBonuses();

    // Ensure the bonus has been replaced by a cStandardFilledCell
    let bonusReplaced = false;
    grid._cells.forEach(row => {
      row.forEach(cell => {
        if (cell.content !== constants.cStandardFilledCell) {
          bonusReplaced = true;
        }
      });
    });
    expect(bonusReplaced).toBe(true);
  });

  it("12. highlightLine(pRow: number) should highlight the specified row", () => {

    // Set up test data
    const pRow = 0; // Row used for the test

      // no line should be highlighted in the beginning
    let allCellsHighlighted = grid._cells[pRow].every((cell) => cell.content === constants.cHighLightedCell);
    expect(allCellsHighlighted).toBe(false);
    
    // Call the method being tested
    // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests
    grid.highlightLine(pRow);

    // highlightLine changes cell.content of the whole row to cHighLightedCell to indicate the line is highlighted.
    allCellsHighlighted = grid._cells[pRow].every((cell) => cell.content === constants.cHighLightedCell);
    expect(allCellsHighlighted).toBe(true);

  });


  it('13. addTetriminoToGrid(tetrimino: Tetrimino):void should add the Tetrimino to the grid at the specified position', () => {
  
    // Create a new tetrimino
    const tetrimino: Tetrimino = new Tetrimino(tetriminoQueue, eventBus, playerID, tetriminoQueue.getNext(this._playerID), 1, constants.cTetriminoDefaultColor, p5Handler.createVector(Math.floor(this._grid.columnsNb / 2) - 1, 0), p5Handler);
  
    // Act: Add the Tetrimino to the grid
    grid.addTetriminoToGrid(tetrimino);

    // Assert: Verify that the Tetrimino is added to the grid at the correct position
    const expectedGrid = [
      // The grid should reflect the Tetrimino's shape at position (0, 4)
      [0, 0, 0, 0, 1, 1, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 1, 0, 0, 0, 0],
      // Rest of the grid remains empty
      ...Array(constants.cNbRows - 2).fill(Array(constants.cNbColumns).fill(0))
    ];

    expectedGrid.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        expect(grid._cells[rowIndex][colIndex].content).toBe(cell ? constants.cFilledPos : constants.cEmptyPos);
      });
    });

});


  
  //  > private highlightLine(pRow: number):void

  ////////////////////////////////////////////////////////////////////////////////////////////////////////
  // Test case for: private highlightLine(pRow: number):void
  
  // ////////////////////////////////////////////////////////////////////////////////////////////////////////
  // // Test case for: private getBonusIntoLine(row: number): string[]
  // it('9. getBonusIntoLine(row: number) should return an array of bonuses for the specified row', () => {
  //   // Set up test data
  //   const row = 0; // Replace with the desired row number for testing

  //   // Call the method being tested
  //   // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests
  //   const result = grid.dumpGridetBonusIntoLine(row);

  //   // Assert that the result is an array of bonuses
  //   expect(result).toEqual(expect.any(Array));
  // });

  // ////////////////////////////////////////////////////////////////////////////////////////////////////////
  // // Test case for: private delay(pDelayMs: number): Promise<void>
  // it('delay(pDelayMs: number) should resolve after the specified delay', async () => {
  //   // Set up test data
  //   const pDelayMs = 1000; // 1 second delay

  //   // Record the start time
  //   const start = Date.now();
  //   // Call the method being tested and await the delay
  //   await grid.testDelay(pDelayMs);
  //   // Record the end time
  //   const end = Date.now();

  //   // Assert that the elapsed time is at least the specified delay
  //   expect(end - start).toBeGreaterThanOrEqual(pDelayMs);
