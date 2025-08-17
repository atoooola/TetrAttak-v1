import { createSlice } from '@reduxjs/toolkit';
// Default configuration based on TETR.IO standards
const DEFAULT_CONFIG = {
    controls: {
        moveLeft: 'ArrowLeft',
        moveRight: 'ArrowRight',
        softDrop: 'ArrowDown',
        hardDrop: 'Space',
        rotateCW: 'ArrowUp',
        rotateCCW: 'KeyZ',
        rotate180: 'KeyA',
        hold: 'KeyC',
        restart: 'KeyR',
        pause: 'Escape',
    },
    handling: {
        das: 167,
        arr: 33,
        sdf: 1,
        safelock: true,
        cancellation: true,
    },
    graphics: {
        preset: 'HIGH',
        showGrid: true,
        showGhost: true,
        animations: true,
        particles: true,
        backgroundEffects: true,
        uiScale: 1.0,
    },
    audio: {
        masterVolume: 80,
        sfxVolume: 75,
        musicVolume: 60,
        uiSoundsEnabled: true,
        voiceEnabled: false,
    },
    gameplay: {
        ghostPiece: true,
        holdEnabled: true,
        infiniteMovement: false,
        lockDelay: 500,
        clearDelay: 400,
        matrixSize: {
            width: 10,
            height: 20,
            bufferZone: 20,
        },
    },
    interface: {
        showNextPieces: 5,
        showHoldPiece: true,
        showStats: true,
        showTimer: true,
        showKeybinds: false,
        theme: 'dark',
    },
    lastUpdated: new Date().toISOString(),
    version: '1.0.0',
};
const initialState = {
    isPlaying: false,
    isPaused: false,
    gameMode: 'solo',
    currentRoom: null,
    players: [],
    gameConfig: DEFAULT_CONFIG,
    quickStartEnabled: true,
};
const gameSlice = createSlice({
    name: 'game',
    initialState,
    reducers: {
        updateConfig: (state, action) => {
            state.gameConfig = Object.assign(Object.assign(Object.assign({}, state.gameConfig), action.payload), { lastUpdated: new Date().toISOString() });
            // Persist to localStorage
            localStorage.setItem('tetrattack_config', JSON.stringify(state.gameConfig));
        },
        startQuickGame: (state, action) => {
            state.isPlaying = true;
            state.gameMode = 'solo';
            state.isPaused = false;
            // Store quick game mode for game initialization
            state.gameConfig = Object.assign(Object.assign({}, state.gameConfig), { gameplay: Object.assign({}, state.gameConfig.gameplay) });
        },
        joinRoom: (state, action) => {
            state.currentRoom = action.payload;
            state.gameMode = 'multiplayer';
            state.isPlaying = false; // Will be set to true when game starts
        },
        leaveRoom: (state) => {
            state.currentRoom = null;
            state.gameMode = 'solo';
            state.players = [];
        },
        setDebugMode: (state, action) => {
            if (action.payload) {
                state.gameMode = 'debug';
            }
            else {
                state.gameMode = state.currentRoom ? 'multiplayer' : 'solo';
            }
        },
        updatePlayers: (state, action) => {
            state.players = action.payload;
        },
        updatePlayerScore: (state, action) => {
            const { playerId, score, level } = action.payload;
            const player = state.players.find(p => p.id === playerId);
            if (player) {
                player.score = score;
                player.level = level;
            }
        },
        pauseGame: (state) => {
            if (state.isPlaying) {
                state.isPaused = true;
            }
        },
        resumeGame: (state) => {
            if (state.isPlaying) {
                state.isPaused = false;
            }
        },
        endGame: (state, action) => {
            state.isPlaying = false;
            state.isPaused = false;
            // Store game results for statistics
        },
        resetGame: (state) => {
            state.isPlaying = false;
            state.isPaused = false;
            state.players = [];
            if (!state.currentRoom) {
                state.gameMode = 'solo';
            }
        },
        loadConfigFromStorage: (state) => {
            const stored = localStorage.getItem('tetrattack_config');
            if (stored) {
                try {
                    const config = JSON.parse(stored);
                    state.gameConfig = Object.assign(Object.assign({}, DEFAULT_CONFIG), config);
                }
                catch (error) {
                    console.error('Failed to load config from storage:', error);
                    state.gameConfig = DEFAULT_CONFIG;
                }
            }
        },
        resetConfigToDefaults: (state, action) => {
            const { sections } = action.payload;
            if (sections && sections.length > 0) {
                // Reset specific sections
                sections.forEach(section => {
                    if (section in DEFAULT_CONFIG) {
                        state.gameConfig[section] = DEFAULT_CONFIG[section];
                    }
                });
            }
            else {
                // Reset entire config
                state.gameConfig = Object.assign(Object.assign({}, DEFAULT_CONFIG), { lastUpdated: new Date().toISOString() });
            }
            localStorage.setItem('tetrattack_config', JSON.stringify(state.gameConfig));
        },
        toggleQuickStart: (state) => {
            state.quickStartEnabled = !state.quickStartEnabled;
        },
    },
});
export const { updateConfig, startQuickGame, joinRoom, leaveRoom, setDebugMode, updatePlayers, updatePlayerScore, pauseGame, resumeGame, endGame, resetGame, loadConfigFromStorage, resetConfigToDefaults, toggleQuickStart, } = gameSlice.actions;
export default gameSlice.reducer;
// Selectors
export const selectGame = (state) => state.game;
export const selectGameConfig = (state) => state.game.gameConfig;
export const selectIsPlaying = (state) => state.game.isPlaying;
export const selectGameMode = (state) => state.game.gameMode;
export const selectCurrentRoom = (state) => state.game.currentRoom;
export const selectPlayers = (state) => state.game.players;
export const selectQuickStartEnabled = (state) => state.game.quickStartEnabled;
export const selectGameLoading = (state) => state.game.loading;
export const selectDebugEnabled = (state) => state.game.debugMode;
//# sourceMappingURL=gameSlice.js.map