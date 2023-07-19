"use strict";
// Tetrimino queue mechanism
// Manages shared Tetrimino sequence and provides methods to get the next Tetrimino and update the queue.
Object.defineProperty(exports, "__esModule", { value: true });
exports.TetriminoQueue = void 0;
// Import dependencies with Tetrimino class
var constants = require("./constants.js");
var tetrimino_js_1 = require("./tetrimino.js"); // Import Tetrimino class from './Tetrimino' file
var TetriminoQueue = /** @class */ (function () {
    function TetriminoQueue(pBatchSize, pMaxNbPlayers) {
        // Queue configuration
        this.batchSize = pBatchSize;
        this.nbTetriminoShapes = this.calculateNbTetriminoShapes();
        this.tetriminoShapesKeys = Object.keys(tetrimino_js_1.Tetrimino.shapesTypes);
        this.sumOfDefinedProbabilities = 0;
        for (var _i = 0, _a = this.tetriminoShapesKeys; _i < _a.length; _i++) {
            var key = _a[_i];
            this.sumOfDefinedProbabilities += tetrimino_js_1.Tetrimino.shapesTypes[key].probability;
        }
        // Status
        this.playersPositions = Array(pMaxNbPlayers).fill(0);
        this.playersDone = 0;
        // Related Objects handler
        this.tetriminoQueue = [];
        // Setup Queue
        this.generateBatch();
    }
    // Determine the number of shapes to be used (with probability greater than 0)
    // Return the number of shapes
    TetriminoQueue.prototype.calculateNbTetriminoShapes = function () {
        var shapesTypes = tetrimino_js_1.Tetrimino.shapesTypes;
        var count = 0;
        for (var key in shapesTypes) {
            if (shapesTypes.hasOwnProperty(key)) {
                if (shapesTypes[key].probability > 0) {
                    count++;
                }
            }
        }
        return count;
    };
    // Return a random tetrimino shapeType ID based on each shape's probability
    // Return null if no tetrimino has been found
    TetriminoQueue.prototype.getRandomTetriminoID = function () {
        var randomValue = Math.random() * this.sumOfDefinedProbabilities;
        var cumulativeProbability = 0;
        for (var _i = 0, _a = this.tetriminoShapesKeys; _i < _a.length; _i++) {
            var key = _a[_i];
            cumulativeProbability += tetrimino_js_1.Tetrimino.shapesTypes[key].probability;
            if (randomValue < cumulativeProbability) {
                return key;
            }
        }
        if (constants.cLogError == true) {
            console.log(constants.cLogErrorText +
                constants.cLogSeparator +
                "TetriminoQueue.getRandomTetriminoID()" +
                constants.cLogSeparator +
                "Unable to allocate a tetrimino shape.");
        }
        return null;
    };
    // Generate batchSize tetrimino shapes in the queue
    TetriminoQueue.prototype.generateBatch = function () {
        for (var i = 0; i < this.batchSize; i++) {
            if (constants.cDebugSamePiece) {
                this.tetriminoQueue.push(constants.cDebugPieceID);
            }
            else {
                var tetriminoShapeID = this.getRandomTetriminoID();
                if (tetriminoShapeID != null) {
                    this.tetriminoQueue.push(tetriminoShapeID);
                }
            }
        }
    };
    // Get the next tetrimino shape in the queue for the PlayerID/index
    // Generate new tetrimino shapes when the queue gets less than batchSize items
    // Remove tetrimino shapes in queue when they have been used by all active players
    TetriminoQueue.prototype.getNext = function (pPlayerIndex) {
        var _this = this;
        var playerShapePosition = this.playersPositions[pPlayerIndex];
        var nextTetrimino = this.tetriminoQueue[playerShapePosition];
        this.playersPositions[pPlayerIndex]++;
        var allPlayersDone = this.playersPositions.every(function (pPosition) {
            return (pPosition > playerShapePosition ||
                pPosition === _this.tetriminoQueue.length);
        });
        if (allPlayersDone) {
            this.tetriminoQueue.shift();
            this.playersPositions = this.playersPositions.map(function (pPosition) { return pPosition - 1; });
        }
        if (this.playersPositions[pPlayerIndex] >= this.tetriminoQueue.length) {
            this.generateBatch();
        }
        return nextTetrimino;
    };
    // Return an array with the list of next shapes for the player
    TetriminoQueue.prototype.readNext = function (pPlayerID, pNumberOfShapes) {
        var playerShapePosition = this.playersPositions[pPlayerID];
        var nextPieces = [];
        for (var i = 0; i < pNumberOfShapes; i++) {
            if (playerShapePosition + i >= this.tetriminoQueue.length) {
                this.generateBatch();
            }
            nextPieces.push(this.tetriminoQueue[playerShapePosition + i]);
        }
        return nextPieces;
    };
    return TetriminoQueue;
}());
exports.TetriminoQueue = TetriminoQueue;
