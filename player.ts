
import * as constants from './constants';
import { BonusHandler } from './BonusHandler';
import { Grid } from './Grid'; // Replace './Grid' with the actual path to the Grid class file
import { Tetrimino } from './Tetrimino'; // Replace './Tetrimino' with the actual path to the Tetrimino class file


export class Player {
    private playerID: number;
    private playerName: string;
    private playerType: string;
    private gamelevel: number;
    private gameOver: boolean;
    private tetriminoQueue: any; // Type for pTetriminoQueue is not provided
    private eventBus: any; // Type for pEventBus is not provided
    private bonusHandler: BonusHandler;
    private bonusFifoQueue: any[]; // Type for bonusFifoQueue elements is not provided
    private receivedAttackQueue: any[]; // Type for receivedAttackQueue elements is not provided
    private grid: Grid;
    private tetrimino: Tetrimino;
    private holdedTetrimino: Tetrimino | null;
    private bot: BotPlayer;
    private nbTetriminoPlayed: number;
    private nbLinesCleared: number;
    private playerScore: number;
    private inputSettings: any; // Type for pInputSettings is not provided
    private keyMoveDelay: number;
    private cellSize: number;

    constructor(
        pPlayerID: number,
        pPlayerType: string,
        pTetriminoQueue: any,
        pEventBus: any,
        pStartLevel: number,
        pCellSize: number,
        pInputSettings: any
    ) {
        //super();
        this.playerID = pPlayerID;
        this.playerName = "pName";
        this.playerType = pPlayerType; // player type between Bot, Local & network
        // Status
        this.gamelevel = pStartLevel;
        this.gameOver = false;
        // Handlers
        this.tetriminoQueue = pTetriminoQueue;
        this.eventBus = pEventBus;
        this.bonusHandler = new BonusHandler(this.playerID);
        this.bonusFifoQueue = []; // Store bonus gathered on the grid in FIFO mode
        this.receivedAttackQueue = []; // Store attacks received from other players
        this.grid = new Grid(
            cNbRows,
            cNbColumns,
            pCellSize,
            pPlayerID,
            pEventBus,
            this.bonusHandler
        );
        this.tetrimino = new Tetrimino(
            pTetriminoQueue,
            pEventBus,
            pPlayerID,
            this.tetriminoQueue.getNext(this.playerID),
            this.gamelevel,
            cTetriminoDefaultColor,
            createVector(floor(this.grid.columnsNb / 2) - 1, 0)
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
        this.eventBus.subscribe(
            cEventLinesCleared,
            this.eventLinesCleared.bind(this)
        );
        this.eventBus.subscribe(
            cEventTetriminoAdded,
            this.eventTetriminoAdded.bind(this)
        );
        this.eventBus.subscribe(cEventGameOver, this.eventGameOver.bind(this));
        this.eventBus.subscribe(
            cEventHoldTetrimino,
            this.eventHoldTetrimino.bind(this)
        );
        this.eventBus.subscribe(
            cEventBonusesWon,
            this.eventBonusesWon.bind(this)
        );
        this.eventBus.subscribe(
            cEventAttackReceived,
            this.eventAttackReceived.bind(this)
        );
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
    eventLinesCleared(pClearingPlayerID: number, pNbLinesCleared: number) {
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
    eventTetriminoAdded(pClearingPlayerID: number) {
        if (pClearingPlayerID == this.playerID) {
            // checks if the player who cleared the lines is the current player
            this.playerScore += cPointPerTetrimino * this.gamelevel;
            this.nbTetriminoPlayed++;
            this.bot.onGoingMove = false; // if bot player, start evaluating a new move
        }
    }

    // Event handler for game over
    eventGameOver(pClearingPlayerID: number) {
        if (pClearingPlayerID == this.playerID) {
            // checks if the player who cleared the lines is the current player
            this.gameOver = true;
        }
    }

    // Event handler for holding tetrimino
    eventHoldTetrimino(pHoldingPlayerID: number) {
        if (pHoldingPlayerID == this.playerID) {
            // checks if the player who cleared the lines is the current player
        }
    }

    // Event handler for won bonuses
    eventBonusesWon(pHoldingPlayerID: number, pBonusQueue: any[]) {
        if (pHoldingPlayerID == this.playerID) {
            // checks if the player who won the bonuses is the current player
            const remainingSpace = this.grid.columnsNb - this.bonusFifoQueue.length;
            const bonusesToAdd = pBonusQueue.slice(0, remainingSpace); // Slice the received bonuses to fit the available space

            this.bonusFifoQueue.push(...bonusesToAdd); // Add the received bonuses to the player's bonus queue
        }
    }

    // Event handler for received attacks
    eventAttackReceived(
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
                attacksToAdd = pAttackQueue
                    .slice(0, remainingSpace)
                    .map((bonusID) => {
                        return {
                            timeToLeave: cActiveAttacksTimeToLive,
                            bonusID: bonusID,
                            targetPlayerID: pTargetPlayerID,
                            emittingPLayerID: pEmittingPlayerID,
                        };
                    });
            } else {
                // If only a single bonusID have been received, transform it into an array
                attacksToAdd = [
                    {
                        timeToLeave: cActiveAttacksTimeToLive,
                        bonusID: pAttackIdQueue,
                        targetPlayerID: pTargetPlayerID,
                        emittingPLayerID: pEmittingPlayerID,
                    },
                ];
            }

            // Add the new attackBonus in the queue
            this.receivedAttackQueue.push(...attacksToAdd);

            if (
                cLogInformation == true &&
                remainingSpace < pAttackIdQueue.length
            ) {
                console.log(
                    cLogInformationText +
                    cLogSeparator +
                    cEventAttackReceived +
                    cLogSeparator +
                    pHoldingPlayerID +
                    cLogSeparator +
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
    updateScoreForLinesCleared(pNbLinesCleared: number) {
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

    // Hold the current Tetrimino in player "hold" area 
    // if the hold position is empty, the next tetrimino is used 
    // if the hold position is occupied, the tetrimino in the hold position is switch with active tetrimino
    // hold command can only be used once for each tetrimino
    holdTetrimino() {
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
        this.eventBus.emit(cEventHoldTetrimino, this.playerID);
    }

    // Send an attack to another player
    sendAttack(pTargetPlayerID: number, pSourcePlayerID: number) {
        if (this.receivedAttackQueue.length > 0) {
            const attackToSend = this.receivedAttackQueue.shift(); // Retrieve the oldest attack from the queue
            this.eventBus.emit(
                cEventAttackReceived,
                pTargetPlayerID,
                attackToSend.bonusID,
                pSourcePlayerID
            ); // Send the attack to the targeted player
        }
    }

    // Send current active attack to the target player specified and remove it from queue
    // return false is there is no attack to send
    sendAttack(pTargetPlayerID: number, pSourcePlayerID: number): boolean {

        // check that there is an active bonus in current player queue
        if (this.bonusFifoQueue.length == 0) {
            if (cLogInformation == true) {
                console.log(
                    cLogInformationText +
                    cLogSeparator +
                    cEventAttackReceived +
                    cLogSeparator +
                    this.playerID +
                    cLogSeparator +
                    "Cannot send attack. Queue is empty"
                );
            }
            return false;
        }

        // send active bonus & flush it from queue
        const activeBonus = this.bonusFifoQueue.shift(); // Remove the first bonus from the player's bonus queue
        this.eventBus.emit(
            cEventAttackReceived,
            pTargetPlayerID,
            activeBonus,
            pSourcePlayerID
        );
        return true;
    }

    // reduce the timeToLeave of the first item in receivedAttackQueue[] by 1 frame
    // when timeToLeave of the first item reach 0, remove the first item from the queue and process it
    processAttackQueue() {
        if (this.receivedAttackQueue.length > 0) {
            const attackBonusToProcess = this.receivedAttackQueue[0];
            attackBonusToProcess.timeToLeave--;

            if (attackBonusToProcess.timeToLeave <= 0) {
                // Remove the first item from the queue
                this.receivedAttackQueue.shift();

                // Process the attack
                if (attackBonusToProcess.bonusID === cBonusAttack) {
                    this.grid.raiseGrid(1); // Raise by one line
                } else if (attackBonusToProcess.bonusID === cBonusSpecialBlocksClear) {
                    this.grid.clearBonuses();
                } else if (attackBonusToProcess.bonusID === cBonusClearLine) {
                    this.grid.removeLine(this.grid.rowsNb - 1);
                } else if (attackBonusToProcess.bonusID === cBonusGravity) {
                } else if (attackBonusToProcess.bonusID === cBonusNuke) {
                    this.grid.removeAllLine();
                } else if (attackBonusToProcess.bonusID === cBonusSwap) {
                    // Swap the grid of emitting & receiving player
                    // Can only be handle at Game level since we don't have acces to other players grid
                    if (
                        attackBonusToProcess.emittingPLayerID ===
                        attackBonusToProcess.targetPlayerID
                    ) {
                        if (cLogInformation == true) {
                            console.log(
                                cLogInformationText +
                                cLogSeparator +
                                "Player.ProcessAttackQueue" +
                                cLogSeparator +
                                "Void Swap action. Source playerID " +
                                attackBonusToProcess.emittingPLayerID +
                                " is the same as target player"
                            );
                        }
                    } else {
                        this.eventBus.emit(
                            cEventSwapGrid,
                            attackBonusToProcess.targetPlayerID,
                            attackBonusToProcess.emittingPLayerID
                        );
                    }
                } else if (attackBonusToProcess.bonusID === cBonusPlus) {
                    this.eventBus.emit(
                        cEventSendPlusTetrimino,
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
    displayScore(pXOffset: number, pYOffset: number, pTextSize: number) {
        push(); // Save current drawing context

        // Display scores
        textStyle(NORMAL);
        fill(0);
        strokeWeight(1);

        // Write Player ID
        textAlign(LEFT);
        textStyle(BOLD);
        textSize(pTextSize * 1.8);
        text(`${this.playerID}`, pXOffset, pYOffset * 0.95);

        // If local player with attack queue display, shift text from this extra width
        if (
            this.playerType === cLocalPlayer ||
            this.playerType === cLocalBotPlayer
        ) {
            pXOffset = pXOffset + cAttackColumnCellSizeFactor * this.cellSize;
        }

        // Write Lines & Score
        textSize(pTextSize * 0.7);
        textStyle(NORMAL);
        textAlign(RIGHT);
        const textRightXOffset =
            pXOffset + this.grid.columnsNb * this.cellSize;
        text(
            `Pieces ${this.nbTetriminoPlayed}`,
            textRightXOffset,
            pYOffset * 0.95 - pTextSize * 0.7 * 2
        );
        text(
            `Lines ${this.nbLinesCleared}`,
            textRightXOffset,
            pYOffset * 0.95 - pTextSize * 0.7
        );
        text(`Score ${this.playerScore}`, textRightXOffset, pYOffset * 0.95);

        // Write Level
        textAlign(LEFT);
        textStyle(NORMAL);
        textSize(pTextSize * 1.1);
        const textXOffsetLeft = pXOffset;
        text(`Level ${this.gamelevel}`, textXOffsetLeft, pYOffset * 0.95);

        // write player name
        textStyle(NORMAL);
        textSize(pTextSize * 1.3);
        const textYOffsetLeft = pYOffset * 0.95 - pTextSize * 1.3;
        text(`${this.playerName}`, textXOffsetLeft, textYOffsetLeft);
        pop(); // restore context
    }

    /// Display game over
    displayGameOver(pXOffset: number, pYOffset: number, pTextSize: number) {
        push();

        if (this.gameOver == true) {
            textStyle(BOLD);
            textSize(pTextSize * 1.3);
            textAlign(LEFT);
            fill(0);
            strokeWeight(1);

            // Calculate the center position of the grid for the "GAME OVER" text
            const gridCenterX = pXOffset + (this.grid.columnsNb * this.cellSize) / 2;
            const gridCenterY = pYOffset + (this.grid.rowsNb * this.cellSize) / 2;

            // Center the text horizontally
            const gameOverText = "GAME OVER";
            const textWidthGameOver = textWidth(gameOverText);
            const gameOverX = gridCenterX - textWidthGameOver / 2;

            // Create a blinking effect by controlling the text visibility using frameCount
            if (frameCount % cFrameRate < cFrameRate / 2) {
                text(gameOverText, gameOverX, gridCenterY);
            }
        }

        pop();
    }

    /// Display next tetrimino area
    displayNextTetriminos(
        pXOffset: number,
        pYOffset: number,
        pNbTetriminoToDisplay: number,
        pTextSize: number
    ) {
        push(); // Save current drawing context

        // Display Next
        textStyle(NORMAL);
        textSize(pTextSize * 0.8);
        fill(0);
        strokeWeight(1);

        // Write Lines & Score
        textAlign(LEFT);
        const textRightXOffset =
            pXOffset + 15 + this.grid.columnsNb * this.cellSize;
        text(`NEXT`, textRightXOffset, pYOffset + pTextSize - 5);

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
                cTetriminoDefaultColor,
                createVector(floor(this.grid.columnsNb / 2) - 1, 0)
            );
            tetrimino.position.x = 0; //by default, new tetrimino are centered

            const xOffset =
                pXOffset + this.grid.columnsNb * this.cellSize + cNextTetriminoGridXOffset;
            //const yOffset = pYOffset + (index * cNextTetriminoHeight) ;
            // Calculate the y offset based on the number of shape rows
            const tetriminoHeight = tetrimino.shapeObject.shape.length; // Number of rows in tetrimino shape
            tetrimino.display(
                xOffset,
                yOffset,
                this.cellSize * cNextTetriminoZoomFactor,
                this.tetrimino.color
            );

            yOffset += tetriminoHeight * (this.cellSize * (cNextTetriminoZoomFactor + 0.2));
        });

        pop(); // restore context
    }

    /// Display tetrimino in the Hold area
    displayHoldTetrimino(pXOffset: number, pYOffset: number, pTextSize: number): void {
        push(); // Save current drawing context

        // Display Hold
        textStyle(NORMAL);
        textSize(pTextSize * 0.8);
        strokeWeight(1);
        fill(0);

        // calculate X offset to be positioned on the right of the grid as for NextTetriminos
        const xOffset = pXOffset + this.grid.columnsNb * this.cellSize + cNextTetriminoGridXOffset;
        // Calculate Y from the bottom minus the height of a shape plus the text label
        const yOffset = pYOffset + this.grid.rowsNb * this.cellSize - cHoldTetriminoHeight - pTextSize * 0.8;

        // Write Hold
        textAlign(LEFT);
        text(`HOLD`, xOffset, yOffset + 5);

        // Display the held tetrimino
        if (typeof this.holdedTetrimino === 'object' && this.holdedTetrimino !== null) {
            this.holdedTetrimino.position.x = 0; //by default, the hold tetrimino is centered
            this.holdedTetrimino.display(
                xOffset,
                yOffset + pTextSize * 0.8,
                this.cellSize * cNextTetriminoZoomFactor,
                this.holdedTetrimino.color
            );
        }

        pop(); // restore context
    }

    /// display below the grid the cNbColumns first bonus from left to right
    displayBonusQueue(pXOffset: number, pYOffset: number, pTextSize: number): void {
        push(); // Save current drawing context

        // Display BonusQueue description
        fill(0);
        textStyle(BOLD);
        textSize(pTextSize * 0.8);
        stroke(cAttackQueueColor);
        strokeWeight(1);
        fill(0);
        textAlign(LEFT);
        text(`BONUS`, pXOffset, pYOffset + (this.grid.rowsNb + 1) * this.cellSize);

        // Draw the bonus bar and active bonuses
        stroke(cBonusQueueColor);
        strokeWeight(1);

        let bonusIndex = 0;

        for (let i = this.grid.columnsNb - 1; i >= 0; i--) {
            const bonusXOffset = pXOffset + i * this.cellSize;
            const bonusYOffset = pYOffset + this.grid.rowsNb * this.cellSize + 3;

            fill(cBonusQueueColor); // Fill the empty cells with white
            rect(bonusXOffset, bonusYOffset + pTextSize * 1.2, this.cellSize, this.cellSize);

            // set index to i when smaller than nb of bonus in queue, otherwise null
            // const bonusIndex = i < this.bonusFifoQueue.length ? i : null;
            if (bonusIndex < this.bonusFifoQueue.length) {
                const bonusID = this.bonusFifoQueue[bonusIndex];
                //const bonusColor = bonus !== null ? cBonusTypes[bonus].color : color(0); // retrieve bonus color from cBonusTypes or default to black
                this.grid.bonusHandler.drawBonus(
                    bonusID,
                    bonusXOffset + this.cellSize / 2,
                    bonusYOffset + pTextSize * 1.2 + this.cellSize / 2,
                    this.cellSize * cBonusDrawSizeFactor
                );
            }

            bonusIndex++; // get next available bonus
        }
        // Draw bold square around active bonus
        stroke(cColorRed);
        strokeWeight(3);
        noFill();
        rect(
            pXOffset + (this.grid.columnsNb - 1) * this.cellSize,
            pYOffset + this.grid.rowsNb * this.cellSize + pTextSize * 1.2 + 2,
            this.cellSize,
            this.cellSize + 2
        );

        pop(); // restore context
    }

    // display on the left of the grid the cNbRows first bonus in the attack queue from bottom to top
    displayAttackQueue(pXOffset: number, pYOffset: number, pTextSize: number): void {
        push(); // Save current drawing context

        // Draw the bonus bar and active bonuses
        stroke(cAttackQueueColor);
        strokeWeight(1);

        let bonusIndex = 0;

        for (let i = this.grid.rowsNb - 1; i >= 0; i--) {
            const bonusXOffset = pXOffset;
            const bonusYOffset = pYOffset + i * this.cellSize;

            fill(cAttackQueueColor); // Fill the empty cells with white
            rect(bonusXOffset, bonusYOffset, this.cellSize, this.cellSize);

            // set index to i when smaller than nb of bonus in queue, otherwise null
            // const bonusIndex = i < this.bonusFifoQueue.length ? i : null;
            if (bonusIndex < this.receivedAttackQueue.length) {
                //const bonusID = this.receivedAttackQueue[bonusIndex]?.bonusID;    // using optional chaining operator (?.), If this.receivedAttackQueue[bonusIndex] is undefined or null, the result of the expression will be undefined.
                // retrieve bonusID & timeToLeave
                const attack = this.receivedAttackQueue[bonusIndex];
                const bonusID = attack.bonusID;
                const timeToLeave = Math.floor(attack.timeToLeave / cFrameRate); // Convert time to leave in second with no digit

                this.grid.bonusHandler.drawBonus(
                    bonusID,
                    bonusXOffset + this.cellSize / 2,
                    bonusYOffset + this.cellSize / 2,
                    this.cellSize * cBonusDrawSizeFactor
                );

                // Display timeToLeave on the right of the first bonusID in the queue
                if (i === this.grid.rowsNb - 1) {
                    // make timeToLeave blink every half second using framecount and modulo operator
                    const displayTimeToLeave = frameCount % cFrameRate < cFrameRate / 2 ? timeToLeave : '';
                    textStyle(BOLD)
                        .textSize(pTextSize)
                        .stroke(cAttackQueueColor)
                        .strokeWeight(1)
                        .fill(0)
                        .textAlign(CENTER)
                        .text(displayTimeToLeave, bonusXOffset + this.cellSize / 2, bonusYOffset + this.cellSize * 2);
                }
            }
            bonusIndex++; // get next available bonus
        }

        // Draw bold square around active bonus
        stroke(cColorRed)
            .strokeWeight(3)
            .noFill()
            .rect(pXOffset, pYOffset + (this.grid.rowsNb - 1) * this.cellSize, this.cellSize, this.cellSize + 2);

        // Display BonusQueue description
        textStyle(NORMAL)
            .textSize(pTextSize)
            .stroke(cAttackQueueColor)
            .strokeWeight(1)
            .fill(0)
            .textAlign(LEFT)
            .translate(pXOffset, pYOffset)
            .rotate(HALF_PI)
            .text(`ATTACK`, 0, -2);

        pop(); // restore context
    }

}
