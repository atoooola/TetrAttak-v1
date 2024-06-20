// grid.testProxy.js in order to test private functions
import { Grid } from '../src/grid.js';
export class GridProxy extends Grid {
    // Expose the private method isLineEmpty for testing
    testIsLineEmpty(pRow) {
        return this.isLineEmpty(pRow);
    }
    // Expose the private method isLineComplete for testing
    testIsLineComplete(pRow) {
        return this.isLineComplete(pRow);
    }
}
//export default GridProxy;
//# sourceMappingURL=gridProxy.js.map