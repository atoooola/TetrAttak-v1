// Import dependencies
import * as constants from './constants.js';
// import * as p5 from 'p5';
import { EventBus } from './eventBus.js';
import { TetriminoQueue } from './tetriminoQueue.js';
import { BonusHandler } from './bonusHandler.js';
import { Grid } from './grid.js';  
import { Tetrimino } from './tetrimino.js';  
import { BotPlayer } from './botPlayer.js';   
import p5 from 'p5';
//import * as p5 from 'p5';


export class Player {
    public  playerID: number;
    public  playerName: string;
    public  playerType: string;
    public  gamelevel: number;
    public  gameOver: boolean;
    private tetriminoQueue: TetriminoQueue;               // Shared pool of tetriminos to play
    private eventBus: EventBus;                           // shared Event queue between players
    private bonusHandler: BonusHandler;
    public  grid: Grid;
    public  tetrimino: Tetrimino;
    public  holdedTetrimino: Tetrimino | null;
    public  bot: BotPlayer;
    private nbTetriminoPlayed: number;
    private nbLinesCleared: number;
    public  playerScore: number;
    public  inputSettings: constants.InputSettings; // Type for pInputSettings is not provided
    public  keyMoveDelay: number;
    public  cellSize: number;
    private _p5: p5;

    private receivedAttackQueue: any[]; // Type for receivedAttackQueue elements is not provided
    private bonusFifoQueue: any[]; // Type for bonusFifoQueue elements is not provided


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
        this.playerID = pPlayerID;
        this.playerName = "pName";
        this.playerType = pPlayerType;      // player type between Bot, Local & network
        // Status
        this.gamelevel = pStartLevel;
        this.gameOver = false;
        // Handlers
        this._p5 = pP5,                     // P5.js handler
        this.tetriminoQueue = pTetriminoQueue;
        this.eventBus = pEventBus;
        this.bonusHandler = new BonusHandler(this.playerID, pP5);
        this.bonusFifoQueue = [];           // Store bonus gathered on the grid in FIFO mode
        this.receivedAttackQueue = [];      // Store attacks received from other players
        this.grid = new Grid(
            constants.cNbRows,
            constants.cNbColumns,
            pCellSize,
            pPlayerID,
            pEventBus,
            this.bonusHandler,
            pP5
        );
        this.tetrimino = new Tetrimino(
            pTetriminoQueue,
            pEventBus,
            pPlayerID,
            this.tetriminoQueue.getNext(this.playerID),
            this.gamelevel,
            constants.cTetriminoDefaultColor,
            this._p5.createVector(Math.floor(this.grid.columnsNb / 2) - 1, 0),
            pP5
        );
        this.holdedTetrimino = null; // nothing in the holdTetrimino position by default
        this.bot = new BotPlayer(this.grid, this.tetrimino); // Store tetris bot context
        // Statistics
        this.nbTetriminoPlayed = 0;
        this.nbLinesCleared = 0;
        this.playerScore = 0;
        // Input settings
        this.inputSettings = pInputSettings;
        this.keyMoveDelay = 8; // #frames count before considering next key input (to control auto-repeat).
        // Display parameters
        this.cellSize = pCellSize;

        //setup event handlers
        this.eventBus.subscribe( constants.cEventLinesCleared, this.eventLinesCleared.bind(this) );
        this.eventBus.subscribe( constants.cEventTetriminoAdded, this.eventTetriminoAdded.bind(this) );
        this.eventBus.subscribe( constants.cEventGameOver, this.eventGameOver.bind(this));
        this.eventBus.subscribe( constants.cEventHoldTetrimino, this.eventHoldTetrimino.bind(this) );
        this.eventBus.subscribe( constants.cEventBonusesWon, this.eventBonusesWon.bind(this) );
        this.eventBus.subscribe( constants.cEventAttackReceived, this.eventAttackReceived.bind(this) );
    }

    // ////////////////////////////////////////////////////////////////////////////////////////////
    // Player Events processing functions
    // > eventLinesCleared(pClearingPlayerID, pNbLinesCleared)
    // > eventTetriminoAdded(pClearingPlayerID)
    // > eventGameOver(pClearingPlayerID)
    // > eventHoldTetrimino(pHoldingPlayerID)
    // > eventBonusesWon(pHoldingPlayerID, pBonusQueue)
    // ////////////////////////////////////////////////////////////////////////////////////////////

    // Event handler for lines cleared
    private eventLinesCleared(pClearingPlayerID: number, pNbLinesCleared: number) {
        if (pClearingPlayerID !== this.playerID && pNbLinesCleared >= 2) {
            // checks if the player who cleared the lines is not the current player
            // if not, raise other players by one line less than the number of lines cleared
            this.grid.raiseGrid(pNbLinesCleared);
        } else if (pClearingPlayerID == this.playerID) {
            // Update player score
            this.updateScoreForLinesCleared(pNbLinesCleared);
        }
    }

    // Event handler for tetrimino added
    private eventTetriminoAdded(pClearingPlayerID: number) {
        if (pClearingPlayerID == this.playerID) {
            // checks if the player who cleared the lines is the current player
            this.playerScore += constants.cPointPerTetrimino * this.gamelevel;
            this.nbTetriminoPlayed++;
            this.bot.onGoingMove = false; // if bot player, start evaluating a new move
        }
    }

    // Event handler for game over
    private eventGameOver(pClearingPlayerID: number) {
        if (pClearingPlayerID == this.playerID) {
            // checks if the player who cleared the lines is the current player
            this.gameOver = true;
        }
    }

    // Event handler for holding tetrimino
    private eventHoldTetrimino(pHoldingPlayerID: number) {
        if (pHoldingPlayerID == this.playerID) {
            // checks if the player who cleared the lines is the current player
        }
    }

    // Event handler for won bonuses
    private eventBonusesWon(pHoldingPlayerID: number, pBonusQueue: any[]) {
        if (pHoldingPlayerID == this.playerID) {
            // checks if the player who won the bonuses is the current player
            const remainingSpace = this.grid.columnsNb - this.bonusFifoQueue.length;
            const bonusesToAdd = pBonusQueue.slice(0, remainingSpace); // Slice the received bonuses to fit the available space

            this.bonusFifoQueue.push(...bonusesToAdd); // Add the received bonuses to the player's bonus queue
        }
    }

    // Event handler for received attacks
    private eventAttackReceived(
        pTargetPlayerID: number,
        pAttackIdQueue: any[],
        pEmittingPlayerID: number
    ) {
        // checks if the player who won the bonuses is the current player
        if (pTargetPlayerID == this.playerID) {
            let attacksToAdd;
            const remainingSpace = this.grid.rowsNb - this.receivedAttackQueue.length; // Calculate remaining slots in the bonusAttack queue

            if (Array.isArray(pAttackIdQueue)) {
                // Slice the received bonuses to fit the available space
                //create attackToAdd[] from taking remainingSpace portion of the pAttackQueue[] list of bonus received
                //and mapping its elements to objects with two attributes: timeToLeave and bonus.
                attacksToAdd = pAttackIdQueue
                    .slice(0, remainingSpace)
                    .map((bonusID) => {
                        return {
                            timeToLeave: constants.cActiveAttacksTimeToLive,
                            bonusID: bonusID,
                            targetPlayerID: pTargetPlayerID,
                            emittingPLayerID: pEmittingPlayerID,
                        };
                    });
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
            this.receivedAttackQueue.push(...attacksToAdd);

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
    // Miscellaneous functions
    // > updateScoreForLinesCleared(pNbLinesCleared)
    // > holdTetrimino()
    // > sendAttack(pTargetPlayerID, pSourcePlayerID)
    // > processAttackQueue()
    // ////////////////////////////////////////////////////////////////////////////////////////////

    // Update the score based on the number of lines that have been cleared
    private updateScoreForLinesCleared(pNbLinesCleared: number) {
        if (pNbLinesCleared > 0) {
            this.playerScore +=
            constants.cPointPerLine * pNbLinesCleared * pNbLinesCleared * this.gamelevel;
            this.nbLinesCleared += pNbLinesCleared;

            const minGamelevel = Math.floor(this.nbLinesCleared / 10);
            if (this.gamelevel < minGamelevel) {
                this.gamelevel = minGamelevel;
            }
        }
    }

    // Hold the current Tetrimino in player "hold" area 
    // if the hold position is empty, the next tetrimino is used 
    // if the hold position is occupied, the tetrimino in the hold position is switch with active tetrimino
    // hold command can only be used once for each tetrimino
    public holdTetrimino() {
        if (this.holdedTetrimino === null) {
            // If there is no held Tetrimino, put a copy of the current Tetrimino in hold
            this.holdedTetrimino = this.tetrimino.clone();
            this.tetrimino.spawnNewTetrimino(
                this.tetriminoQueue.getNext(this.playerID)
            );
        } else {
            // If there is already a held Tetrimino, swap it with the current Tetrimino
            const tempShape = this.tetrimino.shapeObject;
            const tempShapeID = this.tetrimino.shapeID;
            this.tetrimino.shapeID = this.holdedTetrimino.shapeID;
            this.tetrimino.shapeObject = this.holdedTetrimino.shapeObject;
            this.holdedTetrimino.shapeObject = tempShape;
            this.holdedTetrimino.shapeID = tempShapeID;
        }
        // Reset the time counter and prevent holding again until the current Tetrimino is placed
        this.tetrimino.timeCounter = 0;

        // Emit hold event
        this.eventBus.emit(constants.cEventHoldTetrimino, this.playerID);
    }

    // Send an attack to another player
    // sendAttack(pTargetPlayerID: number, pSourcePlayerID: number) {
    //     if (this.receivedAttackQueue.length > 0) {
    //         const attackToSend = this.receivedAttackQueue.shift(); // Retrieve the oldest attack from the queue
    //         this.eventBus.emit(
    //             constants.cEventAttackReceived,
    //             pTargetPlayerID,
    //             attackToSend.bonusID,
    //             pSourcePlayerID
    //         ); // Send the attack to the targeted player
    //     }
    // }

    // Send current active attack to the target player specified and remove it from queue
    // return false is there is no attack to send
    public sendAttack(pTargetPlayerID: number, pSourcePlayerID: number): boolean {

        // check that there is an active bonus in current player queue
        if (this.bonusFifoQueue.length == 0) {
            if (constants.cLogInformation == true) {
                console.log(
                    constants.cLogInformationText +
                    constants.cLogSeparator +
                    constants.cEventAttackReceived +
                    constants.cLogSeparator +
                    this.playerID +
                    constants.cLogSeparator +
                    "Cannot send attack. Queue is empty"
                );
            }
            return false;
        }

        // send active bonus & flush it from queue
        const activeBonus = this.bonusFifoQueue.shift(); // Remove the first bonus from the player's bonus queue
        this.eventBus.emit(
            constants.cEventAttackReceived,
            pTargetPlayerID,
            activeBonus,
            pSourcePlayerID
        );
        return true;
    }

    // reduce the timeToLeave of the first item in receivedAttackQueue[] by 1 frame
    // when timeToLeave of the first item reach 0, remove the first item from the queue and process it
    public processAttackQueue() {
        if (this.receivedAttackQueue.length > 0) {
            const attackBonusToProcess = this.receivedAttackQueue[0];
            attackBonusToProcess.timeToLeave--;

            if (attackBonusToProcess.timeToLeave <= 0) {
                // Remove the first item from the queue
                this.receivedAttackQueue.shift();

                // Process the attack
                if (attackBonusToProcess.bonusID === constants.cBonusAttack) {
                    this.grid.raiseGrid(1); // Raise by one line
                } else if (attackBonusToProcess.bonusID === constants.cBonusSpecialBlocksClear) {
                    this.grid.clearBonuses();
                } else if (attackBonusToProcess.bonusID === constants.cBonusClearLine) {
                    this.grid.removeLine(this.grid.rowsNb - 1);
                } else if (attackBonusToProcess.bonusID === constants.cBonusGravity) {
                } else if (attackBonusToProcess.bonusID === constants.cBonusNuke) {
                    this.grid.removeAllLine();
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
                        this.eventBus.emit(
                            constants.cEventSwapGrid,
                            attackBonusToProcess.targetPlayerID,
                            attackBonusToProcess.emittingPLayerID
                        );
                    }
                } else if (attackBonusToProcess.bonusID === constants.cBonusPlus) {
                    this.eventBus.emit(
                        constants.cEventSendPlusTetrimino,
                        attackBonusToProcess.targetPlayerID,
                        attackBonusToProcess.emittingPLayerID
                    );
                }
            }
        }
    }

    // ////////////////////////////////////////////////////////////////////////////////////////////
    // Player metrics & context display
    // > displayScore(pXOffset, pYOffset, pTextSize)
    // > displayNextTetriminos(pXOffset, pYOffset, pNbTetriminoToDisplay, pTextSize)
    // > displayHoldTetrimino(pXOffset, pYOffset, pTextSize)
    // > displayBonusQueue(pXOffset, pYOffset, pTextSize)
    // ////////////////////////////////////////////////////////////////////////////////////////////

    // Update the score based on the number of lines that have been cleared
    public displayScore(pXOffset: number, pYOffset: number, pTextSize: number) {
        this._p5.push(); // Save current drawing context

        // Display scores
        this._p5.textStyle(this._p5.NORMAL)
            .fill(0)
            .strokeWeight(1);

        // Write Player ID
        this._p5.textAlign(this._p5.LEFT)
            .textStyle(this._p5.BOLD)
            .textSize(pTextSize * 1.8);
        this._p5.text(`${this.playerID}`, pXOffset, pYOffset * 0.95);

        // If local player with attack queue display, shift text from this extra width
        if (
            this.playerType === constants.cLocalPlayer || this.playerType === constants.cLocalBotPlayer
        ) {
            pXOffset = pXOffset + constants.cAttackColumnCellSizeFactor * this.cellSize;
        }

        // Write Lines & Score
        const textRightXOffset = pXOffset + this.grid.columnsNb * this.cellSize;

        this._p5.textSize(pTextSize * 0.7)
            .textStyle(this._p5.NORMAL)
            .textAlign(this._p5.RIGHT);
        this._p5.text( `Pieces ${this.nbTetriminoPlayed}`, textRightXOffset, pYOffset * 0.95 - pTextSize * 0.7 * 2 );
        this._p5.text( `Lines ${this.nbLinesCleared}`, textRightXOffset, pYOffset * 0.95 - pTextSize * 0.7 );
        this._p5.text(`Score ${this.playerScore}`, textRightXOffset, pYOffset * 0.95);

        // Write Level
        const textXOffsetLeft = pXOffset;
        this._p5.textAlign(this._p5.LEFT)
            .textStyle(this._p5.NORMAL)
            .textSize(pTextSize * 1.1)
            .text(`Level ${this.gamelevel}`, textXOffsetLeft, pYOffset * 0.95);

        // write player name
        const textYOffsetLeft = pYOffset * 0.95 - pTextSize * 1.3;
        this._p5.textStyle(this._p5.NORMAL)
            .textSize(pTextSize * 1.3)
            .text(`${this.playerName}`, textXOffsetLeft, textYOffsetLeft);

        this._p5.pop(); // restore context
    }

    /// Display game over
    public displayGameOver(pXOffset: number, pYOffset: number, pTextSize: number) {
        this._p5.push();

        if (this.gameOver == true) {
            this._p5.textStyle(this._p5.BOLD)
                .textSize(pTextSize * 1.3)
                .textAlign(this._p5.LEFT)
                .fill(0)
                .strokeWeight(1);

            // Calculate the center position of the grid for the "GAME OVER" text
            const gridCenterX = pXOffset + (this.grid.columnsNb * this.cellSize) / 2;
            const gridCenterY = pYOffset + (this.grid.rowsNb * this.cellSize) / 2;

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

    /// Display next tetrimino area
    public displayNextTetriminos(
        pXOffset: number,
        pYOffset: number,
        pNbTetriminoToDisplay: number,
        pTextSize: number
    ) {
        this._p5.push(); // Save current drawing context

        // Display Next
        this._p5.textStyle(this._p5.NORMAL)
            .textSize(pTextSize * 0.8)
            .fill(0)
            .strokeWeight(1);

        // Write Lines & Score
        this._p5.textAlign(this._p5.LEFT);
        const textRightXOffset =
            pXOffset + 15 + this.grid.columnsNb * this.cellSize;
        this._p5.text(`NEXT`, textRightXOffset, pYOffset + pTextSize - 5);

        pYOffset += pTextSize + 5;

        // Ranomly generate  next shape
        const nextTetriminos = this.tetriminoQueue.readNext(
            this.playerID,
            pNbTetriminoToDisplay
        );
        let yOffset = pYOffset;

        nextTetriminos.forEach((tetriminoShapeID, index) => {
            const tetrimino = new Tetrimino(
                this.tetriminoQueue,
                this.eventBus,
                this.playerID,
                tetriminoShapeID,
                this.gamelevel,
                constants.cTetriminoDefaultColor,
                this._p5.createVector(Math.floor(this.grid.columnsNb / 2) - 1, 0),
                this._p5
            );
            tetrimino.position.x = 0; //by default, new tetrimino are centered

            const xOffset =
                pXOffset + this.grid.columnsNb * this.cellSize + constants.cNextTetriminoGridXOffset;
            //const yOffset = pYOffset + (index * cNextTetriminoHeight) ;
            // Calculate the y offset based on the number of shape rows
            const tetriminoHeight = tetrimino.shapeObject.shape.length; // Number of rows in tetrimino shape
            tetrimino.display(
                xOffset,
                yOffset,
                this.cellSize * constants.cNextTetriminoZoomFactor,
                this.tetrimino.color
            );

            yOffset += tetriminoHeight * (this.cellSize * (constants.cNextTetriminoZoomFactor + 0.2));
        });

        this._p5.pop(); // restore context
    }

    /// Display tetrimino in the Hold area
    public displayHoldTetrimino(pXOffset: number, pYOffset: number, pTextSize: number): void {
        this._p5.push(); // Save current drawing context

        // Display Hold
        this._p5.textStyle(this._p5.NORMAL)
            .textSize(pTextSize * 0.8)
            .strokeWeight(1)
            .fill(0);

        // calculate X offset to be positioned on the right of the grid as for NextTetriminos
        const xOffset = pXOffset + this.grid.columnsNb * this.cellSize + constants.cNextTetriminoGridXOffset;
        // Calculate Y from the bottom minus the height of a shape plus the text label
        const yOffset = pYOffset + this.grid.rowsNb * this.cellSize - constants.cHoldTetriminoHeight - pTextSize * 0.8;

        // Write Hold
        this._p5.textAlign(this._p5.LEFT);
        this._p5.text(`HOLD`, xOffset, yOffset + 5);

        // Display the held tetrimino
        if (typeof this.holdedTetrimino === 'object' && this.holdedTetrimino !== null) {
            this.holdedTetrimino.position.x = 0; //by default, the hold tetrimino is centered
            this.holdedTetrimino.display(
                xOffset,
                yOffset + pTextSize * 0.8,
                this.cellSize * constants.cNextTetriminoZoomFactor,
                this.holdedTetrimino.color
            );
        }

        this._p5.pop(); // restore context
    }

    /// display below the grid the cNbColumns first bonus from left to right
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
            .text(`BONUS`, pXOffset, pYOffset + (this.grid.rowsNb + 1) * this.cellSize);

        // Draw the bonus bar and active bonuses
        this._p5.stroke(constants.cBonusQueueColor);
        this._p5.strokeWeight(1);

        let bonusIndex = 0;

        for (let i = this.grid.columnsNb - 1; i >= 0; i--) {
            const bonusXOffset = pXOffset + i * this.cellSize;
            const bonusYOffset = pYOffset + this.grid.rowsNb * this.cellSize + 3;

            this._p5.fill(constants.cBonusQueueColor); // Fill the empty cells with white
            this._p5.rect(bonusXOffset, bonusYOffset + pTextSize * 1.2, this.cellSize, this.cellSize);

            // set index to i when smaller than nb of bonus in queue, otherwise null
            // const bonusIndex = i < this.bonusFifoQueue.length ? i : null;
            if (bonusIndex < this.bonusFifoQueue.length) {
                const bonusID = this.bonusFifoQueue[bonusIndex];
                //const bonusColor = bonus !== null ? cBonusTypes[bonus].color : color(0); // retrieve bonus color from cBonusTypes or default to black
                this.grid.bonusHandler.drawBonus(
                    bonusID,
                    bonusXOffset + this.cellSize / 2,
                    bonusYOffset + pTextSize * 1.2 + this.cellSize / 2,
                    this.cellSize * constants.cBonusDrawSizeFactor
                );
            }

            bonusIndex++; // get next available bonus
        }
        // Draw bold square around active bonus
        this._p5.stroke(constants.cColorRed);
        this._p5.strokeWeight(3);
        this._p5.noFill();
        this._p5.rect(
            pXOffset + (this.grid.columnsNb - 1) * this.cellSize,
            pYOffset + this.grid.rowsNb * this.cellSize + pTextSize * 1.2 + 2,
            this.cellSize,
            this.cellSize + 2
        );

        this._p5.pop(); // restore context
    }

    // display on the left of the grid the cNbRows first bonus in the attack queue from bottom to top
    public displayAttackQueue(pXOffset: number, pYOffset: number, pTextSize: number): void {
        this._p5.push(); // Save current drawing context

        // Draw the bonus bar and active bonuses
        this._p5.stroke(constants.cAttackQueueColor);
        this._p5.strokeWeight(1);

        let bonusIndex = 0;

        for (let i = this.grid.rowsNb - 1; i >= 0; i--) {
            const bonusXOffset = pXOffset;
            const bonusYOffset = pYOffset + i * this.cellSize;

            this._p5.fill(constants.cAttackQueueColor); // Fill the empty cells with white
            this._p5.rect(bonusXOffset, bonusYOffset, this.cellSize, this.cellSize);

            // set index to i when smaller than nb of bonus in queue, otherwise null
            // const bonusIndex = i < this.bonusFifoQueue.length ? i : null;
            if (bonusIndex < this.receivedAttackQueue.length) {
                //const bonusID = this.receivedAttackQueue[bonusIndex]?.bonusID;    // using optional chaining operator (?.), If this.receivedAttackQueue[bonusIndex] is undefined or null, the result of the expression will be undefined.
                // retrieve bonusID & timeToLeave
                const attack = this.receivedAttackQueue[bonusIndex];
                const bonusID = attack.bonusID;
                const timeToLeave = Math.floor(attack.timeToLeave / constants.cFrameRate); // Convert time to leave in second with no digit

                this.grid.bonusHandler.drawBonus(
                    bonusID,
                    bonusXOffset + this.cellSize / 2,
                    bonusYOffset + this.cellSize / 2,
                    this.cellSize * constants.cBonusDrawSizeFactor
                );

                // Display timeToLeave on the right of the first bonusID in the queue
                if (i === this.grid.rowsNb - 1) {
                    // make timeToLeave blink every half second using framecount and modulo operator
                    const displayTimeToLeave = this._p5.frameCount % constants.cFrameRate < constants.cFrameRate / 2 ? timeToLeave : '';
                    this._p5.textStyle(this._p5.BOLD)
                        .textSize(pTextSize)
                        .stroke(constants.cAttackQueueColor)
                        .strokeWeight(1)
                        .fill(0)
                        .textAlign(this._p5.CENTER)
                        .text(displayTimeToLeave, bonusXOffset + this.cellSize / 2, bonusYOffset + this.cellSize * 2);
                }
            }
            bonusIndex++; // get next available bonus
        }

        // Draw bold square around active bonus
        this._p5.stroke(constants.cColorRed)
            .strokeWeight(3)
            .noFill()
            .rect(pXOffset, pYOffset + (this.grid.rowsNb - 1) * this.cellSize, this.cellSize, this.cellSize + 2);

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
