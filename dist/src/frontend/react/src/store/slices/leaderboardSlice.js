import { createSlice } from '@reduxjs/toolkit';
const defaultFilters = {
    gameMode: 'solo',
    timeframe: 'all-time',
    region: 'global',
    minGames: 10,
};
const initialState = {
    entries: [],
    loading: false,
    error: null,
    currentPage: 1,
    totalPages: 0,
    totalEntries: 0,
    entriesPerPage: 50,
    filters: defaultFilters,
    userRank: null,
    userEntry: null,
    lastUpdated: null,
    autoRefresh: true,
    refreshInterval: 30000, // 30 seconds
    favoriteUsers: JSON.parse(localStorage.getItem('tetrattack_favorite_users') || '[]'),
    viewMode: 'table',
    sortBy: 'rank',
    sortOrder: 'asc',
};
const leaderboardSlice = createSlice({
    name: 'leaderboard',
    initialState,
    reducers: {
        fetchStart: (state) => {
            state.loading = true;
            state.error = null;
        },
        fetchSuccess: (state, action) => {
            const { entries, totalPages, totalEntries, userRank, userEntry } = action.payload;
            state.entries = entries;
            state.totalPages = totalPages;
            state.totalEntries = totalEntries;
            state.loading = false;
            state.error = null;
            state.lastUpdated = new Date().toISOString();
            if (userRank !== undefined) {
                state.userRank = userRank;
            }
            if (userEntry) {
                state.userEntry = userEntry;
            }
        },
        fetchFailure: (state, action) => {
            state.loading = false;
            state.error = action.payload;
        },
        setFilters: (state, action) => {
            state.filters = Object.assign(Object.assign({}, state.filters), action.payload);
            state.currentPage = 1; // Reset to first page when filters change
        },
        setPage: (state, action) => {
            state.currentPage = action.payload;
        },
        setSorting: (state, action) => {
            state.sortBy = action.payload.sortBy;
            state.sortOrder = action.payload.sortOrder;
            // Sort current entries immediately
            state.entries.sort((a, b) => {
                const aValue = a[state.sortBy];
                const bValue = b[state.sortBy];
                if (typeof aValue === 'string' && typeof bValue === 'string') {
                    return state.sortOrder === 'asc'
                        ? aValue.localeCompare(bValue)
                        : bValue.localeCompare(aValue);
                }
                if (typeof aValue === 'number' && typeof bValue === 'number') {
                    return state.sortOrder === 'asc'
                        ? aValue - bValue
                        : bValue - aValue;
                }
                return 0;
            });
        },
        setViewMode: (state, action) => {
            state.viewMode = action.payload;
        },
        toggleAutoRefresh: (state) => {
            state.autoRefresh = !state.autoRefresh;
        },
        setRefreshInterval: (state, action) => {
            state.refreshInterval = Math.max(5000, action.payload); // Minimum 5 seconds
        },
        addFavoriteUser: (state, action) => {
            const userId = action.payload;
            if (!state.favoriteUsers.includes(userId)) {
                state.favoriteUsers.push(userId);
                localStorage.setItem('tetrattack_favorite_users', JSON.stringify(state.favoriteUsers));
            }
        },
        removeFavoriteUser: (state, action) => {
            const userId = action.payload;
            state.favoriteUsers = state.favoriteUsers.filter(id => id !== userId);
            localStorage.setItem('tetrattack_favorite_users', JSON.stringify(state.favoriteUsers));
        },
        updateUserEntry: (state, action) => {
            if (state.userEntry) {
                state.userEntry = Object.assign(Object.assign({}, state.userEntry), action.payload);
            }
            // Update in main entries if present
            const entryIndex = state.entries.findIndex(entry => entry.isCurrentUser);
            if (entryIndex !== -1) {
                state.entries[entryIndex] = Object.assign(Object.assign({}, state.entries[entryIndex]), action.payload);
            }
        },
        highlightUser: (state, action) => {
            // Mark user as highlighted in entries
            state.entries.forEach(entry => {
                entry.isCurrentUser = entry.userId === action.payload;
            });
        },
        resetFilters: (state) => {
            state.filters = defaultFilters;
            state.currentPage = 1;
        },
        clearError: (state) => {
            state.error = null;
        },
        // Real-time leaderboard updates
        handleRankUpdate: (state, action) => {
            const { userId, newRank, newRating } = action.payload;
            // Update user's own rank if it's them
            if (state.userEntry && state.userEntry.userId === userId) {
                state.userRank = newRank;
                state.userEntry.rank = newRank;
                state.userEntry.rating = newRating;
            }
            // Update in entries list
            const entryIndex = state.entries.findIndex(entry => entry.userId === userId);
            if (entryIndex !== -1) {
                state.entries[entryIndex].rank = newRank;
                state.entries[entryIndex].rating = newRating;
            }
        },
        // Handle real-time entry updates (new games played, stats updated)
        handleStatsUpdate: (state, action) => {
            const { userId, gamesPlayed, winRate, averageApm, averagePps } = action.payload;
            // Update user entry
            if (state.userEntry && state.userEntry.userId === userId) {
                Object.assign(state.userEntry, { gamesPlayed, winRate, averageApm, averagePps });
            }
            // Update in entries list
            const entryIndex = state.entries.findIndex(entry => entry.userId === userId);
            if (entryIndex !== -1) {
                Object.assign(state.entries[entryIndex], { gamesPlayed, winRate, averageApm, averagePps });
            }
        },
    },
});
export const { fetchStart, fetchSuccess, fetchFailure, setFilters, setPage, setSorting, setViewMode, toggleAutoRefresh, setRefreshInterval, addFavoriteUser, removeFavoriteUser, updateUserEntry, highlightUser, resetFilters, clearError, handleRankUpdate, handleStatsUpdate, } = leaderboardSlice.actions;
export default leaderboardSlice.reducer;
// Selectors
export const selectLeaderboard = (state) => state.leaderboard;
export const selectLeaderboardEntries = (state) => state.leaderboard.entries;
export const selectLeaderboardLoading = (state) => state.leaderboard.loading;
export const selectLeaderboardError = (state) => state.leaderboard.error;
export const selectLeaderboardFilters = (state) => state.leaderboard.filters;
export const selectUserRank = (state) => state.leaderboard.userRank;
export const selectUserEntry = (state) => state.leaderboard.userEntry;
export const selectFavoriteUsers = (state) => state.leaderboard.favoriteUsers;
export const selectLeaderboardPagination = (state) => ({
    currentPage: state.leaderboard.currentPage,
    totalPages: state.leaderboard.totalPages,
    totalEntries: state.leaderboard.totalEntries,
    entriesPerPage: state.leaderboard.entriesPerPage,
});
// Helper selectors
export const selectTopPlayers = (count = 10) => (state) => state.leaderboard.entries.slice(0, count);
export const selectFavoriteEntries = (state) => state.leaderboard.entries.filter(entry => state.leaderboard.favoriteUsers.includes(entry.userId));
//# sourceMappingURL=leaderboardSlice.js.map