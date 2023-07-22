import * as p5 from 'p5';
import * as constants from './constants.js';
// import { cLogErrorText, cLogSeparator, cDefaultBonusColor, cBonusAttack, cBonusSpecialBlocksClear, cBonusClearLine, cBonusGravity, cBonusNuke, cBonusSwap, cBonusPlus, cLogError } from './constants';
// import * as p5  from 'p5';

// Bonus interface definition
interface Bonus {
  bonusID: string;
  color: number[];
  name: string;
  probability: number;
}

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
      probability: 9.1,
    },
  };

  private player: number;
  public bonusTypes: { [key: string]: Bonus };
  private bonusKeys: string[];
  private sumOfDefinedProbabilities: number = 0;
  private _p5:p5;                                      // P5.js handler

  constructor(pPlayerID: number, pP5:p5 ) {
    this.player = pPlayerID; // PlayerID
    this.bonusTypes = BonusHandler.bonusTypes;
    this._p5 = pP5;

    // Calculate sum of probabilities set in all bonus to avoid doing it in each bonus attribution
    this.bonusKeys = Object.keys(this.bonusTypes); // Array with each bonus keys
    for (const key of this.bonusKeys) {
      this.sumOfDefinedProbabilities += this.bonusTypes[key].probability;
    }
  }

  // Randomly select a bonus taking into account the probabilities defined for each bonus
  // Returns the entire bonus object
  public bonusRandomSelect(): Bonus {
    let randomValue:number = Math.random() * this.sumOfDefinedProbabilities;
    let cumulativeProbability:number = 0;
    let lastActiveBonusKey:string = "";

    // Select the proper bonus based on its probability
    for (const key of this.bonusKeys) {
      cumulativeProbability += this.bonusTypes[key].probability;
      lastActiveBonusKey = key;
      if (randomValue < cumulativeProbability) {
        break; // Exit from the loop Return the entire bonus object
      }
    }

    return this.bonusTypes[lastActiveBonusKey]; // Return the entire bonus object
  }

  // if pBonusKey exists,  it retrieves the corresponding color value from the cBonusTypes 
  private getBonusColor(pBonusID: string): number[] {
    if (this.bonusTypes.hasOwnProperty(pBonusID)) {
      return this.bonusTypes[pBonusID].color;
    }
    return constants.cDefaultBonusColor;
  }

  // Draw a bonus at the defined position with its letter in the middle
  public drawBonus(pBonusID: string, pX: number, pY: number, pBonusSize: number): void {
    if (pBonusID in this.bonusTypes) {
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
