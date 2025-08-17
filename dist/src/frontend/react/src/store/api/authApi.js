import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
// Base query with authentication
const baseQuery = fetchBaseQuery({
    baseUrl: '/api/auth',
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
// Enhanced base query with token refresh
const baseQueryWithReauth = async (args, api, extraOptions) => {
    let result = await baseQuery(args, api, extraOptions);
    if (result.error && result.error.status === 401) {
        // Try to refresh the token
        const refreshResult = await baseQuery({
            url: '/refresh',
            method: 'POST',
        }, api, extraOptions);
        if (refreshResult.data) {
            // Store the new token
            const { token } = refreshResult.data;
            api.dispatch({ type: 'auth/tokenRefreshed', payload: token });
            // Retry the original query
            result = await baseQuery(args, api, extraOptions);
        }
        else {
            // Refresh failed, logout the user
            api.dispatch({ type: 'auth/logout' });
        }
    }
    return result;
};
export const authApi = createApi({
    reducerPath: 'authApi',
    baseQuery: baseQueryWithReauth,
    tagTypes: ['User', 'Auth'],
    endpoints: (builder) => ({
        // Authentication endpoints
        login: builder.mutation({
            query: (credentials) => ({
                url: '/login',
                method: 'POST',
                body: credentials,
            }),
            invalidatesTags: ['Auth'],
        }),
        register: builder.mutation({
            query: (userData) => ({
                url: '/register',
                method: 'POST',
                body: userData,
            }),
            invalidatesTags: ['Auth'],
        }),
        logout: builder.mutation({
            query: () => ({
                url: '/logout',
                method: 'POST',
            }),
            invalidatesTags: ['Auth', 'User'],
        }),
        refreshToken: builder.mutation({
            query: ({ refreshToken }) => ({
                url: '/refresh',
                method: 'POST',
                body: { refreshToken },
            }),
        }),
        // Profile endpoints
        getProfile: builder.query({
            query: () => '/profile',
            providesTags: ['User'],
        }),
        updateProfile: builder.mutation({
            query: (updates) => ({
                url: '/profile',
                method: 'PATCH',
                body: updates,
            }),
            invalidatesTags: ['User'],
        }),
        changePassword: builder.mutation({
            query: (passwords) => ({
                url: '/change-password',
                method: 'POST',
                body: passwords,
            }),
        }),
        // Account management
        deleteAccount: builder.mutation({
            query: ({ password }) => ({
                url: '/account',
                method: 'DELETE',
                body: { password },
            }),
            invalidatesTags: ['Auth', 'User'],
        }),
        verifyEmail: builder.mutation({
            query: ({ token }) => ({
                url: `/verify-email/${token}`,
                method: 'POST',
            }),
            invalidatesTags: ['User'],
        }),
        resendVerification: builder.mutation({
            query: () => ({
                url: '/resend-verification',
                method: 'POST',
            }),
        }),
        requestPasswordReset: builder.mutation({
            query: ({ email }) => ({
                url: '/forgot-password',
                method: 'POST',
                body: { email },
            }),
        }),
        resetPassword: builder.mutation({
            query: ({ token, newPassword }) => ({
                url: `/reset-password/${token}`,
                method: 'POST',
                body: { password: newPassword },
            }),
        }),
        // Session management
        validateSession: builder.query({
            query: () => '/validate',
            providesTags: ['Auth'],
        }),
        getSessions: builder.query({
            query: () => '/sessions',
        }),
        revokeSession: builder.mutation({
            query: ({ sessionId }) => ({
                url: `/sessions/${sessionId}`,
                method: 'DELETE',
            }),
        }),
        revokeAllSessions: builder.mutation({
            query: () => ({
                url: '/sessions',
                method: 'DELETE',
            }),
        }),
    }),
});
export const { useLoginMutation, useRegisterMutation, useLogoutMutation, useRefreshTokenMutation, useGetProfileQuery, useUpdateProfileMutation, useChangePasswordMutation, useDeleteAccountMutation, useVerifyEmailMutation, useResendVerificationMutation, useRequestPasswordResetMutation, useResetPasswordMutation, useValidateSessionQuery, useGetSessionsQuery, useRevokeSessionMutation, useRevokeAllSessionsMutation, } = authApi;
//# sourceMappingURL=authApi.js.map