
import p5 from 'p5';
import * as constants from './constants';
import { BonusHandler } from './BonusHandler';
import { Grid } from './Grid'; // Replace './Grid' with the actual path to the Grid class file
import { Tetrimino } from './Tetrimino'; // Replace './Tetrimino' with the actual path to the Tetrimino class file


// Bot class
const cTopGrid = 0.33; // Top of grid = 25% of the top rows. Factor used to score grid configuration

export class BotPlayer {
  private grid: any;
  private currentTetrimino: any;
  private onGoingMove: boolean;
  private onGoingMoveVector: any;

  constructor(pGrid: any, pCurrentTetrimino: any) {
    this.grid = pGrid;
    //this.clonedGrid;
    this.currentTetrimino = pCurrentTetrimino;
    this.onGoingMove = false; // By default no move have started
    this.onGoingMoveVector = { rotation: 0, col: 0, moveScore: 0 }; // Move vector
  }

  // Make the bot move
  makeMove() {
    if (this.onGoingMove == false) {
      // Start processing a new movement
      this.onGoingMove = true;
      const possibleMoves = this.getPossibleMoves();
      // Randomly select move between all best move with the same score
      this.onGoingMoveVector = this.getBestMove(possibleMoves);
    }

    // Start executing the move
    this.executeMove(this.onGoingMoveVector);
  }

  // Get all possible moves and score them
  getPossibleMoves() {
    const moves = [];
    let moveScore = 0;

    // Current shape to be evaluated
    if (cScoringDebug) {
      console.log(
        "EVAL_MOVE_TETR:",
        this.currentTetrimino.shape[0],
        this.currentTetrimino.shape[1],
        this.currentTetrimino.shape[2]
      );
      console.log("EVAL_MOVE| score |rot|col|linS|heiS| holS  | grdS  | canS | grid");
    }

    // Iterate over all possible rotations and positions
    for (let rotation = 0; rotation < 4; rotation++) {
      for (let col = 0; col < this.grid.columnsNb; col++) {
        let move = { rotation, col, moveScore };
        if (this.isValidMove(this.grid, move)) {
          moveScore = this.evaluateMove(this.grid, move);
          moves.push(move);
        }
      }
    }
    return moves;
  }

  // Get the best move based on a simple scoring algorithm
  // If there are several equal best moves, randomly select one
  getBestMove(pMoves: any[]) {
    let bestScore = -Infinity;
    let bestMoves: any[] = [];

    // Evaluate each move and find the best score
    for (const move of pMoves) {
      if (move.moveScore > bestScore) {
        bestScore = move.moveScore;
        bestMoves = [move]; // Start with a new array containing only the current move
      } else if (move.moveScore === bestScore) {
        bestMoves.push(move); // Add the move to the array of best moves with equal scores
      }
    }

    // Randomly select one move from the best moves array
    let selectedMove = bestMoves[0]; // by default always the first move
    if (cRandomSelectOneOfBestMove == true) {
      // randomly select one of the best
      const randomIndex = Math.floor(Math.random() * bestMoves.length);
      selectedMove = bestMoves[randomIndex];
    }

    // Current shape to be evaluated
    if (cScoringDebug) {
      console.log(
        "EVAL_BEST_MOVE:",
        "sco:",
        Number(selectedMove.moveScore).toFixed(1).toString().padStart(2, "0"),
        "rot:",
        selectedMove.rotation.toString().padStart(2, "0"),
        "col:",
        selectedMove.col.toString().padStart(2, "0")
      );
    }

    return selectedMove;
  }

  // Execute the best move on the grid one step per screen refresh cycle
  executeMove(pMoveVector: any) {
    const { rotation, col } = pMoveVector;
    const tetrimino = this.currentTetrimino;
    let moveExecutionError = false;

    // Execute the first rotation step if any rotation needed
    if (rotation > 0) {
      if (tetrimino.rotate(this.grid, 1)) {
        pMoveVector.rotation--;
      } else {
        // the previous rotation cannot be executed. stop rotating anymore
        pMoveVector.rotation = 0;
        moveExecutionError = true;
      }
    }

    let horizontalMove = col - tetrimino.position.x;
    if (Math.abs(horizontalMove) > 0) {
      // if the tetrimino need to move horizontally
      // shift right or left from one unit max
      let step = horizontalMove / Math.abs(horizontalMove);
      if (tetrimino.moveHorizontally(this.grid, step) == false) {
        // if the steptetrimino cannot be shift, stop shifting
        pMoveVector.col = 0;
        moveExecutionError = true;
      } else {
        //pMoveVector.col = tetrimino.position.x;  //keep new position
      }
    }

    if (moveExecutionError == true) {
      // a new movement will be calculated at next call
      this.onGoingMove = false;
      return false;
    }

    // When the tetrimino is at the right position Accelerate its fall
    if (tetrimino.position.x == col && pMoveVector.rotation == 0) {
      // when the tetrimino is at the right position
      this.currentTetrimino.speed = cAccelerateDefaultSpeed;
    }

    return true;
  }

  // Simulate the move and check if it's valid on the current grid
  isValidMove(pGrid: any, move: any) {
    const { rotation, col, score } = move;
    const clonedTetrimino = this.currentTetrimino.clone();
    clonedTetrimino.simulationMode = true; // block event generation (score, attack...)

    if (clonedTetrimino.rotate(pGrid, rotation)) {
      if (clonedTetrimino.moveHorizontally(pGrid, col - clonedTetrimino.position.x)) {
        return true;
      }
    }
    return false;
  }

  // Evaluate a move by assigning a score
  evaluateMove(pGrid: any, pMove: any) {
    // Simulate the move on a copy of the grid and calculate a score based on various factors
    const { rotation, col, score } = pMove;
    const clonedGrid = pGrid.clone(pGrid);
    clonedGrid.simulationMode = true; // block event generation (score, attack...)
    clonedGrid.removeCompletedLines(); // remove pending completed lines from previous move (wait time for display highlight)

    // Drop tetrimino to the end position to be able to evaluate the position
    const clonedTetrimino = this.currentTetrimino.clone();
    clonedTetrimino.simulationMode = true; // block event generation (score, attack...)
    //clonedTetrimino.grid = clonedGrid;
    clonedTetrimino.rotate(clonedGrid, rotation);
    // MoveHorizontally works with a vector application on current pos
    clonedTetrimino.moveHorizontally(clonedGrid, col - clonedTetrimino.position.x);
    clonedTetrimino.drop(clonedGrid); // Drop tetrimino to evaluate impact on this position

    // scoring factor 1 : number of completed lines, 4 best and 0 worse
    const completedLines = clonedGrid.removeCompletedLines();
    // scoring factor 2 : height of the columns. 1 best score and 0 worse score
    const heightScore = this.calculateHeightScore(clonedGrid);
    // scoring factor 3 : number of holes
    const holesScore = this.calculateHolesScore(clonedGrid);
    // scoring factor 4 : calculate weight of the full grid organization encouraging the lowest position and discouraging the top grid
    const gridScore = this.calculateGridConfigurationtScore(clonedGrid);
    // scoring factor 5 : avoid doing canyon
    const canyonScore = this.calculateCanyonScore(clonedGrid);

    // Calculate the overall score based on the factors and their respective weights
    pMove.moveScore =
      completedLines * completedLines + // from 0 to 16
      heightScore + // 0-20
      holesScore * 2 + // one hole worth at least two lines raise
      gridScore * 10 - // 
      canyonScore; // 0 or 5+ based on canyon number and depth

    // Calculate the overall score based on the factors and their respective weights
    if (cScoringDebug) {
      const moveScoreDebug = Math.abs(pMove.moveScore);
      const holesScoreDebug = Math.abs(holesScore * 2);
      const completedLinesDebug = completedLines * completedLines;
      const canyonScoreDebug = canyonScore * -1;
      const gridScoreDebug = Math.abs(gridScore * 10);
      const tableSeparator = "| ";
      const tableData = [
        "EVAL_MOVE",
        //        pMove.moveScore < 0 ? '-' + pMove.moveScore.toFixed(2).padStart(5, ' ') : pMove.moveScore.toFixed(2).padStart(6, ' '),
        pMove.moveScore < 0
          ? "-" + moveScoreDebug.toFixed(3).padStart(5, " ")
          : moveScoreDebug.toFixed(3).padStart(6, " "),
        rotation.toString().padStart(2, " "),
        col.toString().padStart(2, "0"),
        completedLinesDebug.toFixed(1),
        heightScore.toString().padStart(2, "0"),
        holesScore < 0
          ? "-" + holesScoreDebug.toFixed(1).padStart(5, " ")
          : holesScoreDebug.toFixed(1).padStart(6, " "),
        gridScore < 0
          ? "-" + gridScoreDebug.toFixed(2).padStart(5, " ")
          : gridScoreDebug.toFixed(2).padStart(6, " "),
        canyonScoreDebug < 0
          ? "-" + canyonScore.toFixed(1).padStart(3, " ")
          : canyonScore.toFixed(1).padStart(4, " "),
      ];

      // For better grid legibility,
      // replace 0 by spaces and 1 by X
      // concatenate each column into a single string
      // const logGridCells = clonedGrid.cells.map(row => row.map(cell => (cell === 0 ? ' ' : 'X')).join(''));
      const logGridCells = clonedGrid.cells.map(row => row.map(cell => (cell === 0 ? " " : "X")));

      // add separator between columns & log message
      const logMessage = tableData.join(tableSeparator);
      console.log(logMessage, "|", logGridCells);
    }

    return pMove.moveScore;
  }

  // Calculate the height score between 0 and rowNb. The higher, the better
  // deprecated : Calculate the height score between 0 and 1, 1 being the best
  calculateHeightScore(pClonedGrid: any) {
    // Calculate the lowest height among all columns
    // The lowest the tetrimino assembly the best
    let minHeight = pClonedGrid.rowsNb;
    for (let col = 0; col < pClonedGrid.columnsNb; col++) {
      const height = pClonedGrid.getHighestOccupiedRowInColumn(col);
      minHeight = Math.min(minHeight, height);
    }

    // Calculate the height score based on the maximum height
    // deprecated : const heightScore = minHeight / pClonedGrid.rowsNb;
    const heightScore = minHeight;

    return heightScore;
  }

  // Calculate the holes score counting the "holes"
  // between 0 and -((rowNb-1) * columnsNb)
  // the lower the better
  // a hole is an empty cell is found below a filled cell (indicating a hole), the holesCount variable is incremented.
  calculateHolesScore(pClonedGrid: any) {
    let holesCount = 0;

    // Iterate over each column and count the number of holes
    for (let col = 0; col < pClonedGrid.columnsNb; col++) {
      let topCellFound = false;
      for (let row = 0; row < pClonedGrid.rowsNb; row++) {
        if (!pClonedGrid.isCellEmpty(row, col) && !topCellFound) {
          topCellFound = true;
        } else if (pClonedGrid.isCellEmpty(row, col) && topCellFound) {
          holesCount++;
        }
      }
    }

    // deprecated : let score = 1 - ( holesCount / ( pClonedGrid.rowsNb * pClonedGrid.columnsNb));
    // return score;
    return holesCount * -1;
  }

  // Calculate an average grid cell weight for the grid configuration
  // Encourage to play at the lowest possible row by having a higher weight for the bottom cells
  // Discourage to play in the top part of the grid with negative weight
  calculateGridConfigurationtScore(pClonedGrid: any) {
    // Calculate top row weight as the lowest
    let rowWeight = Math.floor(pClonedGrid.rowsNb * (1 - cTopGrid)) - pClonedGrid.rowsNb;
    let totalRowWeight = 0;
    let activeCell = 0;

    for (let row = 0; row < pClonedGrid.rowsNb; row++) {
      for (let col = 0; col < pClonedGrid.columnsNb; col++) {
        if (!pClonedGrid.isCellEmpty(row, col)) {
          totalRowWeight += rowWeight;
          activeCell++;
        }
      }

      rowWeight++; // decrease the row weight for the next row
    }

    // Calculate the average weight
    const gridConfigScore = totalRowWeight / activeCell;

    return gridConfigScore;
  }

  // Detect canyon and return a negative score based on their depth
  // a canyon is set from at least 4 or more empty consecutive rows with either grid border or non-empty cells on each of their side
  calculateCanyonScore(pClonedGrid: any) {
    let canyonScore = 0;

    for (let col = 0; col < pClonedGrid.columnsNb; col++) {
      let canyonDepth = 0;

      for (let row = pClonedGrid.rowsNb - 1; row >= 0; row--) {
        //const cell = pClonedGrid.cells[row][col];
        const hasNonEmptyNeighbors = this.hasNonEmptyNeighbors(pClonedGrid, col, row);

        if (pClonedGrid.isCellEmpty(row, col) && hasNonEmptyNeighbors) {
          canyonDepth++;
        } else {
          // Calculate canyon score based on the canyon depth
          if (canyonDepth >= 3) {
            canyonScore += canyonDepth;
          }

          // Current cell is not empty, exit the canyon
          canyonDepth = 0;
        }
      }
    }
    return canyonScore;
  }

  hasNonEmptyNeighbors(pClonedGrid: any, pCol: number, pRow: number) {
    //  const rowsNb = pClonedGrid.rowsNb;
    //  const columnsNb = pClonedGrid.columnsNb;
    let rightNeighbour: boolean;
    let leftNeighbour: boolean;

    if (pCol == 0) {
      // left border, check if right cell is empty
      if (pClonedGrid.isCellEmpty(pRow, pCol + 1)) {
        return false;
      } else {
        return true;
      }
    } else if (pCol == pClonedGrid.columnsNb - 1) {
      // right border, check if left cell is empty
      if (pClonedGrid.isCellEmpty(pRow, pCol - 1)) {
        return false;
      } else {
        return true;
      }
    } else {
      // check both sides
      if (pClonedGrid.isCellEmpty(pRow, pCol - 1) || pClonedGrid.isCellEmpty(pRow, pCol + 1)) {
        return false;
      } else {
        return true;
      }
    }
  }
}
// Add documentation module JSDoc ?

// remove grid parameter from tetrimo creation. Need to pass grid width & heigth ?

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

// ///////////////////////////////////////////////////////////////////
// Constant & parameters definition
// ///////////////////////////////////////////////////////////////////

// Debug & log
const cInputEventsDebug         = false;        // Debug Keyboard detection
const cScoringDebug             = false;        // DebudFlag
const cDebugSamePiece           = false;         // only use one piece (no random)
const cDebugPieceID             = "P";          // 
const cDebugBotAttack           = true;         // activate keyboard to capture attack key
const cDebugGridClass           = false;         // activate keyboard to capture attack key

const cLogError                 = true;         // Log error message
const cLogWarning               = true;         // Log warning message
const cLogInformation           = true;         // Log warning message

// Log constants
const cLogErrorText             = "ERRR";
const cLogWarningText           = "WARN";
const cLogInformationText       = "INFO";
const cLogSeparator             = ";"; 


// Sizing 
const cQueueBatchSize             = 10;           // #Tetrino batch size for the queue
const cNbNextTetriminoToDisplay   = 3;

// Game sizing  
const cNbRows                     = 20;           // Grid is 20 lines
const cNbColumns                  = 10;           // Per 10 Columns
const cDefaultPlayersNb           = 2;
const cMaxPlayersNb               = 2;            // 3 player max

// Display control - Global
const cWidth                      = 800;
const cHeight                     = 550;
const cMainGridsToDisplay         = 2;            // Number of large grids displayed on the screen
const cGameMenuScreen             = "GameMenuScreen";
const cGameBoardScreen            = "GameBoardScreen";
let   gActiveScreen               = cGameMenuScreen;
const cFrameRate                  = 60;

// Display control - Tetris game screen
const cCellSize                   = 20;           // 20 pixels by default
const cBonusDrawSizeFactor        = 0.9;          // Bonus is 90% of cellSize
const cCellSizeSmall              = 7;
const cGridYOffset                = 75;           // Y offset for playes grid
const cTextSize                   = 20;           // Y offset for playes grid
const cGameOverTextSize           = 28;           // Y offset for playes grid
const cNextTetriminoGridXOffset   = 15;           // 15 pixels between grid and next tetriminos
const cAttackColumnCellSizeFactor = 1.5;          // Attack queue display is 1.5 a cell size
const cNextTetriminoZoomFactor    = 0.75; 
const cWeightDarkeningFactor      = 0.6;          // Darken tetrimino in the grid by 40% for each weight unit above 1
const cNextTetriminoHeight        = cCellSize * 2.5 * cNextTetriminoZoomFactor; // Plan two rows per tetrimino
const cHoldTetriminoHeight        = cCellSize * 4.0 * cNextTetriminoZoomFactor; // Up to fout rows for the bat when rotated vertically

// Gameplay
const cActiveAttacksTimeToLive   = cFrameRate * 5; // TimeToLeave between attack reception & ignition


// Speed control
const cRemovedLineDelay           = 200;          // Delay before removing the lines cleared in ms
const cStartLevel                 = 2;            // player starting level
const cKeyRepeatThreshold         = 8;            // threesold for trigerring left-right key repeatition
const cAccelerateDefaultSpeed     = 20;           // when presseing accelerate key, the default speed is level 10 (but can be more depending on active level)

// color
const cColorRed                   = [128,0,0];    // red color
const cWhiteColor                 = [255,255,255];// white color
const cColorYellow                = [255, 255, 0];// Yellow
const cColorCyan                  = [0, 255, 255];// Cyan
const cColorPurple                = [128, 0, 128];// Purple
const cColorGreen                 = [0, 255, 0];  // Green
const cColorBlue                  = [0, 0, 255];  // Blue
const cColorOrange                = [255, 165, 0];// Orange
const cColorMediumGrey            = [128,128,128];// Medium Grey color
const cColorHighLightedCell       = [240,160,160]; // Color for highlighing cells of completed line before they deaseper
const cColorDarkGrey              = 80;           // dark grey color for the tetrimino placed in the grid
const cGreyBackground             = 200;


// Grid Cells values & color
const cTetriminoDefaultColor      = cColorRed;    // default red for falling te
const cTetriminoShadowColor       = [250,200,200];// default light red color for falling te
const cBonusQueueColor            = [200,200,200];//  
const cAttackQueueColor           = [200,200,200];//  
const cHighLightedCell            = "H";          // Cells to be highlightd before removed
const cEmptyPos                   = 0;            // cell grid not filled with  a tetrimino
const cStandardFilledCell         = "F";          // medium grey
const cInfiniteTTL                = -1;           // infinite time to live
const cDefaultCellWeight          = 1;            // each cell weight one per default
const cDefaultCellTimeToLive      = cInfiniteTTL; //
const cDefaultCellEffect          = null;

// player type
const cLocalPlayer                = "local";
const cLocalBotPlayer             = "localBot";
const cBotPlayer                  = "bot";
const cNetworkPlayer              = "network";

// PlayerIDs
const cQueueIDPlayers = Array.from({ length: 8 }, (_, i) => i); //Setup Players IDs with numbers from 1 to 8

// Bot config
const cRandomSelectOneOfBestMove= false;          // when several move have the same score, randomly select one


// holds player data and provides functions to update the score
const cPointPerTetrimino          = 1;            // 10 points for each valid tetrimino placed
const cPointPerLine               = 10;           // 100 points for the first line
const cEventLinesCleared          = "cEventLinesCleared";
const cEventTetriminoAdded        = "cEventTetriminoAdded";
const cEventGameOver              = "cEventGameOver";
const cEventHoldTetrimino         = "cEventHoldTetrimino";
const cEventBonusesWon            = "cEventBonusesWon";
const cEventAttackReceived        = "cEventAttackReceived";
const cEventSwapGrid              = "cEventSwapGrid";
const cEventSendPlusTetrimino     = "cEventSendPlusTetrimino";

// Attack target
const cAttackOwn                  = "own";            // send effect to own player
const cAttackPreviousPlayer       = "AttackPrevious"; // send effect to player scoring before
const cAttackNextPlayer           = "AttackNext";     // send effect to next  player

// Bonus ID
const cBonusAttack                = "A";              // Add a line bonus 
const cBonusSpecialBlocksClear    = "B";              // Special block clear
const cBonusClearLine             = "C";              // clear bottom line
const cBonusGravity               = "G";              // fill all holes with the block above
const cBonusNuke                  = "N";              // Efface tous les blocs du terrain ciblé
const cBonusSwap                  = "S";              // Swap game fields
const cBonusPlus                  = "P";              // Swap Hold with plus tetrimino

// Tetrimino ID
const cPlusTetrimino              = "P";              //  
const cLTetriminoID               = "L";              //  
const cITetriminoID               = "I";              //  
const cZTetriminoID               = "Z";              //  
const cJTetriminoID               = "J";              //  
const cOTetriminoID               = "O";              //  
const cTTetriminoID               = "T";              //  
const cSTetriminoID               = "S";              //  

// Player 1 default keyboard setting
const cP1InputSettings = {
  left: 74, // Keycode for "j"
  right: 76, // Keycode for "l"
  rotateLeft: 75, // Keycode for "k"
  rotateRight: 73, // Keycode for "i"  
  drop: 32, // space
  accelerate: 17, // CTRL
  hold : 72, //h
  attackLeft : 81, //q
  attackOwn : 83, //s
  attackRight : 68 //d
};

// Player 2 default keyboard setting
const cP2iInputSettings = {
  left: 97, // Keycode for numpad 1
  right: 99, // Keycode for numpad 3
  rotateLeft: 98, // Keycode for numpad 2
  rotateRight: 101, // Keycode for numpad 5
  drop: 40,      // down arrow
  accelerate: 38, // up arrow
  hold : 39, // right arrow
  attackLeft : 103, //7 for numpad
  attackOwn : 104, //8
  attackRight : 105 //9
};