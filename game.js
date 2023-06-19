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

  drawGameFrame() {
    
    // Refresh the screen
    background(220);

    // Update and display the game for each player
    let xOffset = 0;
    let yOffset = cGridYOffset;

    for (let i = 0; i < this.playerContexts.length; i++) {
      const pPlayerContext = this.playerContexts[i];
  
      // Update player position
      if (!pPlayerContext.gameOver) {
        pPlayerContext.tetrimino.updatePosition(cFrameRate);
      }
  
      // Refresh grid
      pPlayerContext.grid.removeCompletedLinesAndDisplayBlink();
      pPlayerContext.grid.displayGrid(xOffset, yOffset, pPlayerContext.cellSize);
      pPlayerContext.tetrimino.displayShadow( xOffset, yOffset, pPlayerContext.cellSize, cTetriminoShadowColor);
      // display tetrimino after its shadow to be on front layer
      pPlayerContext.tetrimino.display(xOffset, yOffset, pPlayerContext.cellSize, cTetriminoDefaultColor);
      // Display context
      if (
        pPlayerContext.playerType == cLocalPlayer ||
        pPlayerContext.playerType == cLocalBotPlayer
      ) {
        pPlayerContext.displayScore(xOffset, yOffset, cTextSize);
        pPlayerContext.displayNextTetriminos(xOffset, yOffset, cNbNextTetriminoToDisplay,cTextSize );
        pPlayerContext.displayHoldTetrimino(xOffset, yOffset, cTextSize);
        pPlayerContext.displayBonusQueue(xOffset, yOffset, cTextSize);
      }
  
      // Determine next move
      if (!pPlayerContext.gameOver) {
        if (pPlayerContext.playerType == cLocalPlayer) {
          // this.handleInput(pPlayerContext);
        } else if (
          pPlayerContext.playerType == cLocalBotPlayer ||
          pPlayerContext.playerType == cBotPlayer
        ) {
          pPlayerContext.bot.makeMove();
          // Check if debug mode enabled to manually capture keyboard attack keys
          if ( cDebugBotAttack == true) {handleInput(pPlayerContext);}
        }
      }
  
      // Update display Offset
      if (
        pPlayerContext.playerType == cLocalPlayer ||
        pPlayerContext.playerType == cLocalBotPlayer
      ) {
        xOffset += 300;
      } else {
        xOffset += 100;
      }
    }
  }

  orderPlayersByScore() {}

  getPlayerInputSettings(playerIndex) {
    // Return the input settings for the specified player index
    switch (playerIndex) {
      case 0:
        return cP1InputSettings;
      case 1:
        return cP2iInputSettings;
      // Add more cases for additional players if needed
      default:
        return null;
    }
  }
}
  