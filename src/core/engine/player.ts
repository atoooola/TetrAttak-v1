/** PLAYER class //////////////////////////////////////////////////////////////////////////////////
 * Player of the game. A player has status, statistics, bonus queue, attack queue, shared handler for the tetrimino queue and a grid
 * A player emit and received events to/from other players based on its actions
 * Player class will also managed the rendering of its contextual elements ; statistics, next tetrimino, hold tetrimino, events, bonus and attack queue
 */
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // PLAYER EVENTS PROCESSING
    // > private eventLinesCleared(pClearingPlayerID: number, pNbLinesCleared: number):void
    // > private eventTetriminoAdded(pClearingPlayerID: number):void
    // > private eventGameOver(pClearingPlayerID: number):void
    // > private eventHoldTetrimino(pHoldingPlayerID: number):void
    // > private eventBonusesWon(pHoldingPlayerID: number, pBonusIDQueue: string[]):void
    // > private eventAttackReceived(pTargetPlayerID: number, pAttackIdQueue: string[], pEmittingPlayerID: number)    )
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // PLAYER ACTIONS
    // > private updateScoreForLinesCleared(pNbLinesCleared: number):boolean
    // >> public holdTetrimino():Boolean
    // >> public sendAttack(pTargetPlayerID: number, pSourcePlayerID: number): boolean
    // >> public processAttackQueue():boolean
    // ////////////////////////////////////////////////////////////////////////////////////////////
    // PLAYER METRICS & CONTEXT DISPLAY  
    // >> public displayScore(pXOffset: number, pYOffset: number, pTextSize: number):void
    // >> public displayGameOver(pXOffset: number, pYOffset: number, pTextSize: number):void
    // >> public displayNextTetriminos(pXOffset: number, pYOffset: number, pNbTetriminoToDisplay: number, pTextSize: number):void
    // >> public displayHoldTetrimino(pXOffset: number, pYOffset: number, pTextSize: number): void
    // >> public displayBonusQueue(pXOffset: number, pYOffset: number, pTextSize: number): void
    // >> public displayAttackQueue(pXOffset: number, pYOffset: number, pTextSize: number): void
    // ////////////////////////////////////////////////////////////////////////////////////////////

// Import dependencies
import * as constants from '@shared/constants';
import { EventBus } from './eventBus';
import { TetriminoQueue } from './tetriminoQueue';
import { BonusHandler } from './bonusHandler';
import { Grid } from './grid';  
import { Tetrimino } from './tetrimino';  
import { BotPlayer } from './botPlayer';   
import { TetriminoShapeID } from './tetrimino';  
import p5 from 'p5';

/**
 * Represents an item in the attack queue.
 * @typedef {Object} itemInAttackQueue
 * @property {number} timeToLeave - Enable to manage for how many framerate an item can live in the queue.
 * @property {string} bonusID - The ID for the bonus.
 * @property {number} targetPlayerID - The ID of the targeted player.
 * @property {number} emittingPLayerID - The ID of the emitting player.
 */
export type itemInAttackQueue = {
    timeToLeave: number;       // Enable to manage for how many framerate an item can live in the queue 
    bonusID: string;
    targetPlayerID: number;
    emittingPLayerID: number;
}

/**
 * Player of the game. A player has status, statistics, bonus queue, attack queue, shared handler for the tetrimino queue and a grid
 * A player emit and received events to/from other players based on its actions
 * Player class will also managed the rendering of its contextual elements ; statistics, next tetrimino, hold tetrimino, events, bonus and attack queue
 * @export
 * @class Player
 */
export class Player {
    private _playerID: number;
    private _playerName: string;
    private _playerType: string;
    private _gamelevel: number;
    private _gameOver: boolean;
    private _tetriminoQueue: TetriminoQueue;               // Shared pool of tetriminos to play
    private _eventBus: EventBus;                           // shared Event queue between players
    private _bonusHandler: BonusHandler;
    private _grid: Grid;
    private _tetrimino: Tetrimino;
    private _holdedTetrimino: Tetrimino | null;
    private _bot: BotPlayer;
    private _nbTetriminoPlayed: number;
    private _nbLinesCleared: number;
    private _playerScore: number;
    private _inputSettings: constants.InputSettings; // Type for pInputSettings is not provided
    private _keyMoveDelay: number;
    private _cellSize: number;
    private _p5: p5;

    private _receivedAttackQueue: itemInAttackQueue[]; // Queue of attack received stores Item with attributes such as time to leave and emiting player
    private _bonusFifoQueue: string[];                 // Queue of Bonus won store bonus as a list of BonusID


    /**
     * Creates an instance of Player of the game. 
     * A player has status, statistics, bonus queue, attack queue, shared handler for the tetrimino queue and a grid
     * A player emit and received events to/from other players based on its actions
     * Player class will also managed the rendering of its contextual elements ; statistics, next tetrimino, hold tetrimino, events, bonus and attack queue
     * @param {number} pPlayerID                           ID of the player
     * @param {string} pPlayerType                         Type of player [cLocalPlayer, cLocalBotPlayer, cBotPlayer, cNetworkPlayer]
     * @param {TetriminoQueue} pTetriminoQueue             Handler for the tetrimino queue shared accross players
     * @param {EventBus} pEventBus                         Handler for the event bus shared accross players 
     * @param {number} pStartLevel                         Start level from [1-12]
     * @param {number} pCellSize                           Size of a cell for rendering in pixels [1-n]
     * @param {constants.InputSettings} pInputSettings     Control keys defined for the player 
     * @param {p5} pP5                                     Handler for the P5 instance 
     * @memberof Player
     */
    constructor(
        pPlayerID: number,
        pPlayerType: string,
        pTetriminoQueue: TetriminoQueue,
        pEventBus: EventBus,
        pStartLevel: number,
        pCellSize: number,
        pInputSettings: constants.InputSettings,
        pP5: p5
    ) {
        //super();
        this._playerID = pPlayerID;
        this._playerName = "pName";
        this._playerType = pPlayerType;      // player type between Bot, Local & network
        // Status
        this._gamelevel = pStartLevel;
        this._gameOver = false;
        // Handlers
        this._p5 = pP5,                     // P5.js handler
        this._tetriminoQueue = pTetriminoQueue;
        this._eventBus = pEventBus;
        this._bonusHandler = new BonusHandler(this._playerID, pP5);
        this._bonusFifoQueue = [];           // Store bonus gathered on the grid in FIFO mode
        this._receivedAttackQueue = [];      // Store attacks received from other players
        this._grid = new Grid(
            constants.cNbRows,
            constants.cNbColumns,
            pCellSize,
            pPlayerID,
            pEventBus,
            this._bonusHandler,
            pP5
        );
        this._tetrimino = new Tetrimino(
            pTetriminoQueue,
            pEventBus,
            pPlayerID,
            this._tetriminoQueue.getNext(this._playerID),
            this._gamelevel,
            constants.cTetriminoDefaultColor,
            this._p5.createVector(Math.floor(this._grid.columnsNb / 2) - 1, 0),
            pP5
        );
        this._holdedTetrimino = null; // nothing in the holdTetrimino position by default
        this._bot = new BotPlayer(this._tetrimino); // Store tetris bot context
        // Statistics
        this._nbTetriminoPlayed = 0;
        this._nbLinesCleared = 0;
        this._playerScore = 0;
        // Input settings
        this._inputSettings = pInputSettings;
        this._keyMoveDelay = 8; // #frames count before considering next key input (to control auto-repeat).
        // Display parameters
        this._cellSize = pCellSize;

        //setup event handlers
        this._eventBus.subscribe( constants.cEventLinesCleared, this.eventLinesCleared.bind(this) );
        this._eventBus.subscribe( constants.cEventTetriminoAdded, this.eventTetriminoAdded.bind(this) );
        this._eventBus.subscribe( constants.cEventGameOver, this.eventGameOver.bind(this));
        this._eventBus.subscribe( constants.cEventHoldTetrimino, this.eventHoldTetrimino.bind(this) );
        this._eventBus.subscribe( constants.cEventBonusesWon, this.eventBonusesWon.bind(this) );
        this._eventBus.subscribe( constants.cEventAttackReceived, this.eventAttackReceived.bind(this) );
    }

    // ////////////////////////////////////////////////////////////////////////////////////////////
    // GETTERS & SETTERS FOR PUBLIC EXPOSURE
    // ////////////////////////////////////////////////////////////////////////////////////////////

    public get playerID() { return this._playerID; }
    public get playerType() { return this._playerType; }
    public get gamelevel() { return this._gamelevel; }
    public get gameOver() { return this._gameOver; }
    public get grid() { return this._grid; }
    public get tetrimino() { return this._tetrimino; }
    public get holdedTetrimino() { return this._holdedTetrimino; }
    public get bot() { return this._bot; }
    public get playerScore() { return this._playerScore; }
    public get inputSettings() { return this._inputSettings; }
    public get keyMoveDelay() { return this._keyMoveDelay; }
    public get cellSize() { return this._cellSize; }
    
    public set grid(grid) { this._grid = grid; }
    public set holdedTetrimino(holdedTetrimino) { this._holdedTetrimino = holdedTetrimino; }
    public set keyMoveDelay(keyMoveDelay) { this._keyMoveDelay = keyMoveDelay; }

    // ////////////////////////////////////////////////////////////////////////////////////////////
    // PLAYER EVENTS PROCESSING
    // > private eventLinesCleared(pClearingPlayerID: number, pNbLinesCleared: number):void
    // > private eventTetriminoAdded(pClearingPlayerID: number):void
    // > private eventGameOver(pClearingPlayerID: number):void
    // > private eventHoldTetrimino(pHoldingPlayerID: number):void
    // > private eventBonusesWon(pHoldingPlayerID: number, pBonusIDQueue: string[]):void
    // > private eventAttackReceived(pTargetPlayerID: number, pAttackIdQueue: string[], pEmittingPlayerID: number)    )
    // ////////////////////////////////////////////////////////////////////////////////////////////

    /**
     * Event handler executed after an "eventLinesCleared" is raised 
     * (to deprecate) If the active player is the the one that did the line    
     *                and if more than two lines have been done, 1 to 4 lines will be added in the player's grid  
     * If the active player is the one that did the line, the score is updated based on the #lines cleared
     * @private
     * @param {number} pClearingPlayerID    PlayerID of the player that have cleared the lines
     * @param {number} pNbLinesCleared      #Lines cleared
     * @memberof Player
     */
    private eventLinesCleared(pClearingPlayerID: number, pNbLinesCleared: number):void {
        if (pClearingPlayerID !== this._playerID && pNbLinesCleared >= 2) {
            // checks if the player who cleared the lines is not the current player
            // if not, raise other players by one line less than the number of lines cleared
            this._grid.raiseGrid(pNbLinesCleared);
        } else if (pClearingPlayerID == this._playerID) {
            // Update player score
            this.updateScoreForLinesCleared(pNbLinesCleared);
        }
    }

    /**
     * Event handler executed after an "eventTetriminoAdded" is raised 
     * If the active player is the one that have added the tetrimino, its score & #tetrimino placed are updated.
     * @private
     * @param {number} pClearingPlayerID    PlayerID that have cleared the lines
     * @memberof Player
     */
    private eventTetriminoAdded(pClearingPlayerID: number):void {
        if (pClearingPlayerID == this._playerID) {
            // checks if the player who cleared the lines is the current player
            this._playerScore += constants.cPointPerTetrimino * this._gamelevel;
            this._nbTetriminoPlayed++;
            this._bot.onGoingMove = false; // if bot player, start evaluating a new move
        }
    }

    /**
     * Event handler executed after an "eventGameOver" is raised 
     * If the active player is the one that have added the tetrimino, its gameOver status is true.
     * @private
     * @param {number} pClearingPlayerID   PlayerID that raised the gameOver event
     * @memberof Player
     */
    private eventGameOver(pClearingPlayerID: number):void {
        if (pClearingPlayerID == this._playerID) {
            // checks if the player who cleared the lines is the current player
            this._gameOver = true;
        }
    }

    /**
     * Event handler executed after an "eventHoldTetrimino" is raised 
     * If the active player is the one that have added the tetrimino, <no processing have been implemented yet>>
     * @private
     * @param {number} pHoldingPlayerID     PlayerID that raised the hold event
     * @memberof Player
     */
    private eventHoldTetrimino(pHoldingPlayerID: number):void {
        if (pHoldingPlayerID == this._playerID) {
            // checks if the player who cleared the lines is the current player
        }
    }

    /**
    * Event handler executed after an "eventBonusesWon" is raised 
    * If the active player is the one that have added the tetrimino, the bonuses won are added to its queue until it is full
    * If there is not enough space in the queue the extra bonus will be lost   
    * @private
    * @param {number} pHoldingPlayerID     PLayerID that won the bonues
    * @param {string[]} pBonusIDQueue      List of BonusID that have been won
    * @memberof Player
    */
    private eventBonusesWon(pHoldingPlayerID: number, pBonusIDQueue: string[]):void {
        // checks if the player who won the bonuses is the current player
        if (pHoldingPlayerID == this._playerID) {
            // Handle null or undefined pBonusIDQueue
            if (!pBonusIDQueue || !Array.isArray(pBonusIDQueue)) {
                return;
            }
            
            const remainingSpace:number = this._grid.columnsNb - this._bonusFifoQueue.length;
            // Slice the received bonuses to fit the available space
            const bonusesToAdd:string[] = pBonusIDQueue.slice(0, remainingSpace); 

            this._bonusFifoQueue.push(...bonusesToAdd); // Add the received bonuses to the player's bonus queue
        }
    }

    /**
    * Event handler executed after an "eventAttackReceived" is raised 
    * If the target playerID is the active player, the event is processed and the received attacks added in its queue
    * If there is not enough space, the extra attack will be dropped
    * @private
    * @param {number} pTargetPlayerID       PlayerID that sent the attack/bonuses
    * @param {string[]} pAttackIdQueue      List of attack/bonuses sent
    * @param {number} pEmittingPlayerID     PlayerID that should received the attack/bonuses 
    * @memberof Player
    */
    private eventAttackReceived(
        pTargetPlayerID: number,
        pAttackIdQueue: string[],
        pEmittingPlayerID: number
    ):void {
        // checks if the player who won the bonuses is the current player
        if (pTargetPlayerID == this._playerID) {
            // Handle null or undefined pAttackIdQueue
            if (!pAttackIdQueue) {
                return;
            }
            
            let attacksToAdd:itemInAttackQueue[]=[];
            const remainingSpace = this._grid.rowsNb - this._receivedAttackQueue.length; // Calculate remaining slots in the bonusAttack queue

            if (Array.isArray(pAttackIdQueue)) {
                //Slice the received bonuses to fit the available space
                //create attackToAdd[] from taking remainingSpace portion of the pAttackQueue[] list of bonus received
                //and mapping its elements to objects with two attributes: timeToLeave and bonus.
                attacksToAdd = pAttackIdQueue
                    .slice(0, remainingSpace)
                    .map((bonusID) => ({
                        timeToLeave: constants.cActiveAttacksTimeToLive,
                        bonusID: bonusID,
                        targetPlayerID: pTargetPlayerID,
                        emittingPLayerID: pEmittingPlayerID,
                    }));
            } else {
                // If only a single bonusID have been received, transform it into an array
                attacksToAdd = [
                    {
                        timeToLeave: constants.cActiveAttacksTimeToLive,
                        bonusID: pAttackIdQueue,
                        targetPlayerID: pTargetPlayerID,
                        emittingPLayerID: pEmittingPlayerID,
                    },
                ];
            }

            // Add the new attackBonus in the queue
            this._receivedAttackQueue.push(...attacksToAdd);

            if (
                constants.cLogInformation == true &&
                remainingSpace < pAttackIdQueue.length
            ) {
                console.log(
                    constants.cLogInformationText +
                    constants.cLogSeparator +
                    constants.cEventAttackReceived +
                    constants.cLogSeparator +
                    pTargetPlayerID +
                    constants.cLogSeparator +
                    "Attack dropped. Queue already full"
                );
            }
        }
    }

    // ////////////////////////////////////////////////////////////////////////////////////////////
    // PLAYER ACTIONS
    // > private updateScoreForLinesCleared(pNbLinesCleared: number):boolean
    // >> public holdTetrimino():Boolean
    // >> public sendAttack(pTargetPlayerID: number, pSourcePlayerID: number): boolean
    // >> public processAttackQueue():boolean
    // ////////////////////////////////////////////////////////////////////////////////////////////

    /**
     * Update the score & total lines cleared based on the number of lines that have just been cleared
     * return true if the score have been updated (at least one line cleared)
     * @private
     * @param {number} pNbLinesCleared      #Nb lines just cleared
     * @return {*}  {boolean}               True if the score change
     * @memberof Player
     */
    private updateScoreForLinesCleared(pNbLinesCleared: number):boolean {
        if (pNbLinesCleared > 0) {
            this._playerScore +=
            constants.cPointPerLine * pNbLinesCleared * pNbLinesCleared * this._gamelevel;
            this._nbLinesCleared += pNbLinesCleared;

            const minGamelevel = Math.floor(this._nbLinesCleared / 10);
            if (this._gamelevel < minGamelevel) {
                this._gamelevel = minGamelevel;
            }
            return true;
        }
        return false;
    }

    // 
    /**
     * Hold the current Tetrimino in player "hold" area 
     * if the hold position is empty, the next tetrimino is used 
     * if the hold position is occupied, the tetrimino in the hold position is switch with active tetrimino
     * hold command can only be used once for each tetrimino
     * return false if the action cannot be performed (holded Tetrimino cannot be released into the grid or borders or bottom)
     * @return {*}  {Boolean}
     * @memberof Player
     */
    public holdTetrimino():Boolean {
        let holdSuccess:Boolean = false;

        if (this._holdedTetrimino === null) {
            // If there is no held Tetrimino, put a copy of the current Tetrimino in hold
            this._holdedTetrimino = this._tetrimino.clone();
            this._holdedTetrimino.position.x = 0;   // No more position into the grid
            this._holdedTetrimino.position.y = 0;
            this._tetrimino.spawnNewTetrimino(
                this._tetriminoQueue.getNext(this._playerID)
            );
            holdSuccess = true;
        } else {
            // If there is already a held Tetrimino, swap it with the current Tetrimino
            // check if the holden Tetrimino can be released at current position
            if ( this.grid.isValidPosition(this._holdedTetrimino.shapeObject, this._tetrimino.position)) {
                // if the Holded Tetrimino can be relased here
                const tempShape = this._tetrimino.shapeObject;
                const tempShapeID = this._tetrimino.shapeID;
                this._tetrimino.shapeID = this._holdedTetrimino.shapeID;
                this._tetrimino.shapeObject = this._holdedTetrimino.shapeObject;
                this._holdedTetrimino.shapeObject = tempShape;
                this._holdedTetrimino.shapeID = tempShapeID;
                holdSuccess = true;                
            } else {
               console.log("Tetrimino.ts, holdTetrimino(), playerID "+ this.playerID + " Invalid release position. Cannot swap Tetriminos !");
            }
        }
        // Reset the time counter and prevent holding again until the current Tetrimino is placed
        // this._tetrimino.timeCounter = 0;

        // Emit hold event
        this._eventBus.emit(constants.cEventHoldTetrimino, this._playerID);

        return holdSuccess;
    }

    /**
     * Send current active attack to the target player specified and remove it from queue
     * return false is there is no attack to send
     * @param {number} pTargetPlayerID   PlayerID that will received the attack
     * @param {number} pSourcePlayerID   PlayerID that is sending the attack
     * @return {*}  {boolean}            true if an attack was sent and false if nothing to send because of empty queue
     * @memberof Player
     */
    public sendAttack(pTargetPlayerID: number, pSourcePlayerID: number): boolean {

        // check that there is an active bonus in current player queue
        if (this._bonusFifoQueue.length == 0) {
            if (constants.cLogInformation == true) {
                console.log(
                    constants.cLogInformationText +
                    constants.cLogSeparator +
                    constants.cEventAttackReceived +
                    constants.cLogSeparator +
                    this._playerID +
                    constants.cLogSeparator +
                    "Cannot send attack. Queue is empty"
                );
            }
            return false;
        }

        // send active bonus & flush it from queue
        const activeBonus = this._bonusFifoQueue.shift(); // Remove the first bonus from the player's bonus queue
        this._eventBus.emit(
            constants.cEventAttackReceived,
            pTargetPlayerID,
            activeBonus,
            pSourcePlayerID
        );
        return true;
    }

    /**
     * reduce the timeToLeave of the first item in receivedAttackQueue[] by 1 frame
     * when timeToLeave of the first item reach 0, remove the first item from the queue and process it
     * @return {*}  {boolean}    true if something have been processed
     * @memberof Player
     */
    public processAttackQueue():boolean {
        let somethingToProcess:boolean = false;

        if (this._receivedAttackQueue.length > 0) {
            const attackBonusToProcess = this._receivedAttackQueue[0];
            attackBonusToProcess.timeToLeave--;

            if (attackBonusToProcess.timeToLeave <= 0) {
                // Remove the first item from the queue
                this._receivedAttackQueue.shift();
                somethingToProcess = true;

                // Process the attack
                if (attackBonusToProcess.bonusID === constants.cBonusAttack) {
                    this._grid.raiseGrid(1); // Raise by one line
                } else if (attackBonusToProcess.bonusID === constants.cBonusSpecialBlocksClear) {
                    this._grid.clearBonuses();
                } else if (attackBonusToProcess.bonusID === constants.cBonusClearLine) {
                    this._grid.removeLine(this._grid.rowsNb - 1);
                } else if (attackBonusToProcess.bonusID === constants.cBonusGravity) {
                } else if (attackBonusToProcess.bonusID === constants.cBonusNuke) {
                    this._grid.removeAllLine();
                } else if (attackBonusToProcess.bonusID === constants.cBonusSwap) {
                    // Swap the grid of emitting & receiving player
                    // Can only be handle at Game level since we don't have acces to other players grid
                    if (
                        attackBonusToProcess.emittingPLayerID ===
                        attackBonusToProcess.targetPlayerID
                    ) {
                        if (constants.cLogInformation == true) {
                            console.log(
                                constants.cLogInformationText +
                                constants.cLogSeparator +
                                "Player.ProcessAttackQueue" +
                                constants.cLogSeparator +
                                "Void Swap action. Source playerID " +
                                attackBonusToProcess.emittingPLayerID +
                                " is the same as target player"
                            );
                        }
                    } else {
                        this._eventBus.emit(
                            constants.cEventSwapGrid,
                            attackBonusToProcess.targetPlayerID,
                            attackBonusToProcess.emittingPLayerID
                        );
                    }
                } else if (attackBonusToProcess.bonusID === constants.cBonusPlus) {
                    this._eventBus.emit(
                        constants.cEventSendPlusTetrimino,
                        attackBonusToProcess.targetPlayerID,
                        attackBonusToProcess.emittingPLayerID
                    );
                }
            }
        }

        return somethingToProcess;
    }

    // ////////////////////////////////////////////////////////////////////////////////////////////
    // PLAYER METRICS & CONTEXT DISPLAY  
    // >> public displayScore(pXOffset: number, pYOffset: number, pTextSize: number):void
    // >> public displayGameOver(pXOffset: number, pYOffset: number, pTextSize: number):void
    // >> public displayNextTetriminos(pXOffset: number, pYOffset: number, pNbTetriminoToDisplay: number, pTextSize: number):void
    // >> public displayHoldTetrimino(pXOffset: number, pYOffset: number, pTextSize: number): void
    // >> public displayBonusQueue(pXOffset: number, pYOffset: number, pTextSize: number): void
    // >> public displayAttackQueue(pXOffset: number, pYOffset: number, pTextSize: number): void
    // ////////////////////////////////////////////////////////////////////////////////////////////

    /**
     * Display player score statistics  
     *
     * @param {number} pXOffset     x offset define where the player area start in the active window 
     * @param {number} pYOffset     y offset define where the player area start in the active window
     * @param {number} pTextSize    base size of text that will be used to define real size applying relative % factor
     * @memberof Player
     */
    public displayScore(pXOffset: number, pYOffset: number, pTextSize: number):void {
        this._p5.push(); // Save current drawing context

        // Display scores
        this._p5.textStyle(this._p5.NORMAL)
            .fill(0)
            .strokeWeight(1);

        // Write Player ID
        this._p5.textAlign(this._p5.LEFT)
            .textStyle(this._p5.BOLD)
            .textSize(pTextSize * 1.8);
        this._p5.text(`${this._playerID}`, pXOffset, pYOffset * 0.95);

        // If local player with attack queue display, shift text from this extra width
        if (
            this._playerType === constants.cLocalPlayer || this._playerType === constants.cLocalBotPlayer
        ) {
            pXOffset = pXOffset + constants.cAttackColumnCellSizeFactor * this._cellSize;
        }

        // Write Lines & Score
        const textRightXOffset = pXOffset + this._grid.columnsNb * this._cellSize;

        this._p5.textSize(pTextSize * 0.7)
            .textStyle(this._p5.NORMAL)
            .textAlign(this._p5.RIGHT);
        this._p5.text( `Pieces ${this._nbTetriminoPlayed}`, textRightXOffset, pYOffset * 0.95 - pTextSize * 0.7 * 2 );
        this._p5.text( `Lines ${this._nbLinesCleared}`, textRightXOffset, pYOffset * 0.95 - pTextSize * 0.7 );
        this._p5.text(`Score ${this._playerScore}`, textRightXOffset, pYOffset * 0.95);

        // Write Level
        const textXOffsetLeft = pXOffset;
        this._p5.textAlign(this._p5.LEFT)
            .textStyle(this._p5.NORMAL)
            .textSize(pTextSize * 1.1)
            .text(`Level ${this._gamelevel}`, textXOffsetLeft, pYOffset * 0.95);

        // write player name
        const textYOffsetLeft = pYOffset * 0.95 - pTextSize * 1.3;
        this._p5.textStyle(this._p5.NORMAL)
            .textSize(pTextSize * 1.3)
            .text(`${this._playerName}`, textXOffsetLeft, textYOffsetLeft);

        this._p5.pop(); // restore context
    }

    /**
     * Display a blinking "GAME OVER" message in the middle of player grid   
     * @param {number} pXOffset     x offset define where the player area start in the active window 
     * @param {number} pYOffset     y offset define where the player area start in the active window
     * @param {number} pTextSize    base size of text that will be used to define real size applying relative % factor
     * @memberof Player
     */
    public displayGameOver(pXOffset: number, pYOffset: number, pTextSize: number):void {
        this._p5.push();

        if (this._gameOver == true) {
            this._p5.textStyle(this._p5.BOLD)
                .textSize(pTextSize * 1.3)
                .textAlign(this._p5.LEFT)
                .fill(0)
                .strokeWeight(1);

            // Calculate the center position of the grid for the "GAME OVER" text
            const gridCenterX = pXOffset + (this._grid.columnsNb * this._cellSize) / 2;
            const gridCenterY = pYOffset + (this._grid.rowsNb * this._cellSize) / 2;

            // Center the text horizontally
            const gameOverText = "GAME OVER";
            const textWidthGameOver = this._p5.textWidth(gameOverText);
            const gameOverX = gridCenterX - textWidthGameOver / 2;

            // Create a blinking effect by controlling the text visibility using frameCount
            if (this._p5.frameCount % constants.cFrameRate < constants.cFrameRate / 2) {
                this._p5.text(gameOverText, gameOverX, gridCenterY);
            }
        }

        this._p5.pop();
    }

    /**
     * Display NEXT tetrimino area at the top right
     * @param {number} pXOffset     x offset define where the player area start in the active window 
     * @param {number} pYOffset     y offset define where the player area start in the active window
     * @param {number} pNbTetriminoToDisplay #of next Tetriminos to display
     * @param {number} pTextSize    base size of text that will be used to define real size applying relative % factor
     * @memberof Player
     */
    public displayNextTetriminos(
        pXOffset: number,
        pYOffset: number,
        pNbTetriminoToDisplay: number,
        pTextSize: number
    ):void {
        this._p5.push(); // Save current drawing context

        // Display Next
        this._p5.textStyle(this._p5.NORMAL)
            .textSize(pTextSize * 0.8)
            .fill(0)
            .strokeWeight(1);

        // Write Lines & Score
        this._p5.textAlign(this._p5.LEFT);
        const textRightXOffset =
            pXOffset + 15 + this._grid.columnsNb * this._cellSize;
        this._p5.text(`NEXT`, textRightXOffset, pYOffset + pTextSize - 5);

        pYOffset += pTextSize + 5;

        // Ranomly generate  next shape
        const nextTetriminos:TetriminoShapeID[] = this._tetriminoQueue.readNext(
            this._playerID,
            pNbTetriminoToDisplay
        );
        let yOffset = pYOffset;

        nextTetriminos.forEach((tetriminoShapeID, index) => {
            const tetrimino = new Tetrimino(
                this._tetriminoQueue,
                this._eventBus,
                this._playerID,
                tetriminoShapeID,
                this._gamelevel,
                constants.cTetriminoDefaultColor,
                this._p5.createVector(Math.floor(this._grid.columnsNb / 2) - 1, 0),
                this._p5
            );
            tetrimino.position.x = 0; //by default, new tetrimino are centered => flush value to zero 

            const xOffset =
                pXOffset + this._grid.columnsNb * this._cellSize + constants.cNextTetriminoGridXOffset;
            // const yOffset = pYOffset + (index * cNextTetriminoHeight) ;
            // Calculate the y offset based on the number of shape rows
            const tetriminoHeight = tetrimino.shapeObject.shape.length; // Number of rows in tetrimino shape
            tetrimino.display(
                xOffset,
                yOffset,
                this._cellSize * constants.cNextTetriminoZoomFactor,
                this._tetrimino.color
            );

            yOffset += tetriminoHeight * (this._cellSize * (constants.cNextTetriminoZoomFactor + 0.2));
        });

        this._p5.pop(); // restore context
    }

    /**
     * Display the HOLD tetrimino area at the bottom right of the grid
     * @param {number} pXOffset     x offset define where the player area start in the active window 
     * @param {number} pYOffset     y offset define where the player area start in the active window
     * @param {number} pNbTetriminoToDisplay #of next Tetriminos to display
     * @param {number} pTextSize    base size of text that will be used to define real size applying relative % factor
     * @memberof Player
     */
    public displayHoldTetrimino(pXOffset: number, pYOffset: number, pTextSize: number): void {
        this._p5.push(); // Save current drawing context

        // Display Hold
        this._p5.textStyle(this._p5.NORMAL)
            .textSize(pTextSize * 0.8)
            .strokeWeight(1)
            .fill(0);

        // calculate X offset to be positioned on the right of the grid as for NextTetriminos
        const xOffset = pXOffset + this._grid.columnsNb * this._cellSize + constants.cNextTetriminoGridXOffset;
        // Calculate Y from the bottom minus the height of a shape plus the text label
        const yOffset = pYOffset + this._grid.rowsNb * this._cellSize - constants.cHoldTetriminoHeight - pTextSize * 0.8;

        // Write Hold
        this._p5.textAlign(this._p5.LEFT);
        this._p5.text(`HOLD`, xOffset, yOffset + 5 );

        // Display the held tetrimino
        if (typeof this._holdedTetrimino === 'object' && this._holdedTetrimino !== null) {
            //this._holdedTetrimino.position.x = 0; //by default, the hold tetrimino is centered
            //this._holdedTetrimino.position.y = 0; //by default, the hold tetrimino is centered
            this._holdedTetrimino.display(
                xOffset,
                yOffset + pTextSize * 0.8,
                this._cellSize * constants.cNextTetriminoZoomFactor,
                this._holdedTetrimino.color
            );
        }

        this._p5.pop(); // restore context
    }

    /**
     * display the BONUS QUEUE area bellow the grid. Bonus are displayed from right to left 
     * @param {number} pXOffset     x offset define where the player area start in the active window 
     * @param {number} pYOffset     y offset define where the player area start in the active window
     * @param {number} pNbTetriminoToDisplay #of next Tetriminos to display
     * @param {number} pTextSize    base size of text that will be used to define real size applying relative % factor
     * @memberof Player
     */
    public displayBonusQueue(pXOffset: number, pYOffset: number, pTextSize: number): void {
        this._p5.push(); // Save current drawing context

        // Display BonusQueue description
        this._p5.fill(0)
            .textStyle(this._p5.BOLD)
            .textSize(pTextSize * 0.8)
            .stroke(constants.cAttackQueueColor)
            .strokeWeight(1)
            .fill(0)
            .textAlign(this._p5.LEFT)
            .text(`BONUS`, pXOffset, pYOffset + (this._grid.rowsNb + 1) * this._cellSize);

        // Draw the bonus bar and active bonuses
        this._p5.stroke(constants.cBonusQueueColor);
        this._p5.strokeWeight(1);

        let bonusIndex = 0;

        for (let i = this._grid.columnsNb - 1; i >= 0; i--) {
            const bonusXOffset = pXOffset + i * this._cellSize;
            const bonusYOffset = pYOffset + this._grid.rowsNb * this._cellSize + 3;

            this._p5.fill(constants.cBonusQueueColor); // Fill the empty cells with white
            this._p5.rect(bonusXOffset, bonusYOffset + pTextSize * 1.2, this._cellSize, this._cellSize);

            // set index to i when smaller than nb of bonus in queue, otherwise null
            // const bonusIndex = i < this._bonusFifoQueue.length ? i : null;
            if (bonusIndex < this._bonusFifoQueue.length) {
                const bonusID = this._bonusFifoQueue[bonusIndex];
                //const bonusColor = bonus !== null ? cBonusTypes[bonus].color : color(0); // retrieve bonus color from cBonusTypes or default to black
                this._grid.bonusHandler.drawBonus(
                    bonusID,
                    bonusXOffset + this._cellSize / 2,
                    bonusYOffset + pTextSize * 1.2 + this._cellSize / 2,
                    this._cellSize * constants.cBonusDrawSizeFactor
                );
            }

            bonusIndex++; // get next available bonus
        }
        // Draw bold square around active bonus
        this._p5.stroke(constants.cColorRed);
        this._p5.strokeWeight(3);
        this._p5.noFill();
        this._p5.rect(
            pXOffset + (this._grid.columnsNb - 1) * this._cellSize,
            pYOffset + this._grid.rowsNb * this._cellSize + pTextSize * 1.2 + 2,
            this._cellSize,
            this._cellSize + 2
        );

        this._p5.pop(); // restore context
    }

    /**
     * display the ATTACK QUEUE area at the left of the grid. The bonus are displayed from bottom to top  
     * @param {number} pXOffset     x offset define where the player area start in the active window 
     * @param {number} pYOffset     y offset define where the player area start in the active window
     * @param {number} pNbTetriminoToDisplay #of next Tetriminos to display
     * @param {number} pTextSize    base size of text that will be used to define real size applying relative % factor
     * @memberof Player
     */
    public displayAttackQueue(pXOffset: number, pYOffset: number, pTextSize: number): void {
        this._p5.push(); // Save current drawing context

        // Draw the bonus bar and active bonuses
        this._p5.stroke(constants.cAttackQueueColor);
        this._p5.strokeWeight(1);

        let bonusIndex = 0;

        for (let i = this._grid.rowsNb - 1; i >= 0; i--) {
            const bonusXOffset = pXOffset;
            const bonusYOffset = pYOffset + i * this._cellSize;

            this._p5.fill(constants.cAttackQueueColor); // Fill the empty cells with white
            this._p5.rect(bonusXOffset, bonusYOffset, this._cellSize, this._cellSize);

            // set index to i when smaller than nb of bonus in queue, otherwise null
            // const bonusIndex = i < this._bonusFifoQueue.length ? i : null;
            if (bonusIndex < this._receivedAttackQueue.length) {
                //const bonusID = this._receivedAttackQueue[bonusIndex]?.bonusID;    // using optional chaining operator (?.), If this._receivedAttackQueue[bonusIndex] is undefined or null, the result of the expression will be undefined.
                // retrieve bonusID & timeToLeave
                const attack = this._receivedAttackQueue[bonusIndex];
                const bonusID = attack.bonusID;
                const timeToLeave = Math.floor(attack.timeToLeave / constants.cFrameRate); // Convert time to leave in second with no digit

                this._grid.bonusHandler.drawBonus(
                    bonusID,
                    bonusXOffset + this._cellSize / 2,
                    bonusYOffset + this._cellSize / 2,
                    this._cellSize * constants.cBonusDrawSizeFactor
                );

                // Display timeToLeave on the right of the first bonusID in the queue
                if (i === this._grid.rowsNb - 1) {
                    // make timeToLeave blink every half second using framecount and modulo operator
                    const displayTimeToLeave = this._p5.frameCount % constants.cFrameRate < constants.cFrameRate / 2 ? timeToLeave : '';
                    this._p5.textStyle(this._p5.BOLD)
                        .textSize(pTextSize)
                        .stroke(constants.cAttackQueueColor)
                        .strokeWeight(1)
                        .fill(0)
                        .textAlign(this._p5.CENTER)
                        .text(displayTimeToLeave, bonusXOffset + this._cellSize / 2, bonusYOffset + this._cellSize * 2);
                }
            }
            bonusIndex++; // get next available bonus
        }

        // Draw bold square around active bonus
        this._p5.stroke(constants.cColorRed)
            .strokeWeight(3)
            .noFill()
            .rect(pXOffset, pYOffset + (this._grid.rowsNb - 1) * this._cellSize, this._cellSize, this._cellSize + 2);

        // Display BonusQueue description
        this._p5.textStyle(this._p5.NORMAL)
            .textSize(pTextSize)
            .stroke(constants.cAttackQueueColor)
            .strokeWeight(1)
            .fill(0)
            .textAlign(this._p5.LEFT)
            .translate(pXOffset, pYOffset)
            .rotate(this._p5.HALF_PI)
            .text(`ATTACK`, 0, -2);

        this._p5.pop(); // restore context
    }
}

////////////////////////////////////////////////// END OF FILE ////////////////////////////////////////////////