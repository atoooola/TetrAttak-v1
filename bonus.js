class BonusHandler {
    constructor(pPlayer) {
        this.player = pPlayer;                          // PlayerContext
        this.bonusTypes = {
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
                probability: 0.1,
            },
            P:{
                bonusID: cBonusPlus,
                color: [180, 0, 0], // Red
                name: "Plus in hold",
                probability: 5.1,
            },
        };
        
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
    // <ERROR CASE >>>>>>>>>>>>>>> LOG
    if (cLogError == true ) {
        console.log(cLogErrorText + cLogSeparator + "bonusRandomSelect()" + cLogSeparator + this.player.playerID + cLogSeparator + "Unable to allocate a bonus in BonusRandomSelect()");
      }

    return null;
  }
}
  
  