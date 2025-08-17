import { configureStore } from '@reduxjs/toolkit';
import { authApi } from './api/authApi';
import { gameApi } from './api/gameApi';
import { profileApi } from './api/profileApi';
import authSlice from './slices/authSlice';
import gameSlice from './slices/gameSlice';
import debugSlice from './slices/debugSlice';
import leaderboardSlice from './slices/leaderboardSlice';
import { gameEngineMiddleware } from './middleware/gameEngineMiddleware';
import { websocketMiddleware } from './middleware/websocketMiddleware';
export const store = configureStore({
    reducer: {
        auth: authSlice,
        game: gameSlice,
        debug: debugSlice,
        leaderboard: leaderboardSlice,
        [authApi.reducerPath]: authApi.reducer,
        [gameApi.reducerPath]: gameApi.reducer,
        [profileApi.reducerPath]: profileApi.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({
        serializableCheck: {
            ignoredActions: [
                'persist/PERSIST',
                'persist/REHYDRATE',
                'auth/loginSuccess',
                'game/updateGameState',
            ],
            ignoredPaths: ['game.p5Instance', 'game.gameInstance'],
        },
    }).concat(authApi.middleware, gameApi.middleware, profileApi.middleware, gameEngineMiddleware, websocketMiddleware),
    devTools: process.env.NODE_ENV !== 'production',
});
// Typed hooks
export { useAppDispatch, useAppSelector } from './hooks';
//# sourceMappingURL=index.js.map