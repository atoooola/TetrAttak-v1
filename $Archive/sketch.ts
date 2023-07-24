// Import dependencies
import * as constants from '../TypeScriptSources/constants.js';
import * as p5 from 'p5';
import { Game } from '../TypeScriptSources/game.js';
import { Player } from '../TypeScriptSources/player.js';

// ///////////////////////////////////////////////////////////////////
// Global variables
// ///////////////////////////////////////////////////////////////////

let gGame: Game[] = []; // Store all the game
let gActiveScreen:string = constants.cGameMenuScreen;

// ///////////////////////////////////////////////////////////////////
// Game management
// ///////////////////////////////////////////////////////////////////

function setup(): void {
  // Setup canvas
  p5.createCanvas(constants.cWidth, constants.cHeight);
  p5.frameRate(constants.cFrameRate);  
}

// ///////////////////////////////////////////////////////////////////
// Display management
// ///////////////////////////////////////////////////////////////////

function draw(): void {
  if (gActiveScreen == constants.cGameMenuScreen) {
    drawMenuScreen();
  } else if (gActiveScreen == constants.cGameBoardScreen) {
    drawGameScreen();
  }
}
  
function drawMenuScreen(): void {
  // Setup context
  p5.push() // Store default draw context
    .background(220); // Flush screen

  // Title
  p5.fill(0)
    .textSize(constants.cTextSize*1.6)    //32
    .textAlign(p5.CENTER, p5.CENTER);
  
  // ASCII art title
  p5.fill(0)
    .textSize(constants.cTextSize*.8)     //16
    .textAlign(p5.CENTER, p5.TOP)
    .textFont('Courier New');
  const asciiArt = `
    ______    ___ ______  ____     ____  ______   ____  __  _ 
   |      |  /  _]      ||    \\  /    ||      | /    ||  |/ ]
    |      | /  [_|      ||  D  ) |  o  ||      ||  o  ||  ' / 
    |_|  |_||    _]_|  |_||    /  |     ||_|  |_||     ||    \\ 
      |  |  |   [_  |  |  |    \\ |  _  |  |  |  |  _  ||     |
      |  |  |     | |  |  |  .  \\|  |  |  |  |  |  |  ||  .  |
      |__|  |_____| |__|  |__|\\_||__|__|  |__|  |__|__||__|\\_|'`;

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
    p5.text("Start two local players Game", p5.width / 2, p5.height / 4 * 3 + constants.cTextSize * 2 );
  }

  p5.pop(); // restore default context

  // Check if any option is clicked
  if (
    p5.mouseIsPressed &&
    p5.mouseX >= p5.width / 2 - 100 &&
    p5.mouseX <= p5.width / 2 + 100 &&
    p5.mouseY >= (p5.height / 4 * 3) - constants.cTextSize &&
    p5.mouseY <= (p5.height / 4 * 3) + constants.cTextSize * 3
  ) {
    // Create a game & switch to game mode
    const game: Game = new Game(constants.cMaxPlayersNb, constants.cMainGridsToDisplay);
    gGame.push(game);

    gActiveScreen = constants.cGameBoardScreen;
    // There is always player 1
    game.addPlayer(constants.cQueueIDPlayers[0], constants.cLocalPlayer, constants.cStartLevel, constants.cCellSize, constants.cP1InputSettings);

    if (p5.mouseY <= p5.height / 4 * 3) {
    } else {
      // Start a new two local players game
      // Set the number of local players to 2
      game.addPlayer(constants.cQueueIDPlayers[1], constants.cLocalPlayer, constants.cStartLevel, constants.cCellSize, constants.cP2iInputSettings);
    }

    // Add bot players at the remaining seats
    for (let i = game.playerContexts.length; i < constants.cMaxPlayersNb; i++) {
      let cellSize: number = constants.cCellSizeSmall;
      let inputSettings:constants.InputSettings | null = null;   // by default no keys for bots

      // Bot debug mode where we used player 2 keyboards to generate events
      if (constants.cDebugBotAttack == true) {
        inputSettings = constants.cP2iInputSettings;
      }

      // By default bots have small grids except for the 1st bot in two local player mode
      if (i < game.bigGridsToDisplay) {
        cellSize = constants.cCellSize;
      }
      
      game.addPlayer(
        constants.cQueueIDPlayers[game.activeNbOfPlayers],
        constants.cLocalBotPlayer,
        constants.cStartLevel,
        cellSize,
        inputSettings
      ); 
    }
  }
}


// Draw current frame and capture inputs
function drawGameScreen(): void {
  
  // Draw active game
  gGame[0].drawGameFrame();

  // handle input of every player with keyboard
  for (let i = 0; i < gGame[0].playerContexts.length; i++) {
    if (gGame[0].playerContexts[i].inputSettings !== null) {
      //gGame[0].playerContexts[i].handleInput(gGame[0].playerContexts[i]);
      handleInput(gGame[0].playerContexts[i]);
    }
  } 
}

// ///////////////////////////////////////////////////////////////////
// Input management
// ///////////////////////////////////////////////////////////////////

function mouseClicked(): void {
  // Handle mouse clicks based on the current game state
  if (gActiveScreen === constants.cGameMenuScreen) {
    // Check if menu options are clicked
    if (p5.mouseX >= p5.width / 2 - 100 && p5.mouseX <= p5.width / 2 + 100 &&
        p5.mouseY >= p5.height / 2 - constants.cTextSize && p5.mouseY <= p5.height / 2 + constants.cTextSize) {
          gActiveScreen = constants.cGameBoardScreen; // Switch to the game state
    }
  } else if (gActiveScreen === constants.cGameBoardScreen) {
    // Handle game-specific mouse interactions
    // ...
    // ...
  }
}


// KeyReleased() and keyPressed need to be implemented to avoid porblem witk KeyIsDonw()
// If not implemented, it seems that the key events are not properly consumed and keys stays down even after being released
function keyReleased(): void {
  if (constants.cInputEventsDebug) {
    console.log("KEY_RELEASED:", p5.keyCode);
  }
}

function keyPressed(): void {
  const activeGame: Game = gGame[0];

  if (constants.cInputEventsDebug) {
    console.log("KEY_PRESSED:", p5.keyCode);
  }
  // Check if gGame is defined and contains at least one element
  if (typeof gGame !== 'undefined' && gGame.length > 0) {
    for (let i = 0; i < activeGame.playerContexts.length; i++) {
      const playerContext:Player = activeGame.playerContexts[i];
      let targetPlayerID: string;

      // Handle input of every player with keyboard
      if (playerContext.inputSettings !== null) {
        if (p5.keyCode === playerContext.inputSettings.attackOwn) {     
          // send to own
          playerContext.sendAttack(playerContext.playerID, playerContext.playerID );
        } else if (p5.keyCode === playerContext.inputSettings.attackLeft) {
          // Send to previous player
          const cNextPlayerID: number = activeGame.getNextPlayerIDByScore(playerContext.playerID);
          playerContext.sendAttack(cNextPlayerID, playerContext.playerID);
        } else if (p5.keyCode === playerContext.inputSettings.attackRight) {
          // Send to previous player
          const cPreviousPlayerID: number = activeGame.getPreviousPlayerIDByScore(playerContext.playerID);
          playerContext.sendAttack(cPreviousPlayerID, playerContext.playerID);
        } else if (p5.keyCode === playerContext.inputSettings.drop) {
          // managed drop as keypressed to avoid fast auto-repeat
          playerContext.tetrimino.drop(playerContext.grid);
        }  
      }
    }
  }
}


//p5.keyIsDown() checks if a specific key down and support continuous input when moving Tetrimino left, right, or down.
function handleInput(pPlayerContext:Player): void {
  // Increment the move delay counters
  pPlayerContext.keyMoveDelay++;

  // Check if at least one key is down
  // avoid consuming the keyMoveDelay even if no key is pressed
  if (
    p5.keyIsDown(pPlayerContext.inputSettings.left) ||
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
      pPlayerContext.keyMoveDelay = 0;      // init keyboard wait cycle

      if (p5.keyIsDown(pPlayerContext.inputSettings.left)) {
        pPlayerContext.tetrimino.moveHorizontally(pPlayerContext.grid, -1);
      } else if (p5.keyIsDown(pPlayerContext.inputSettings.right)) {
        pPlayerContext.tetrimino.moveHorizontally(pPlayerContext.grid, 1);
      } else if (p5.keyIsDown(pPlayerContext.inputSettings.rotateRight)) {
        pPlayerContext.tetrimino.rotate(pPlayerContext.grid, 1);
      } else if (p5.keyIsDown(pPlayerContext.inputSettings.rotateLeft)) {
        pPlayerContext.tetrimino.rotate(pPlayerContext.grid, 3);
      } else if (p5.keyIsDown(pPlayerContext.inputSettings.accelerate)) {
        pPlayerContext.tetrimino.speed = Math.max(
          constants.cAccelerateDefaultSpeed,
          pPlayerContext.gamelevel
        );
      } else if (p5.keyIsDown(pPlayerContext.inputSettings.hold)) {
        pPlayerContext.holdTetrimino();
      } 
    }
  }

  if (pPlayerContext.keyMoveDelay >= constants.cKeyRepeatThreshold) {
    // acceleration stop if the accelerate key is not maintained down
    pPlayerContext.tetrimino.speed = pPlayerContext.gamelevel;
  }
}
