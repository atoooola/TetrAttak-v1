/**
 * Test cases:
 * 1. Should initialize the grid correctly.
 * 2. Should add a new cell correctly.
 * 3. Should remove a line and return true if the line is completely cleared.
 * 4. Should not clear a line if at least one cell cannot be removed.
 * 5. Should handle bonus drawing correctly.
 * 6. Should dump grid content to the console correctly.
/**
 * Test cases:
 * 1. Should return true if the cell in the grid is empty.
 * 2. Should return true if all cells in the row are empty.
 * 3. Should return false if only one cell in the row is not empty.
 * 4. Should return true if all cells in the row are not empty.
 * 5. Should return false if at least one cell in the row is empty.
 * 6. Should return true for a valid position.
 * 7. Should return the index of the first non-empty row.
 * 8. Should return the index of the highest occupied row in the column.
 * 9. Should setup and return a cell with the specified parameters.
 * 10. Should highlight the specified row.
 * 11. Should return an array of bonuses for the specified row.
 * 12. Should resolve after the specified delay.
 */



// Import the Grid class and any other dependencies you need for the tests
//import { GridProxy } from 'tests/grid';
import { Grid } from 'src/grid';
import { TetriminoShapeType  } from 'src/tetrimino';
import { EventBus } from 'src/eventBus';
import { BonusHandler } from 'src/bonusHandler';
import * as constants from 'src/constants'; 
import p5 from 'p5';
//import * as p5 from 'p5';


// Mock dependencies
// jest.mock('../Source/eventBus');
// jest.mock('../Source/bonusHandler');

// Create a test suite for the Grid class
describe('Grid', () => {
    //let grid:GridProxy;
    let grid:Grid;
    let eventBus:EventBus;
    let bonusHandler:BonusHandler;
    let p5Handler:p5;
    let pPlayerID:number = 1;
  
    // Set up a new Grid instance before each test
    beforeEach(() => {
      p5Handler = new p5(() => {});
      eventBus = new EventBus();
      bonusHandler = new BonusHandler(pPlayerID, p5Handler);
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

  /// TEST GRID STATES  //////////////////////////////////////////////////////////////////////////////////

  ////////////////////////////////////////////////////////////////////////////////////////////////////////
  //  Test case for: public isCellEmpty(pRow: number, pCol: number):boolean
  
  it('1. grid.isCellEmpty(pRow:number, pCol:number) Should return true if the cell in the grid is empty', () => {
    // Set up test data
    const pRow = 0; // Replace with the desired row number for testing
    const pCol = 0; // Replace with the desired column number for testing

    // Assuming the cell content is set to constants.cEmptyPos in the grid cells
    // You may need to set up the grid cells with empty content depending on your Grid class implementation
    grid._cells[pRow][pCol].content = constants.cEmptyPos;

    // Call the method being tested
    // @ts-ignore 
    const result = grid.isCellEmpty(pRow, pCol);

    // Assert that the result is true (indicating that the cell is empty)
    expect(result).toBe(true);
  });

  ////////////////////////////////////////////////////////////////////////////////////////////////////////
  // Test case for: private isLineEmpty(pRow: number):Boolean >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
  it('2b. isLineEmpty(pRow:number) should return TRUE if all cells in the row are empty', () => {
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

  it('2b. isLineEmpty(pRow:number) should return FALSE if only one cell in the row is not empty', () => {
    // Set up test data
    const pRow = 0; // Replace with the desired row number for testing

    // Assuming only one cell in the row is not empty, the rest are set to constants.cEmptyPos in the grid cells
    // You may need to set up the grid cells with empty content depending on your Grid class implementation
    grid._cells[pRow].forEach((cell, index) => {
      cell.content = index === 2 ? 'not empty' : constants.cEmptyPos;
    });

    // Call the method being tested
    // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests 
    const result = grid.isLineEmpty(pRow);

    // Assert that the result is false (indicating that only one cell is not empty)
    expect(result).toBe(false);
  });

  ////////////////////////////////////////////////////////////////////////////////////////////////////////
  // Test case for: private isLineComplete(pRow: number):boolean >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
  it('3a. isLineComplete(pRow: number) should return TRUE if all cells in the row are not empty', () => {
    // Set up test data
    const pRow = 0; // Replace with the desired row number for testing

    // Assuming all cells in the row are set to non-empty content in the grid cells
    // You may need to set up the grid cells with non-empty content depending on your Grid class implementation
    grid._cells[pRow].forEach((cell) => (cell.content = 'non-empty content'));

    // Call the method being tested
    // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests 
    const result = grid.isLineComplete(pRow);

    // Assert that the result is true (indicating that all cells in the row are not empty)
    expect(result).toBe(true);
  });

  it('3b. isLineComplete(pRow: number) should return FALSE if at least one cell in the row is empty', () => {
    // Set up test data
    const pRow = 0; // Replace with the desired row number for testing

    // Set up one grid cells with non-empty content depending on your Grid class implementation
    grid._cells[pRow].forEach((cell, index) => {
      cell.content = index === 2 ? constants.cEmptyPos : 'non-empty content';
    });

    // Call the method being tested
    // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests 
    const result = grid.isLineComplete(pRow);

    // Assert that the result is false (indicating that at least one cell in the row is empty)
    expect(result).toBe(false);
  });

  ////////////////////////////////////////////////////////////////////////////////////////////////////////
  // Test case for: public isValidPosition(pTetriminoShape: TetriminoShapeType, pNewPosition: p5.Vector):boolean
  it('4a. isValidPosition(pTetriminoShape: TetriminoShapeType, pNewPosition: p5.Vector) should return TRUE for a valid position', () => {
    // Set up test data
    const cTetriminoShape: TetriminoShapeType = {
      shapeID: "I",
      shape: [[1, 1, 1], [0, 1, 0]],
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

  it('4b. isValidPosition(pTetriminoShape: TetriminoShapeType, pNewPosition: p5.Vector) should return FALSE for an invalid position', () => {
    // Set up test data
    const cTetriminoShape: TetriminoShapeType = {
      shapeID: "I",
      shape: [[1, 1, 1], [0, 1, 0]],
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


  //  >> public isValidPosition(pTetriminoShape: TetriminoShapeType, pNewPosition: p5.Vector):boolean
  //  > private firstNonEmptyRow():number
  //  >>public  getHighestOccupiedRowInColumn(pCol: number):number
  /// ///////////////////////////////////////////////////////////////////////////////////////

  ////////////////////////////////////////////////////////////////////////////////////////////////////////
  // Test case for: private firstNonEmptyRow():number
  it('5. firstNonEmptyRow() should return the index of the first non-empty row', () => {
    // Set up test data
    const nonEmptyRowIndex:number = 2; // Replace with the index of the first non-empty row
    const nonEmptyColIndex:number = 3; // Replace with the index of the first non-empty row

    // Set all cells in the first non-empty row to non-empty content
    // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests 
    grid.setupStandardCell(nonEmptyRowIndex, nonEmptyColIndex, constants.cStandardFilledCell, constants.cDefaultCellWeight)
    
    // Call the method being tested
    // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests 
    const result = grid.firstNonEmptyRow();

    // Assert that the result matches the index of the first non-empty row
    expect(result).toBe(nonEmptyRowIndex);
  });

  ////////////////////////////////////////////////////////////////////////////////////////////////////////
  // Test case for: public getHighestOccupiedRowInColumn(pCol: number):number
  it('6. getHighestOccupiedRowInColumn(pCol: number) should return the index of the highest occupied row in the column', () => {
    // Set up test data
    const pCol = 0; // Replace with the desired column number for testing
    const highestOccupiedRowIndex = 2; // Replace with the index of the highest occupied row in the column
    // Set the highest occupied row in the column to non-empty content
    // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests 
    grid.setupStandardCell(highestOccupiedRowIndex, pCol, constants.cStandardFilledCell, constants.cDefaultCellWeight)

    // Call the method being tested
    // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests 
    const result = grid.getHighestOccupiedRowInColumn(pCol);

    // Assert that the result matches the index of the highest occupied row
    expect(result).toBe(highestOccupiedRowIndex);
  });

  // Additional tests for newly exposed methods in GridProxy

  ////////////////////////////////////////////////////////////////////////////////////////////////////////
  // Test case for: private setupStandardCell(pRow: number, pCol: number, pValue: string, pWeight: number = constants.cDefaultCellWeight):Cell
  it('7. setupStandardCell(pRow: number, pCol: number, pValue: string, pWeight: number) should setup and return a cell with the specified parameters', () => {
    // Set up test data
    const pRow = 0; // Replace with the desired row number for testing
    const pCol = 0; // Replace with the desired column number for testing
    const pValue = 'test'; // Replace with the desired cell value
    const pWeight = 1; // Replace with the desired cell weight

    // Call the method being tested
    // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests 
    const result = grid.setupStandardCell(pRow, pCol, pValue, pWeight);

    // Assert that the result matches the specified parameters
    expect(result.content).toBe(pValue);
    expect(result.weight).toBe(pWeight);
  });

  ////////////////////////////////////////////////////////////////////////////////////////////////////////
  // Test case for: private highlightLine(pRow: number):void
  it('8. highlightLine(pRow: number) should highlight the specified row', () => {
    // Set up test data
    const pRow = 0; // Replace with the desired row number for testing

    // Call the method being tested
    // @ts-ignore  to bypass TypeScript's type checking to access private methods directly in your tests 
    grid.highlightLine(pRow);

    // Here we assume that highlightLine changes some property to indicate the line is highlighted.
    // Adjust the expectation based on the actual implementation.
    // Assert that the row is highlighted
    const allCellsHighlighted = grid._cells[pRow].every(cell => cell.content === constants.cHighLightedCell);
    expect(allCellsHighlighted).toBe(true);
  });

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
  // });




});
