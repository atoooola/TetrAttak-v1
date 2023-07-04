"use strict";
// Typescript configuration //////////////
// npm install p5                               // Install p5
// npm install -g typescript                    // Install TypeScript
// npm install typescript ts-node --save-dev    // Install dependencies: 
// npx tsc --init                               // Setup Typescript compiler options 
// npx tsc                                      // Compile .ts files and generate .js
// npx tsc --outDir compiledJs                  // Compile .ts files and generate .js in "compiledJS" folder
Object.defineProperty(exports, "__esModule", { value: true });
// Add documentation module JSDoc ?
// Feature List
// > (done) gameplay > same shape order for all players
// > (done) gameplay > manage events when line is done or tetrimino placed for updating score 
// > (done) gameplay > manage game over event
// > (done) gameplay > Enable variable number of players up to 10
// > (done) gameplay > send line to opponents when making two lines or more
// > (done) gameplay > Display next three shapes
// > (done) gameplay > Change levels and speed of fall
// >        gameplay > when a line is added with add(), add two holes instead of just one
// >        gameplay > when a line is completed only remove a cell if the weight is one and only make the above columns fall-down above remove cells
// >        Core > Event Handler, check player applicability at event handler level rather than in the functions called
// > (done) Core > Describes tetrimino not only as a shape but as objectwith color & dureté/weight attribute to tetrimino
// > (done) Core > Describes grill cells not only as a shape but as objectwith color & dureté/weight attribute to tetrimino
// > (done) Core > Split bonus in a specific Class
// > (done) Core > Remove grid reference from tetrimino object
// >        Core > New tetrimino appears from their last row now first row (one row at a time)
// >        Core > remove grid parameter from tetrimo creation. Need to pass grid width & heigth ?
// > (done) Rendering > Line(s) cleared blink a few moment on the screen before being removed
// >        Rendering > Add color to tetromino for each shape falling & in next preview
// >        Rendering > Adapt grid size to screen size with minimum size 
// > (done) Rendering > display color of grid cells taking into account density/weight
// > xxxxx  Rendering > display color of Tetrimino  taking into account density/weight
// > (done) Rendering > Display shadow of bottom position for active  tetrimino
// > (done) Rendering > Game over blinking on the screen screen
// >        Rendering > Place opponent grid depending on their ranking before or after the active player
// > (done) Rendering > Display Grid number / Player name
// > (done) Randering > Next tetriminos display taking into account tetrimino heigth
// > (done) Rendering > (bug) Display bug after Tetris and bonus generated. The grid color on bonus bar + text shift from 3/5 pix
//                      console.log all display parameters. Text size ? Text bold ?                
// > (done) Metrics > Improve text layout
// >        Metrics > nb lines played  
// > (done) Metrics > Display player score MVP (score & level)
// >        Metrics > time since beginning of play & pieces per second
// >        Metrics > Bonus for combo
// >        Matrics > Consider speed of fall in each tetrimino score -> Score higher when dropped
// >        Core >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> 
// >        Tetrimino > Add color & gravity attributes
// >        Grid > Add color attribute, Add display effect attribute
// > (done) UI&Setting >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> 
// >        UI&Setting > configure player profile
// > (done) UI&Setting > configure keys for each player (code conf, not menu)
// >        UI&Setting > Menu to select number of players
// >        UI&Setting > control menu to manage constants
// >        UI&Setting > Hall of fame with 10 best scores
//          BasicBot >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>  
//   (done) BasicBot > drop piece before score calculation, 
//   (done) BasicBot > avoid player score updatewhen simulating moves
//          BasicBot > random select best move if several moves have the same score
//   (done) BasicBot > decompose move execution considering move delay/speed
//   (done) BasicBot > implement gravity instead of lowest column
//   (done) BasicBot > implement malus if canyon and no bar in the next n pieces
//   (done) BasicBot > implement different weigthing after passing 66% of the hight
//   (done) BasicBot > bug / a line is scored even if there should not be...
//          BasicBot > go-down & shift left or right a piece to place it
//          BasicBot > reduce canyon malus by 4x2 units for each of the next bars 
//          BasicBot > simulate the use of the hold (or next if empty) tetrimino and select best of the two
//          BasicBot > acceleration speed account of current level
//          AdvancedBot considering n next moves
// >        Controls >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
// > (done) left&right > left & right control
// > (done) rotate&accelerate > rotate & accelerate controls
// > (done) hold&release > Implement hold feature with display on bottom right of the grid
// > (done) hold&release > bug. store shape instead of shapeID but shapeID is needed for display not shape
// > (done) hold&release > bug. hold keys keeps being down even when released
// > (done) hold&release > bug. hold keys keeps being down even when released
// > (done) hold&release > bug. released piece is added in the middle left or right border if larger than the current tetrimino (=> prevent releasing)
// > (done) drop     > drop tetrimino to the bottom of the grid
// > (done) drop     > bug. gameOver not detected as long as the drop key is pressed                     
// >        controller > support xBox360 controller
// >        pause > pause mode  for all players
// > (done) sendBonus > send bonus to the specified grid
// >        Multiplayer >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
// >        Multiplayer > Multiplayer back-end logic on node.js
// >        bonus mode >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
// > (done) bonus mode > generate bonus when making 2+ lines
// > (done) bonus mode > bug. addBonus() never address line 19  
// > (done) bonus mode > (bug) avoid endless loop when less bloc availables than needed
// > (done) bonus mode > capture Bonus in completed lines in a player fifo queue 
// > (done) bonus mode > display bonus pipe bellow the grid
// > (done) bonus mode > (bug) Bonus not won when four lines are made with bar
// > (done) bonus mode > (bug) Bonus list not properly displayed => add a method to display a bonus with its text
// > (done) bonus mode > Limit bonus Queue to grid width
// > (done) bonus mode > Display an alert when there is the event "Limit bonus Queue to grid width"
// > (done) bonus mode > send active bonus in queue to player N. receivedAttack queue (based on keyboard) 
// > (done) bonus mode > display the queue of attack on the left of the grid
// > (done) bones mode > after n seconds the next available attack becomes active and is removed from the queue
// >        bonus mode > when doing 2+ cEventLinesCleared, the next attack is neutralized
// >        bonus mode > when looking at previous & next players do not consider player whose game is over 
// > (done) bonus mode > A (Add Line) : Empile une ligne en bas du terrain du joueur ciblé. Cette ligne comporte deux trous (ou plus) placés aléatoirement.
// > (done) bonus mode > B (Special Blocks Clear) : Transforme les blocs spéciaux sur le terrain de la cible en blocs normaux. N'affecte pas les blocs de l'inventaire.
// > (done) bonus mode > C (Clear Line) : Supprime la ligne la plus basse du terrain de la cible.
// >        bonus mode > G (Block Gravity) : Fait tomber les blocs en porte-à-faux du terrain ciblé.
// > (done) bonus mode > + (plus shape) : send plus shape (8th shape) in hold or active tetrimino
// >        bonus mode > > (speed) : accelerate speed for 10 seconds
// > (done) bonus mode > N (Nuke Field) : Efface tous les blocs du terrain ciblé.
// >        bonus mode > O (Block Bomb) : Fait exploser les blocs O du terrain ciblé. Si le bloc O est au milieu d'autres blocs, il créera simplement un trou de 3x3. S'il est situé dans les lignes supérieures, certains blocs "voleront" plusieurs lignes au-dessus, isolés.
// >        bonus mode > Q (Block Quake) : Crée une sorte de tremblement de terre sur le terrain ciblé. Les différentes lignes sont décalées d'un ou plusieurs blocs.
// > (2222) bonus mode > R (Random Blocks Clear) : Supprime des blocs aléatoirement sur le terrain ciblé, laissant des trous à la place.
// > (done) bonus mode > S (Switch Fields) : Echange votre terrain avec celui de l'adversaire ciblé. Si l'un des deux terrains est trop haut (à moins de six lignes de la limite supérieure), les blocs correspondant seront supprimés avant l'échange...
// >        bonus mode > L (Left Gravity) : Même effet que Block Gravity, sauf que les pièces "tombent" sur le côté gauche du terrain au lieu de tomber sur le bas.
// >        bonus mode > P (Piece Change) : Change la pièce qui est en train de tomber sur le terrain de la cible en une autre pièce (choisie aléatoirement).
// >        bonus mode > Z (Zebra Field) : Supprime une colonne sur deux dans le terrain ciblé. Il ne reste après que des lignes.
// > (done) bonus mode > BUG - if not enough blocks are filled some/all addBonus are not added
// >        Workflow >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
// >        Documentation > Game documentation using JDoc ?
// ---------------------------------------------------------------------------------------
// > EPIC   hosting > Host game on Nodejs container on NAS
// > EPIC   workflow > Unit test automation for grid class
// > EPIC   typescript migration
// > EPIC   hosting > CI-CD & cloud migration
// > EPIC   observability with open
//
// ---------------------------------------------------------------------------------------
// Note pretty print : ctrl k + ctrl f or shift alt f
// Import dependencies
var constants = require("./constants");
var p5 = require("p5");
var game_1 = require("./game");
// ///////////////////////////////////////////////////////////////////
// Global variables
// ///////////////////////////////////////////////////////////////////
var gGame = []; // Store all the game
var gActiveScreen = constants.cGameMenuScreen;
// ///////////////////////////////////////////////////////////////////
// Game management
// ///////////////////////////////////////////////////////////////////
function setup() {
    // Setup canvas
    p5.createCanvas(constants.cWidth, constants.cHeight);
    p5.frameRate(constants.cFrameRate);
}
// ///////////////////////////////////////////////////////////////////
// Display management
// ///////////////////////////////////////////////////////////////////
function draw() {
    if (gActiveScreen == constants.cGameMenuScreen) {
        drawMenuScreen();
    }
    else if (gActiveScreen == constants.cGameBoardScreen) {
        drawGameScreen();
    }
}
function drawMenuScreen() {
    // Setup context
    p5.push() // Store default draw context
        .background(220); // Flush screen
    // Title
    p5.fill(0)
        .textSize(constants.cTextSize * 1.6) //32
        .textAlign(p5.CENTER, p5.CENTER);
    // ASCII art title
    p5.fill(0)
        .textSize(constants.cTextSize * .8) //16
        .textAlign(p5.CENTER, p5.TOP)
        .textFont('Courier New');
    var asciiArt = "\n    ______    ___ ______  ____     ____  ______   ____  __  _ \n   |      |  /  _]      ||    \\  /    ||      | /    ||  |/ ]\n    |      | /  [_|      ||  D  ) |  o  ||      ||  o  ||  ' / \n    |_|  |_||    _]_|  |_||    /  |     ||_|  |_||     ||    \\ \n      |  |  |   [_  |  |  |    \\ |  _  |  |  |  |  _  ||     |\n      |  |  |     | |  |  |  .  \\|  |  |  |  |  |  |  ||  .  |\n      |__|  |_____| |__|  |__|\\_||__|__|  |__|  |__|__||__|\\_|'";
    p5.text(asciiArt, p5.width / 2, p5.height / 8);
    // Display the options
    // Start one player game option
    if (p5.frameCount % constants.cFrameRate < constants.cFrameRate * .75) {
        p5.fill(0)
            .textSize(constants.cTextSize)
            .textAlign(p5.CENTER, p5.CENTER);
        p5.text("Start one player Game", p5.width / 2, p5.height / 4 * 3);
    }
    // Start two local players game option
    if (p5.frameCount % constants.cFrameRate < constants.cFrameRate * .75) {
        p5.fill(0)
            .textSize(constants.cTextSize)
            .textAlign(p5.CENTER, p5.CENTER);
        p5.text("Start two local players Game", p5.width / 2, p5.height / 4 * 3 + constants.cTextSize * 2);
    }
    p5.pop(); // restore default context
    // Check if any option is clicked
    if (p5.mouseIsPressed &&
        p5.mouseX >= p5.width / 2 - 100 &&
        p5.mouseX <= p5.width / 2 + 100 &&
        p5.mouseY >= (p5.height / 4 * 3) - constants.cTextSize &&
        p5.mouseY <= (p5.height / 4 * 3) + constants.cTextSize * 3) {
        // Create a game & switch to game mode
        var game = new game_1.Game(constants.cMaxPlayersNb, constants.cMainGridsToDisplay);
        gGame.push(game);
        gActiveScreen = constants.cGameBoardScreen;
        // There is always player 1
        game.addPlayer(constants.cQueueIDPlayers[0], constants.cLocalPlayer, constants.cStartLevel, constants.cCellSize, constants.cP1InputSettings);
        if (p5.mouseY <= p5.height / 4 * 3) {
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
        if (p5.mouseX >= p5.width / 2 - 100 && p5.mouseX <= p5.width / 2 + 100 &&
            p5.mouseY >= p5.height / 2 - constants.cTextSize && p5.mouseY <= p5.height / 2 + constants.cTextSize) {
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
        console.log("KEY_RELEASED:", p5.keyCode);
    }
}
function keyPressed() {
    var activeGame = gGame[0];
    if (constants.cInputEventsDebug) {
        console.log("KEY_PRESSED:", p5.keyCode);
    }
    // Check if gGame is defined and contains at least one element
    if (typeof gGame !== 'undefined' && gGame.length > 0) {
        for (var i = 0; i < activeGame.playerContexts.length; i++) {
            var playerContext = activeGame.playerContexts[i];
            var targetPlayerID = void 0;
            // Handle input of every player with keyboard
            if (playerContext.inputSettings !== null) {
                if (p5.keyCode === playerContext.inputSettings.attackOwn) {
                    // send to own
                    playerContext.sendAttack(playerContext.playerID, playerContext.playerID);
                }
                else if (p5.keyCode === playerContext.inputSettings.attackLeft) {
                    // Send to previous player
                    var cNextPlayerID = activeGame.getNextPlayerIDByScore(playerContext.playerID);
                    playerContext.sendAttack(cNextPlayerID, playerContext.playerID);
                }
                else if (p5.keyCode === playerContext.inputSettings.attackRight) {
                    // Send to previous player
                    var cPreviousPlayerID = activeGame.getPreviousPlayerIDByScore(playerContext.playerID);
                    playerContext.sendAttack(cPreviousPlayerID, playerContext.playerID);
                }
                else if (p5.keyCode === playerContext.inputSettings.drop) {
                    // managed drop as keypressed to avoid fast auto-repeat
                    playerContext.tetrimino.drop(playerContext.grid);
                }
            }
        }
    }
}
//p5.keyIsDown() checks if a specific key down and support continuous input when moving Tetrimino left, right, or down.
function handleInput(pPlayerContext) {
    // Increment the move delay counters
    pPlayerContext.keyMoveDelay++;
    // Check if at least one key is down
    // avoid consuming the keyMoveDelay even if no key is pressed
    if (p5.keyIsDown(pPlayerContext.inputSettings.left) ||
        p5.keyIsDown(pPlayerContext.inputSettings.right) ||
        p5.keyIsDown(pPlayerContext.inputSettings.rotateRight) ||
        p5.keyIsDown(pPlayerContext.inputSettings.rotateLeft) ||
        //p5.keyIsDown(pPlayerContext.inputSettings.drop) ||
        p5.keyIsDown(pPlayerContext.inputSettings.accelerate) ||
        p5.keyIsDown(pPlayerContext.inputSettings.hold)
    //p5.keyIsDown(pPlayerContext.inputSettings.leftAttack) ||
    //p5.keyIsDown(pPlayerContext.inputSettings.ownAttack) ||
    //p5.keyIsDown(pPlayerContext.inputSettings.rightAttack) 
    ) {
        // Handle inputs for the player
        if (pPlayerContext.keyMoveDelay >= constants.cKeyRepeatThreshold) {
            pPlayerContext.keyMoveDelay = 0; // init keyboard wait cycle
            if (p5.keyIsDown(pPlayerContext.inputSettings.left)) {
                pPlayerContext.tetrimino.moveHorizontally(pPlayerContext.grid, -1);
            }
            else if (p5.keyIsDown(pPlayerContext.inputSettings.right)) {
                pPlayerContext.tetrimino.moveHorizontally(pPlayerContext.grid, 1);
            }
            else if (p5.keyIsDown(pPlayerContext.inputSettings.rotateRight)) {
                pPlayerContext.tetrimino.rotate(pPlayerContext.grid, 1);
            }
            else if (p5.keyIsDown(pPlayerContext.inputSettings.rotateLeft)) {
                pPlayerContext.tetrimino.rotate(pPlayerContext.grid, 3);
            }
            else if (p5.keyIsDown(pPlayerContext.inputSettings.accelerate)) {
                pPlayerContext.tetrimino.speed = Math.max(constants.cAccelerateDefaultSpeed, pPlayerContext.gamelevel);
            }
            else if (p5.keyIsDown(pPlayerContext.inputSettings.hold)) {
                pPlayerContext.holdTetrimino();
            }
        }
    }
    if (pPlayerContext.keyMoveDelay >= constants.cKeyRepeatThreshold) {
        // acceleration stop if the accelerate key is not maintained down
        pPlayerContext.tetrimino.speed = pPlayerContext.gamelevel;
    }
}
