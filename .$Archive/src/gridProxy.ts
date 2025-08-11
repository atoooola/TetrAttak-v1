// gridProxy.ts
// This file is used to expose private methods of the Grid class for testing purposes.

import { Grid } from '../src/grid';
import { Cell } from '../src/grid'; // Import the Cell class
import * as constants from "../src/constants";

export class GridProxy extends Grid {
  /**
   * Expose the private method isLineEmpty for testing
   * @param pRow - The row number to check for emptiness
   * @returns {boolean} - Returns true if the line is empty, false otherwise
   */
  public proxyIsLineEmpty(pRow: number): boolean {
    return (this as any).isLineEmpty(pRow);
  }

  /**
   * Expose the private method isLineComplete for testing
   * @param pRow - The row number to check for completeness
   * @returns {boolean} - Returns true if the line is complete, false otherwise
   */
  public isLineComplete(pRow: number): boolean {
    return (this as any).isLineComplete(pRow);
  }

  /**
   * Expose the private method firstNonEmptyRow for testing
   * @returns {number} - Returns the index of the first non-empty row
   */
  public firstNonEmptyRow(): number {
    return (this as any).firstNonEmptyRow();
  }

  /**
   * Expose the private method setupStandardCell for testing
   * @param pRow - The row number of the cell
   * @param pCol - The column number of the cell
   * @param pValue - The value to set in the cell
   * @param pWeight - The weight of the cell
   * @returns {Cell} - Returns the setup cell
   */
  public setupStandardCell(pRow: number, pCol: number, pValue: string, pWeight: number = constants.cDefaultCellWeight): Cell {
    return (this as any).setupStandardCell(pRow, pCol, pValue, pWeight);
  }

  /**
   * Expose the private method highlightLine for testing
   * @param pRow - The row number to highlight
   */
  public highlightLine(pRow: number): void {
    return (this as any).highlightLine(pRow);
  }

  /**
   * Expose the private method getBonusIntoLine for testing
   * @param row - The row number to check for bonuses
   * @returns {string[]} - Returns an array of bonus strings
   */
  public getBonusIntoLine(row: number): string[] {
    return (this as any).getBonusIntoLine(row);
  }

  /**
   * Expose the private method delay for testing
   * @param pDelayMs - The delay in milliseconds
   * @returns {Promise<void>} - Returns a promise that resolves after the delay
   */
  public async delay(pDelayMs: number): Promise<void> {
    return (this as any).delay(pDelayMs);
  }
}

// export default GridProxy;
