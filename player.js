//class Player extends Grid {
class Player {
  constructor(pPlayerID, pPlayerType, pTetriminoQueue, pEventBus, pStartLevel, pCellSize, pInputSettings) {
    //super();   
    this.playerID = pPlayerID;
    this.tetriminoQueue = pTetriminoQueue;
    this.eventBus = pEventBus;
    this.gamelevel = pStartLevel;
    this.nbTetriminoPlayed = 0;
    this.nbLinesCleared = 0;
    this.playerScore = 0;
    this.gameOver = false;
    this.keyMoveDelay = 8;                                       // #frames count before considering next key input (to control auto-repeat). 
    this.cellSize = pCellSize;
    this.grid = new Grid(cNbRows, cNbColumns, pCellSize, pPlayerID, pEventBus);
    this.tetrimino = new Tetrimino(this.grid, pTetriminoQueue, pEventBus, pPlayerID, this.tetriminoQueue.getNext(this.playerID), this.gamelevel); 
    this.playerType = pPlayerType;                               // player type between Bot, Local & network
    this.bot = new BotPlayer(this.grid, this.tetrimino);         // Store tetris bot context

    // Input settings
    this.inputSettings = pInputSettings;
    
    //setup event handlers
    this.eventBus.subscribe(cEventLinesCleared, this.eventLinesCleared.bind(this));
    this.eventBus.subscribe(cEventTetriminoAdded, this.eventTetriminoAdded.bind(this));
    this.eventBus.subscribe(cEventGameOver, this.eventGameOver.bind(this));
  }
  
  eventLinesCleared(pClearingPlayerID, pNbLinesCleared) {
    if (pClearingPlayerID !== this.playerID && pNbLinesCleared >= 2) {
      // checks if the player who cleared the lines is not the current player
      // if not, raise other players by one line less than the number of lines cleared 
      this.grid.raiseGrid(pNbLinesCleared);
    } else if (pClearingPlayerID == this.playerID) {
      // Update player score
      this.updateScoreForLinesCleared(pNbLinesCleared);
    }
  }

  eventTetriminoAdded(pClearingPlayerID) {
    if (pClearingPlayerID == this.playerID ) {
      // checks if the player who cleared the lines is the current player
      this.playerScore += cPointPerTetrimino * this.gamelevel;
      this.nbTetriminoPlayed++;
      this.bot.onGoingMove = false;           // if bot player, start evaluating a new move
    }
  }  

  eventGameOver(pClearingPlayerID){
    if (pClearingPlayerID == this.playerID ) {
      // checks if the player who cleared the lines is the current player
      this.gameOver = true;
    }  
  }
  // Update the score based on the number of lines that have been cleated
  updateScoreForLinesCleared(pNbLinesCleared) {
    if (pNbLinesCleared > 0) {
      this.playerScore +=
        cPointPerLine * pNbLinesCleared * pNbLinesCleared * this.gamelevel;
      this.nbLinesCleared += pNbLinesCleared;

      const minGamelevel = Math.floor(this.nbLinesCleared / 10);
      if (this.gamelevel < minGamelevel) {
        this.gamelevel = minGamelevel;
      }
    }
  }

  // Update the score based on the number of lines that have been cleated
  displayScore(pXOffset, pYOffset, pTextSize) {
    // Display scores
    textStyle(NORMAL);
    textSize(pTextSize*.7);
    fill(0);

    // Write Lines & Score
    textAlign(RIGHT);
    const textRightXOffset = pXOffset + (this.grid.columnsNb * this.cellSize) - 5;
    text(`Pieces ${this.nbTetriminoPlayed}`, textRightXOffset, pYOffset - pTextSize * 2 - 5);
    text(`Lines ${this.nbLinesCleared}`, textRightXOffset, pYOffset - pTextSize - 5);
    text(`Score ${this.playerScore}`, textRightXOffset, pYOffset - 5);

    // Write Level
    textAlign(LEFT);
    textSize(pTextSize*1.3);
    const textXOffsetLeft = pXOffset;
    text(`Level ${this.gamelevel}`, textXOffsetLeft, pYOffset - 5 );  
      
    if (this.gameOver == true) {
      textStyle(BOLD);
      textSize(pTextSize*1.3);
      textAlign(LEFT);
  
      // Calculate the center position of the grid for the "GAME OVER" text
      const gridCenterX = pXOffset + (this.grid.columnsNb * this.cellSize) / 2;
      const gridCenterY = pYOffset + (this.grid.rowsNb * this.cellSize) / 2;
  
      // Center the text horizontally
      const gameOverText = "GAME OVER";
      const textWidthGameOver = textWidth(gameOverText);
      const gameOverX = gridCenterX - textWidthGameOver / 2;
  
      // Create a blinking effect by controlling the text visibility using frameCount
      if ((frameCount % cFrameRate) < (cFrameRate/2)) {
        text(gameOverText, gameOverX, gridCenterY);
      }
    }
  }

  displayNextTetriminos(pXOffset, pYOffset, pNbTetriminoToDisplay, pTextSize) {
    // Display Next 
    textStyle(NORMAL);
    textSize(pTextSize * 0.8);
    fill(0);

    // Write Lines & Score
    textAlign(LEFT);
    const textRightXOffset = pXOffset + 15 + (this.grid.columnsNb * this.cellSize) ;
    text(`NEXT`, textRightXOffset, pYOffset + pTextSize -5 );
    
    pYOffset += pTextSize +5 ;

    // Ranomly generate  next shape
    const nextTetriminos = this.tetriminoQueue.readNext(this.playerID, pNbTetriminoToDisplay);

    nextTetriminos.forEach((tetriminoShapeID, index) => {
      const tetrimino = new Tetrimino(this.grid, this.triminoQueue, this.eventBus, this.playerID,tetriminoShapeID, this.gamelevel );
      tetrimino.position.x = 0; //by default, new tetrimino are centered
      const xOffset = pXOffset + (this.grid.columnsNb * this.cellSize) + cNextTetriminoGridXOffset;
      const yOffset = pYOffset + (index * this.cellSize * cNextTetriminoZoomFactor * 2.5) ;
      tetrimino.display(xOffset, yOffset, this.cellSize * cNextTetriminoZoomFactor); // Pass an additional parameter to the display function to indicate preview mode
    });
  }
}
  