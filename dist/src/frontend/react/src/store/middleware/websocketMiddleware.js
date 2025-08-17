// WebSocket middleware for real-time features
export const websocketMiddleware = (store) => {
    const connection = {
        ws: null,
        reconnectAttempts: 0,
        maxReconnectAttempts: 5,
        reconnectDelay: 3000,
        heartbeatInterval: null,
        isConnecting: false,
        isAuthenticated: false,
    };
    const connect = () => {
        var _a;
        if (connection.isConnecting || ((_a = connection.ws) === null || _a === void 0 ? void 0 : _a.readyState) === WebSocket.OPEN) {
            return;
        }
        connection.isConnecting = true;
        const state = store.getState();
        if (!state.auth.token) {
            console.warn('Cannot connect WebSocket: No authentication token');
            connection.isConnecting = false;
            return;
        }
        const wsUrl = `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws`;
        connection.ws = new WebSocket(wsUrl);
        connection.ws.onopen = () => {
            console.log('WebSocket connected');
            connection.isConnecting = false;
            connection.reconnectAttempts = 0;
            // Authenticate with the server
            authenticate();
            // Start heartbeat
            startHeartbeat();
            // Dispatch connection success
            store.dispatch({
                type: 'websocket/connected',
                payload: { timestamp: new Date().toISOString() },
            });
        };
        connection.ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                handleWebSocketMessage(data);
            }
            catch (error) {
                console.error('Failed to parse WebSocket message:', error);
            }
        };
        connection.ws.onclose = (event) => {
            console.log('WebSocket disconnected:', event.code, event.reason);
            connection.isAuthenticated = false;
            stopHeartbeat();
            store.dispatch({
                type: 'websocket/disconnected',
                payload: {
                    code: event.code,
                    reason: event.reason,
                    timestamp: new Date().toISOString(),
                },
            });
            // Attempt to reconnect if not a normal closure
            if (event.code !== 1000 && connection.reconnectAttempts < connection.maxReconnectAttempts) {
                scheduleReconnect();
            }
        };
        connection.ws.onerror = (error) => {
            console.error('WebSocket error:', error);
            store.dispatch({
                type: 'debug/addLog',
                payload: {
                    level: 'error',
                    message: 'WebSocket connection error',
                    data: error,
                    category: 'websocket',
                },
            });
        };
    };
    const disconnect = () => {
        if (connection.ws) {
            connection.ws.close(1000, 'User disconnected');
            connection.ws = null;
        }
        stopHeartbeat();
    };
    const authenticate = () => {
        const state = store.getState();
        if (connection.ws && state.auth.token) {
            const authMessage = {
                type: 'auth',
                token: state.auth.token,
                clientVersion: '1.0.0',
                timestamp: new Date().toISOString(),
            };
            connection.ws.send(JSON.stringify(authMessage));
        }
    };
    const startHeartbeat = () => {
        connection.heartbeatInterval = setInterval(() => {
            var _a;
            if (((_a = connection.ws) === null || _a === void 0 ? void 0 : _a.readyState) === WebSocket.OPEN) {
                connection.ws.send(JSON.stringify({ type: 'ping' }));
            }
        }, 30000); // 30 seconds
    };
    const stopHeartbeat = () => {
        if (connection.heartbeatInterval) {
            clearInterval(connection.heartbeatInterval);
            connection.heartbeatInterval = null;
        }
    };
    const scheduleReconnect = () => {
        connection.reconnectAttempts++;
        const delay = connection.reconnectDelay * Math.pow(2, connection.reconnectAttempts - 1);
        console.log(`Scheduling WebSocket reconnect in ${delay}ms (attempt ${connection.reconnectAttempts})`);
        setTimeout(() => {
            if (connection.reconnectAttempts <= connection.maxReconnectAttempts) {
                connect();
            }
        }, delay);
    };
    const handleWebSocketMessage = (data) => {
        const state = store.getState();
        // Log WebSocket events if debugging is enabled
        if (state.debug.networking.showWebSocketEvents) {
            store.dispatch({
                type: 'debug/addLog',
                payload: {
                    level: 'debug',
                    message: `WebSocket event: ${data.type}`,
                    data,
                    category: 'websocket',
                },
            });
        }
        switch (data.type) {
            case 'auth_success':
                connection.isAuthenticated = true;
                console.log('WebSocket authentication successful');
                break;
            case 'auth_failed':
                console.error('WebSocket authentication failed');
                disconnect();
                break;
            case 'pong':
                // Heartbeat response - no action needed
                break;
            case 'profile_updated': {
                const event = data;
                store.dispatch({
                    type: 'auth/updateProfile',
                    payload: { [event.data.field]: event.data.newValue },
                });
                break;
            }
            case 'stats_updated': {
                const event = data;
                // Update leaderboard if the user's stats changed
                store.dispatch({
                    type: 'leaderboard/handleStatsUpdate',
                    payload: {
                        userId: data.userId,
                        gamesPlayed: event.data.gameResult.performance.apm > 0 ? 1 : 0, // Simplified
                        winRate: event.data.gameResult.result === 'win' ? 100 : 0, // Simplified
                        averageApm: event.data.gameResult.performance.apm,
                        averagePps: event.data.gameResult.performance.pps,
                    },
                });
                break;
            }
            case 'achievement_unlocked': {
                const event = data;
                store.dispatch({
                    type: 'auth/achievementUnlocked',
                    payload: {
                        id: event.data.achievementId,
                        name: event.data.name,
                        points: event.data.points,
                        unlockedAt: event.data.unlockedAt,
                    },
                });
                // Show notification (could be handled by UI component)
                store.dispatch({
                    type: 'ui/showNotification',
                    payload: {
                        type: 'achievement',
                        title: 'Achievement Unlocked!',
                        message: event.data.name,
                        points: event.data.points,
                        duration: 5000,
                    },
                });
                break;
            }
            case 'rank_changed': {
                const event = data;
                store.dispatch({
                    type: 'leaderboard/handleRankUpdate',
                    payload: {
                        userId: data.userId,
                        newRank: event.data.newRank,
                        oldRank: event.data.oldRank,
                        newRating: event.data.newRating,
                    },
                });
                break;
            }
            case 'game_invite': {
                // Handle multiplayer game invitations
                store.dispatch({
                    type: 'ui/showNotification',
                    payload: {
                        type: 'game_invite',
                        title: 'Game Invitation',
                        message: `${data.data.fromUsername} invited you to play`,
                        actions: ['Accept', 'Decline'],
                        data: data.data,
                        duration: 10000,
                    },
                });
                break;
            }
            case 'friend_request': {
                // Handle friend requests
                store.dispatch({
                    type: 'ui/showNotification',
                    payload: {
                        type: 'friend_request',
                        title: 'Friend Request',
                        message: `${data.data.fromUsername} sent you a friend request`,
                        actions: ['Accept', 'Decline'],
                        data: data.data,
                        duration: 10000,
                    },
                });
                break;
            }
            case 'system_announcement': {
                // Handle system-wide announcements
                store.dispatch({
                    type: 'ui/showNotification',
                    payload: {
                        type: 'system',
                        title: data.data.title,
                        message: data.data.message,
                        priority: data.data.priority || 'normal',
                        duration: data.data.duration || 8000,
                    },
                });
                break;
            }
            default:
                console.log('Unhandled WebSocket event:', data.type);
        }
    };
    const sendMessage = (message) => {
        var _a;
        if (((_a = connection.ws) === null || _a === void 0 ? void 0 : _a.readyState) === WebSocket.OPEN && connection.isAuthenticated) {
            connection.ws.send(JSON.stringify(message));
        }
        else {
            console.warn('Cannot send WebSocket message: not connected or not authenticated');
        }
    };
    return (next) => (action) => {
        switch (action.type) {
            case 'websocket/connect': {
                connect();
                break;
            }
            case 'websocket/disconnect': {
                disconnect();
                break;
            }
            case 'auth/loginSuccess': {
                // Auto-connect WebSocket after successful login
                setTimeout(connect, 1000);
                break;
            }
            case 'auth/logout': {
                // Disconnect WebSocket on logout
                disconnect();
                break;
            }
            case 'websocket/send': {
                sendMessage(action.payload);
                break;
            }
            case 'game/joinRoom': {
                // Send room join event
                sendMessage({
                    type: 'join_room',
                    roomCode: action.payload.code,
                    timestamp: new Date().toISOString(),
                });
                break;
            }
            case 'game/leaveRoom': {
                // Send room leave event
                sendMessage({
                    type: 'leave_room',
                    timestamp: new Date().toISOString(),
                });
                break;
            }
            case 'game/updateGameState': {
                // Send real-time game state updates during multiplayer
                const state = store.getState();
                if (state.game.gameMode === 'multiplayer' && state.game.currentRoom) {
                    sendMessage({
                        type: 'game_state_update',
                        roomId: state.game.currentRoom.id,
                        gameState: action.payload,
                        timestamp: new Date().toISOString(),
                    });
                }
                break;
            }
        }
        return next(action);
    };
};
// Action creators for WebSocket integration
export const websocketActions = {
    connect: () => ({ type: 'websocket/connect' }),
    disconnect: () => ({ type: 'websocket/disconnect' }),
    send: (message) => ({
        type: 'websocket/send',
        payload: message,
    }),
};
//# sourceMappingURL=websocketMiddleware.js.map