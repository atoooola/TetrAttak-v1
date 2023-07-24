"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Game = void 0;
// Importing necessary classes and constants
// import p5 from 'p5';
var constants = require("./constants.js");
var tetriminoQueue_js_1 = require("./tetriminoQueue.js");
var eventBus_js_1 = require("./eventBus.js");
var tetrimino_js_1 = require("./tetrimino.js");
var player_js_1 = require("./player.js");
// interface PlayerContext {
//     playerID: number;
//     playerType: string;
//     tetriminoQueue: TetriminoQueue;
//     eventBus: EventBus;
//     startLevel: number;
//     cellSize: number;
//     inputSettings: any; // Replace `any` with the actual type
//     // ... other properties of PlayerContext
//   }
var Game = /** @class */ (function () {
    function Game(pMaxPlayerNb, pBigGridsToDisplay) {
        /// Control parameters 
        this.bigGridsToDisplay = pBigGridsToDisplay; // Number of main players screens to display (1 or 2)
        this.maxPlayerNb = pMaxPlayerNb; // PlayerN  umber (act as player ID)
        this.activeNbOfPlayers = 0; // Number of active players
        /// Game metrics
        this.totalScore = 0; // keep  total score memory to identify change & need to reorder ranking
        /// Game main data
        this.playerContexts = []; // Store reference for each player context object
        /// Create event handlers shared between players
        this.tetriminoQueue = new tetriminoQueue_js_1.TetriminoQueue(constants.cQueueBatchSize, pMaxPlayerNb);
        this.eventBus = new eventBus_js_1.EventBus();
        /// setup event handler
        this.eventBus.subscribe(constants.cEventSwapGrid, this.eventSwapGrid.bind(this));
        this.eventBus.subscribe(constants.cEventSendPlusTetrimino, this.eventSendPlusTetrimino.bind(this));
    }
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // Event management functions
    // > eventSwapGrid(pTargetPlayerID, pEmittingPLayerID) 
    // ////////////////////////////////////////////////////////////////////////////////////////////
    /// Swap Emitting & Target player grids
    // Those events are registered only once per game so no need to check for playersID
    Game.prototype.eventSwapGrid = function (pTargetPlayerID, pEmittingPlayerID) {
        // Find each player's context
        var targetPlayer = this.playerContexts.find(function (player) { return player.playerID === pTargetPlayerID; });
        var emittingPlayer = this.playerContexts.find(function (player) { return player.playerID === pEmittingPlayerID; });
        if (targetPlayer && emittingPlayer) {
            // Swap the grid references of both players & bot that hold a copy of the handler
            var tempGrid = targetPlayer.grid;
            targetPlayer.grid = emittingPlayer.grid;
            targetPlayer.bot.grid = emittingPlayer.grid;
            emittingPlayer.grid = tempGrid;
            emittingPlayer.bot.grid = tempGrid;
        }
        else if (constants.cLogError === true) {
            console.log(constants.cLogErrorText + constants.cLogSeparator + constants.cEventSwapGrid + constants.cLogSeparator + pEmittingPlayerID + constants.cLogSeparator + "Cannot swap grid. No grid found for" + pTargetPlayerID);
        }
    };
    /// Send + tetrimino in the hold queue
    Game.prototype.eventSendPlusTetrimino = function (pTargetPlayerID, pEmittingPlayerID) {
        // Find each player's context
        var targetPlayer = this.playerContexts.find(function (player) { return player.playerID === pTargetPlayerID; });
        if (targetPlayer) {
            targetPlayer.holdedTetrimino = new tetrimino_js_1.Tetrimino(this.tetriminoQueue, this.eventBus, pTargetPlayerID, constants.cPlusTetrimino, targetPlayer.gamelevel, constants.cTetriminoDefaultColor, p5.createVector(Math.floor(targetPlayer.grid.columnsNb / 2) - 1, 0));
        }
        else if (constants.cLogError === true) {
            console.log(constants.cLogErrorText + constants.cLogSeparator + constants.cEventSendPlusTetrimino + constants.cLogSeparator + pTargetPlayerID + constants.cLogSeparator + "Cannot set + tetrimino. Unable to retrieve target player context.");
        }
    };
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
    Game.prototype.addPlayer = function (pPlayerID, pPlayerType, pStartLevel, pCellSize, pInputSettings) {
        var playerContext = new player_js_1.Player(pPlayerID, pPlayerType, this.tetriminoQueue, this.eventBus, pStartLevel, pCellSize, pInputSettings);
        this.playerContexts.push(playerContext);
        this.activeNbOfPlayers++;
    };
    /// Remove a player
    Game.prototype.removePlayer = function (pPlayerID) {
        // Find the index of the player with the specified ID
        var playerIndex = this.playerContexts.findIndex(function (player) { return player.playerID === pPlayerID; });
        // If the player is found, remove it from the playerContexts array
        if (playerIndex !== -1) {
            this.playerContexts.splice(playerIndex, 1); // splice() add or remove 1 array elements starting at playerIndex
            this.activeNbOfPlayers--;
        }
    };
    // Sort Players in playerContexts[] from highest to lowest score
    // This enables identifying players before and after the active player for sending attacks
    Game.prototype.orderPlayersByScore = function () {
        this.playerContexts.sort(function (playerA, playerB) {
            return playerB.playerScore - playerA.playerScore;
        });
    };
    // Send the playerID of the player just before in terms of scoring
    // The number of positions before or after (gap) is given as a parameter
    // return -1 if no active player is found
    Game.prototype.getNextPlayerIDByScore = function (pActivePlayerID) {
        return this.getPlayerIDByScoreGivenAGap(pActivePlayerID, 1.0);
    };
    Game.prototype.getPreviousPlayerIDByScore = function (pActivePlayerID) {
        return this.getPlayerIDByScoreGivenAGap(pActivePlayerID, -1.0);
    };
    Game.prototype.getPlayerIDByScoreGivenAGap = function (pActivePlayerID, pGap) {
        var playerIDs = this.playerContexts.map(function (player) { return player.playerID; }); // Extract ordered list of IDs
        var activePlayerIndex = playerIDs.indexOf(pActivePlayerID); // Find position of current player
        if (activePlayerIndex === -1) {
            return -1; // No active player found
        }
        // Calculates the index of the previous player in terms of scoring in a circular manner.
        // Adding "this.activeNbOfPlayers" ensures the position is always positive even if the active player is first (index 0)
        // Use "%" to ensure that the index wraps around to the beginning of the player list when it exceeds the total number of players.
        var previousPlayerIndex = (activePlayerIndex + pGap + this.activeNbOfPlayers) % this.activeNbOfPlayers;
        var previousPlayerID = playerIDs[previousPlayerIndex];
        return previousPlayerID;
    };
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // Drawing management 
    // >  drawGameFrame() 
    // ////////////////////////////////////////////////////////////////////////////////////////////
    Game.prototype.drawGameFrame = function () {
        // Refresh the screen
        p5.background(220);
        // Update and display the game for each player
        var xOffset = 0;
        var yOffset = constants.cGridYOffset;
        var newTotalScores = 0; // compute total score to identify change & need to reorder ranking
        // Process each player turn
        for (var i = 0; i < this.playerContexts.length; i++) {
            var playerContext = this.playerContexts[i];
            newTotalScores += playerContext.playerScore; // calculate total score for limiting the playerContexts need of re-ordering by score
            playerContext.processAttackQueue(); // Process attack queue
            // Update player position
            if (!playerContext.gameOver) {
                playerContext.tetrimino.updatePosition(playerContext.grid, constants.cFrameRate);
            }
            // Calculate Attack column width
            var cAttackColumnWidth = constants.cAttackColumnCellSizeFactor * playerContext.cellSize;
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
                    playerContext.bot.makeMove();
                    // Check if debug mode enabled to manually capture keyboard attack keys
                    if (constants.cDebugBotAttack === true) {
                        handleInput(playerContext);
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
        }
        // if score changes, recalculate players ranking
        if (newTotalScores !== this.totalScore) {
            // Re-order players based on updated score
            // Possible optimization to only execute if score have changed
            this.orderPlayersByScore();
            this.totalScore = newTotalScores;
        }
    };
    return Game;
}());
exports.Game = Game;
