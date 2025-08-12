/** GAME CLASS //////////////////////////////////////////////////////////////////////////////////
  * A game is et of players sharing a tetrimino queue and an event handler.
  * Game holds; settings, statistics, active players and display layout for players
*/
// ////////////////////////////////////////////////////////////////////////////////////////////
// EVENTS MANAGEMENT
// > private eventSwapGrid(pTargetPlayerID: number, pEmittingPlayerID: number): void
// > private eventSendPlusTetrimino(pTargetPlayerID: number, pEmittingPlayerID: number):void 
// ////////////////////////////////////////////////////////////////////////////////////////////
// PLAYERS MANAGEMENT 
// >> public addPlayer(pPlayerID: number, pPlayerType: string, pStartLevel: number, pCellSize: number, pInputSettings: constants.InputSettings, pP5Handler: p5): void {
// >> public removePlayer(pPlayerID: number): void 
// > private orderPlayersByScore(): void 
// >> public getNextPlayerIDByScore(pActivePlayerID: number): number 
// >> public getPreviousPlayerIDByScore(pActivePlayerID: number): number
// > private getPlayerIDByScoreGivenAGap(pActivePlayerID: number, pGap: number): number
// ////////////////////////////////////////////////////////////////////////////////////////////
// DRAWING MANAGEMENT 
// >> public drawGameFrame(): void 
// ////////////////////////////////////////////////////////////////////////////////////////////
// INPUT MANAGEMENT
// >> public handleInput(pPlayerContext:Player): void
// ////////////////////////////////////////////////////////////////////////////////////////////
// Importing necessary classes and constants
import * as constants from '../../shared/constants.js';
import { TetriminoQueue } from './tetriminoQueue.js';
import { EventBus } from './eventBus.js';
import * as tetrimino from './tetrimino.js';
import { Player } from './player.js';
/**
* Game class. A game is et of players sharing a tetrimino queue and an event handler.
* Game holds; settings, statistics, active players and display layout for players
* @export
* @class Game
*/
export class Game {
    /**
     * Creates an instance of Game.
     * A game is et of players sharing a tetrimino queue and an event handler.
     * Game holds; settings, statistics, active players and display layout for players
     * @date 7/31/2023 - 4:58:49 PM
     * @constructor
     * @param {number} pMaxPlayerNb         Maximum number of players in the game
     * @param {number} pBigGridsToDisplay   #of local players with full display (big-grids, statistics, bonus queues...)
     * @param {p5} pP5Handler               handler of the P5.js instance used for rendering
     */
    constructor(pMaxPlayerNb, pBigGridsToDisplay, pP5Handler) {
        /// Control parameters 
        this._bigGridsToDisplay = pBigGridsToDisplay; // Number of main players screens to display (1 or 2)
        this._maxPlayerNb = pMaxPlayerNb; // PlayerN  umber (act as player ID)
        this._activeNbOfPlayers = 0; // Number of active players
        /// Game metrics
        this._totalScore = 0; // keep  total score memory to identify change & need to reorder ranking
        /// Game main data
        this._playerContexts = []; // Store reference for each player context object
        /// Handler
        this._p5 = pP5Handler; // p5.js handler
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
    get bigGridsToDisplay() { return this._bigGridsToDisplay; }
    get activeNbOfPlayers() { return this._activeNbOfPlayers; }
    get playerContexts() { return this._playerContexts; }
    set bigGridsToDisplay(bigGridsToDisplay) { this._bigGridsToDisplay = bigGridsToDisplay; }
    set activeNbOfPlayers(activeNbOfPlayers) { this._activeNbOfPlayers = activeNbOfPlayers; }
    set playerContexts(playerContexts) { this._playerContexts = playerContexts; }
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // EVENTS MANAGEMENT
    // > private eventSwapGrid(pTargetPlayerID: number, pEmittingPlayerID: number): void
    // > private eventSendPlusTetrimino(pTargetPlayerID: number, pEmittingPlayerID: number):void 
    // ////////////////////////////////////////////////////////////////////////////////////////////
    /**
    * Event handler executed after an "eventSwapGrid" is raised
    * Swap the grid between the emitting and target player
    * This event need to be manage at game level to access both players context
    * @private
    * @param {number} pTargetPlayerID     Target playerID
    * @param {number} pEmittingPlayerID   Source playerID
    * @memberof Game
    */
    eventSwapGrid(pTargetPlayerID, pEmittingPlayerID) {
        // Find each player's context
        const targetPlayer = this._playerContexts.find((player) => player.playerID === pTargetPlayerID);
        const emittingPlayer = this._playerContexts.find((player) => player.playerID === pEmittingPlayerID);
        if (targetPlayer && emittingPlayer) {
            // Swap the grid references of both players & bot that hold a copy of the handler
            const tempGrid = targetPlayer.grid;
            targetPlayer.grid = emittingPlayer.grid;
            //targetPlayer.bot.grid = emittingPlayer.grid;
            emittingPlayer.grid = tempGrid;
            //emittingPlayer.bot.grid = tempGrid;
        }
        else if (constants.cLogError === true) {
            console.log(constants.cLogErrorText + constants.cLogSeparator + constants.cEventSwapGrid + constants.cLogSeparator + pEmittingPlayerID + constants.cLogSeparator + "Cannot swap grid. No grid found for" + pTargetPlayerID);
        }
    }
    /**
     * Event handler executed after an "eventSendPlusTetrimino" is raised
     * Replace the content of the "hold" space with the "+" tetrimino that has a doubled thickness
     * This event need to be manage at game level to access both players context
     * @private
     * @param {number} pTargetPlayerID     Target playerID
     * @param {number} pEmittingPlayerID   Source playerID
     * @memberof Game
     */
    eventSendPlusTetrimino(pTargetPlayerID, pEmittingPlayerID) {
        // Find each player's context
        const targetPlayer = this._playerContexts.find((player) => player.playerID === pTargetPlayerID);
        if (targetPlayer) {
            targetPlayer.holdedTetrimino = new tetrimino.Tetrimino(this._tetriminoQueue, this._eventBus, pTargetPlayerID, tetrimino.cPlusTetrimino, targetPlayer.gamelevel, constants.cTetriminoDefaultColor, this._p5.createVector(Math.floor(targetPlayer.grid.columnsNb / 2) - 1, 0), this._p5);
        }
        else if (constants.cLogError === true) {
            console.log(constants.cLogErrorText + constants.cLogSeparator + constants.cEventSendPlusTetrimino + constants.cLogSeparator + pTargetPlayerID + constants.cLogSeparator + "Cannot set + tetrimino. Unable to retrieve target player context.");
        }
    }
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // PLAYERS MANAGEMENT 
    // >> public addPlayer(pPlayerID: number, pPlayerType: string, pStartLevel: number, pCellSize: number, pInputSettings: constants.InputSettings, pP5Handler: p5): void {
    // >> public removePlayer(pPlayerID: number): void 
    // > private orderPlayersByScore(): void {
    // >> public getNextPlayerIDByScore(pActivePlayerID: number): number 
    // >> public getPreviousPlayerIDByScore(pActivePlayerID: number): number
    // > private getPlayerIDByScoreGivenAGap(pActivePlayerID: number, pGap: number): number
    // ////////////////////////////////////////////////////////////////////////////////////////////
    /**
     * Add a player into the game
     * @param {number} pPlayerID                        ID of the player to be added
     * @param {string} pPlayerType                      Type of player [cLocalPlayer, cLocalBotPlayer, cBotPlayer, cNetworkPlayer]
     * @param {number} pStartLevel                      Start level from [1-12]
     * @param {number} pCellSize                        Size of a cell for rendering in pixels [1-n]
     * @param {constants.InputSettings} pInputSettings  Control keys defined for the player
     * @param {p5} pP5Handler                           Handler for the P5 instance
     * @memberof Game
     */
    addPlayer(pPlayerID, pPlayerType, pStartLevel, pCellSize, pInputSettings, pP5Handler) {
        const playerContext = new Player(pPlayerID, pPlayerType, this._tetriminoQueue, this._eventBus, pStartLevel, pCellSize, pInputSettings, pP5Handler);
        this._playerContexts.push(playerContext);
        this._activeNbOfPlayers++;
    }
    /**
     * Remove a player from the game
     * @param {number} pPlayerID                        ID of the player to be removed
     * @memberof Game
     */
    removePlayer(pPlayerID) {
        // Find the index of the player with the specified ID
        const playerIndex = this._playerContexts.findIndex((player) => player.playerID === pPlayerID);
        // If the player is found, remove it from the playerContexts array
        if (playerIndex !== -1) {
            this._playerContexts.splice(playerIndex, 1); // splice() add or remove 1 array elements starting at playerIndex
            this._activeNbOfPlayers--;
        }
    }
    /**
     * Sort Players in playerContexts[] from highest to lowest score
     * This enables identifying players before and after the active player for sending attacks
     * @private
     * @memberof Game
     */
    orderPlayersByScore() {
        this._playerContexts.sort((playerA, playerB) => {
            return playerB.playerScore - playerA.playerScore;
        });
    }
    /**
     * Send the playerID of the player just before in terms of scoring
     * If active player is the last one, its next player is the first one or itself if alone
     * return -1 if no active player is found
     * @param {number} pActivePlayerID      ID of the active player
     * @return {*}  {number}                ID of the previous player or -1 if no player founded
     * @memberof Game
     */
    getNextPlayerIDByScore(pActivePlayerID) {
        return this.getPlayerIDByScoreGivenAGap(pActivePlayerID, 1.0);
    }
    /**
     * Send the playerID of the player just after in terms of scoring
     * If active player is the first one, its previous player is the last one or itself if alone
     * return -1 if no active player is found
     * @param {number} pActivePlayerID      ID of the active player
     * @return {*}  {number}                ID of the previous player or -1 if no player founded
     * @memberof Game
     */
    getPreviousPlayerIDByScore(pActivePlayerID) {
        return this.getPlayerIDByScoreGivenAGap(pActivePlayerID, -1.0);
    }
    /**
     * Send the playerID of the player at <gap> position before or after in terms of scoring
     * The number of positions before or after (gap) is given as a negative or positive parameter
     * The queue is managed as circular. The next position after the last one is the first one
     * and the previous position to the first one is the last one
     * return the ID of the player at <gap> position or -1 if no active player is found
     * @private
     * @param {number} pActivePlayerID      ID of the active player
     * @param {number} pGap                 +/- number of position before/after active player
     * @return {*}  {number}                ID of the player at <gap> position or -1 if no active player is found
     * @memberof Game
     */
    getPlayerIDByScoreGivenAGap(pActivePlayerID, pGap) {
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
    // DRAWING MANAGEMENT 
    // >> public drawGameFrame(): void {
    // ////////////////////////////////////////////////////////////////////////////////////////////
    /**
     * Manage game logic & screen rendering for each frame and for each active players
     * Compute new position, process attack queue, remove completed lines, handle input, refresh each-player screens,
     * @memberof Game
     */
    drawGameFrame() {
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
            let tetriminoPositionHasChanged = false;
            if (!playerContext.gameOver) {
                tetriminoPositionHasChanged = playerContext.tetrimino.updatePosition(playerContext.grid, constants.cFrameRate);
            }
            // Calculate Attack column width
            const cAttackColumnWidth = constants.cAttackColumnCellSizeFactor * playerContext.cellSize;
            // Display context
            if (playerContext.playerType === constants.cLocalPlayer ||
                playerContext.playerType === constants.cLocalBotPlayer) {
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
                }
                else if (playerContext.playerType === constants.cLocalBotPlayer ||
                    playerContext.playerType === constants.cBotPlayer) {
                    playerContext.bot.makeMove(playerContext.grid);
                    // Check if debug mode enabled to manually capture keyboard attack keys
                    if (constants.cDebugBotAttack === true) {
                        this.handleInput(playerContext);
                    }
                }
            }
            // Update display Offset
            if (playerContext.playerType === constants.cLocalPlayer ||
                playerContext.playerType === constants.cLocalBotPlayer) {
                xOffset += 300;
            }
            else {
                xOffset += 100;
            }
            // Debug
            if (constants.cDumpGrid == true && tetriminoPositionHasChanged) {
                console.log('Main.js.drawGameFrame().playerID:' + playerContext.playerID);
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
    // INPUT MANAGEMENT 
    // >> public handleInput(pPlayerContext:Player): void
    // ////////////////////////////////////////////////////////////////////////////////////////////
    /**
     * Handle keyIsDown() p5.js events supportting autorepeat/continuous input when moving Tetrimino left, right, or down
     * KeyIsDown is called each frame. To limit auto-repeat speedthe fonction can only be activated every constants.cKeyRepeatThreshold frames
     * !!! There are side effects when keys continue to repeat more than expected before of buffer problem
     * @param {Player} pPlayerContext    Active "player" instance
     * @memberof Game
     */
    handleInput(pPlayerContext) {
        // Increment the move delay counters
        pPlayerContext.keyMoveDelay++;
        // Check if at least one key is down
        // avoid consuming the keyMoveDelay even if no key is pressed
        if (this._p5.keyIsDown(pPlayerContext.inputSettings.left) ||
            this._p5.keyIsDown(pPlayerContext.inputSettings.right) ||
            this._p5.keyIsDown(pPlayerContext.inputSettings.rotateRight) ||
            this._p5.keyIsDown(pPlayerContext.inputSettings.rotateLeft) ||
            //this._p5.keyIsDown(pPlayerContext.inputSettings.drop) ||
            this._p5.keyIsDown(pPlayerContext.inputSettings.accelerate) ||
            this._p5.keyIsDown(pPlayerContext.inputSettings.hold)) {
            // Handle inputs for the player
            if (pPlayerContext.keyMoveDelay >= constants.cKeyRepeatThreshold) {
                pPlayerContext.keyMoveDelay = 0; // init keyboard wait cycle
                if (this._p5.keyIsDown(pPlayerContext.inputSettings.left)) {
                    pPlayerContext.tetrimino.moveHorizontally(pPlayerContext.grid, -1);
                }
                else if (this._p5.keyIsDown(pPlayerContext.inputSettings.right)) {
                    pPlayerContext.tetrimino.moveHorizontally(pPlayerContext.grid, 1);
                }
                else if (this._p5.keyIsDown(pPlayerContext.inputSettings.rotateRight)) {
                    pPlayerContext.tetrimino.rotate(pPlayerContext.grid, 1);
                }
                else if (this._p5.keyIsDown(pPlayerContext.inputSettings.rotateLeft)) {
                    pPlayerContext.tetrimino.rotate(pPlayerContext.grid, 3);
                }
                else if (this._p5.keyIsDown(pPlayerContext.inputSettings.accelerate)) {
                    pPlayerContext.tetrimino.speed = Math.max(constants.cAccelerateDefaultSpeed, pPlayerContext.gamelevel);
                }
                else if (this._p5.keyIsDown(pPlayerContext.inputSettings.hold)) {
                    pPlayerContext.holdTetrimino();
                }
            }
        }
        let gamepad = navigator.getGamepads()[0];
        // Manage controllers
        // gamepad = navigator.getGamepads()[0];
        if (gamepad) {
            // cooldown period to avoid capturing too many events
            if (pPlayerContext.keyMoveDelay >= constants.cKeyRepeatThreshold) {
                pPlayerContext.keyMoveDelay = 0; // init keyboard wait cycle
                if (gamepad.axes[0] < -0.5) {
                    pPlayerContext.tetrimino.moveHorizontally(pPlayerContext.grid, -1);
                }
                else if (gamepad.axes[0] > 0.5) {
                    pPlayerContext.tetrimino.moveHorizontally(pPlayerContext.grid, 1);
                }
                if (gamepad.axes[1] > 0.5) {
                    pPlayerContext.tetrimino.speed = Math.max(constants.cAccelerateDefaultSpeed, pPlayerContext.gamelevel);
                }
                else {
                    pPlayerContext.tetrimino.speed = pPlayerContext.gamelevel;
                }
                if (gamepad.buttons[constants.cP1InputSettingsController.rotateLeft].pressed) {
                    pPlayerContext.tetrimino.rotate(pPlayerContext.grid, 1);
                }
                if (gamepad.buttons[constants.cP1InputSettingsController.rotateRight].pressed) {
                    pPlayerContext.tetrimino.rotate(pPlayerContext.grid, -1);
                }
                if (gamepad.buttons[constants.cP1InputSettingsController.drop].pressed) {
                    pPlayerContext.tetrimino.drop(pPlayerContext.grid);
                }
            }
        }
        if (pPlayerContext.keyMoveDelay >= constants.cKeyRepeatThreshold) {
            if (pPlayerContext.playerType == constants.cLocalPlayer) {
                // acceleration stop if the accelerate key is not maintained down
                pPlayerContext.tetrimino.speed = pPlayerContext.gamelevel;
            }
        }
    }
}
//# sourceMappingURL=game.js.map