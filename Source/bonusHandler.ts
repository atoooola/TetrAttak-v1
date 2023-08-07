/** BONUSHANDLER CLASS ////////////////////////////////////////////////////////////////////////
 * A Bonus is an item that can appears on the grid when making 2+ line. 
 * A bonus can be captured by clearing the grid line where it is.
 * A bonus can then be used to defend or attack other players.
 * This class provides a bonus handler for each player so they can generate a bonus and render a bonus on the grid
 */
  // ////////////////////////////////////////////////////////////////////////////////////////////
  // BONUS MANAGEMENT
  // >> public bonusRandomSelect(): Bonus
  // > private getBonusColor(pBonusID: string): number[]
  // >> public drawBonus(pBonusID: string, pX: number, pY: number, pBonusSize: number): void
  // ////////////////////////////////////////////////////////////////////////////////////////////

// Import dependencies with Tetrimino class
import * as p5 from 'p5';
import * as constants from './constants.js';

/**
 * @interface
 * Represents the structure of a Bonus item.
 * @property {string} bonusID - Unique identifier for the bonus.
 * @property {number[]} color - RGB color values associated with the bonus (e.g., [255, 0, 0] for red).
 * @property {string} name - Human-readable name of the bonus.
 * @property {number} probability - Probability of occurence of this bonus 
 */
export interface Bonus {
  bonusID: string;
  color: number[];
  name: string;
  probability: number;
}

/**
* A Bonus is an item that can appears on the grid when making 2+ line. 
 * A bonus can be captured by clearing the grid line where it is.
 * A bonus can then be used to defend or attack other players.
 * This class provides a bonus handler for each player so they can generate a bonus and render a bonus on the grid
 * @export
 * @class BonusHandler
 */
export class BonusHandler {
  // Define all available bonus types
  static bonusTypes: { [key: string]: Bonus } = {
    A: {
      bonusID: constants.cBonusAttack,
      color: [180, 0, 0], // Red
      name: "Add Line",
      probability: 0.3,
    },
    B: {
      bonusID: constants.cBonusSpecialBlocksClear,
      color: [120, 0, 0], // Red
      name: "Special Blocks Clear",
      probability: 0.3,
    },
    C: {
      bonusID: constants.cBonusClearLine,
      color: [0, 0, 180], // Blue
      name: "Clear Line",
      probability: 0.2,
    },
    G: {
      bonusID: constants.cBonusGravity,
      color: [0, 0, 180], // Blue
      name: "Block Gravity",
      probability: 0.1,
    },
    N: {
      bonusID: constants.cBonusNuke,
      color: [0, 0, 180], // Blue
      name: "Nuke Field",
      probability: 0.1,
    },
    S: {
      bonusID: constants.cBonusSwap,
      color: [180, 0, 0], // Red
      name: "Nuke Field",
      probability: 0.1,
    },
    P: {
      bonusID: constants.cBonusPlus,
      color: [180, 0, 0], // Red
      name: "Plus in hold",
      probability: 0.1,
    },
  };

  private _player: number;
  private _bonusTypes: { [key: string]: Bonus };
  private _bonusKeys: string[];
  private _sumOfDefinedProbabilities: number = 0;
  private _p5:p5;                                      // P5.js handler

  /**
   * Creates an instance of BonusHandler.
   * @param {number} pPlayerID         ID of the player to which the handler will be attached to
   * @param {p5} pP5                   handler of the p5 instance for being able to render a Bonus in the active window
   * @memberof BonusHandler     
   */
  constructor(pPlayerID: number, pP5:p5 ) {
    this._player = pPlayerID; // PlayerID
    this._bonusTypes = BonusHandler.bonusTypes;
    this._p5 = pP5;

    // Calculate sum of probabilities set in all bonus to avoid doing it in each bonus attribution
    this._bonusKeys = Object.keys(this._bonusTypes); // Array with each bonus keys
    for (const key of this._bonusKeys) {
      this._sumOfDefinedProbabilities += this._bonusTypes[key].probability;
    }
  }

  // ////////////////////////////////////////////////////////////////////////////////////////////
  // GETTERS & SETTERS FOR PUBLIC EXPOSURE
  // ////////////////////////////////////////////////////////////////////////////////////////////

  public get bonusTypes() { return this._bonusTypes; }
  public set bonusTypes(bonusTypes) { this._bonusTypes = bonusTypes; }

  // ////////////////////////////////////////////////////////////////////////////////////////////
  // BONUS MANAGEMENT
  // >> public bonusRandomSelect(): Bonus
  // > private getBonusColor(pBonusID: string): number[]
  // >> public drawBonus(pBonusID: string, pX: number, pY: number, pBonusSize: number): void
  // ////////////////////////////////////////////////////////////////////////////////////////////

  /**
   * Randomly select a bonus taking into account the probabilities defined for each bonus
   * Returns the entire bonus object
   * @return {*}  {Bonus}   Selected Bonus with all its attributes
   * @memberof BonusHandler
   */
  public bonusRandomSelect(): Bonus {
    let randomValue:number = Math.random() * this._sumOfDefinedProbabilities;
    let cumulativeProbability:number = 0;
    let lastActiveBonusKey:string = "";

    // Select the proper bonus based on its probability
    for (const key of this._bonusKeys) {
      cumulativeProbability += this._bonusTypes[key].probability;
      lastActiveBonusKey = key;
      if (randomValue < cumulativeProbability) {
        break; // Exit from the loop Return the entire bonus object
      }
    }
    return this._bonusTypes[lastActiveBonusKey]; // Return the entire bonus object
  }

  /**
   * Return the RGB color definition of a Bonus
   * If the Bonus definition is not found, the cDefaultBonusColor is returned
   * @private
   * @param {string} pBonusID
   * @return {*}  {number[]}
   * @memberof BonusHandler
   */
  private getBonusColor(pBonusID: string): number[] {
    if (this._bonusTypes.hasOwnProperty(pBonusID)) {
      return this._bonusTypes[pBonusID].color;
    }
    return constants.cDefaultBonusColor;
  }

  // 
  /**
   * Draw a bonus of pBonusSize pixels at the defined pX & pY position 
   * A bonus is rendered as a circle with bonusID letter in the middle 
   * @param {string} pBonusID
   * @param {number} pX
   * @param {number} pY
   * @param {number} pBonusSize
   * @memberof BonusHandler
   */
  public drawBonus(pBonusID: string, pX: number, pY: number, pBonusSize: number): void {
    if (pBonusID in this._bonusTypes) {
      const bonusColor = this.getBonusColor(pBonusID);
      
      this._p5.push(); // Save current drawing context

      // Set the fill and stroke properties for the bonus pastille
      this._p5.fill(bonusColor);
      this._p5.stroke(255);
      this._p5.strokeWeight(1);

      // Draw the bonus pastille
      this._p5.ellipse(pX, pY, pBonusSize, pBonusSize);

      // Set the text properties for the bonus letter
      this._p5.textSize(pBonusSize * 0.8);
      this._p5.textAlign(this._p5.CENTER, this._p5.CENTER);
      this._p5.textStyle(this._p5.BOLD);

      // Set the fill color for the bonus letter to white
      this._p5.fill(255);

      // Draw the bonus letter at the center of the pastille
      this._p5.text(pBonusID, pX, pY + 1);

      this._p5.pop(); // restore context
    }
  }
}
/////////////////////////////////////// END OF CODE ///////////////////////////////////////
