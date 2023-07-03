// Importing necessary classes and constants
import p5 from 'p5';
import * as constants from './constants';
import { TetriminoQueue } from 'path/to/TetriminoQueue';
import { EventBus } from 'path/to/EventBus';
import { Player } from 'path/to/Player';


interface PlayerContext {
    playerID: number;
    playerType: string;
    tetriminoQueue: TetriminoQueue;
    eventBus: EventBus;
    startLevel: number;
    cellSize: number;
    inputSettings: any; // Replace `any` with the actual type
    // ... other properties of PlayerContext
  }
  
  export class Game {
    private bigGridsToDisplay: number;
    private maxPlayerNb: number;
    private activeNbOfPlayers: number;
    private totalScore: number;
    private playerContexts: Player[];
    private tetriminoQueue: TetriminoQueue;
    private eventBus: EventBus;
  
    constructor(pMaxPlayerNb: number, pBigGridsToDisplay: number) {
      /// Control parameters 
      this.bigGridsToDisplay = pBigGridsToDisplay;  // Number of main players screens to display (1 or 2)
      this.maxPlayerNb = pMaxPlayerNb;              // PlayerN  umber (act as player ID)
      this.activeNbOfPlayers = 0;                   // Number of active players
  
      /// Game metrics
      this.totalScore = 0;                          // keep  total score memory to identify change & need to reorder ranking
  
      /// Game main data
      this.playerContexts = [];                     // Store reference for each player context object
  
      /// Create event handlers shared between players
      this.tetriminoQueue = new TetriminoQueue(cQueueBatchSize, pMaxPlayerNb);
      this.eventBus = new EventBus();
  
      /// setup event handler
      this.eventBus.subscribe(cEventSwapGrid, this.eventSwapGrid.bind(this));
      this.eventBus.subscribe(cEventSendPlusTetrimino, this.eventSendPlusTetrimino.bind(this));
  
    }
  
     // ////////////////////////////////////////////////////////////////////////////////////////////
  // Event management functions
  // > eventSwapGrid(pTargetPlayerID, pEmittingPLayerID) 
  // ////////////////////////////////////////////////////////////////////////////////////////////

  /// Swap Emitting & Target player grids
  // Those events are registered only once per game so no need to check for playersID
  private eventSwapGrid(pTargetPlayerID: number, pEmittingPlayerID: number): void {
    // Find each player's context
    const targetPlayer = this.playerContexts.find((player) => player.playerID === pTargetPlayerID);
    const emittingPlayer = this.playerContexts.find((player) => player.playerID === pEmittingPlayerID);

    if (targetPlayer && emittingPlayer) {
      // Swap the grid references of both players & bot that hold a copy of the handler
      const tempGrid = targetPlayer.grid;
      targetPlayer.grid = emittingPlayer.grid;
      targetPlayer.bot.grid = emittingPlayer.grid;
      emittingPlayer.grid = tempGrid;
      emittingPlayer.bot.grid = tempGrid;
    } else if (cLogError === true) {
      console.log(cLogErrorText + cLogSeparator + cEventSwapGrid + cLogSeparator + pEmittingPlayerID + cLogSeparator + "Cannot swap grid. No grid found for" + pTargetPlayerID);
    }
  }

  /// Send + tetrimino in the hold queue
  private eventSendPlusTetrimino(pTargetPlayerID: number, pEmittingPlayerID: number): void {
    // Find each player's context
    const targetPlayer = this.playerContexts.find((player) => player.playerID === pTargetPlayerID);

    if (targetPlayer) {
      targetPlayer.holdedTetrimino = new Tetrimino(this.tetriminoQueue, this.eventBus, pTargetPlayerID, cPlusTetrimino, targetPlayer.gamelevel, cTetriminoDefaultColor, createVector(Math.floor(targetPlayer.grid.columnsNb / 2) - 1, 0));
    } else if (cLogError === true) {
      console.log(cLogErrorText + cLogSeparator + cEventSendPlusTetrimino + cLogSeparator + pTargetPlayerID + cLogSeparator + "Cannot set + tetrimino. Unable to retrieve target player context.");
    }
  }

  // ////////////////////////////////////////////////////////////////////////////////////////////
  // Players management 
  // > addPlayer(pPlayerID, pPlayerType, pStartLevel, pCellSize, pInputSettings)
  // > removePlayer(pPlayerID)
  // > orderPlayersByScore()
  // > getNextPlayerIDByScore(pActivePlayerID)
  // > getPreviousPlayerIDByScore(pActivePlayerID)
  // > getPlayerIDByScoreGivenAGap(pActivePlayerID,pGap)
  // ////////////////////////////////////////////////////////////////////////////////////////////

  /// Add a player
  public addPlayer(pPlayerID: number, pPlayerType: string, pStartLevel: number, pCellSize: number, pInputSettings: any): void {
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

  /// Remove a player
  public removePlayer(pPlayerID: number): void {
    // Find the index of the player with the specified ID
    const playerIndex = this.playerContexts.findIndex((player) => player.playerID === pPlayerID);

    // If the player is found, remove it from the playerContexts array
    if (playerIndex !== -1) {
      this.playerContexts.splice(playerIndex, 1); // splice() add or remove 1 array elements starting at playerIndex
      this.activeNbOfPlayers--;
    }
  }

  // Sort Players in playerContexts[] from highest to lowest score
  // This enables identifying players before and after the active player for sending attacks
  private orderPlayersByScore(): void {
    this.playerContexts.sort((playerA, playerB) => {
      return playerB.playerScore - playerA.playerScore;
    });
  }

  // Send the playerID of the player just before in terms of scoring
  // The number of positions before or after (gap) is given as a parameter
  // return -1 if no active player is found
  private getNextPlayerIDByScore(pActivePlayerID: number): number {
    return this.getPlayerIDByScoreGivenAGap(pActivePlayerID, 1.0);
  }

  private getPreviousPlayerIDByScore(pActivePlayerID: number): number {
    return this.getPlayerIDByScoreGivenAGap(pActivePlayerID, -1.0);
  }

  private getPlayerIDByScoreGivenAGap(pActivePlayerID: number, pGap: number): number {
    const playerIDs = this.playerContexts.map((player) => player.playerID); // Extract ordered list of IDs
    const activePlayerIndex = playerIDs.indexOf(pActivePlayerID); // Find position of current player

    if (activePlayerIndex === -1) {
      return -1; // No active player found
    }

    // Calculates the index of the previous player in terms of scoring in a circular manner.
    // Adding "this.activeNbOfPlayers" ensures the position is always positive even if the active player is first (index 0)
    // Use "%" to ensure that the index wraps around to the beginning of the player list when it exceeds the total number of players.
    const previousPlayerIndex = (activePlayerIndex + pGap + this.activeNbOfPlayers) % this.activeNbOfPlayers;
    const previousPlayerID = playerIDs[previousPlayerIndex];

    return previousPlayerID;
  }

  // ////////////////////////////////////////////////////////////////////////////////////////////
  // Drawing management 
  // >  drawGameFrame() 
  // ////////////////////////////////////////////////////////////////////////////////////////////

  public drawGameFrame(): void {
    // Refresh the screen
    background(220);

    // Update and display the game for each player
    let xOffset = 0;
    let yOffset = cGridYOffset;
    let newTotalScores = 0; // compute total score to identify change & need to reorder ranking

    // Process each player turn
    for (let i = 0; i < this.playerContexts.length; i++) {
      const cPlayerContext = this.playerContexts[i];

      newTotalScores += cPlayerContext.playerScore; // calculate total score for limiting the playerContexts need of re-ordering by score
      cPlayerContext.processAttackQueue(); // Process attack queue

      // Update player position
      if (!cPlayerContext.gameOver) {
        cPlayerContext.tetrimino.updatePosition(cPlayerContext.grid, cFrameRate);
      }

      // Calculate Attack column width
      const cAttackColumnWidth = cAttackColumnCellSizeFactor * cPlayerContext.cellSize;

      // Display context
      if (
        cPlayerContext.playerType === cLocalPlayer ||
        cPlayerContext.playerType === cLocalBotPlayer
      ) {
        cPlayerContext.displayAttackQueue(xOffset, yOffset, cPlayerContext.cellSize);
        cPlayerContext.displayScore(xOffset, yOffset, cTextSize);
        xOffset += cAttackColumnWidth; // Shift right after Attack bonus display column
        cPlayerContext.displayNextTetriminos(xOffset, yOffset, cNbNextTetriminoToDisplay, cTextSize);
        cPlayerContext.displayHoldTetrimino(xOffset, yOffset, cTextSize);
        cPlayerContext.displayBonusQueue(xOffset, yOffset, cTextSize);
      }

      // Refresh grid
      cPlayerContext.grid.removeCompletedLinesAndDisplayBlink();
      cPlayerContext.grid.displayGrid(xOffset, yOffset, cPlayerContext.cellSize);
      cPlayerContext.tetrimino.displayShadow(cPlayerContext.grid, xOffset, yOffset, cTetriminoShadowColor);
      // display tetrimino after its shadow to be on the front layer
      cPlayerContext.tetrimino.display(xOffset, yOffset, cPlayerContext.cellSize, cTetriminoDefaultColor);

      cPlayerContext.displayGameOver(xOffset, yOffset, cTextSize);

      // Determine next move
      if (!cPlayerContext.gameOver) {
        if (cPlayerContext.playerType === cLocalPlayer) {
          // this.handleInput(pPlayerContext);
        } else if (
          cPlayerContext.playerType === cLocalBotPlayer ||
          cPlayerContext.playerType === cBotPlayer
        ) {
          cPlayerContext.bot.makeMove();
          // Check if debug mode enabled to manually capture keyboard attack keys
          if (cDebugBotAttack === true) {
            handleInput(cPlayerContext);
          }
        }
      }

      // Update display Offset
      if (
        cPlayerContext.playerType === cLocalPlayer ||
        cPlayerContext.playerType === cLocalBotPlayer
      ) {
        xOffset += 300;
      } else {
        xOffset += 100;
      }
    }

    // if score changes, recalculate players ranking
    if (newTotalScores !== this.totalScore) {
      // Re-order players based on updated score
      // Possible optimization to only execute if score have changed
      this.orderPlayersByScore();
      this.totalScore = newTotalScores;
    }
  }
}