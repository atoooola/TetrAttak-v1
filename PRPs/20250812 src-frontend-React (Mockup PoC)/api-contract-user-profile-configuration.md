# API Contract: User Profile & Configuration System
*API endpoints for user profile management, game configuration, statistics, and leaderboards based on TETR.IO-inspired design*

## Overview

This API contract defines the backend endpoints required for the user profile and configuration features outlined in the UI Framework v2 planning document. The API follows RESTful principles with real-time capabilities for live statistics updates.

## Base Configuration

```yaml
base_url: https://api.tetrattack.com/v1
authentication: JWT Bearer Token
content_type: application/json
rate_limiting: 100 requests/minute per user
cors_origins: [https://tetrattack.com, https://dev.tetrattack.com]
```

## Authentication Headers

```typescript
interface AuthHeaders {
  'Authorization': `Bearer ${string}` // JWT token
  'X-Client-Version': string          // Frontend version
  'X-Request-ID': string              // Unique request identifier
}
```

---

## 🧑‍💼 User Profile Management

### Get Current User Profile

```http
GET /user/profile
Authorization: Bearer {jwt_token}
```

**Response 200:**
```json
{
  "id": "user_123456789",
  "username": "TETRISPRO",
  "displayName": "Tetris Pro",
  "email": "user@example.com",
  "avatar": "https://cdn.tetrattack.com/avatars/user_123456789.png",
  "createdAt": "2024-01-15T10:30:00Z",
  "lastLoginAt": "2024-03-15T14:22:00Z",
  "profileSettings": {
    "publicProfile": true,
    "showOnlineStatus": true,
    "allowFriendRequests": true,
    "shareStatistics": true
  },
  "gameSettings": {
    "preferredRegion": "US",
    "defaultGameMode": "tetra-league",
    "quickMatchEnabled": true
  },
  "accountStatus": "active",
  "verificationStatus": {
    "email": true,
    "phone": false
  }
}
```

**Error Responses:**
```json
// 401 Unauthorized
{
  "error": "UNAUTHORIZED",
  "message": "Invalid or expired token",
  "code": 4001
}

// 404 Not Found
{
  "error": "USER_NOT_FOUND",
  "message": "User profile not found",
  "code": 4004
}
```

### Update User Profile

```http
PUT /user/profile
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "displayName": "New Display Name",
  "profileSettings": {
    "publicProfile": false,
    "showOnlineStatus": true,
    "allowFriendRequests": false,
    "shareStatistics": true
  },
  "gameSettings": {
    "preferredRegion": "EU",
    "defaultGameMode": "quick-play",
    "quickMatchEnabled": false
  }
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "updatedFields": ["displayName", "profileSettings", "gameSettings"],
  "profile": {
    // Updated profile object
  }
}
```

**Validation Errors 400:**
```json
{
  "error": "VALIDATION_ERROR",
  "message": "Invalid input data",
  "code": 4000,
  "details": [
    {
      "field": "displayName",
      "message": "Display name must be between 3 and 20 characters",
      "code": "INVALID_LENGTH"
    }
  ]
}
```

### Upload Profile Avatar

```http
POST /user/profile/avatar
Authorization: Bearer {jwt_token}
Content-Type: multipart/form-data
```

**Request:**
```
avatar: [File] // Image file (PNG, JPG, WEBP)
```

**Response 200:**
```json
{
  "success": true,
  "avatarUrl": "https://cdn.tetrattack.com/avatars/user_123456789.png",
  "thumbnailUrl": "https://cdn.tetrattack.com/avatars/thumbs/user_123456789.png",
  "uploadedAt": "2024-03-15T14:30:00Z"
}
```

**Error 413:**
```json
{
  "error": "FILE_TOO_LARGE",
  "message": "Avatar file must be under 2MB",
  "code": 4013,
  "maxSize": 2097152
}
```

---

## ⚙️ Game Configuration Management

### Get User Game Configuration

```http
GET /user/config
Authorization: Bearer {jwt_token}
```

**Response 200:**
```json
{
  "controls": {
    "moveLeft": "ArrowLeft",
    "moveRight": "ArrowRight",
    "softDrop": "ArrowDown",
    "hardDrop": "Space",
    "rotateCW": "ArrowUp",
    "rotateCCW": "KeyZ",
    "rotate180": "KeyA",
    "hold": "KeyC",
    "restart": "KeyR",
    "pause": "Escape"
  },
  "handling": {
    "das": 167,           // Delayed Auto Shift (ms)
    "arr": 33,            // Auto Repeat Rate (ms)
    "sdf": 1,             // Soft Drop Factor
    "safelock": true,     // Safe lock enabled
    "cancellation": true  // Cancel moves enabled
  },
  "graphics": {
    "preset": "HIGH",
    "showGrid": true,
    "showGhost": true,
    "animations": true,
    "particles": true,
    "backgroundEffects": true,
    "uiScale": 1.0
  },
  "audio": {
    "masterVolume": 80,
    "sfxVolume": 75,
    "musicVolume": 60,
    "uiSoundsEnabled": true,
    "voiceEnabled": false
  },
  "gameplay": {
    "ghostPiece": true,
    "holdEnabled": true,
    "infiniteMovement": false,
    "lockDelay": 500,
    "clearDelay": 400,
    "matrixSize": {
      "width": 10,
      "height": 20,
      "bufferZone": 20
    }
  },
  "interface": {
    "showNextPieces": 5,
    "showHoldPiece": true,
    "showStats": true,
    "showTimer": true,
    "showKeybinds": false,
    "theme": "dark"
  },
  "lastUpdated": "2024-03-15T14:22:00Z",
  "version": "1.2.0"
}
```

### Update Game Configuration

```http
PUT /user/config
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Request Body (Partial Update):**
```json
{
  "controls": {
    "moveLeft": "KeyA",
    "moveRight": "KeyD"
  },
  "graphics": {
    "preset": "ULTRA",
    "uiScale": 1.2
  },
  "audio": {
    "masterVolume": 90
  }
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Configuration updated successfully",
  "updatedSections": ["controls", "graphics", "audio"],
  "conflicts": [],
  "config": {
    // Complete updated configuration
  }
}
```

**Conflict Detection 409:**
```json
{
  "error": "KEYBIND_CONFLICT",
  "message": "Key binding conflicts detected",
  "code": 4009,
  "conflicts": [
    {
      "key": "KeyA",
      "conflictingActions": ["moveLeft", "rotate180"],
      "suggestion": "Use different keys for conflicting actions"
    }
  ]
}
```

### Reset Configuration to Defaults

```http
POST /user/config/reset
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "sections": ["controls", "graphics"], // Optional: specific sections
  "preset": "GUIDELINE" // Optional: use preset instead of defaults
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Configuration reset successfully",
  "resetSections": ["controls", "graphics"],
  "config": {
    // Reset configuration
  }
}
```

### Get Configuration Presets

```http
GET /config/presets
```

**Response 200:**
```json
{
  "presets": {
    "GUIDELINE": {
      "name": "Guideline Standard",
      "description": "Official Tetris Guideline controls and settings",
      "controls": { /* preset controls */ },
      "handling": { /* preset handling */ }
    },
    "TETR_IO": {
      "name": "TETR.IO Compatible",
      "description": "Settings compatible with TETR.IO defaults",
      "controls": { /* preset controls */ }
    },
    "CLASSIC": {
      "name": "Classic Tetris",
      "description": "Traditional Tetris controls and feel",
      "controls": { /* preset controls */ }
    }
  }
}
```

---

## 📊 User Statistics & Performance

### Get User Statistics Overview

```http
GET /user/stats
Authorization: Bearer {jwt_token}
```

**Response 200:**
```json
{
  "userId": "user_123456789",
  "overallStats": {
    "totalGames": 526,
    "totalPlayTime": "42:18:33",
    "averageGameDuration": "4:51",
    "joinDate": "2024-01-15T10:30:00Z",
    "lastPlayed": "2024-03-15T14:22:00Z",
    "currentLevel": 8,
    "experience": 15420,
    "nextLevelXp": 18000
  },
  "gameModeStats": {
    "tetra-league": {
      "gamesPlayed": 247,
      "wins": 165,
      "losses": 82,
      "winRate": 0.668,
      "rating": 1847,
      "peakRating": 1923,
      "rank": "A-",
      "averageAPM": 85.6,
      "averagePPS": 1.42,
      "status": "intermediate"
    },
    "quick-play": {
      "gamesPlayed": 156,
      "wins": 112,
      "losses": 44,
      "winRate": 0.718,
      "averageScore": 45890,
      "bestScore": 89420,
      "status": "intermediate"
    },
    "40-lines": {
      "gamesPlayed": 89,
      "bestTime": "1:23.45",
      "averageTime": "1:58.12",
      "personalBest": "1:23.45",
      "status": "beginner"
    },
    "blitz": {
      "gamesPlayed": 34,
      "bestScore": 89420,
      "averageScore": 34567,
      "highestLevel": 15,
      "status": "beginner"
    },
    "zen": {
      "gamesPlayed": 0,
      "totalLines": 0,
      "longestSession": "0:00:00",
      "status": "never-played"
    }
  },
  "achievements": {
    "total": 24,
    "unlocked": 8,
    "categories": {
      "gameplay": 3,
      "social": 1,
      "progression": 2,
      "special": 2
    }
  },
  "lastUpdated": "2024-03-15T14:22:00Z"
}
```

### Get Detailed Game Mode Statistics

```http
GET /user/stats/{gameMode}
Authorization: Bearer {jwt_token}
```

**Parameters:**
- `gameMode`: tetra-league | quick-play | 40-lines | blitz | zen

**Response 200 (example for tetra-league):**
```json
{
  "gameMode": "tetra-league",
  "summary": {
    "gamesPlayed": 247,
    "wins": 165,
    "losses": 82,
    "winRate": 0.668,
    "currentRating": 1847,
    "peakRating": 1923,
    "currentRank": "A-",
    "peakRank": "A"
  },
  "performance": {
    "averageAPM": 85.6,
    "peakAPM": 124.8,
    "averagePPS": 1.42,
    "peakPPS": 2.1,
    "averageEfficiency": 0.78,
    "openingSpeed": 2.45,
    "finesseFaults": 0.12
  },
  "recentGames": [
    {
      "gameId": "game_987654321",
      "opponent": "STACKMASTER",
      "result": "win",
      "ratingChange": +12,
      "finalRating": 1847,
      "duration": "4:32",
      "playedAt": "2024-03-15T14:00:00Z",
      "performance": {
        "apm": 89.4,
        "pps": 1.48,
        "linesCleared": 142
      }
    }
  ],
  "ratingHistory": [
    {
      "rating": 1835,
      "date": "2024-03-14T18:00:00Z"
    },
    {
      "rating": 1847,
      "date": "2024-03-15T14:00:00Z"
    }
  ],
  "streaks": {
    "currentWinStreak": 3,
    "longestWinStreak": 12,
    "currentLossStreak": 0,
    "longestLossStreak": 5
  }
}
```

---

## 🏆 Leaderboards & Rankings

### Get Leaderboards

```http
GET /leaderboards
```

**Query Parameters:**
```typescript
interface LeaderboardQuery {
  gameMode: 'tetra-league' | 'quick-play' | '40-lines' | 'blitz' | 'zen'
  timeframe: 'daily' | 'weekly' | 'monthly' | 'all-time'
  region: 'global' | 'country' | 'local'
  country?: string      // ISO country code (required if region=country)
  page?: number         // Default: 1
  limit?: number        // Default: 100, Max: 100
}
```

**Example Request:**
```http
GET /leaderboards?gameMode=tetra-league&timeframe=weekly&region=global&page=1&limit=50
```

**Response 200:**
```json
{
  "gameMode": "tetra-league",
  "timeframe": "weekly",
  "region": "global",
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 15623,
    "totalPages": 313
  },
  "lastUpdated": "2024-03-15T14:00:00Z",
  "entries": [
    {
      "rank": 1,
      "userId": "user_789012345",
      "username": "TETRISPRO",
      "displayName": "Tetris Pro",
      "avatar": "https://cdn.tetrattack.com/avatars/user_789012345.png",
      "country": "JP",
      "rating": 2847,
      "gamesPlayed": 1250,
      "winRate": 0.87,
      "badge": "diamond",
      "performance": {
        "apm": 142.8,
        "pps": 2.38,
        "efficiency": 0.94
      },
      "change": {
        "rank": 0,        // No change from last period
        "rating": +23     // Rating change from last period
      }
    },
    {
      "rank": 2,
      "userId": "user_345678901",
      "username": "STACKMASTER",
      "displayName": "Stack Master",
      "avatar": "https://cdn.tetrattack.com/avatars/user_345678901.png",
      "country": "KR",
      "rating": 2723,
      "gamesPlayed": 980,
      "winRate": 0.82,
      "badge": "diamond",
      "performance": {
        "apm": 138.2,
        "pps": 2.29,
        "efficiency": 0.91
      },
      "change": {
        "rank": +1,       // Moved up 1 rank
        "rating": +45     // Rating change
      }
    }
  ]
}
```

### Get User's Leaderboard Position

```http
GET /leaderboards/user/{userId}/position
Authorization: Bearer {jwt_token}
```

**Query Parameters:**
```typescript
interface UserPositionQuery {
  gameMode: 'tetra-league' | 'quick-play' | '40-lines' | 'blitz' | 'zen'
  timeframe?: 'daily' | 'weekly' | 'monthly' | 'all-time' // Default: all-time
  region?: 'global' | 'country' | 'local'                // Default: global
}
```

**Response 200:**
```json
{
  "userId": "user_123456789",
  "position": {
    "rank": 42,
    "percentile": 0.95,     // Top 5%
    "rating": 1847,
    "gamesPlayed": 247,
    "winRate": 0.668
  },
  "surrounding": {
    "above": [
      {
        "rank": 41,
        "username": "PLAYERABOVE",
        "rating": 1851,
        "ratingDiff": +4
      }
    ],
    "below": [
      {
        "rank": 43,
        "username": "PLAYERBELOW",
        "rating": 1843,
        "ratingDiff": -4
      }
    ]
  },
  "progress": {
    "nextRank": {
      "rank": 41,
      "ratingNeeded": 1851,
      "ratingGap": 4
    },
    "rankHistory": [
      { "rank": 45, "date": "2024-03-08T00:00:00Z" },
      { "rank": 43, "date": "2024-03-10T00:00:00Z" },
      { "rank": 42, "date": "2024-03-12T00:00:00Z" }
    ]
  }
}
```

---

## 🏅 Achievements System

### Get User Achievements

```http
GET /user/achievements
Authorization: Bearer {jwt_token}
```

**Response 200:**
```json
{
  "summary": {
    "total": 45,
    "unlocked": 12,
    "progress": 0.267,
    "totalPoints": 2340,
    "unlockedPoints": 450
  },
  "categories": {
    "gameplay": {
      "total": 15,
      "unlocked": 5,
      "achievements": [
        {
          "id": "first_victory",
          "name": "First Victory",
          "description": "Win your first game",
          "icon": "🏆",
          "points": 50,
          "rarity": "common",
          "unlocked": true,
          "unlockedAt": "2024-01-16T12:30:00Z",
          "progress": 1.0
        },
        {
          "id": "speed_demon",
          "name": "Speed Demon",
          "description": "Clear 40 lines under 2 minutes",
          "icon": "⚡",
          "points": 100,
          "rarity": "uncommon",
          "unlocked": false,
          "progress": 0.75,
          "requirement": "Clear 40 lines in under 2:00",
          "currentBest": "2:15.34"
        }
      ]
    },
    "social": {
      "total": 8,
      "unlocked": 2,
      "achievements": [ /* ... */ ]
    },
    "progression": {
      "total": 12,
      "unlocked": 3,
      "achievements": [ /* ... */ ]
    },
    "special": {
      "total": 10,
      "unlocked": 2,
      "achievements": [ /* ... */ ]
    }
  }
}
```

### Get Achievement Progress

```http
GET /user/achievements/{achievementId}/progress
Authorization: Bearer {jwt_token}
```

**Response 200:**
```json
{
  "achievementId": "hot_streak",
  "name": "Hot Streak",
  "description": "Win 5 games in a row",
  "currentProgress": 3,
  "targetProgress": 5,
  "progressPercentage": 0.6,
  "unlocked": false,
  "milestones": [
    {
      "threshold": 3,
      "reached": true,
      "reachedAt": "2024-03-15T13:45:00Z",
      "reward": "5 XP"
    },
    {
      "threshold": 5,
      "reached": false,
      "reward": "Achievement + 50 XP"
    }
  ],
  "tips": [
    "Focus on solid fundamentals rather than risky plays",
    "Take breaks between games to maintain focus"
  ]
}
```

---

## 🔄 Real-time Updates

### WebSocket Events

**Connection:**
```
WSS /events?token={jwt_token}
```

**Event Types:**

#### Profile Updates
```json
{
  "type": "profile_updated",
  "userId": "user_123456789",
  "data": {
    "field": "displayName",
    "oldValue": "Old Name",
    "newValue": "New Name",
    "updatedAt": "2024-03-15T14:30:00Z"
  }
}
```

#### Statistics Updates
```json
{
  "type": "stats_updated",
  "userId": "user_123456789",
  "data": {
    "gameMode": "tetra-league",
    "gameResult": {
      "result": "win",
      "ratingChange": +12,
      "newRating": 1847,
      "performance": {
        "apm": 89.4,
        "pps": 1.48
      }
    }
  }
}
```

#### Achievement Unlocked
```json
{
  "type": "achievement_unlocked",
  "userId": "user_123456789",
  "data": {
    "achievementId": "speed_demon",
    "name": "Speed Demon",
    "points": 100,
    "unlockedAt": "2024-03-15T14:30:00Z"
  }
}
```

#### Leaderboard Rank Change
```json
{
  "type": "rank_changed",
  "userId": "user_123456789",
  "data": {
    "gameMode": "tetra-league",
    "oldRank": 43,
    "newRank": 42,
    "rankChange": +1,
    "newRating": 1847
  }
}
```

---

## 🔐 TypeScript Schemas

### Data Types

```typescript
// User Profile Types
interface UserProfile {
  id: string
  username: string
  displayName: string
  email: string
  avatar?: string
  createdAt: string
  lastLoginAt: string
  profileSettings: ProfileSettings
  gameSettings: GameSettings
  accountStatus: 'active' | 'suspended' | 'pending'
  verificationStatus: VerificationStatus
}

interface ProfileSettings {
  publicProfile: boolean
  showOnlineStatus: boolean
  allowFriendRequests: boolean
  shareStatistics: boolean
}

interface GameSettings {
  preferredRegion: 'US' | 'EU' | 'AS' | 'SA'
  defaultGameMode: GameMode
  quickMatchEnabled: boolean
}

interface VerificationStatus {
  email: boolean
  phone: boolean
}

// Configuration Types
interface GameConfiguration {
  controls: ControlSettings
  handling: HandlingSettings
  graphics: GraphicsSettings
  audio: AudioSettings
  gameplay: GameplaySettings
  interface: InterfaceSettings
  lastUpdated: string
  version: string
}

interface ControlSettings {
  moveLeft: string
  moveRight: string
  softDrop: string
  hardDrop: string
  rotateCW: string
  rotateCCW: string
  rotate180: string
  hold: string
  restart: string
  pause: string
}

interface HandlingSettings {
  das: number           // Delayed Auto Shift (ms)
  arr: number           // Auto Repeat Rate (ms)
  sdf: number           // Soft Drop Factor
  safelock: boolean     // Safe lock enabled
  cancellation: boolean // Cancel moves enabled
}

interface GraphicsSettings {
  preset: 'MINIMAL' | 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA'
  showGrid: boolean
  showGhost: boolean
  animations: boolean
  particles: boolean
  backgroundEffects: boolean
  uiScale: number
}

interface AudioSettings {
  masterVolume: number    // 0-100
  sfxVolume: number       // 0-100
  musicVolume: number     // 0-100
  uiSoundsEnabled: boolean
  voiceEnabled: boolean
}

// Statistics Types
interface UserStatistics {
  userId: string
  overallStats: OverallStats
  gameModeStats: Record<GameMode, GameModeStats>
  achievements: AchievementSummary
  lastUpdated: string
}

interface OverallStats {
  totalGames: number
  totalPlayTime: string
  averageGameDuration: string
  joinDate: string
  lastPlayed: string
  currentLevel: number
  experience: number
  nextLevelXp: number
}

interface GameModeStats {
  gamesPlayed: number
  wins?: number
  losses?: number
  winRate?: number
  rating?: number
  peakRating?: number
  rank?: string
  averageAPM?: number
  averagePPS?: number
  bestTime?: string
  bestScore?: number
  status: 'never-played' | 'beginner' | 'intermediate' | 'advanced' | 'expert'
}

// Leaderboard Types
interface LeaderboardEntry {
  rank: number
  userId: string
  username: string
  displayName: string
  avatar?: string
  country: string
  rating: number
  gamesPlayed: number
  winRate: number
  badge?: string
  performance: PerformanceMetrics
  change: RankChange
}

interface PerformanceMetrics {
  apm: number          // Attacks Per Minute
  pps: number          // Pieces Per Second
  efficiency: number   // Overall efficiency rating
}

interface RankChange {
  rank: number         // Rank change from last period
  rating: number       // Rating change from last period
}

// Achievement Types
interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  points: number
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
  unlocked: boolean
  unlockedAt?: string
  progress: number
  requirement?: string
  currentBest?: string
}

// Common Types
type GameMode = 'tetra-league' | 'quick-play' | '40-lines' | 'blitz' | 'zen'

// API Response Types
interface ApiResponse<T> {
  success: boolean
  message?: string
  data?: T
  error?: string
  code?: number
}

interface ApiError {
  error: string
  message: string
  code: number
  details?: ValidationError[]
}

interface ValidationError {
  field: string
  message: string
  code: string
}

interface PaginatedResponse<T> {
  items: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
```

### Validation Rules

```typescript
// Validation Schemas (using Zod-style syntax)
const UserProfileUpdateSchema = {
  displayName: {
    type: 'string',
    minLength: 3,
    maxLength: 20,
    pattern: '^[a-zA-Z0-9_\\- ]+$'
  },
  profileSettings: {
    publicProfile: 'boolean',
    showOnlineStatus: 'boolean',
    allowFriendRequests: 'boolean',
    shareStatistics: 'boolean'
  }
}

const GameConfigurationSchema = {
  controls: {
    moveLeft: { type: 'string', pattern: '^(Key[A-Z]|Arrow[A-Z][a-z]+|Space|Enter|Escape|Digit[0-9]|F[0-9]+)$' },
    moveRight: { type: 'string', pattern: '^(Key[A-Z]|Arrow[A-Z][a-z]+|Space|Enter|Escape|Digit[0-9]|F[0-9]+)$' },
    // ... other controls
  },
  handling: {
    das: { type: 'number', min: 0, max: 500 },
    arr: { type: 'number', min: 0, max: 100 },
    sdf: { type: 'number', min: 1, max: 10 }
  },
  graphics: {
    preset: { type: 'enum', values: ['MINIMAL', 'LOW', 'MEDIUM', 'HIGH', 'ULTRA'] },
    uiScale: { type: 'number', min: 0.5, max: 2.0 }
  },
  audio: {
    masterVolume: { type: 'number', min: 0, max: 100 },
    sfxVolume: { type: 'number', min: 0, max: 100 },
    musicVolume: { type: 'number', min: 0, max: 100 }
  }
}

const AvatarUploadSchema = {
  fileSize: { max: 2097152 }, // 2MB
  fileTypes: ['image/png', 'image/jpeg', 'image/webp'],
  dimensions: { minWidth: 64, minHeight: 64, maxWidth: 512, maxHeight: 512 }
}
```

---

## 🔧 Implementation Notes

### Rate Limiting
- **Profile Updates**: 10 requests per minute
- **Configuration Updates**: 30 requests per minute
- **Statistics Queries**: 60 requests per minute
- **Leaderboard Queries**: 30 requests per minute
- **Avatar Uploads**: 3 requests per hour

### Caching Strategy
- **User Profiles**: Cache for 5 minutes
- **Game Configuration**: Cache for 30 minutes
- **Statistics**: Cache for 1 minute
- **Leaderboards**: Cache for 2 minutes
- **Achievements**: Cache for 10 minutes

### Security Considerations
- All endpoints require valid JWT authentication
- Profile updates limited to own profile
- Configuration updates validated for conflicts
- Avatar uploads scanned for malicious content
- Rate limiting per user and IP
- Input validation and sanitization
- SQL injection protection
- CORS protection for web clients

### Performance Optimizations
- Database indexing on user_id, game_mode, timeframe
- Leaderboard pre-computation for popular queries
- Statistics aggregation via background jobs
- CDN for avatar and static assets
- Connection pooling for database
- Redis caching for frequently accessed data

This API contract provides a comprehensive foundation for implementing the user profile and configuration features outlined in the UI Framework v2 planning document, with TETR.IO-level functionality and modern web API best practices.