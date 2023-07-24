"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sketch = void 0;
// Import dependencies
var constants = require("./constants.js");
var game_js_1 = require("./game.js");
// ///////////////////////////////////////////////////////////////////
// Global variables
// ///////////////////////////////////////////////////////////////////
var gGame = []; // Store all the game
var gActiveScreen = constants.cGameMenuScreen;
// ///////////////////////////////////////////////////////////////////
// Game management
// ///////////////////////////////////////////////////////////////////
// use p5 in instance mode
// Define "sketch" as a constant function with p as argument of p5 class.
// p will then  gives you access to all the p5.js functionality.
function sketch(pP5) {
    pP5.setup = function () {
        // Setup canvas
        pP5.createCanvas(constants.cWidth, constants.cHeight);
        pP5.frameRate(constants.cFrameRate);
    };
    pP5.draw = function () {
        pP5.push(); // Store default draw context
        if (gActiveScreen == constants.cGameMenuScreen) {
            drawMenuScreen(pP5);
        }
        else if (gActiveScreen == constants.cGameBoardScreen) {
            drawGameScreen(pP5);
        }
        pP5.pop();
    };
    // ///////////////////////////////////////////////////////////////////
    // Display management
    // ///////////////////////////////////////////////////////////////////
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
        var asciiArt = "\n    ______    ___ ______  ____     ____  ______   ____  __  _ \n   |      |  /  _]      ||    \\  /    ||      | /    ||  |/ ]\n    |      | /  [_|      ||  D  ) |  o  ||      ||  o  ||  ' / \n    |_|  |_||    _]_|  |_||    /  |     ||_|  |_||     ||    \\ \n      |  |  |   [_  |  |  |    \\ |  _  |  |  |  |  _  ||     |\n      |  |  |     | |  |  |  .  \\|  |  |  |  |  |  |  ||  .  |\n      |__|  |_____| |__|  |__|\\_||__|__|  |__|  |__|__||__|\\_|'";
        pP5.text(asciiArt, pP5.width / 2, pP5.height / 8);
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
        // Check if any option is clicked
        if (pP5.mouseIsPressed &&
            pP5.mouseX >= pP5.width / 2 - 100 &&
            pP5.mouseX <= pP5.width / 2 + 100 &&
            pP5.mouseY >= (pP5.height / 4 * 3) - constants.cTextSize &&
            pP5.mouseY <= (pP5.height / 4 * 3) + constants.cTextSize * 3) {
            // Create a game & switch to game mode
            var game = new game_js_1.Game(constants.cMaxPlayersNb, constants.cMainGridsToDisplay);
            gGame.push(game);
            gActiveScreen = constants.cGameBoardScreen;
            // There is always player 1
            game.addPlayer(constants.cQueueIDPlayers[0], constants.cLocalPlayer, constants.cStartLevel, constants.cCellSize, constants.cP1InputSettings);
            if (pP5.mouseY <= pP5.height / 4 * 3) {
            }
            else {
                // Start a new two local players game
                // Set the number of local players to 2
                game.addPlayer(constants.cQueueIDPlayers[1], constants.cLocalPlayer, constants.cStartLevel, constants.cCellSize, constants.cP2iInputSettings);
            }
            // Add bot players at the remaining seats
            for (var i = game.playerContexts.length; i < constants.cMaxPlayersNb; i++) {
                var cellSize = constants.cCellSizeSmall;
                var inputSettings = null; // by default no keys for bots
                // Bot debug mode where we used player 2 keyboards to generate events
                if (constants.cDebugBotAttack == true) {
                    inputSettings = constants.cP2iInputSettings;
                }
                // By default bots have small grids except for the 1st bot in two local player mode
                if (i < game.bigGridsToDisplay) {
                    cellSize = constants.cCellSize;
                }
                game.addPlayer(constants.cQueueIDPlayers[game.activeNbOfPlayers], constants.cLocalBotPlayer, constants.cStartLevel, cellSize, inputSettings);
            }
        }
    }
    // Draw current frame and capture inputs
    function drawGameScreen() {
        // Draw active game
        gGame[0].drawGameFrame();
        // handle input of every player with keyboard
        for (var i = 0; i < gGame[0].playerContexts.length; i++) {
            if (gGame[0].playerContexts[i].inputSettings !== null) {
                //gGame[0].playerContexts[i].handleInput(gGame[0].playerContexts[i]);
                handleInput(gGame[0].playerContexts[i]);
            }
        }
    }
    // ///////////////////////////////////////////////////////////////////
    // Input management
    // ///////////////////////////////////////////////////////////////////
    function mouseClicked() {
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
    }
    // KeyReleased() and keyPressed need to be implemented to avoid porblem witk KeyIsDonw()
    // If not implemented, it seems that the key events are not properly consumed and keys stays down even after being released
    function keyReleased() {
        if (constants.cInputEventsDebug) {
            console.log("KEY_RELEASED:", pP5.keyCode);
        }
    }
    function keyPressed() {
        var activeGame = gGame[0];
        if (constants.cInputEventsDebug) {
            console.log("KEY_PRESSED:", pP5.keyCode);
        }
        // Check if gGame is defined and contains at least one element
        if (typeof gGame !== 'undefined' && gGame.length > 0) {
            for (var i = 0; i < activeGame.playerContexts.length; i++) {
                var playerContext = activeGame.playerContexts[i];
                var targetPlayerID = void 0;
                // Handle input of every player with keyboard
                if (playerContext.inputSettings !== null) {
                    if (pP5.keyCode === playerContext.inputSettings.attackOwn) {
                        // send to own
                        playerContext.sendAttack(playerContext.playerID, playerContext.playerID);
                    }
                    else if (pP5.keyCode === playerContext.inputSettings.attackLeft) {
                        // Send to previous player
                        var cNextPlayerID = activeGame.getNextPlayerIDByScore(playerContext.playerID);
                        playerContext.sendAttack(cNextPlayerID, playerContext.playerID);
                    }
                    else if (pP5.keyCode === playerContext.inputSettings.attackRight) {
                        // Send to previous player
                        var cPreviousPlayerID = activeGame.getPreviousPlayerIDByScore(playerContext.playerID);
                        playerContext.sendAttack(cPreviousPlayerID, playerContext.playerID);
                    }
                    else if (pP5.keyCode === playerContext.inputSettings.drop) {
                        // managed drop as keypressed to avoid fast auto-repeat
                        playerContext.tetrimino.drop(playerContext.grid);
                    }
                }
            }
        }
    }
    //pP5.keyIsDown() checks if a specific key down and support continuous input when moving Tetrimino left, right, or down.
    function handleInput(pPlayerContext) {
        // Increment the move delay counters
        pPlayerContext.keyMoveDelay++;
        // Check if at least one key is down
        // avoid consuming the keyMoveDelay even if no key is pressed
        if (pP5.keyIsDown(pPlayerContext.inputSettings.left) ||
            pP5.keyIsDown(pPlayerContext.inputSettings.right) ||
            pP5.keyIsDown(pPlayerContext.inputSettings.rotateRight) ||
            pP5.keyIsDown(pPlayerContext.inputSettings.rotateLeft) ||
            //pP5.keyIsDown(pPlayerContext.inputSettings.drop) ||
            pP5.keyIsDown(pPlayerContext.inputSettings.accelerate) ||
            pP5.keyIsDown(pPlayerContext.inputSettings.hold)
        //pP5.keyIsDown(pPlayerContext.inputSettings.leftAttack) ||
        //pP5.keyIsDown(pPlayerContext.inputSettings.ownAttack) ||
        //pP5.keyIsDown(pPlayerContext.inputSettings.rightAttack) 
        ) {
            // Handle inputs for the player
            if (pPlayerContext.keyMoveDelay >= constants.cKeyRepeatThreshold) {
                pPlayerContext.keyMoveDelay = 0; // init keyboard wait cycle
                if (pP5.keyIsDown(pPlayerContext.inputSettings.left)) {
                    pPlayerContext.tetrimino.moveHorizontally(pPlayerContext.grid, -1);
                }
                else if (pP5.keyIsDown(pPlayerContext.inputSettings.right)) {
                    pPlayerContext.tetrimino.moveHorizontally(pPlayerContext.grid, 1);
                }
                else if (pP5.keyIsDown(pPlayerContext.inputSettings.rotateRight)) {
                    pPlayerContext.tetrimino.rotate(pPlayerContext.grid, 1);
                }
                else if (pP5.keyIsDown(pPlayerContext.inputSettings.rotateLeft)) {
                    pPlayerContext.tetrimino.rotate(pPlayerContext.grid, 3);
                }
                else if (pP5.keyIsDown(pPlayerContext.inputSettings.accelerate)) {
                    pPlayerContext.tetrimino.speed = Math.max(constants.cAccelerateDefaultSpeed, pPlayerContext.gamelevel);
                }
                else if (pP5.keyIsDown(pPlayerContext.inputSettings.hold)) {
                    pPlayerContext.holdTetrimino();
                }
            }
        }
        if (pPlayerContext.keyMoveDelay >= constants.cKeyRepeatThreshold) {
            // acceleration stop if the accelerate key is not maintained down
            pPlayerContext.tetrimino.speed = pPlayerContext.gamelevel;
        }
    }
}
exports.sketch = sketch;
;
// create a new instance of p5 using the sketch function 
// this will start the sketch—p5.js & call the setup and draw functions at the appropriate times.
// new p5(sketch);
// !!! this does not work in module due to p5.js implementation
