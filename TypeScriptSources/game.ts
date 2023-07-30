// Importing necessary classes and constants
import * as constants from './constants.js';
import { TetriminoQueue } from './tetriminoQueue.js';
import { EventBus } from './eventBus.js';
import { Tetrimino } from './tetrimino.js';
import { Player } from './player.js';
import p5 from 'p5';

// interface PlayerContext {
//     playerID: number;
//     playerType: string;
//     tetriminoQueue: TetriminoQueue;
//     eventBus: EventBus;
//     startLevel: number;
//     cellSize: number;
//     inputSettings: inputSettings; // Replace `any` with the actual type
//     // ... other properties of PlayerContext
//   }
  
  export class Game {
    private _bigGridsToDisplay: number;
    private _maxPlayerNb: number;
    private _activeNbOfPlayers: number;
    private _totalScore: number;
    private _playerContexts: Player[];
    private _tetriminoQueue: TetriminoQueue;
    private _eventBus: EventBus;
    private _p5: p5;
  
    constructor(pMaxPlayerNb: number, pBigGridsToDisplay: number, pP5Handler:p5) {
      /// Control parameters 
      this._bigGridsToDisplay = pBigGridsToDisplay;  // Number of main players screens to display (1 or 2)
      this._maxPlayerNb = pMaxPlayerNb;              // PlayerN  umber (act as player ID)
      this._activeNbOfPlayers = 0;                   // Number of active players
  
      /// Game metrics
      this._totalScore = 0;                          // keep  total score memory to identify change & need to reorder ranking
  
      /// Game main data
      this._playerContexts = [];                     // Store reference for each player context object
  
      /// Handler
      this._p5 = pP5Handler;                        // p5.js handler


      /// Create event handlers shared between players
      this._tetriminoQueue = new TetriminoQueue(constants.cQueueBatchSize, pMaxPlayerNb);
      this._eventBus = new EventBus();
  
      /// setup event handler
      this._eventBus.subscribe(constants.cEventSwapGrid, this.eventSwapGrid.bind(this));
      this._eventBus.subscribe(constants.cEventSendPlusTetrimino, this.eventSendPlusTetrimino.bind(this));
  
    }

  // ////////////////////////////////////////////////////////////////////////////////////////////
  // Getter & Setter for public parameters
  // ////////////////////////////////////////////////////////////////////////////////////////////

  public get bigGridsToDisplay() { return this._bigGridsToDisplay; }
  public get activeNbOfPlayers() { return this._activeNbOfPlayers; }
  public get playerContexts() { return this._playerContexts; }
 
  public set bigGridsToDisplay(bigGridsToDisplay) { this._bigGridsToDisplay = bigGridsToDisplay; }
  public set activeNbOfPlayers(activeNbOfPlayers) { this._activeNbOfPlayers = activeNbOfPlayers; }
  public set playerContexts(playerContexts) { this._playerContexts = playerContexts; }
     
  // ////////////////////////////////////////////////////////////////////////////////////////////
  // Event management functions
  // > eventSwapGrid(pTargetPlayerID, pEmittingPLayerID) 
  // ////////////////////////////////////////////////////////////////////////////////////////////

  /// Swap Emitting & Target player grids
  // Those events are registered only once per game so no need to check for playersID
  private eventSwapGrid(pTargetPlayerID: number, pEmittingPlayerID: number): void {
    // Find each player's context
    const targetPlayer = this._playerContexts.find((player) => player.playerID === pTargetPlayerID);
    const emittingPlayer = this._playerContexts.find((player) => player.playerID === pEmittingPlayerID);

    if (targetPlayer && emittingPlayer) {
      // Swap the grid references of both players & bot that hold a copy of the handler
      const tempGrid = targetPlayer.grid;
      targetPlayer.grid = emittingPlayer.grid;
      targetPlayer.bot.grid = emittingPlayer.grid;
      emittingPlayer.grid = tempGrid;
      emittingPlayer.bot.grid = tempGrid;
    } else if (constants.cLogError === true) {
      console.log(constants.cLogErrorText + constants.cLogSeparator + constants.cEventSwapGrid + constants.cLogSeparator + pEmittingPlayerID + constants.cLogSeparator + "Cannot swap grid. No grid found for" + pTargetPlayerID);
    }
  }

  /// Send + tetrimino in the hold queue
  private eventSendPlusTetrimino(pTargetPlayerID: number, pEmittingPlayerID: number): void {
    // Find each player's context
    const targetPlayer = this._playerContexts.find((player) => player.playerID === pTargetPlayerID);

    if (targetPlayer) {
      targetPlayer.holdedTetrimino = new Tetrimino(
        this._tetriminoQueue, 
        this._eventBus, 
        pTargetPlayerID, 
        constants.cPlusTetrimino,
        targetPlayer.gamelevel, 
        constants.cTetriminoDefaultColor, 
        this._p5.createVector(Math.floor(targetPlayer.grid.columnsNb / 2) - 1, 0), 
        this._p5
        );
    } else if (constants.cLogError === true) {
      console.log(constants.cLogErrorText + constants.cLogSeparator + constants.cEventSendPlusTetrimino + constants.cLogSeparator + pTargetPlayerID + constants.cLogSeparator + "Cannot set + tetrimino. Unable to retrieve target player context.");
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
  public addPlayer(pPlayerID: number, pPlayerType: string, pStartLevel: number, pCellSize: number, pInputSettings: constants.InputSettings, pP5Handler: p5): void {
    const playerContext = new Player(
      pPlayerID,
      pPlayerType,
      this._tetriminoQueue,
      this._eventBus,
      pStartLevel,
      pCellSize,
      pInputSettings,
      pP5Handler
    );
    this._playerContexts.push(playerContext);
    this._activeNbOfPlayers++;
  }

  /// Remove a player
  public removePlayer(pPlayerID: number): void {
    // Find the index of the player with the specified ID
    const playerIndex = this._playerContexts.findIndex((player) => player.playerID === pPlayerID);

    // If the player is found, remove it from the playerContexts array
    if (playerIndex !== -1) {
      this._playerContexts.splice(playerIndex, 1); // splice() add or remove 1 array elements starting at playerIndex
      this._activeNbOfPlayers--;
    }
  }

  // Sort Players in playerContexts[] from highest to lowest score
  // This enables identifying players before and after the active player for sending attacks
  private orderPlayersByScore(): void {
    this._playerContexts.sort((playerA, playerB) => {
      return playerB.playerScore - playerA.playerScore;
    });
  }

  // Send the playerID of the player just before in terms of scoring
  // The number of positions before or after (gap) is given as a parameter
  // return -1 if no active player is found
  public getNextPlayerIDByScore(pActivePlayerID: number): number {
    return this.getPlayerIDByScoreGivenAGap(pActivePlayerID, 1.0);
  }

  public getPreviousPlayerIDByScore(pActivePlayerID: number): number {
    return this.getPlayerIDByScoreGivenAGap(pActivePlayerID, -1.0);
  }

  private getPlayerIDByScoreGivenAGap(pActivePlayerID: number, pGap: number): number {
    const playerIDs = this._playerContexts.map((player) => player.playerID); // Extract ordered list of IDs
    const activePlayerIndex = playerIDs.indexOf(pActivePlayerID); // Find position of current player

    if (activePlayerIndex === -1) {
      return -1; // No active player found
    }

    // Calculates the index of the previous player in terms of scoring in a circular manner.
    // Adding "this._activeNbOfPlayers" ensures the position is always positive even if the active player is first (index 0)
    // Use "%" to ensure that the index wraps around to the beginning of the player list when it exceeds the total number of players.
    const previousPlayerIndex = (activePlayerIndex + pGap + this._activeNbOfPlayers) % this._activeNbOfPlayers;
    const previousPlayerID = playerIDs[previousPlayerIndex];

    return previousPlayerID;
  }

  // ////////////////////////////////////////////////////////////////////////////////////////////
  // Drawing management 
  // >  drawGameFrame() 
  // ////////////////////////////////////////////////////////////////////////////////////////////

  public drawGameFrame(): void {
    // Refresh the screen
    this._p5.background(220);

    // Update and display the game for each player
    let xOffset = 0;
    let yOffset = constants.cGridYOffset;
    let newTotalScores = 0; // compute total score to identify change & need to reorder ranking

    // Process each player turn
    for (let i = 0; i < this._playerContexts.length; i++) {
      const playerContext = this._playerContexts[i];

      newTotalScores += playerContext.playerScore; // calculate total score for limiting the playerContexts need of re-ordering by score
      playerContext.processAttackQueue(); // Process attack queue

      // Update player position
      let tetriminoPositionHasChanged:boolean = false;
      if (!playerContext.gameOver) {
        tetriminoPositionHasChanged = playerContext.tetrimino.updatePosition(playerContext.grid, constants.cFrameRate);
      }

      // Calculate Attack column width
      const cAttackColumnWidth = constants.cAttackColumnCellSizeFactor * playerContext.cellSize;

      // Display context
      if (
        playerContext.playerType === constants.cLocalPlayer ||
        playerContext.playerType === constants.cLocalBotPlayer
      ) {
        playerContext.displayAttackQueue(xOffset, yOffset, playerContext.cellSize);
        playerContext.displayScore(xOffset, yOffset, constants.cTextSize);
        xOffset += cAttackColumnWidth; // Shift right after Attack bonus display column
        playerContext.displayNextTetriminos(xOffset, yOffset, constants.cNbNextTetriminoToDisplay, constants.cTextSize);
        playerContext.displayHoldTetrimino(xOffset, yOffset, constants.cTextSize);
        playerContext.displayBonusQueue(xOffset, yOffset, constants.cTextSize);
      }

      // Refresh grid
      playerContext.grid.removeCompletedLinesAndDisplayBlink();
      playerContext.grid.displayGrid(xOffset, yOffset, playerContext.cellSize);
      playerContext.tetrimino.displayShadow(playerContext.grid, xOffset, yOffset, constants.cTetriminoShadowColor);
      // display tetrimino after its shadow to be on the front layer
      playerContext.tetrimino.display(xOffset, yOffset, playerContext.cellSize, constants.cTetriminoDefaultColor);

      playerContext.displayGameOver(xOffset, yOffset, constants.cTextSize);

      // Determine next move
      if (!playerContext.gameOver) {
        if (playerContext.playerType === constants.cLocalPlayer) {
          // this.handleInput(pPlayerContext);
        } else if (
          playerContext.playerType === constants.cLocalBotPlayer ||
          playerContext.playerType === constants.cBotPlayer
        ) {
          playerContext.bot.makeMove();
          // Check if debug mode enabled to manually capture keyboard attack keys
          if (constants.cDebugBotAttack === true) {
            this.handleInput(playerContext);
          }
        }
      }

      // Update display Offset
      if (
        playerContext.playerType === constants.cLocalPlayer ||
        playerContext.playerType === constants.cLocalBotPlayer
      ) {
        xOffset += 300;
      } else {
        xOffset += 100;
      }

      // Debug
      if (constants.cDumpGrid == true && tetriminoPositionHasChanged) {
        console.log('Main.js.drawGameFrame().playerID:'+playerContext.playerID);
        playerContext.grid.dumpGrid();
      }
    }

    // if score changes, recalculate players ranking
    if (newTotalScores !== this._totalScore) {
      // Re-order players based on updated score
      // Possible optimization to only execute if score have changed
      this.orderPlayersByScore();
      this._totalScore = newTotalScores;
    }
  }


  // ////////////////////////////////////////////////////////////////////////////////////////////
  // Input management
  // >  handleInput(pPlayerContext) 
  // ////////////////////////////////////////////////////////////////////////////////////////////

  //pP5.keyIsDown() checks if a specific key down and support continuous input when moving Tetrimino left, right, or down.
  public handleInput(pPlayerContext:Player): void {
    // Increment the move delay counters
    pPlayerContext.keyMoveDelay++;

    // Check if at least one key is down
    // avoid consuming the keyMoveDelay even if no key is pressed
    if (
      this._p5.keyIsDown(pPlayerContext.inputSettings.left) ||
      this._p5.keyIsDown(pPlayerContext.inputSettings.right) ||
      this._p5.keyIsDown(pPlayerContext.inputSettings.rotateRight) ||
      this._p5.keyIsDown(pPlayerContext.inputSettings.rotateLeft) ||
      //this._p5.keyIsDown(pPlayerContext.inputSettings.drop) ||
      this._p5.keyIsDown(pPlayerContext.inputSettings.accelerate) ||
      this._p5.keyIsDown(pPlayerContext.inputSettings.hold) 
      //this._p5.keyIsDown(pPlayerContext.inputSettings.leftAttack) ||
      //this._p5.keyIsDown(pPlayerContext.inputSettings.ownAttack) ||
      //this._p5.keyIsDown(pPlayerContext.inputSettings.rightAttack) 
    ) {
      // Handle inputs for the player
      if (pPlayerContext.keyMoveDelay >= constants.cKeyRepeatThreshold) {
        pPlayerContext.keyMoveDelay = 0;      // init keyboard wait cycle

        if (this._p5.keyIsDown(pPlayerContext.inputSettings.left)) {
          pPlayerContext.tetrimino.moveHorizontally(pPlayerContext.grid, -1);
        } else if (this._p5.keyIsDown(pPlayerContext.inputSettings.right)) {
          pPlayerContext.tetrimino.moveHorizontally(pPlayerContext.grid, 1);
        } else if (this._p5.keyIsDown(pPlayerContext.inputSettings.rotateRight)) {
          pPlayerContext.tetrimino.rotate(pPlayerContext.grid, 1);
        } else if (this._p5.keyIsDown(pPlayerContext.inputSettings.rotateLeft)) {
          pPlayerContext.tetrimino.rotate(pPlayerContext.grid, 3);
        } else if (this._p5.keyIsDown(pPlayerContext.inputSettings.accelerate)) {
          pPlayerContext.tetrimino.speed = Math.max(
            constants.cAccelerateDefaultSpeed,
            pPlayerContext.gamelevel
          );
        } else if (this._p5.keyIsDown(pPlayerContext.inputSettings.hold)) {
          pPlayerContext.holdTetrimino();
        } 
      }
    }

    if (pPlayerContext.keyMoveDelay >= constants.cKeyRepeatThreshold) {
      if ( pPlayerContext.playerType == constants.cLocalPlayer ) {
        // acceleration stop if the accelerate key is not maintained down
        pPlayerContext.tetrimino.speed = pPlayerContext.gamelevel;
      }  
    }
  }
}