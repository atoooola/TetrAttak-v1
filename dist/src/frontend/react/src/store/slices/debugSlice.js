import { createSlice } from '@reduxjs/toolkit';
const initialState = {
    enabled: process.env.NODE_ENV === 'development',
    panelVisible: false,
    showGrid: false,
    showFPS: true,
    showMetrics: true,
    showEventLog: false,
    showGameState: false,
    logLevel: 'info',
    maxLogEntries: 1000,
    logs: [],
    metrics: {
        fps: 0,
        memoryUsage: 0,
        renderTime: 0,
        updateTime: 0,
        networkLatency: 0,
        eventQueueSize: 0,
    },
    gameStateInspector: {
        selectedPlayer: null,
        showInternals: false,
        autoRefresh: true,
        refreshInterval: 1000,
    },
    networking: {
        showWebSocketEvents: false,
        showAPIRequests: false,
        mockLatency: 0,
        simulateErrors: false,
    },
    performance: {
        profileMode: false,
        trackRenderTime: true,
        trackMemoryLeaks: false,
        slowMotionFactor: 1.0,
    },
};
const debugSlice = createSlice({
    name: 'debug',
    initialState,
    reducers: {
        toggleDebugMode: (state) => {
            state.enabled = !state.enabled;
            if (!state.enabled) {
                state.panelVisible = false;
            }
        },
        toggleDebugPanel: (state) => {
            if (state.enabled) {
                state.panelVisible = !state.panelVisible;
            }
        },
        setDebugOption: (state, action) => {
            const { key, value } = action.payload;
            if (key in state) {
                state[key] = value;
            }
        },
        addLog: (state, action) => {
            const log = Object.assign(Object.assign({}, action.payload), { id: crypto.randomUUID(), timestamp: new Date().toISOString() });
            // Check if log level should be recorded
            const levelPriority = { debug: 0, info: 1, warn: 2, error: 3 };
            const currentPriority = levelPriority[state.logLevel];
            const logPriority = levelPriority[log.level];
            if (logPriority >= currentPriority) {
                state.logs.unshift(log);
                // Trim logs if exceeding max entries
                if (state.logs.length > state.maxLogEntries) {
                    state.logs = state.logs.slice(0, state.maxLogEntries);
                }
            }
        },
        clearLogs: (state) => {
            state.logs = [];
        },
        updateMetrics: (state, action) => {
            state.metrics = Object.assign(Object.assign({}, state.metrics), action.payload);
        },
        setGameStateInspector: (state, action) => {
            state.gameStateInspector = Object.assign(Object.assign({}, state.gameStateInspector), action.payload);
        },
        setNetworkingOptions: (state, action) => {
            state.networking = Object.assign(Object.assign({}, state.networking), action.payload);
        },
        setPerformanceOptions: (state, action) => {
            state.performance = Object.assign(Object.assign({}, state.performance), action.payload);
        },
        resetDebugState: (state) => {
            return Object.assign(Object.assign({}, initialState), { enabled: state.enabled });
        },
        exportLogs: (state) => {
            // Trigger log export - will be handled by middleware
            const exportData = {
                logs: state.logs,
                metrics: state.metrics,
                timestamp: new Date().toISOString(),
                gameState: 'will_be_injected_by_middleware',
            };
            state._exportRequest = exportData;
        },
    },
});
export const { toggleDebugMode, toggleDebugPanel, setDebugOption, addLog, clearLogs, updateMetrics, setGameStateInspector, setNetworkingOptions, setPerformanceOptions, resetDebugState, exportLogs, } = debugSlice.actions;
export default debugSlice.reducer;
// Selectors
export const selectDebug = (state) => state.debug;
export const selectDebugEnabled = (state) => state.debug.enabled;
export const selectDebugPanelVisible = (state) => state.debug.panelVisible;
export const selectDebugLogs = (state) => state.debug.logs;
export const selectDebugMetrics = (state) => state.debug.metrics;
export const selectGameStateInspector = (state) => state.debug.gameStateInspector;
export const selectNetworkingOptions = (state) => state.debug.networking;
export const selectPerformanceOptions = (state) => state.debug.performance;
// Helper selector for filtered logs
export const selectFilteredLogs = (category) => (state) => {
    if (!category)
        return state.debug.logs;
    return state.debug.logs.filter(log => log.category === category);
};
//# sourceMappingURL=debugSlice.js.map