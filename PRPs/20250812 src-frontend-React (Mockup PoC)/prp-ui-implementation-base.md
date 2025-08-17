# Base PRP: TETR.IO-Inspired UI Implementation
*Comprehensive implementation plan for React + Redux UI framework with full API integration*

## Executive Summary

This PRP outlines the complete implementation of a modern, TETR.IO-inspired user interface for the Tetris game, transforming the current ASCII-based menu system into a professional-grade web application. The implementation follows the React + Redux architecture defined in `prp-ui-framework-planning.md` and integrates with the API contract specified in `api-contract-user-profile-configuration.md`.

## Project Scope

### Core Deliverables
- **Modern UI Framework**: React 18 + TypeScript + Redux Toolkit
- **TETR.IO Design Fidelity**: Exact implementation of analyzed UI patterns
- **Complete Feature Set**: User profiles, configuration, statistics, leaderboards
- **p5.js Integration**: Seamless canvas embedding with state synchronization
- **API Integration**: Full backend connectivity with real-time updates
- **Development Tools**: Debug panel and performance monitoring

### Success Criteria
- **Visual Fidelity**: 95% match to TETR.IO design patterns
- **Performance**: <200ms load time, 60fps animations
- **Feature Completeness**: All planned features fully functional
- **Integration**: Smooth p5.js game engine integration
- **Quality**: 85%+ test coverage, zero blocking bugs

---

## Technical Architecture

### Technology Stack
```yaml
frontend:
  framework: React 18 with TypeScript
  state: Redux Toolkit + RTK Query
  routing: React Router v6
  styling: CSS Modules + Tailwind CSS
  build: Vite with hot module replacement
  testing: Vitest + React Testing Library + MSW

integration:
  game_engine: p5.js instance mode
  api: REST + WebSocket
  authentication: JWT with refresh tokens
  real_time: Socket.io for live updates

development:
  linting: ESLint + Prettier
  type_checking: TypeScript strict mode
  bundling: Vite with code splitting
  debugging: Redux DevTools + React DevTools
```

### Project Structure
```
src/
├── components/           # React components organized by feature
│   ├── auth/            # Authentication components
│   │   ├── AuthModal.tsx
│   │   ├── UserProfile.tsx
│   │   ├── UserStatistics.tsx
│   │   └── UserProfileEditor.tsx
│   ├── menu/            # Menu system components
│   │   ├── VerticalMenu.tsx
│   │   ├── MenuSection.tsx
│   │   ├── ContentArea.tsx
│   │   └── QuickStartButtons.tsx
│   ├── settings/        # Configuration components
│   │   ├── ConfigAccordion.tsx
│   │   ├── ControlMapping.tsx
│   │   ├── PresetSelector.tsx
│   │   └── KeyBindingInput.tsx
│   ├── leaderboard/     # Leaderboard components
│   │   ├── LeaderboardTable.tsx
│   │   ├── LeaderboardCard.tsx
│   │   └── LeaderboardFilters.tsx
│   ├── debug/           # Development tools
│   │   ├── DebugPanel.tsx
│   │   ├── GameStateDebugger.tsx
│   │   └── PerformanceMonitor.tsx
│   ├── game/           # Game integration components
│   │   ├── GameCanvas.tsx
│   │   ├── GameUI.tsx
│   │   └── GameControls.tsx
│   └── layout/         # Layout and common components
│       ├── AppHeader.tsx
│       ├── GeometricBackground.tsx
│       └── BaseModal.tsx
├── store/              # Redux store configuration
│   ├── index.ts        # Store setup
│   ├── slices/         # Redux slices
│   │   ├── authSlice.ts
│   │   ├── gameSlice.ts
│   │   ├── debugSlice.ts
│   │   └── leaderboardSlice.ts
│   ├── api/           # RTK Query API definitions
│   │   ├── authApi.ts
│   │   ├── gameApi.ts
│   │   └── profileApi.ts
│   └── middleware/    # Custom middleware
│       ├── gameEngineMiddleware.ts
│       └── websocketMiddleware.ts
├── hooks/             # Custom React hooks
│   ├── useGameBridge.ts
│   ├── useEventBus.ts
│   ├── useDebugMode.ts
│   └── useWebSocket.ts
├── types/             # TypeScript type definitions
│   ├── api.ts
│   ├── game.ts
│   ├── user.ts
│   └── ui.ts
├── utils/             # Utility functions
│   ├── api.ts
│   ├── constants.ts
│   ├── validation.ts
│   └── helpers.ts
├── styles/            # Global styles and themes
│   ├── globals.css
│   ├── variables.css
│   └── animations.css
└── assets/           # Static assets
    ├── images/
    ├── icons/
    └── fonts/
```

---

## Implementation Phases

### Phase 1: Foundation Setup (Week 1-2)
**Goal**: Establish development environment and basic architecture

#### 1.1 Project Initialization
```bash
# Initialize React + TypeScript project
npm create vite@latest tetrattack-ui -- --template react-ts
cd tetrattack-ui

# Install core dependencies
npm install @reduxjs/toolkit react-redux react-router-dom
npm install tailwindcss postcss autoprefixer
npm install @types/p5 p5

# Install development dependencies
npm install -D vitest @testing-library/react @testing-library/jest-dom
npm install -D eslint prettier @typescript-eslint/parser
npm install -D msw @vitejs/plugin-react
```

#### 1.2 Redux Store Setup
```typescript
// src/store/index.ts
import { configureStore } from '@reduxjs/toolkit'
import { authApi } from './api/authApi'
import { gameApi } from './api/gameApi'
import authSlice from './slices/authSlice'
import gameSlice from './slices/gameSlice'
import debugSlice from './slices/debugSlice'
import leaderboardSlice from './slices/leaderboardSlice'

export const store = configureStore({
  reducer: {
    auth: authSlice,
    game: gameSlice,
    debug: debugSlice,
    leaderboard: leaderboardSlice,
    [authApi.reducerPath]: authApi.reducer,
    [gameApi.reducerPath]: gameApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }).concat(
      authApi.middleware,
      gameApi.middleware,
      gameEngineMiddleware,
      websocketMiddleware
    ),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
```

#### 1.3 Basic Authentication System
```typescript
// src/store/slices/authSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { User } from '@/types/user'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  loading: boolean
  error: string | null
}

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: false,
  loading: false,
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.loading = true
      state.error = null
    },
    loginSuccess: (state, action: PayloadAction<{ user: User; token: string }>) => {
      state.user = action.payload.user
      state.token = action.payload.token
      state.isAuthenticated = true
      state.loading = false
      localStorage.setItem('token', action.payload.token)
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.loading = false
      state.error = action.payload
      state.isAuthenticated = false
    },
    logout: (state) => {
      state.user = null
      state.token = null
      state.isAuthenticated = false
      localStorage.removeItem('token')
    },
    updateProfile: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload }
      }
    },
  },
})

export const { loginStart, loginSuccess, loginFailure, logout, updateProfile } = authSlice.actions
export default authSlice.reducer
```

#### 1.4 Basic Routing Structure
```typescript
// src/App.tsx
import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Provider } from 'react-redux'
import { store } from './store'
import { MainMenu } from './components/menu/MainMenu'
import { GameCanvas } from './components/game/GameCanvas'
import { AuthGuard } from './components/auth/AuthGuard'

function App() {
  return (
    <Provider store={store}>
      <Router>
        <div className="app">
          <Routes>
            <Route path="/" element={<MainMenu />} />
            <Route 
              path="/game/:mode" 
              element={
                <AuthGuard>
                  <GameCanvas />
                </AuthGuard>
              } 
            />
            <Route path="/profile" element={<AuthGuard><UserProfile /></AuthGuard>} />
            <Route path="/leaderboard" element={<LeaderboardTable />} />
          </Routes>
        </div>
      </Router>
    </Provider>
  )
}

export default App
```

### Phase 2: Core UI Components (Week 2-3)
**Goal**: Implement TETR.IO-inspired UI components

#### 2.1 Main Menu System
```typescript
// src/components/menu/MainMenu.tsx
import React, { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { RootState } from '@/store'
import { startQuickGame } from '@/store/slices/gameSlice'
import { GeometricBackground } from '@/components/layout/GeometricBackground'
import { AppHeader } from '@/components/layout/AppHeader'
import { VerticalMenu } from './VerticalMenu'
import { QuickStartButtons } from './QuickStartButtons'

export const MainMenu: React.FC = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth)
  const { quickStartEnabled } = useSelector((state: RootState) => state.game)
  
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const [showAuth, setShowAuth] = useState(false)

  const handleQuickStart = (mode: 'single' | 'double') => {
    dispatch(startQuickGame(mode))
    navigate('/game/quick')
  }

  return (
    <div className="main-menu">
      <GeometricBackground />
      
      <AppHeader
        user={user}
        isAuthenticated={isAuthenticated}
        onLoginClick={() => setShowAuth(true)}
      />

      {quickStartEnabled && (
        <QuickStartButtons 
          onSinglePlayer={() => handleQuickStart('single')}
          onTwoPlayer={() => handleQuickStart('double')}
          disabled={!isAuthenticated}
        />
      )}

      <VerticalMenu
        activeSection={activeSection}
        onSectionChange={setActiveSection}
      />
    </div>
  )
}
```

#### 2.2 TETR.IO-Style Vertical Menu
```typescript
// src/components/menu/VerticalMenu.tsx
import React from 'react'
import { MenuSection } from './MenuSection'
import { ContentArea } from './ContentArea'

interface VerticalMenuProps {
  activeSection: string | null
  onSectionChange: (section: string | null) => void
}

export const VerticalMenu: React.FC<VerticalMenuProps> = ({
  activeSection,
  onSectionChange
}) => {
  const menuSections = [
    {
      id: 'multiplayer',
      color: 'pink',
      icon: 'MP',
      title: 'MULTIPLAYER',
      subtitle: 'PLAY ONLINE WITH FRIENDS AND FOES'
    },
    {
      id: 'solo',
      color: 'purple',
      icon: '1P',
      title: 'SOLO',
      subtitle: 'CHALLENGE YOURSELF AND TOP THE LEADERBOARDS'
    },
    {
      id: 'config',
      color: 'blue',
      icon: 'CFG',
      title: 'CONFIG',
      subtitle: 'TWEAK YOUR TETRATTACK EXPERIENCE'
    },
    {
      id: 'debug',
      color: 'orange',
      icon: 'DBG',
      title: 'DEBUG',
      subtitle: 'DEVELOPMENT TOOLS AND DIAGNOSTICS',
      devOnly: true
    },
    {
      id: 'about',
      color: 'gray',
      icon: 'ABT',
      title: 'ABOUT',
      subtitle: 'ALL ABOUT TETRATTACK'
    }
  ]

  return (
    <div className="vertical-menu-container">
      <div className="menu-sections">
        {menuSections
          .filter(section => !section.devOnly || process.env.NODE_ENV === 'development')
          .map(section => (
            <MenuSection
              key={section.id}
              {...section}
              isActive={activeSection === section.id}
              onClick={() => onSectionChange(
                activeSection === section.id ? null : section.id
              )}
            />
          ))
        }
      </div>

      <ContentArea
        activeSection={activeSection}
        onClose={() => onSectionChange(null)}
      />
    </div>
  )
}
```

#### 2.3 Quick Start System
```typescript
// src/components/menu/QuickStartButtons.tsx
import React from 'react'
import { useSelector } from 'react-redux'
import { RootState } from '@/store'

interface QuickStartButtonsProps {
  onSinglePlayer: () => void
  onTwoPlayer: () => void
  disabled?: boolean
}

export const QuickStartButtons: React.FC<QuickStartButtonsProps> = ({
  onSinglePlayer,
  onTwoPlayer,
  disabled = false
}) => {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth)

  return (
    <div className="quick-start-section">
      <h2 className="quick-start-title">QUICK START</h2>
      
      <div className="quick-start-grid">
        <button
          className="quick-start-btn single-player"
          onClick={onSinglePlayer}
          disabled={disabled}
        >
          <div className="btn-icon">1P</div>
          <div className="btn-content">
            <span className="btn-title">SINGLE PLAYER</span>
            <span className="btn-subtitle">Solo challenge</span>
          </div>
        </button>
        
        <button
          className="quick-start-btn two-player"
          onClick={onTwoPlayer}
          disabled={disabled}
        >
          <div className="btn-icon">2P</div>
          <div className="btn-content">
            <span className="btn-title">TWO PLAYERS</span>
            <span className="btn-subtitle">Local vs</span>
          </div>
        </button>
      </div>
      
      {!isAuthenticated && (
        <p className="login-note">Login required for quick start</p>
      )}
    </div>
  )
}
```

### Phase 3: Game Integration (Week 3-4)
**Goal**: Integrate React UI with existing p5.js game engine

#### 3.1 Game Bridge Hook
```typescript
// src/hooks/useGameBridge.ts
import { useRef, useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type p5 from 'p5'
import { RootState } from '@/store'
import { updateGameState, gameEnded } from '@/store/slices/gameSlice'
import { Game } from '@/core/engine/game'

export function useGameBridge() {
  const dispatch = useDispatch()
  const gameConfig = useSelector((state: RootState) => state.game.gameConfig)
  const gameRef = useRef<Game | null>(null)
  const p5Ref = useRef<p5 | null>(null)
  const canvasRef = useRef<HTMLDivElement>(null)

  const initializeGame = useCallback(async (config: GameConfig) => {
    if (!canvasRef.current) {
      throw new Error('Canvas container not available')
    }

    // Dynamic import to avoid SSR issues
    const p5 = (await import('p5')).default
    
    // Create p5 sketch
    const sketch = (p: p5) => {
      p.setup = () => {
        const canvas = p.createCanvas(800, 600)
        canvas.parent(canvasRef.current!)
        
        // Initialize game with p5 instance
        gameRef.current = new Game(
          config.maxPlayers,
          config.displayGrids,
          p
        )
      }

      p.draw = () => {
        if (gameRef.current) {
          gameRef.current.drawGameFrame()
          
          // Sync game state with Redux
          const gameState = gameRef.current.getState()
          dispatch(updateGameState(gameState))
        }
      }
    }

    p5Ref.current = new p5(sketch)
  }, [dispatch])

  const destroyGame = useCallback(() => {
    if (p5Ref.current) {
      p5Ref.current.remove()
      p5Ref.current = null
    }
    gameRef.current = null
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => destroyGame()
  }, [destroyGame])

  // Listen for config changes
  useEffect(() => {
    if (gameRef.current && gameConfig) {
      gameRef.current.updateConfig(gameConfig)
    }
  }, [gameConfig])

  return {
    canvasRef,
    initializeGame,
    destroyGame,
    game: gameRef.current
  }
}
```

#### 3.2 Game Canvas Component
```typescript
// src/components/game/GameCanvas.tsx
import React, { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '@/store'
import { useGameBridge } from '@/hooks/useGameBridge'
import { GameUI } from './GameUI'

export const GameCanvas: React.FC = () => {
  const { mode } = useParams<{ mode: string }>()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  
  const gameConfig = useSelector((state: RootState) => state.game.gameConfig)
  const isPlaying = useSelector((state: RootState) => state.game.isPlaying)
  
  const { canvasRef, initializeGame, destroyGame } = useGameBridge()

  useEffect(() => {
    if (mode && gameConfig) {
      const config = {
        ...gameConfig,
        mode,
        maxPlayers: mode === 'quick' ? (gameConfig.quickMode === 'double' ? 2 : 1) : 4
      }
      
      initializeGame(config).catch(console.error)
    }

    return () => destroyGame()
  }, [mode, gameConfig, initializeGame, destroyGame])

  const handleGameEnd = () => {
    navigate('/')
  }

  return (
    <div className="game-container">
      <div className="game-canvas-wrapper">
        <div ref={canvasRef} className="game-canvas" />
        
        {isPlaying && (
          <GameUI
            mode={mode}
            onGameEnd={handleGameEnd}
          />
        )}
      </div>
    </div>
  )
}
```

#### 3.3 Event Bus Integration
```typescript
// src/hooks/useEventBus.ts
import { useEffect, useCallback } from 'react'
import { useDispatch } from 'react-redux'
import { EventBus } from '@/core/engine/eventBus'
import { updatePlayerScore, gameEnded } from '@/store/slices/gameSlice'

export function useEventBus() {
  const dispatch = useDispatch()

  // Event handlers
  const handlePlayerScoreUpdate = useCallback((data: any) => {
    dispatch(updatePlayerScore({
      playerId: data.playerId,
      score: data.score,
      level: data.level
    }))
  }, [dispatch])

  const handleGameEnd = useCallback((data: any) => {
    dispatch(gameEnded({
      winner: data.winner,
      finalScores: data.scores,
      duration: data.duration
    }))
  }, [dispatch])

  // Set up event listeners
  useEffect(() => {
    EventBus.on('player-score-updated', handlePlayerScoreUpdate)
    EventBus.on('game-ended', handleGameEnd)

    return () => {
      EventBus.off('player-score-updated', handlePlayerScoreUpdate)
      EventBus.off('game-ended', handleGameEnd)
    }
  }, [handlePlayerScoreUpdate, handleGameEnd])

  // Utility functions
  const emit = useCallback((event: string, data?: any) => {
    EventBus.emit(event, data)
  }, [])

  return { emit }
}
```

### Phase 4: Advanced Features (Week 4-5)
**Goal**: Implement user profiles, configuration, and leaderboards

#### 4.1 User Profile System
```typescript
// src/components/auth/UserStatistics.tsx
import React from 'react'
import { useGetUserStatsQuery } from '@/store/api/profileApi'
import { BaseModal } from '@/components/layout/BaseModal'

interface UserStatisticsProps {
  isOpen: boolean
  onClose: () => void
  userId?: string
}

export const UserStatistics: React.FC<UserStatisticsProps> = ({
  isOpen,
  onClose,
  userId
}) => {
  const { data: stats, isLoading, error } = useGetUserStatsQuery(userId, {
    skip: !userId || !isOpen
  })

  if (isLoading) return <div>Loading statistics...</div>
  if (error) return <div>Error loading statistics</div>
  if (!stats) return null

  return (
    <BaseModal isOpen={isOpen} onClose={onClose} title="Player Statistics">
      <div className="user-statistics">
        {/* Profile Summary */}
        <div className="profile-summary">
          <div className="profile-avatar">
            <img src={stats.user.avatar} alt={stats.user.username} />
            <div className="level-badge">LV{stats.overallStats.currentLevel}</div>
          </div>
          
          <div className="profile-info">
            <h2>{stats.user.displayName}</h2>
            <p className="username">@{stats.user.username}</p>
            <p className="join-date">{stats.overallStats.joinDate}</p>
          </div>
        </div>

        {/* Overall Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-value">{stats.overallStats.totalGames}</span>
            <span className="stat-label">Total Games</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.overallStats.totalPlayTime}</span>
            <span className="stat-label">Play Time</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.achievements.unlocked}</span>
            <span className="stat-label">Achievements</span>
          </div>
        </div>

        {/* Game Mode Performance */}
        <div className="game-modes">
          <h3>Game Mode Performance</h3>
          {Object.entries(stats.gameModeStats).map(([mode, modeStats]) => (
            <GameModeCard
              key={mode}
              mode={mode}
              stats={modeStats}
            />
          ))}
        </div>
      </div>
    </BaseModal>
  )
}
```

#### 4.2 Configuration System
```typescript
// src/components/settings/ConfigAccordion.tsx
import React, { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '@/store'
import { updateGameConfig } from '@/store/slices/gameSlice'
import { AccordionSection } from './AccordionSection'
import { ControlMapping } from './ControlMapping'
import { GraphicsSettings } from './GraphicsSettings'

export const ConfigAccordion: React.FC = () => {
  const dispatch = useDispatch()
  const gameConfig = useSelector((state: RootState) => state.game.gameConfig)
  
  const [expandedSections, setExpandedSections] = useState<string[]>(['controls'])

  const toggleSection = (section: string) => {
    setExpandedSections(prev => 
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    )
  }

  const handleConfigUpdate = (section: string, updates: any) => {
    dispatch(updateGameConfig({
      [section]: { ...gameConfig[section as keyof typeof gameConfig], ...updates }
    }))
  }

  return (
    <div className="config-accordion">
      <AccordionSection
        title="CONTROLS"
        isExpanded={expandedSections.includes('controls')}
        onToggle={() => toggleSection('controls')}
      >
        <ControlMapping
          controls={gameConfig.controls}
          onUpdate={(updates) => handleConfigUpdate('controls', updates)}
        />
      </AccordionSection>

      <AccordionSection
        title="HANDLING"
        isExpanded={expandedSections.includes('handling')}
        onToggle={() => toggleSection('handling')}
      >
        <HandlingSettings
          settings={gameConfig.handling}
          onUpdate={(updates) => handleConfigUpdate('handling', updates)}
        />
      </AccordionSection>

      <AccordionSection
        title="VIDEO & INTERFACE"
        isExpanded={expandedSections.includes('graphics')}
        onToggle={() => toggleSection('graphics')}
      >
        <GraphicsSettings
          settings={gameConfig.graphics}
          onUpdate={(updates) => handleConfigUpdate('graphics', updates)}
        />
      </AccordionSection>
    </div>
  )
}
```

#### 4.3 Leaderboard System
```typescript
// src/components/leaderboard/LeaderboardTable.tsx
import React, { useState } from 'react'
import { useGetLeaderboardQuery } from '@/store/api/gameApi'
import { LeaderboardFilters } from './LeaderboardFilters'
import { LeaderboardEntry } from './LeaderboardEntry'

export const LeaderboardTable: React.FC = () => {
  const [filters, setFilters] = useState({
    gameMode: 'tetra-league' as const,
    timeframe: 'weekly' as const,
    region: 'global' as const,
    page: 1
  })

  const { data: leaderboard, isLoading } = useGetLeaderboardQuery(filters)

  return (
    <div className="leaderboard-container">
      <div className="leaderboard-header">
        <h1>LEADERBOARDS</h1>
        <LeaderboardFilters
          filters={filters}
          onFilterChange={setFilters}
        />
      </div>

      <div className="leaderboard-content">
        {isLoading ? (
          <div className="loading-spinner">Loading rankings...</div>
        ) : (
          <div className="leaderboard-list">
            {leaderboard?.entries.map((entry) => (
              <LeaderboardEntry
                key={entry.userId}
                entry={entry}
              />
            ))}
          </div>
        )}
      </div>

      {leaderboard?.pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={filters.page === 1}
            onClick={() => setFilters(prev => ({ ...prev, page: prev.page - 1 }))}
          >
            Previous
          </button>
          <span>Page {filters.page} of {leaderboard.pagination.totalPages}</span>
          <button
            disabled={filters.page === leaderboard.pagination.totalPages}
            onClick={() => setFilters(prev => ({ ...prev, page: prev.page + 1 }))}
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
```

### Phase 5: Polish & Production (Week 5-6)
**Goal**: Performance optimization, testing, and deployment preparation

#### 5.1 Performance Optimization
```typescript
// src/components/layout/LazyComponents.tsx
import { lazy, Suspense } from 'react'

// Lazy load heavy components
export const LazyLeaderboard = lazy(() => 
  import('../leaderboard/LeaderboardTable').then(module => ({
    default: module.LeaderboardTable
  }))
)

export const LazyGameCanvas = lazy(() =>
  import('../game/GameCanvas').then(module => ({
    default: module.GameCanvas
  }))
)

export const LazyDebugPanel = lazy(() =>
  import('../debug/DebugPanel').then(module => ({
    default: module.DebugPanel
  }))
)

// Wrapper with loading fallback
export const withSuspense = (Component: React.ComponentType<any>) => {
  return (props: any) => (
    <Suspense fallback={<div className="loading-spinner">Loading...</div>}>
      <Component {...props} />
    </Suspense>
  )
}
```

#### 5.2 Error Boundaries
```typescript
// src/components/layout/ErrorBoundary.tsx
import React, { Component, ErrorInfo, ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo)
    
    // Send to error reporting service
    if (process.env.NODE_ENV === 'production') {
      // reportError(error, errorInfo)
    }
  }

  public render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="error-fallback">
          <h2>Something went wrong!</h2>
          <button onClick={() => this.setState({ hasError: false })}>
            Try again
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
```

#### 5.3 Testing Strategy
```typescript
// src/components/__tests__/MainMenu.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'
import { MainMenu } from '../menu/MainMenu'
import authSlice from '@/store/slices/authSlice'
import gameSlice from '@/store/slices/gameSlice'

const createTestStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      auth: authSlice,
      game: gameSlice,
    },
    preloadedState: initialState,
  })
}

const renderWithProviders = (component: React.ReactElement, initialState = {}) => {
  const store = createTestStore(initialState)
  return render(
    <Provider store={store}>
      <BrowserRouter>
        {component}
      </BrowserRouter>
    </Provider>
  )
}

describe('MainMenu', () => {
  it('renders quick start buttons when user is authenticated', () => {
    const initialState = {
      auth: { isAuthenticated: true, user: { username: 'test' } },
      game: { quickStartEnabled: true }
    }

    renderWithProviders(<MainMenu />, initialState)

    expect(screen.getByText('SINGLE PLAYER')).toBeInTheDocument()
    expect(screen.getByText('TWO PLAYERS')).toBeInTheDocument()
  })

  it('shows login prompt when user is not authenticated', () => {
    const initialState = {
      auth: { isAuthenticated: false, user: null },
      game: { quickStartEnabled: true }
    }

    renderWithProviders(<MainMenu />, initialState)

    expect(screen.getByText('Login required for quick start')).toBeInTheDocument()
  })

  it('opens menu section when clicked', () => {
    renderWithProviders(<MainMenu />)

    const multiplayerSection = screen.getByText('MULTIPLAYER')
    fireEvent.click(multiplayerSection)

    // Verify section is active
    expect(multiplayerSection.closest('.menu-section')).toHaveClass('active')
  })
})
```

---

## API Integration Strategy

### RTK Query Setup
```typescript
// src/store/api/baseApi.ts
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { RootState } from '@/store'

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://api.tetrattack.com/v1',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token
      if (token) {
        headers.set('authorization', `Bearer ${token}`)
      }
      headers.set('X-Client-Version', '1.0.0')
      return headers
    },
  }),
  tagTypes: ['User', 'Config', 'Stats', 'Leaderboard'],
  endpoints: () => ({}),
})
```

### Profile API Integration
```typescript
// src/store/api/profileApi.ts
import { baseApi } from './baseApi'
import type { UserProfile, GameConfiguration, UserStatistics } from '@/types'

export const profileApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUserProfile: builder.query<UserProfile, void>({
      query: () => '/user/profile',
      providesTags: ['User'],
    }),
    
    updateUserProfile: builder.mutation<UserProfile, Partial<UserProfile>>({
      query: (updates) => ({
        url: '/user/profile',
        method: 'PUT',
        body: updates,
      }),
      invalidatesTags: ['User'],
    }),
    
    getUserConfig: builder.query<GameConfiguration, void>({
      query: () => '/user/config',
      providesTags: ['Config'],
    }),
    
    updateUserConfig: builder.mutation<GameConfiguration, Partial<GameConfiguration>>({
      query: (config) => ({
        url: '/user/config',
        method: 'PUT',
        body: config,
      }),
      invalidatesTags: ['Config'],
    }),
    
    getUserStats: builder.query<UserStatistics, string | undefined>({
      query: (userId) => userId ? `/user/stats/${userId}` : '/user/stats',
      providesTags: ['Stats'],
    }),
  }),
})

export const {
  useGetUserProfileQuery,
  useUpdateUserProfileMutation,
  useGetUserConfigQuery,
  useUpdateUserConfigMutation,
  useGetUserStatsQuery,
} = profileApi
```

### WebSocket Integration
```typescript
// src/store/middleware/websocketMiddleware.ts
import type { Middleware } from '@reduxjs/toolkit'
import { io, Socket } from 'socket.io-client'
import { updatePlayerScore, rankChanged } from '@/store/slices/gameSlice'
import { achievementUnlocked } from '@/store/slices/authSlice'

let socket: Socket | null = null

export const websocketMiddleware: Middleware = (store) => (next) => (action) => {
  const result = next(action)
  
  // Connect on login
  if (action.type === 'auth/loginSuccess') {
    const token = action.payload.token
    socket = io('wss://api.tetrattack.com/events', {
      auth: { token }
    })
    
    // Set up event listeners
    socket.on('stats_updated', (data) => {
      store.dispatch(updatePlayerScore(data))
    })
    
    socket.on('rank_changed', (data) => {
      store.dispatch(rankChanged(data))
    })
    
    socket.on('achievement_unlocked', (data) => {
      store.dispatch(achievementUnlocked(data))
    })
  }
  
  // Disconnect on logout
  if (action.type === 'auth/logout') {
    if (socket) {
      socket.disconnect()
      socket = null
    }
  }
  
  return result
}
```

---

## Styling & Animation System

### CSS Architecture
```css
/* src/styles/globals.css */
@import 'tailwindcss/base';
@import 'tailwindcss/components';
@import 'tailwindcss/utilities';
@import './variables.css';
@import './animations.css';

/* TETR.IO Color Palette */
:root {
  --color-multiplayer: #e91e63;     /* Pink */
  --color-solo: #9c27b0;            /* Purple */
  --color-community: #4caf50;       /* Green */
  --color-config: #2196f3;          /* Blue */
  --color-debug: #ff9800;           /* Orange */
  --color-about: #607d8b;           /* Gray */
  
  --bg-primary: #0f0f23;
  --bg-secondary: #1a1a2e;
  --bg-tertiary: #16213e;
  
  --text-primary: #ffffff;
  --text-secondary: #a0a0a0;
  --text-accent: #64ffda;
}

/* Component Base Styles */
.menu-section {
  @apply relative overflow-hidden cursor-pointer transition-all duration-300;
  background: linear-gradient(135deg, var(--section-color) 0%, transparent 100%);
}

.menu-section:hover {
  @apply transform scale-105;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.quick-start-btn {
  @apply flex items-center gap-4 p-6 rounded-lg transition-all duration-200;
  background: linear-gradient(135deg, var(--btn-color) 0%, var(--btn-color-dark) 100%);
}

.quick-start-btn:hover:not(:disabled) {
  @apply transform scale-105;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
}

.loading-spinner {
  @apply inline-block w-6 h-6 border-2 border-solid border-current border-r-transparent;
  animation: spin 1s linear infinite;
}
```

### Animation System
```css
/* src/styles/animations.css */
@keyframes slideInLeft {
  from {
    transform: translateX(-100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes fadeInUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* Menu animations */
.menu-slide-enter {
  animation: slideInLeft 0.3s ease-out;
}

.content-slide-enter {
  animation: slideInRight 0.3s ease-out;
}

.fade-in {
  animation: fadeInUp 0.3s ease-out;
}

/* Geometric background animation */
.geometric-shape {
  animation: float 3s ease-in-out infinite;
}

.geometric-shape:nth-child(2n) {
  animation-delay: -1s;
}

.geometric-shape:nth-child(3n) {
  animation-delay: -2s;
}

@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(180deg); }
}
```

---

## Development Workflow

### Development Scripts
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage",
    "lint": "eslint src --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "lint:fix": "eslint src --ext ts,tsx --fix",
    "type-check": "tsc --noEmit",
    "format": "prettier --write src/**/*.{ts,tsx,css,md}",
    "analyze": "npm run build && npx vite-bundle-analyzer dist"
  }
}
```

### Git Workflow
```bash
# Feature branch workflow
git checkout -b feature/user-profile-modal
git add .
git commit -m "feat: implement user profile modal with statistics display"
git push -u origin feature/user-profile-modal

# Create PR with description
gh pr create --title "feat: User Profile Modal" --body "
## Summary
- Implemented user profile modal with statistics display
- Added API integration for user stats
- Includes responsive design and animations

## Testing
- Unit tests for ProfileModal component
- Integration tests for API calls
- Manual testing on mobile devices
"
```

### Quality Gates
```yaml
pre_commit:
  - lint_check
  - type_check
  - unit_tests
  - format_check

pre_push:
  - integration_tests
  - build_check
  - performance_budget

pr_merge:
  - code_review_approval
  - all_tests_passing
  - no_console_logs
  - accessibility_check
```

---

## Success Metrics & Monitoring

### Performance Targets
- **Initial Load**: <200ms to interactive
- **Route Transitions**: <100ms
- **API Responses**: <500ms average
- **Animation Frame Rate**: 60fps sustained
- **Bundle Size**: <500KB gzipped main bundle

### Quality Metrics
- **Test Coverage**: >85% line coverage
- **Type Safety**: 100% TypeScript coverage
- **Accessibility**: WCAG AA compliance
- **Browser Support**: Chrome 90+, Firefox 88+, Safari 14+

### User Experience Metrics
- **Task Completion Rate**: >95% for core flows
- **User Satisfaction**: >4.5/5 rating
- **Error Rate**: <1% of user sessions
- **Conversion Rate**: >80% auth completion

### Monitoring Setup
```typescript
// src/utils/monitoring.ts
export const trackEvent = (event: string, properties?: Record<string, any>) => {
  if (process.env.NODE_ENV === 'production') {
    // Analytics tracking
    gtag('event', event, properties)
    
    // Performance monitoring
    if (event === 'page_view') {
      const navigationEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
      const loadTime = navigationEntry.loadEventEnd - navigationEntry.loadEventStart
      
      if (loadTime > 3000) {
        console.warn('Slow page load detected:', loadTime)
      }
    }
  }
}

export const trackError = (error: Error, context?: string) => {
  console.error('Application error:', error, context)
  
  if (process.env.NODE_ENV === 'production') {
    // Error reporting service
    Sentry.captureException(error, { tags: { context } })
  }
}
```

---

## Deployment Strategy

### Build Configuration
```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          redux: ['@reduxjs/toolkit', 'react-redux'],
          game: ['p5'],
        },
      },
    },
  },
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version),
  },
})
```

### Environment Configuration
```bash
# .env.development
VITE_API_BASE_URL=http://localhost:3001/v1
VITE_WS_URL=ws://localhost:3001/events
VITE_DEBUG_MODE=true

# .env.production
VITE_API_BASE_URL=https://api.tetrattack.com/v1
VITE_WS_URL=wss://api.tetrattack.com/events
VITE_DEBUG_MODE=false
```

### Docker Configuration
```dockerfile
# Dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

---

## Conclusion

This comprehensive base PRP provides a complete roadmap for implementing the TETR.IO-inspired UI framework using React + Redux architecture. The implementation plan covers:

✅ **Complete Technical Architecture** with modern React patterns
✅ **Full API Integration** with the defined contract specifications  
✅ **p5.js Game Engine Integration** with custom hooks and middleware
✅ **TETR.IO Design Fidelity** with exact UI patterns and animations
✅ **Production-Ready Quality** with testing, monitoring, and deployment
✅ **Performance Optimization** with lazy loading and code splitting
✅ **Developer Experience** with comprehensive tooling and workflows

The resulting implementation will transform the current ASCII-based menu into a professional-grade game interface that rivals TETR.IO's user experience while maintaining seamless integration with the existing p5.js game engine.