// holds player data and provides functions to update the score
const cPointPerTetrimino  = 1;       // 10 points for each valid tetrimino placed
const cPointPerLine       = 10;      // 100 points for the first line

class Player {
    constructor(pStartLevel) {
      this.playerScore          = 0;
      this.gamelevel            = pStartLevel;
      this.gameOver             = false;
      this.nbLinesCleared       = 0
    }
  
    updateScoreForTetriminoPlacement() {
      this.playerScore          += cPointPerTetrimino * this.gamelevel;
    }
  
    // Update the score based on the number of lines that have been cleated
    updateScoreForLinesCleared(pNbLinesCleared) {
      if ( pNbLinesCleared > 0)  {
        this.playerScore          += cPointPerLine * pNbLinesCleared * pNbLinesCleared * this.gamelevel;
        this.nbLinesCleared       += pNbLinesCleared;

        const minGamelevel        = Math.floor(this.nbLinesCleared / 10);
        if ( this.gamelevel < minGamelevel ) { this.gamelevel = minGamelevel }
      }
    }
  }
  