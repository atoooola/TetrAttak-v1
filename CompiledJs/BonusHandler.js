"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BonusHandler = void 0;
var constants = require("./constants");
// import { cLogErrorText, cLogSeparator, cDefaultBonusColor, cBonusAttack, cBonusSpecialBlocksClear, cBonusClearLine, cBonusGravity, cBonusNuke, cBonusSwap, cBonusPlus, cLogError } from './constants';
var p5 = require("p5");
var BonusHandler = exports.BonusHandler = /** @class */ (function () {
    function BonusHandler(pPlayerID) {
        this.sumOfDefinedProbabilities = 0;
        this.player = pPlayerID; // PlayerID
        this.bonusTypes = BonusHandler.bonusTypes;
        // Calculate sum of probabilities set in all bonus to avoid doing it in each bonus attribution
        this.bonusKeys = Object.keys(this.bonusTypes); // Array with each bonus keys
        for (var _i = 0, _a = this.bonusKeys; _i < _a.length; _i++) {
            var key = _a[_i];
            this.sumOfDefinedProbabilities += this.bonusTypes[key].probability;
        }
    }
    // Randomly select a bonus taking into account the probabilities defined for each bonus
    // Returns the entire bonus object
    BonusHandler.prototype.bonusRandomSelect = function () {
        var randomValue = Math.random() * this.sumOfDefinedProbabilities;
        var cumulativeProbability = 0;
        // Select the proper bonus based on its probability
        for (var _i = 0, _a = this.bonusKeys; _i < _a.length; _i++) {
            var key = _a[_i];
            cumulativeProbability += this.bonusTypes[key].probability;
            if (randomValue < cumulativeProbability) {
                return this.bonusTypes[key]; // Return the entire bonus object
            }
        }
        // If no bonus is selected, return null or handle it as desired
        if (constants.cLogError == true) {
            console.log(constants.cLogErrorText + constants.cLogSeparator + "Bonus.bonusRandomSelect()" + constants.cLogSeparator + this.player.playerID + constants.cLogSeparator + "Unable to allocate a bonus.");
        }
        return null;
    };
    // if pBonusKey exists,  it retrieves the corresponding color value from the cBonusTypes 
    BonusHandler.prototype.getBonusColor = function (pBonusID) {
        if (this.bonusTypes.hasOwnProperty(pBonusID)) {
            return this.bonusTypes[pBonusID].color;
        }
        return constants.cDefaultBonusColor;
    };
    // Draw a bonus at the defined position with its letter in the middle
    BonusHandler.prototype.drawBonus = function (pBonusID, pX, pY, pBonusSize) {
        if (pBonusID in this.bonusTypes) {
            var bonusColor = this.getBonusColor(pBonusID);
            p5.push(); // Save current drawing context
            // Set the fill and stroke properties for the bonus pastille
            p5.fill(bonusColor);
            p5.stroke(255);
            p5.strokeWeight(1);
            // Draw the bonus pastille
            p5.ellipse(pX, pY, pBonusSize, pBonusSize);
            // Set the text properties for the bonus letter
            p5.textSize(pBonusSize * 0.8);
            p5.textAlign(p5.CENTER, p5.CENTER);
            p5.textStyle(p5.BOLD);
            // Set the fill color for the bonus letter to white
            p5.fill(255);
            // Draw the bonus letter at the center of the pastille
            p5.text(pBonusID, pX, pY + 1);
            p5.pop(); // restore context
        }
    };
    // Define all available bonus types
    BonusHandler.bonusTypes = {
        A: {
            bonusID: constants.cBonusAttack,
            color: [180, 0, 0],
            name: "Add Line",
            probability: 0.3,
        },
        B: {
            bonusID: constants.cBonusSpecialBlocksClear,
            color: [120, 0, 0],
            name: "Special Blocks Clear",
            probability: 0.3,
        },
        C: {
            bonusID: constants.cBonusClearLine,
            color: [0, 0, 180],
            name: "Clear Line",
            probability: 0.2,
        },
        G: {
            bonusID: constants.cBonusGravity,
            color: [0, 0, 180],
            name: "Block Gravity",
            probability: 0.1,
        },
        N: {
            bonusID: constants.cBonusNuke,
            color: [0, 0, 180],
            name: "Nuke Field",
            probability: 0.1,
        },
        S: {
            bonusID: constants.cBonusSwap,
            color: [180, 0, 0],
            name: "Nuke Field",
            probability: 0.1,
        },
        P: {
            bonusID: constants.cBonusPlus,
            color: [180, 0, 0],
            name: "Plus in hold",
            probability: 9.1,
        },
    };
    return BonusHandler;
}());
