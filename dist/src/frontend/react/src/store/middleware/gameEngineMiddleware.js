// Game engine integration middleware
export const gameEngineMiddleware = (store) => {
    let gameInstance = null;
    let eventListeners = new Map();
    // Initialize game instance when available
    const initializeGameEngine = (instance) => {
        gameInstance = instance;
        // Set up event listeners for game events
        setupGameEventListeners();
        console.log('Game engine middleware initialized');
    };
    const setupGameEventListeners = () => {
        if (!gameInstance)
            return;
        // Game state updates
        const onGameStateUpdate = (gameState) => {
            store.dispatch({
                type: 'game/updateGameState',
                payload: gameState,
            });
        };
        // Player score updates
        const onPlayerScoreUpdate = (data) => {
            store.dispatch({
                type: 'game/updatePlayerScore',
                payload: data,
            });
        };
        // Game completion
        const onGameComplete = (results) => {
            var _a;
            store.dispatch({
                type: 'game/endGame',
                payload: results,
            });
            // Save game statistics
            const state = store.getState();
            if (state.auth.isAuthenticated) {
                // Trigger API call to save game results
                store.dispatch({
                    type: 'gameApi/endGameSession',
                    payload: {
                        sessionId: ((_a = state.game.currentRoom) === null || _a === void 0 ? void 0 : _a.id) || 'local',
                        results: Object.entries(results.finalScores).map(([playerId, score]) => {
                            var _a, _b;
                            return ({
                                playerId,
                                score,
                                stats: ((_b = (_a = gameInstance === null || gameInstance === void 0 ? void 0 : gameInstance.getState()) === null || _a === void 0 ? void 0 : _a.players) === null || _b === void 0 ? void 0 : _b[playerId]) || {},
                            });
                        }),
                    },
                });
            }
        };
        // Debug information updates
        const onDebugUpdate = (debugData) => {
            if (store.getState().debug.enabled) {
                store.dispatch({
                    type: 'debug/updateMetrics',
                    payload: {
                        fps: debugData.fps,
                        renderTime: debugData.renderTime,
                        updateTime: debugData.updateTime,
                        eventQueueSize: debugData.eventQueueSize,
                    },
                });
            }
        };
        // Error handling
        const onGameError = (error) => {
            store.dispatch({
                type: 'debug/addLog',
                payload: {
                    level: 'error',
                    message: `Game Engine Error: ${error.message}`,
                    data: error,
                    category: 'game-engine',
                },
            });
        };
        // Register event listeners
        eventListeners.set('gameStateUpdate', onGameStateUpdate);
        eventListeners.set('playerScoreUpdate', onPlayerScoreUpdate);
        eventListeners.set('gameComplete', onGameComplete);
        eventListeners.set('debugUpdate', onDebugUpdate);
        eventListeners.set('gameError', onGameError);
        // Attach to game engine
        eventListeners.forEach((callback, event) => {
            gameInstance === null || gameInstance === void 0 ? void 0 : gameInstance.addEventListener(event, callback);
        });
    };
    const cleanupGameEventListeners = () => {
        if (!gameInstance)
            return;
        eventListeners.forEach((callback, event) => {
            gameInstance === null || gameInstance === void 0 ? void 0 : gameInstance.removeEventListener(event, callback);
        });
        eventListeners.clear();
    };
    return (next) => (action) => {
        // Handle game-related actions
        switch (action.type) {
            case 'game/startQuickGame': {
                if (gameInstance) {
                    const state = store.getState();
                    const playerCount = action.payload === 'double' ? 2 : 1;
                    gameInstance.start(playerCount, state.game.gameConfig);
                    // Log game start
                    store.dispatch({
                        type: 'debug/addLog',
                        payload: {
                            level: 'info',
                            message: `Quick game started: ${action.payload} player mode`,
                            category: 'game-session',
                        },
                    });
                }
                break;
            }
            case 'game/pauseGame': {
                if (gameInstance) {
                    gameInstance.pause();
                }
                break;
            }
            case 'game/resumeGame': {
                if (gameInstance) {
                    gameInstance.resume();
                }
                break;
            }
            case 'game/resetGame': {
                if (gameInstance) {
                    gameInstance.stop();
                }
                break;
            }
            case 'game/updateConfig': {
                if (gameInstance) {
                    const state = store.getState();
                    gameInstance.updateConfig(state.game.gameConfig);
                }
                break;
            }
            case 'debug/toggleDebugMode': {
                if (gameInstance) {
                    const state = store.getState();
                    gameInstance.setDebugMode(state.debug.enabled);
                }
                break;
            }
            case 'debug/exportLogs': {
                if (gameInstance) {
                    const replayData = gameInstance.exportReplayData();
                    const state = store.getState();
                    // Enhanced export with game state
                    const exportData = Object.assign(Object.assign({}, state.debug._exportRequest), { gameState: replayData, gameConfig: state.game.gameConfig });
                    // Trigger download
                    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
                        type: 'application/json',
                    });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `tetris-debug-${Date.now()}.json`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                    // Clean up export request
                    delete state.debug._exportRequest;
                }
                break;
            }
            // Initialize game engine when instance is provided
            case 'gameEngine/initialize': {
                initializeGameEngine(action.payload);
                break;
            }
            // Cleanup when app is unmounting
            case 'gameEngine/cleanup': {
                cleanupGameEventListeners();
                gameInstance = null;
                break;
            }
        }
        // Continue to next middleware
        return next(action);
    };
};
// Action creators for game engine integration
export const gameEngineActions = {
    initialize: (gameInstance) => ({
        type: 'gameEngine/initialize',
        payload: gameInstance,
    }),
    cleanup: () => ({
        type: 'gameEngine/cleanup',
    }),
};
//# sourceMappingURL=gameEngineMiddleware.js.map