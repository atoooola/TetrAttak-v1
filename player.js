// holds player data and provides functions to update the score
const cPointPerTetrimino  = 1;       // 10 points for each valid tetrimino placed
const cPointPerLine       = 10;      // 100 points for the first line
const cEventLinesCleared  = "cEventLinesCleared"

//class Player extends Grid {
class Player {
  constructor(pPlayerId, pGrid, pTetrimino, pEventBus, pStartLevel) {
    //super();   
    this.playerId = pPlayerId;
    this.grid = pGrid;
    this.tetrimino = pTetrimino;
    this.eventBus = pEventBus;
    this.nbLinesCleared = 0;
    this.playerScore = 0;
    this.gamelevel = pStartLevel;
    this.gameOver = false;

    this.eventBus.subscribe(cEventLinesCleared, this.eventLinesCleared.bind(this));

  }

  eventLinesCleared(pClearingPlayerId, pNbLinesCleared) {
    if (pClearingPlayerId !== this.playerId && pNbLinesCleared >= 2) {
      // checks if the player who cleared the lines is not the current player
      // if not, raise other players by one line less than the number of lines cleared 
      this.grid.raiseGrid(pNbLinesCleared-1);
    } else if (pClearingPlayerId == this.playerId) {
      // Update player score
      this.updateScoreForLinesCleared(pNbLinesCleared);
    }
  }
    
  updateScoreForTetriminoPlacement() {
    this.playerScore += cPointPerTetrimino * this.gamelevel;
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
    textSize(pTextSize);
    fill(0);
    text(`Level: ${this.gamelevel}`, pXOffset, pYOffset - pTextSize*2 -5 );
    text(`Lines: ${this.nbLinesCleared}`, pXOffset, pYOffset - pTextSize -5 );
    text(`Score: ${this.playerScore}`, pXOffset, pYOffset - 5);

    if (this.gameOver == true) {
      textStyle(BOLD);
        text(`GAME OVER`, pXOffset, pYOffset + 100 );
    }
  }
}
  