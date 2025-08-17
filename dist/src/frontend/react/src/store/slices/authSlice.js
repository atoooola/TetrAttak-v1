import { createSlice } from '@reduxjs/toolkit';
const initialState = {
    user: null,
    token: localStorage.getItem('tetrattack_token'),
    isAuthenticated: false,
    loading: false,
    error: null,
    lastLoginAt: null,
};
const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        loginStart: (state) => {
            state.loading = true;
            state.error = null;
        },
        loginSuccess: (state, action) => {
            state.user = action.payload.user;
            state.token = action.payload.token;
            state.isAuthenticated = true;
            state.loading = false;
            state.error = null;
            state.lastLoginAt = new Date().toISOString();
            localStorage.setItem('tetrattack_token', action.payload.token);
        },
        loginFailure: (state, action) => {
            state.loading = false;
            state.error = action.payload;
            state.isAuthenticated = false;
            state.user = null;
            state.token = null;
            localStorage.removeItem('tetrattack_token');
        },
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            state.loading = false;
            state.error = null;
            state.lastLoginAt = null;
            localStorage.removeItem('tetrattack_token');
        },
        updateProfile: (state, action) => {
            if (state.user) {
                state.user = Object.assign(Object.assign({}, state.user), action.payload);
            }
        },
        achievementUnlocked: (state, action) => {
            // Handle achievement unlock notification
            // This could trigger a toast notification or update achievement state
            console.log('Achievement unlocked:', action.payload.name);
        },
        clearError: (state) => {
            state.error = null;
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        // Initialize auth state from stored token
        initializeAuth: (state) => {
            const token = localStorage.getItem('tetrattack_token');
            if (token) {
                state.token = token;
                // Note: We'll need to validate the token with the server
                // This is just to maintain UI state on page refresh
            }
        },
    },
});
export const { loginStart, loginSuccess, loginFailure, logout, updateProfile, achievementUnlocked, clearError, setLoading, initializeAuth, } = authSlice.actions;
export default authSlice.reducer;
// Selectors
export const selectAuth = (state) => state.auth;
export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthError = (state) => state.auth.error;
//# sourceMappingURL=authSlice.js.map