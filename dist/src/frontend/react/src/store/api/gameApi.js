var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
const baseQuery = fetchBaseQuery({
    baseUrl: '/api/game',
    prepareHeaders: (headers, { getState }) => {
        const token = getState().auth.token;
        if (token) {
            headers.set('authorization', `Bearer ${token}`);
        }
        headers.set('x-client-version', '1.0.0');
        headers.set('x-request-id', crypto.randomUUID());
        headers.set('content-type', 'application/json');
        return headers;
    },
});
export const gameApi = createApi({
    reducerPath: 'gameApi',
    baseQuery,
    tagTypes: ['GameConfig', 'GameSession', 'GameStats'],
    endpoints: (builder) => ({
        // Configuration endpoints
        getGameConfig: builder.query({
            query: () => '/config',
            providesTags: ['GameConfig'],
        }),
        updateGameConfig: builder.mutation({
            query: (config) => ({
                url: '/config',
                method: 'PATCH',
                body: config,
            }),
            invalidatesTags: ['GameConfig'],
        }),
        resetGameConfig: builder.mutation({
            query: (body) => ({
                url: '/config/reset',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['GameConfig'],
        }),
        exportGameConfig: builder.query({
            query: () => '/config/export',
        }),
        importGameConfig: builder.mutation({
            query: ({ config }) => ({
                url: '/config/import',
                method: 'POST',
                body: { config },
            }),
            invalidatesTags: ['GameConfig'],
        }),
        // Game session endpoints
        createGameSession: builder.mutation({
            query: (sessionData) => ({
                url: '/session',
                method: 'POST',
                body: sessionData,
            }),
            invalidatesTags: ['GameSession'],
        }),
        joinGameSession: builder.mutation({
            query: ({ roomCode }) => ({
                url: `/session/join/${roomCode}`,
                method: 'POST',
            }),
            invalidatesTags: ['GameSession'],
        }),
        leaveGameSession: builder.mutation({
            query: ({ sessionId }) => ({
                url: `/session/${sessionId}/leave`,
                method: 'POST',
            }),
            invalidatesTags: ['GameSession'],
        }),
        getGameSession: builder.query({
            query: (sessionId) => `/session/${sessionId}`,
            providesTags: ['GameSession'],
        }),
        updateGameState: builder.mutation({
            query: (_a) => {
                var { sessionId } = _a, gameState = __rest(_a, ["sessionId"]);
                return ({
                    url: `/session/${sessionId}/state`,
                    method: 'PATCH',
                    body: gameState,
                });
            },
        }),
        endGameSession: builder.mutation({
            query: ({ sessionId, results }) => ({
                url: `/session/${sessionId}/end`,
                method: 'POST',
                body: { results },
            }),
            invalidatesTags: ['GameSession', 'GameStats'],
        }),
        // Game statistics endpoints
        getGameStats: builder.query({
            query: (params) => ({
                url: '/stats',
                params,
            }),
            providesTags: ['GameStats'],
        }),
        getGameHistory: builder.query({
            query: (params) => ({
                url: '/history',
                params,
            }),
        }),
        // Achievements endpoints
        getAchievements: builder.query({
            query: () => '/achievements',
        }),
        // Replay endpoints
        saveReplay: builder.mutation({
            query: (replayData) => ({
                url: '/replays',
                method: 'POST',
                body: replayData,
            }),
        }),
        getReplay: builder.query({
            query: (replayId) => `/replays/${replayId}`,
        }),
        getUserReplays: builder.query({
            query: (params) => ({
                url: '/replays/user',
                params,
            }),
        }),
        deleteReplay: builder.mutation({
            query: (replayId) => ({
                url: `/replays/${replayId}`,
                method: 'DELETE',
            }),
        }),
    }),
});
export const { useGetGameConfigQuery, useUpdateGameConfigMutation, useResetGameConfigMutation, useExportGameConfigQuery, useImportGameConfigMutation, useCreateGameSessionMutation, useJoinGameSessionMutation, useLeaveGameSessionMutation, useGetGameSessionQuery, useUpdateGameStateMutation, useEndGameSessionMutation, useGetGameStatsQuery, useGetGameHistoryQuery, useGetAchievementsQuery, useSaveReplayMutation, useGetReplayQuery, useGetUserReplaysQuery, useDeleteReplayMutation, } = gameApi;
//# sourceMappingURL=gameApi.js.map