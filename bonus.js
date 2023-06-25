class BonusHandler {

    static bonusTypes = {
        A:{
            bonusID: cBonusAttack,
            color: [180, 0, 0], // Red
            name: "Add Line",
            probability: 0.3,
        },
        B:{
            bonusID: cBonusSpecialBlocksClear,
            color: [120, 0, 0], // Red
            name: "Special Blocks Clear",
            probability: 0.3,
        },
        C:{
            bonusID: cBonusClearLine,
            color: [0, 0, 180], // Blue
            name: "Clear Line",
            probability: 0.2,
        },
        G: {
            bonusID: cBonusGravity,
            color: [0, 0, 180], // Blue
            name: "Block Gravity",
            probability: 0.1,
        },
        N: {
            bonusID: cBonusNuke,
            color: [0, 0, 180], // Blue
            name: "Nuke Field",
            probability: 0.1,
        },
        S:{
            bonusID: cBonusSwap,
            color: [180, 0, 0], // Red
            name: "Nuke Field",
            probability: 9.1,
        },
        P:{
            bonusID: cBonusPlus,
            color: [180, 0, 0], // Red
            name: "Plus in hold",
            probability: 0.1,
        },
    };

    constructor(pPlayerID) {
       
        this.player = pPlayerID;                          // PlayerID
        this.bonusTypes = BonusHandler.bonusTypes; 
                
        // Calculate sum of probabilities set in all bonus to avoid doing it in each bonus attribution
        this.bonusKeys = Object.keys(this.bonusTypes);          // Array with each bonus keys
        this.sumOfDefinedProbabilities = 0;
        for (const key of this.bonusKeys) {
          this.sumOfDefinedProbabilities += this.bonusTypes[key].probability;
        }
    }

    // Randomly select a bonus taking into account the probabilities defined for each bonus
    // Returns the entire bonus object
    bonusRandomSelect() {
        let randomValue = Math.random() * this.sumOfDefinedProbabilities;
        let cumulativeProbability = 0;

        // Select the proper bonus based on its probability
        for (const key of this.bonusKeys) {
            cumulativeProbability += this.bonusTypes[key].probability;
            if (randomValue < cumulativeProbability) {
                return this.bonusTypes[key]; // Return the entire bonus object
            }
        }

        // If no bonus is selected, return null or handle it as desired
        if (cLogError == true ) {
            console.log(cLogErrorText + cLogSeparator + "Bonus.bonusRandomSelect()" + cLogSeparator + this.player.playerID + cLogSeparator + "Unable to allocate a bonus.");
        }
        return null;
    }

  // if pBonusKey exists,  it retrieves the corresponding color value from the cBonusTypes 
  getBonusColor(pBonusID) {
    if (this.bonusTypes.hasOwnProperty(pBonusID)) {
      return this.bonusTypes[pBonusID].color;
    }
    return cDefaultBonusColor;
  }

  // Draw a bonus at the defined position with its letter in the middle
  drawBonus(pBonusID, pX, pY, pBonusSize) {
    
    if (pBonusID in this.bonusTypes) {
      const bonusColor = this.getBonusColor(pBonusID);
      
      push(); // Save current drawing context

      // Set the fill and stroke properties for the bonus pastille
      fill(bonusColor);
      stroke(255);
      strokeWeight(1);

      // Draw the bonus pastille
      ellipse(pX, pY, pBonusSize, pBonusSize);

      // Set the text properties for the bonus letter
      textSize(pBonusSize * 0.8);
      textAlign(CENTER, CENTER);
      textStyle(BOLD);

      // Set the fill color for the bonus letter to white
      fill(255);

      // Draw the bonus letter at the center of the pastille
      text(pBonusID, pX, pY + 1);

      pop();    // restore context
    }
  }
}
  
  