// grid.testProxy.js in order to test private functions
import { Grid } from '@Source/grid'; 

export class GridProxy extends Grid {
  // Expose the private method isLineEmpty for testing
  testIsLineEmpty(pRow:number):Boolean {
    return (this as any).isLineEmpty(pRow);
  }

  // Expose the private method isLineComplete for testing
  testIsLineComplete(pRow:number):Boolean {
    return (this as any).isLineComplete(pRow);
  }
}

//export default GridProxy;