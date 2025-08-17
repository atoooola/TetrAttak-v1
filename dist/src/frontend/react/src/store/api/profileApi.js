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
    baseUrl: '/api/profile',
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
export const profileApi = createApi({
    reducerPath: 'profileApi',
    baseQuery,
    tagTypes: ['Profile', 'Leaderboard', 'UserStats', 'Friends'],
    endpoints: (builder) => ({
        // User profile endpoints
        getUserProfile: builder.query({
            query: (userId) => `/${userId}`,
            providesTags: ['Profile'],
        }),
        updateUserProfile: builder.mutation({
            query: ({ userId, updates }) => ({
                url: `/${userId}`,
                method: 'PATCH',
                body: updates,
            }),
            invalidatesTags: ['Profile'],
        }),
        // Leaderboard endpoints
        getLeaderboard: builder.query({
            query: (params) => ({
                url: '/leaderboard',
                params,
            }),
            providesTags: ['Leaderboard'],
        }),
        getUserRank: builder.query({
            query: (params) => ({
                url: '/rank',
                params,
            }),
            providesTags: ['UserStats'],
        }),
        // User statistics endpoints
        getUserStats: builder.query({
            query: (_a) => {
                var { userId } = _a, params = __rest(_a, ["userId"]);
                return ({
                    url: `/${userId}/stats`,
                    params,
                });
            },
            providesTags: ['UserStats'],
        }),
        compareStats: builder.query({
            query: (params) => ({
                url: '/compare',
                params: Object.assign(Object.assign({}, params), { userIds: params.userIds.join(',') }),
            }),
        }),
        // Friends system endpoints
        getFriends: builder.query({
            query: () => '/friends',
            providesTags: ['Friends'],
        }),
        sendFriendRequest: builder.mutation({
            query: ({ userId }) => ({
                url: `/friends/request/${userId}`,
                method: 'POST',
            }),
            invalidatesTags: ['Friends'],
        }),
        acceptFriendRequest: builder.mutation({
            query: ({ userId }) => ({
                url: `/friends/accept/${userId}`,
                method: 'POST',
            }),
            invalidatesTags: ['Friends'],
        }),
        rejectFriendRequest: builder.mutation({
            query: ({ userId }) => ({
                url: `/friends/reject/${userId}`,
                method: 'POST',
            }),
            invalidatesTags: ['Friends'],
        }),
        removeFriend: builder.mutation({
            query: ({ userId }) => ({
                url: `/friends/${userId}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Friends'],
        }),
        // Search and discovery
        searchUsers: builder.query({
            query: (params) => ({
                url: '/search',
                params,
            }),
        }),
        getTopPlayers: builder.query({
            query: (params) => ({
                url: '/top-players',
                params,
            }),
            providesTags: ['Leaderboard'],
        }),
        // Activity and achievements
        getUserActivity: builder.query({
            query: (_a) => {
                var { userId } = _a, params = __rest(_a, ["userId"]);
                return ({
                    url: `/${userId}/activity`,
                    params,
                });
            },
        }),
        getGlobalActivity: builder.query({
            query: (params) => ({
                url: '/activity/global',
                params,
            }),
        }),
        // Reporting and moderation
        reportUser: builder.mutation({
            query: (reportData) => ({
                url: '/report',
                method: 'POST',
                body: reportData,
            }),
        }),
        blockUser: builder.mutation({
            query: ({ userId }) => ({
                url: `/block/${userId}`,
                method: 'POST',
            }),
        }),
        unblockUser: builder.mutation({
            query: ({ userId }) => ({
                url: `/block/${userId}`,
                method: 'DELETE',
            }),
        }),
        getBlockedUsers: builder.query({
            query: () => '/blocked',
        }),
    }),
});
export const { useGetUserProfileQuery, useUpdateUserProfileMutation, useGetLeaderboardQuery, useGetUserRankQuery, useGetUserStatsQuery, useCompareStatsQuery, useGetFriendsQuery, useSendFriendRequestMutation, useAcceptFriendRequestMutation, useRejectFriendRequestMutation, useRemoveFriendMutation, useSearchUsersQuery, useGetTopPlayersQuery, useGetUserActivityQuery, useGetGlobalActivityQuery, useReportUserMutation, useBlockUserMutation, useUnblockUserMutation, useGetBlockedUsersQuery, } = profileApi;
//# sourceMappingURL=profileApi.js.map