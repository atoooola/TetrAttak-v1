// gridProxy.ts
// This file is used to expose private methods of the Grid class for testing purposes.
import { Grid } from '../src/grid.js';
import * as constants from "../src/constants.js";
export class GridProxy extends Grid {
    /**
     * Expose the private method isLineEmpty for testing
     * @param pRow - The row number to check for emptiness
     * @returns {boolean} - Returns true if the line is empty, false otherwise
     */
    proxyIsLineEmpty(pRow) {
        return this.isLineEmpty(pRow);
    }
    /**
     * Expose the private method isLineComplete for testing
     * @param pRow - The row number to check for completeness
     * @returns {boolean} - Returns true if the line is complete, false otherwise
     */
    isLineComplete(pRow) {
        return this.isLineComplete(pRow);
    }
    /**
     * Expose the private method firstNonEmptyRow for testing
     * @returns {number} - Returns the index of the first non-empty row
     */
    firstNonEmptyRow() {
        return this.firstNonEmptyRow();
    }
    /**
     * Expose the private method setupStandardCell for testing
     * @param pRow - The row number of the cell
     * @param pCol - The column number of the cell
     * @param pValue - The value to set in the cell
     * @param pWeight - The weight of the cell
     * @returns {Cell} - Returns the setup cell
     */
    setupStandardCell(pRow, pCol, pValue, pWeight = constants.cDefaultCellWeight) {
        return this.setupStandardCell(pRow, pCol, pValue, pWeight);
    }
    /**
     * Expose the private method highlightLine for testing
     * @param pRow - The row number to highlight
     */
    highlightLine(pRow) {
        return this.highlightLine(pRow);
    }
    /**
     * Expose the private method getBonusIntoLine for testing
     * @param row - The row number to check for bonuses
     * @returns {string[]} - Returns an array of bonus strings
     */
    getBonusIntoLine(row) {
        return this.getBonusIntoLine(row);
    }
    /**
     * Expose the private method delay for testing
     * @param pDelayMs - The delay in milliseconds
     * @returns {Promise<void>} - Returns a promise that resolves after the delay
     */
    async delay(pDelayMs) {
        return this.delay(pDelayMs);
    }
}
// export default GridProxy;
//# sourceMappingURL=gridProxy.js.map