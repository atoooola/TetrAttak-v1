/** MAIN  //////////////////////////////////////////////////////////////////////////////////
 * Main program that contain p5.js instance mode definitions and will be used when seetting up a p5.js instance
 */
// ////////////////////////////////////////////////////////////////////////////////////////////
// MAIN EVENTS PROCESSING
// > export function sketch (pP5: p5):void
// > function drawMenuScreen(): void
// > function drawGameScreen(): void
// ////////////////////////////////////////////////////////////////////////////////////////////
// Import dependencies
import * as constants from '../../shared/constants.js';
import { Game } from '../../core/engine/game.js';
// ///////////////////////////////////////////////////////////////////
// Global variables
// ///////////////////////////////////////////////////////////////////
let gGame = []; // Store all the game
let gActiveScreen = constants.cGameMenuScreen;
// ///////////////////////////////////////////////////////////////////
// Game management
// ///////////////////////////////////////////////////////////////////
/**
 * When using p5.js in instance mode, the sketch function enables to define the
 * standard p5.js function that we want to use (setup(), draw(), mouseClicked(), keyreleased()...
 * pP5 will then be kept to access p5.js methods and attributes in the program
 * @export
 * @param {p5} pP5       // p5 instance handler
 */
export function sketch(pP5) {
    pP5.setup = () => {
        // Setup canvas
        pP5.createCanvas(constants.cWidth, constants.cHeight);
        pP5.frameRate(constants.cFrameRate);
    };
    pP5.draw = () => {
        pP5.push(); // Store default draw context
        if (gActiveScreen == constants.cGameMenuScreen) {
            drawMenuScreen();
        }
        else if (gActiveScreen == constants.cGameBoardScreen) {
            drawGameScreen();
        }
        pP5.pop();
    };
    // ///////////////////////////////////////////////////////////////////
    // Display management
    // ///////////////////////////////////////////////////////////////////
    /**
     * Use to ganerate and manage game menu
     */
    function drawMenuScreen() {
        // Setup context
        pP5.push(); // Store default draw context
        pP5.background(220); // Flush screen
        // Title
        pP5.fill(0)
            .textSize(constants.cTextSize * 1.6) //32
            .textAlign(pP5.CENTER, pP5.CENTER);
        // ASCII art title
        pP5.fill(0)
            .textSize(constants.cTextSize * .8) //16
            .textAlign(pP5.CENTER, pP5.TOP)
            .textFont('Courier New');
        const asciiArt = `
      ______    ___ ______  ____     ____  ______   ____  __  _ 
    |      |  /  _]      ||    \\  /    ||      | /    ||  |/ ]
      |      | /  [_|      ||  D  ) |  o  ||      ||  o  ||  ' / 
      |_|  |_||    _]_|  |_||    /  |     ||_|  |_||     ||    \\ 
        |  |  |   [_  |  |  |    \\ |  _  |  |  |  |  _  ||     |
        |  |  |     | |  |  |  .  \\|  |  |  |  |  |  |  ||  .  |
        |__|  |_____| |__|  |__|\\_||__|__|  |__|  |__|__||__|\\_|'`;
        pP5.text(asciiArt, pP5.width / 2, pP5.height / 8);
        const p5Color = pP5.color(10, 11, 12);
        // Display the options
        // Start one player game option
        if (pP5.frameCount % constants.cFrameRate < constants.cFrameRate * .75) {
            pP5.fill(0)
                .textSize(constants.cTextSize)
                .textAlign(pP5.CENTER, pP5.CENTER);
            pP5.text("Start one player Game", pP5.width / 2, pP5.height / 4 * 3);
        }
        // Start two local players game option
        if (pP5.frameCount % constants.cFrameRate < constants.cFrameRate * .75) {
            pP5.fill(0)
                .textSize(constants.cTextSize)
                .textAlign(pP5.CENTER, pP5.CENTER);
            pP5.text("Start two local players Game", pP5.width / 2, pP5.height / 4 * 3 + constants.cTextSize * 2);
        }
        pP5.pop(); // restore default context
        // Check if an option is clicked
        if (pP5.mouseIsPressed &&
            pP5.mouseX >= pP5.width / 2 - 100 &&
            pP5.mouseX <= pP5.width / 2 + 100 &&
            pP5.mouseY >= (pP5.height / 4 * 3) - constants.cTextSize &&
            pP5.mouseY <= (pP5.height / 4 * 3) + constants.cTextSize * 3) {
            // Create a game & switch to game mode
            const game = new Game(constants.cMaxPlayersNb, constants.cMainGridsToDisplay, pP5);
            gGame.push(game);
            gActiveScreen = constants.cGameBoardScreen;
            // There is always player 1
            game.addPlayer(constants.cQueueIDPlayers[0], constants.cLocalPlayer, constants.cStartLevel, constants.cCellSize, constants.cP1InputSettings, pP5);
            if (pP5.mouseY <= pP5.height / 4 * 3) {
            }
            else {
                // Start a new two local players game
                // Set the number of local players to 2
                game.addPlayer(constants.cQueueIDPlayers[1], constants.cLocalPlayer, constants.cStartLevel, constants.cCellSize, constants.cP2iInputSettings, pP5);
            }
            // Add bot players at the remaining seats
            for (let i = game.playerContexts.length; i < constants.cMaxPlayersNb; i++) {
                let cellSize = constants.cCellSizeSmall;
                let inputSettings = {}; // Initialize with empty object
                // Bot debug mode where we used player 2 keyboards to generate events
                if (constants.cDebugBotAttack == true) {
                    inputSettings = constants.cP2iInputSettings;
                }
                else {
                    // setup all key values to 0
                    for (const key in inputSettings) {
                        inputSettings[key] = 0; // Type assertion to tell TypeScript that 'key' is of type keyof InputSettings
                    }
                }
                // By default bots have small grids except for the 1st bot in two local player mode
                if (i < game.bigGridsToDisplay) {
                    cellSize = constants.cCellSize;
                }
                game.addPlayer(constants.cQueueIDPlayers[game.activeNbOfPlayers], constants.cLocalBotPlayer, constants.cStartLevel, cellSize, inputSettings, pP5);
            }
        }
    }
    /**
     * Draw current frame and capture inputs
     */
    function drawGameScreen() {
        // Draw active game
        gGame[0].drawGameFrame();
        // handle input of every player with keyboard
        for (let i = 0; i < gGame[0].playerContexts.length; i++) {
            if (gGame[0].playerContexts[i].inputSettings !== null) {
                gGame[0].handleInput(gGame[0].playerContexts[i]);
                //handleInput(gGame[0].playerContexts[i]);
            }
        }
    }
    // ///////////////////////////////////////////////////////////////////
    // Input management
    // ///////////////////////////////////////////////////////////////////
    pP5.mouseClicked = () => {
        //function mouseClicked(): void {
        console.log("mouse clicked");
        // Handle mouse clicks based on the current game state
        if (gActiveScreen === constants.cGameMenuScreen) {
            // Check if menu options are clicked
            if (pP5.mouseX >= pP5.width / 2 - 100 && pP5.mouseX <= pP5.width / 2 + 100 &&
                pP5.mouseY >= pP5.height / 2 - constants.cTextSize && pP5.mouseY <= pP5.height / 2 + constants.cTextSize) {
                gActiveScreen = constants.cGameBoardScreen; // Switch to the game state
            }
        }
        else if (gActiveScreen === constants.cGameBoardScreen) {
            // Handle game-specific mouse interactions
            // ...
            // ...
        }
    };
    // Implment KeyReleased callback function
    // KeyReleased() and keyPressed need to be implemented to avoid porblem witk KeyIsDonw()
    // If not implemented, it seems that the key events are not properly consumed and keys stays down even after being released
    pP5.keyReleased = () => {
        //  function keyReleased(): void {
        if (constants.cInputEventsDebug) {
            console.log("KEY_RELEASED:", pP5.keyCode);
        }
    };
    // Implment KeyPressed  callback function
    pP5.keyPressed = () => {
        const activeGame = gGame[0];
        if (constants.cInputEventsDebug) {
            console.log("KEY_PRESSED:", pP5.keyCode);
        }
        // Check if gGame is defined and contains at least one element
        if (typeof gGame !== 'undefined' && gGame.length > 0) {
            for (let i = 0; i < activeGame.playerContexts.length; i++) {
                const playerContext = activeGame.playerContexts[i];
                let targetPlayerID;
                // Handle input of every player with keyboard
                if (playerContext.inputSettings !== null) {
                    if (pP5.keyCode === playerContext.inputSettings.attackOwn) {
                        // send to own
                        playerContext.sendAttack(playerContext.playerID, playerContext.playerID);
                    }
                    else if (pP5.keyCode === playerContext.inputSettings.attackLeft) {
                        // Send to previous player
                        const cNextPlayerID = activeGame.getNextPlayerIDByScore(playerContext.playerID);
                        playerContext.sendAttack(cNextPlayerID, playerContext.playerID);
                    }
                    else if (pP5.keyCode === playerContext.inputSettings.attackRight) {
                        // Send to previous player
                        const cPreviousPlayerID = activeGame.getPreviousPlayerIDByScore(playerContext.playerID);
                        playerContext.sendAttack(cPreviousPlayerID, playerContext.playerID);
                    }
                    else if (pP5.keyCode === playerContext.inputSettings.drop) {
                        // managed drop as keypressed to avoid fast auto-repeat
                        playerContext.tetrimino.drop(playerContext.grid);
                    }
                }
            }
        }
    };
}
;
// ///////////////////////////////////////////////////////////////////
// Testing utilities - for better testability
// ///////////////////////////////////////////////////////////////////
/**
 * Get internal state variables for testing purposes
 * @returns Object containing current internal state
 */
export const getInternalState = () => ({
    gGame,
    gActiveScreen
});
/**
 * Reset internal state variables for testing purposes
 * This allows tests to have proper isolation between test cases
 */
export const resetInternalState = () => {
    gGame = [];
    gActiveScreen = constants.cGameMenuScreen;
};
/////////////////////////////////////////// END OF PROGRAM //////////////////////////////////////////////////////
//# sourceMappingURL=main.js.map