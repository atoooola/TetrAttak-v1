// A game enable several players or bots to play each others
// Methods
//
//

class Game {
  constructor(pMaxPlayerNb, pBigGridsToDisplay) {
    this.playerContexts = []; // Store reference for each player context object
    this.activeNbOfPlayers = 0; // Number of active players
    this.maxPlayerNb = pMaxPlayerNb; // PlayerNumber (act as player ID)
    this.bigGridsToDisplay = pBigGridsToDisplay;
    //this.localPlayers    = 2;                        // Number of local players with a wide grid
    // Create a TetriminoQueue & event bus
    this.tetriminoQueue = new TetriminoQueue(
      cQueueBatchSize,
      cNbTetriminoShapes,
      pMaxPlayerNb
    );
    this.eventBus = new EventBus();
    this.totalScore = 0;                // keep  total score memory to identify change & need to reorder ranking
  }

  //Add a player
  addPlayer(pPlayerID, pPlayerType, pStartLevel, pCellSize, pInputSettings) {
    const playerContext = new Player(
      pPlayerID,
      pPlayerType,
      this.tetriminoQueue,
      this.eventBus,
      pStartLevel,
      pCellSize,
      pInputSettings
    );
    this.playerContexts.push(playerContext);
    this.activeNbOfPlayers++;
  }

  //Remove a player
  removePlayer(pPlayerID) {
    // Find the index of the player with the specified ID
    const playerIndex = this.playerContexts.findIndex(
      (player) => player.playerID === pPlayerID
    );

    // If the player is found, remove it from the playerContexts array
    if (playerIndex !== -1) {
      // splice() add or remove 1 array elements starting at playerIndex
      this.playerContexts.splice(playerIndex, 1);
      this.activeNbOfPlayers--;
    }
  }

  

  
  // Send the playerID of the player just before in term of scoring
  // The number of positions before or after (gap) is given as parameter
  // return -1 if no ative player is found
  getNextPlayerIDByScore(pActivePlayerID) { return(this.getPlayerIDByScoreGivenAGap(pActivePlayerID, +1.0)); }
  getPreviousPlayerIDByScore(pActivePlayerID) { return(this.getPlayerIDByScoreGivenAGap(pActivePlayerID, -1.0)); }
  getPlayerIDByScoreGivenAGap(pActivePlayerID,pGap) {
    const playerIDs = this.playerContexts.map((player) => player.playerID);   //Extract ordered list of IDs
    const activePlayerIndex = playerIDs.indexOf(pActivePlayerID);              //Find position of current player

    if (activePlayerIndex === -1) {
      return -1; // No active player found
    }

    // calculates the index of the previous player in terms of scoring in a circular manner.
    // adding "this.activeNbOfPlayers" ensure the position is always positive even active player is first (index 0)
    // use "%" to ensures that the index wraps around to the beginning of the player list when it exceeds the total number of players.
    const previousPlayerIndex = (activePlayerIndex + pGap + this.activeNbOfPlayers) % this.activeNbOfPlayers;
    const previousPlayerID = playerIDs[previousPlayerIndex];

    return previousPlayerID;
  }



  drawGameFrame() {
    
    // Refresh the screen
    background(220);

    // Update and display the game for each player
    let xOffset = 0;
    let yOffset = cGridYOffset;
    let newTotalScores = 0;    // compute total score to identify change & need to reorder ranking

    // Process each player turn
    for (let i = 0; i < this.playerContexts.length; i++) {
      const cPlayerContext = this.playerContexts[i];

      newTotalScores += cPlayerContext.playerScore;   // calculate total score for limiting the playerContexts need of re-ordering by score
      cPlayerContext.processAttackQueue();  // Process attack queue

      // Update player position
      if (!cPlayerContext.gameOver) {
        cPlayerContext.tetrimino.updatePosition(cFrameRate);
      }

      // Calculate Attack column width
      const cAttackColumnWidth = cAttackColumnCellSizeFactor * cPlayerContext.cellSize;

     
      // Display context
      if (
        cPlayerContext.playerType == cLocalPlayer ||
        cPlayerContext.playerType == cLocalBotPlayer
      ) {
        cPlayerContext.displayAttackQueue(xOffset, yOffset, cPlayerContext.cellSize)
        cPlayerContext.displayScore(xOffset, yOffset, cTextSize);
        xOffset += cAttackColumnWidth; //Shift right after Attack bonus display column
        cPlayerContext.displayNextTetriminos(xOffset, yOffset, cNbNextTetriminoToDisplay,cTextSize );
        cPlayerContext.displayHoldTetrimino(xOffset, yOffset, cTextSize);
        cPlayerContext.displayBonusQueue(xOffset, yOffset, cTextSize);
      }

      // Refresh grid
      cPlayerContext.grid.removeCompletedLinesAndDisplayBlink();
      cPlayerContext.grid.displayGrid(xOffset, yOffset, cPlayerContext.cellSize);
      cPlayerContext.tetrimino.displayShadow( xOffset, yOffset, cPlayerContext.cellSize, cTetriminoShadowColor);
      // display tetrimino after its shadow to be on front layer
      cPlayerContext.tetrimino.display(xOffset, yOffset, cPlayerContext.cellSize, cTetriminoDefaultColor);  

      cPlayerContext.displayGameOver(xOffset, yOffset, cTextSize);
      
  
      // Determine next move
      if (!cPlayerContext.gameOver) {
        if (cPlayerContext.playerType == cLocalPlayer) {
          // this.handleInput(pPlayerContext);
        } else if (
          cPlayerContext.playerType == cLocalBotPlayer ||
          cPlayerContext.playerType == cBotPlayer
        ) {
          cPlayerContext.bot.makeMove();
          // Check if debug mode enabled to manually capture keyboard attack keys
          if ( cDebugBotAttack == true) {handleInput(cPlayerContext);}
        }
      }
  
      // Update display Offset
      if (
        cPlayerContext.playerType == cLocalPlayer ||
        cPlayerContext.playerType == cLocalBotPlayer
      ) {
        xOffset += 300;
      } else {
        xOffset += 100;
      }
    }

    // if score changes, recalculate players ranking
    if (newTotalScores != this.totalScore) {
      // Re-order players based on updated score
      // Possible optimization to only execute if score have changed
      this.orderPlayersByScore();
      this.totalScore = newTotalScores;
    }

  }

  // Sort Players in playerContexts[] from highest to lowest score
  // This enable to identify players before and after active player for sending attacks
  orderPlayersByScore() {
    // .sort()takes a comparison function as an argument.
    // The comparison function compares the playerScore of two players 
    // and returns the difference enabling to sort the array in descending order 
    this.playerContexts.sort((playerA, playerB) => {
      return playerB.playerScore - playerA.playerScore;
    });
  }


}
  