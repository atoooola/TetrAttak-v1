# UI Framework v2 Planning PRP
*Setup a new UI for accessing, authenticating, configuring and starting a game. Use tetr.io as a reference.*

## Initial Concept
Replace the current basic html page with only two options, a button to launch a single player game and another to launch a two player game with a more advanced, dynamic and modern user interface enabling to :
- authenticate users
- launch various kind of games; single player, two local players, multiplayer
- manage user profile
- manage game settings
- manage debug interface 
- access to leaderboard

## Planning Process

### Phase 1: Idea Expansion & Research

#### Context Gathering
```yaml
research_areas:
  market_analysis:
    - competitors: [TETR.IO, Tetris 99, Puyo Puyo Tetris 2]
    - user_needs: [Quick game start, customizable controls, multiplayer matchmaking]
    - trends: [Modern web UI, responsive design, gamification]
  
  technical_research:
    - existing_solutions: [TETR.IO's clean UI, modern web frameworks]
    - libraries: [React, Vue, or vanilla TypeScript with modern CSS]
    - patterns: [State management, component composition, event-driven UI]
  
  internal_context:
    - current_system: [p5.js instance mode with ASCII art menu]
    - constraints: [TypeScript, existing game engine, p5.js integration]
    - integration_points: [Game class, Player class, EventBus]
```

#### TETR.IO Design Analysis from Screenshots
Based on 9 actual TETR.IO screenshots, key design patterns identified:

**Landing & Authentication**:
- Dark geometric background with animated triangular patterns
- Community statistics display (number of players, number of games)
- Simple modal-based registration with username-first approach
- Minimalist philosophy: "leave blank for random username"

**Main Menu Architecture**:
- **Vertical menu structure** with large clickable sections
- **Color-coded navigation**: Black, white and grey color pallette scheme with blue or purple to highlight active element.
- 5 sections : 
    section 1: Single player game with two arrows next for changing a counter with the number of AI bots and a "start" button or "custom" button enabling to acces a more detailed configuration page 
    section 2 : Two player local game with two arrows next for changing a counter with the number of AI bots and a "Start" or "custom" button enabling to acces a more detailed configuration page
    Section 3 : Multiplayer game
    Section 4 : Configuration
    Section 5 : About TetrAttack
- **Sliding animation system**: Menu slides left on hover to reveal content area highlighted in blue
- **User profile header**: Avatar, username, settings/notifications in top-right

**Configuration System**:
- **Collapsible accordion sections** (Controls, Handling, Volume & Audio, Gameplay, Video & Interface)
- **Three-column control layout**: Guideline | WASD | Custom bindings
- **Preset system** with quality levels (Minimal, Low, Medium, High, Ultra)
- **Real-time key binding** display with conflict detection

**Game Mode Selection**:
- **Large mode tiles** with distinctive icons and color themes
- **Two-step flow**: Mode selection → Detailed configuration
- **Collapsible advanced options** for power users
- **Prominent START button** with clear call-to-action

**Profile & Statistics**:
- **Card-based layout** for different game modes with status indicators
- **Statistics sidebar** with play time, games played, win ratios
- **Achievement system** with progress tracking

**Debug Menu**:
- A debug menu can be activated on single on two local plaver mode pressing ctrl+d
- Debug menu will enable to select the player affected by debug menu action
- Select by clicking on it, any of the bonus available for the selected player in order to add it in its "Bonus"
- **Achievement system** with progress tracking

#### Current System Analysis
The existing system (`src/frontend/web/main.ts`) has:
- Basic p5.js canvas with ASCII art title
- Simple menu with two options (1-player, 2-player local)
- Direct game instantiation without configuration
- No authentication or user management
- No UI framework - everything hardcoded in p5.js draw loops

### Phase 2: PRD Structure Generation

#### 1. Executive Summary

## Problem Statement
The current Tetris game has a primitive ASCII-art menu system built directly in p5.js canvas, lacking modern UI patterns, user authentication, game configuration options, and the polished experience users expect from modern puzzle games like TETR.IO.

## Solution Overview
Implement a modern web-based UI framework that provides:
- User authentication and profile management
- Game mode selection and configuration
- Lobby/room system for multiplayer
- Settings and preferences management
- Responsive design that works across devices
- Integration with existing p5.js game engine

## Success Metrics
- User engagement: 80% of users complete account creation
- Game start rate: 95% of authenticated users start at least one game
- Configuration usage: 60% of users modify default game settings
- Performance: UI loads and responds in <200ms
- Accessibility: WCAG AA compliance achieved

#### 2. User Stories & Scenarios

## Primary User Flow
```mermaid
graph LR
    A[Landing Page] --> B{Authenticated?}
    B -->|No| C[Login/Register]
    B -->|Yes| D[Main Menu]
    C --> E[Profile Setup]
    E --> D
    D --> F[Game Mode Selection]
    F --> G{Mode Type}
    G -->|Single Player| H[Quick Start Game]
    G -->|Multiplayer| I[Lobby System]
    G -->|Custom| J[Game Configuration]
    I --> K[Matchmaking/Room Join]
    J --> L[Start Configured Game]
    H --> M[Game Session]
    K --> M
    L --> M
    M --> N[Post-Game Stats]
    N --> D
```

## User Stories

### Authentication & Profile
1. **As a new user**, I want to create an account so that I can save my progress and settings
   - Acceptance Criteria:
     - [ ] Username/email registration with validation
     - [ ] Password strength requirements enforced
     - [ ] Email verification process
     - [ ] Profile customization (avatar, display name)
   - Edge Cases:
     - Username already taken
     - Invalid email format
     - Password reset functionality

2. **As a returning user**, I want to log in quickly so that I can resume playing
   - Acceptance Criteria:
     - [ ] Remember me functionality
     - [ ] Social login options (Google, Discord)
     - [ ] Guest mode for quick play
   - Edge Cases:
     - Forgotten password recovery
     - Account locked scenarios

### Game Configuration
3. **As a player**, I want to configure game settings so that I can customize my experience
   - Acceptance Criteria:
     - [ ] Control mapping interface
     - [ ] Graphics/visual preferences
     - [ ] Audio settings
     - [ ] Gameplay modifiers (level, speed, attack rules)
   - Edge Cases:
     - Invalid key bindings
     - Conflicting control assignments
     - Settings persistence across sessions

### Multiplayer & Lobbies
4. **As a multiplayer player**, I want to join or create game rooms so that I can play with others
   - Acceptance Criteria:
     - [ ] Browse public rooms
     - [ ] Create private rooms with settings
     - [ ] Invite system with shareable links
     - [ ] Room chat functionality
   - Edge Cases:
     - Room full scenarios
     - Network disconnection handling
     - Player drops during game setup

#### 3. System Architecture

## High-Level Architecture
```mermaid
graph TB
    subgraph "Frontend UI Layer"
        UI[Vue 3 Components]
        State[State Management - Pinia]
        Router[Vue Router]
    end
    
    subgraph "Game Integration"
        P5[p5.js Game Canvas]
        GameBridge[Game Engine Bridge]
        Events[UI ↔ Game Event Bus]
    end
    
    subgraph "Data Layer"
        API[REST API / WebSocket]
        Auth[Authentication Service]
        Storage[Local Storage]
    end
    
    subgraph "Backend Services"
        Server[Node.js Server]
        DB[(User/Game Database)]
        Session[Session Management]
    end
    
    UI --> State
    State --> Router
    Router --> UI
    UI --> GameBridge
    GameBridge --> P5
    GameBridge --> Events
    Events --> API
    API --> Auth
    API --> Server
    Server --> DB
    Auth --> Session
    Storage --> State
```

## Component Breakdown

### Frontend Vue Components (TETR.IO-Inspired)
- **AuthComponents**: 
  - `LandingPage.vue` (geometric background, community stats)
  - `AuthModal.vue` (centered modal with username-first flow)
  - `UserProfile.vue` (header profile with avatar/username)
- **MenuComponents**: 
  - `VerticalMenu.vue` (color-coded sliding menu sections)
  - `MenuSection.vue` (individual menu tiles with icons)
  - `ContentArea.vue` (slides in from right on menu hover)
- **SettingsComponents**: 
  - `ConfigAccordion.vue` (collapsible sections like TETR.IO)
  - `ControlMapping.vue` (three-column: Guideline | Current | Custom)
  - `PresetSelector.vue` (quality levels: Minimal → Ultra)
  - `KeyBindingInput.vue` (real-time key capture with conflicts)
- **GameModeComponents**: 
  - `ModeTileGrid.vue` (large colorful mode selection tiles)
  - `ModeConfigPanel.vue` (two-step: selection → configuration)
  - `AdvancedOptions.vue` (collapsible advanced settings)
- **StatisticsComponents**: 
  - `PlayerStats.vue` (sidebar with play time, games, wins)
  - `GameModeCards.vue` (card layout with status indicators)
  - `AchievementPanel.vue` (progress tracking system)
- **LayoutComponents**: 
  - `AppHeader.vue` (profile, notifications, settings in top-right)
  - `GeometricBackground.vue` (animated triangular pattern)
  - `BaseModal.vue` (TETR.IO-style modal overlays)

### Integration Services (Composables)
- **useGameBridge**: Interface between Vue and p5.js game engine
- **useEventBus**: Translates UI events to game events
- **useGameState**: Synchronizes Vue state with game state

### Data Models
- **User**: { id, username, email, profile, preferences, stats }
- **GameRoom**: { id, name, settings, players, status, privacy }
- **GameConfig**: { controls, graphics, audio, gameplay }
- **Session**: { userId, roomId, gameState, connectionStatus }

#### 4. Technical Specifications

## API Design
```mermaid
sequenceDiagram
    participant U as User
    participant UI as Frontend UI
    participant Auth as Auth Service
    participant Game as Game Engine
    participant Server as Backend
    
    U->>UI: Login Request
    UI->>Auth: POST /auth/login
    Auth->>Server: Validate Credentials
    Server-->>Auth: User Data + Token
    Auth-->>UI: Authentication Success
    UI-->>U: Redirect to Main Menu
    
    U->>UI: Create Game Room
    UI->>Server: POST /rooms
    Server-->>UI: Room Created
    UI->>Game: Initialize Game Instance
    Game-->>UI: Game Ready
    UI-->>U: Show Room Interface
```

## API Endpoints

### Authentication
- **POST /auth/login**
  - Request: `{email: string, password: string, remember?: boolean}`
  - Response: `{token: string, user: UserProfile, refreshToken: string}`
  - Errors: `400 Bad Request`, `401 Unauthorized`, `429 Rate Limited`

- **POST /auth/register**
  - Request: `{username: string, email: string, password: string}`
  - Response: `{message: string, verificationRequired: boolean}`
  - Errors: `400 Validation Error`, `409 User Exists`

### Game Rooms
- **GET /rooms**
  - Response: `{rooms: GameRoom[], total: number, page: number}`
  - Query: `?page=1&limit=20&mode=public&status=waiting`

- **POST /rooms**
  - Request: `{name: string, settings: GameConfig, privacy: 'public'|'private'}`
  - Response: `{room: GameRoom, joinCode?: string}`

### User Preferences
- **GET /user/settings**
  - Response: `{controls: ControlConfig, graphics: GraphicsConfig, audio: AudioConfig}`

- **PUT /user/settings**
  - Request: `{settings: UserSettings}`
  - Response: `{success: boolean, settings: UserSettings}`

## Data Flow
```mermaid
flowchart TD
    A[User Input] --> B{Input Type}
    B -->|Authentication| C[Auth Flow]
    B -->|Game Action| D[Game Flow]
    B -->|Settings| E[Settings Flow]
    
    C --> F[Validate Credentials]
    F --> G[Update Auth State]
    G --> H[Persist Session]
    
    D --> I[Update Game State]
    I --> J[Sync with Backend]
    J --> K[Broadcast to Players]
    
    E --> L[Validate Settings]
    L --> M[Update Local State]
    M --> N[Save to Storage]
```

#### 5. Implementation Strategy

## Development Phases
```mermaid
graph LR
    A[Foundation] --> B[Core UI]
    B --> C[Game Integration]
    C --> D[Multiplayer]
    D --> E[Polish & Deploy]
    
    A -.- F[Project Setup<br/>UI Framework<br/>Basic Auth]
    B -.- G[Menu System<br/>Settings UI<br/>Basic Routing]
    C -.- H[Game Bridge<br/>State Sync<br/>Canvas Integration]
    D -.- I[Room System<br/>Real-time Updates<br/>Matchmaking]
    E -.- J[Performance<br/>Testing<br/>Accessibility]
```

## Implementation Priority

### Phase 1: Vue Foundation (Week 1-2)
1. **Project Structure**: Set up Vite + Vue 3 + TypeScript
2. **Vue Ecosystem**: Configure Pinia, Vue Router, and essential plugins
3. **State Management**: Create Pinia stores for auth, game, and user preferences
4. **Basic Authentication**: Vue 3 Composition API login/register forms
5. **SPA Routing**: Vue Router with TypeScript route definitions

### Phase 2: Core Vue UI (Week 2-3)
1. **Vue Components**: Create MainMenu.vue, GameSettings.vue components
2. **Pinia Stores**: Implement gameStore with reactive state management
3. **Vue Router**: Set up SPA navigation with route guards
4. **Responsive Layout**: Mobile-friendly design with Vue's reactivity
5. **Theme System**: Dark/light mode with Vue's provide/inject

### Phase 3: Game Integration (Week 3-4)
1. **Vue-p5 Bridge**: Custom composable for p5.js integration
2. **Event System**: useEventBus composable for communication
3. **Reactive State Sync**: Pinia reactivity with game state
4. **Canvas Integration**: Template refs for p5.js canvas embedding
5. **Composition API**: Game controls via useGameControls composable

### Phase 4: Multiplayer Features (Week 4-5)
1. **Room System**: Create/join game rooms
2. **Real-time Updates**: WebSocket integration
3. **Player Management**: Handle joins/leaves/disconnects
4. **Lobby Chat**: Basic communication system
5. **Matchmaking**: Skill-based player matching

### Phase 5: Polish & Production (Week 5-6)
1. **Performance Optimization**: Bundle splitting, lazy loading
2. **Error Handling**: Comprehensive error boundaries and recovery
3. **Testing**: Unit/integration tests for critical paths
4. **Accessibility**: WCAG compliance and keyboard navigation
5. **Documentation**: User guide and developer docs

### Phase 3: Challenge & Validation

#### Devil's Advocate Analysis
```yaml
challenges:
  technical_risks:
    - risk: "p5.js integration complexity"
      mitigation: "Build abstraction layer with clear interfaces"
    
    - risk: "State management between UI and game"
      mitigation: "Event-driven architecture with clear boundaries"
    
    - risk: "Real-time multiplayer performance"
      mitigation: "WebSocket optimization and connection pooling"
  
  user_experience_risks:
    - risk: "Learning curve for existing users"
      mitigation: "Gradual migration with fallback options"
    
    - risk: "Mobile responsiveness with game canvas"
      mitigation: "Adaptive layouts and touch controls"
  
  business_risks:
    - risk: "Development timeline underestimate"
      mitigation: "Phased rollout with MVP first"
    
    - risk: "User data privacy concerns"
      mitigation: "GDPR compliance and transparent data handling"
  
  edge_cases:
    - scenario: "Network disconnection during game"
      handling: "Offline mode with game state persistence"
    
    - scenario: "Concurrent room modifications"
      handling: "Optimistic updates with conflict resolution"
    
    - scenario: "User settings corruption"
      handling: "Default fallbacks and settings validation"
```

#### Success Criteria
```markdown
## Definition of Done
- [ ] All user stories implemented with acceptance criteria met
- [ ] Cross-browser compatibility (Chrome, Firefox, Safari, Edge)
- [ ] Mobile responsive design working on tablets and phones
- [ ] Test coverage > 85% for critical user paths
- [ ] Performance benchmarks: <200ms initial load, <50ms interactions
- [ ] Security review passed for authentication and data handling
- [ ] Accessibility audit passed (WCAG AA compliance)
- [ ] Documentation complete for users and developers

## Measurable Outcomes
- User registration completion rate: >80%
- Game start success rate: >95%
- Settings customization adoption: >60%
- User session duration increase: >40%
- Support ticket reduction: >30%
- Mobile user satisfaction: >4.0/5.0
```

### Phase 4: Validation & Output

#### Pre-Implementation Checklist
```
VALIDATE assumptions:
  ✓ Technical feasibility confirmed with p5.js integration
  ✓ UI framework choice aligns with TypeScript requirements
  ✓ State management solution supports real-time updates
  ✓ Authentication system meets security requirements
  ✓ Performance requirements achievable with chosen architecture

REVIEW with stakeholders:
  - Business alignment confirmed for user experience improvements
  - Technical approach approved by development team  
  - Timeline acceptable for incremental delivery
  - Success metrics agreed and measurable
  - Resource allocation sufficient for all phases
```

#### Output Format
The implementation should follow this structure:

1. **Foundation Setup** (Technical infrastructure)
2. **UI Framework Integration** (Modern interface components)
3. **Game Engine Bridge** (p5.js integration layer)
4. **Multiplayer Infrastructure** (Real-time features)
5. **Production Readiness** (Testing, optimization, deployment)

---

## Vue.js Implementation Examples

### Pinia State Management
```typescript
// stores/gameStore.ts
import { defineStore } from 'pinia'
import type { User, GameRoom, GameConfig } from '@/types'

interface GameState {
  user: User | null
  currentRoom: GameRoom | null
  gameConfig: GameConfig
  isAuthenticated: boolean
}

export const useGameStore = defineStore('game', {
  state: (): GameState => ({
    user: null,
    currentRoom: null,
    gameConfig: DEFAULT_CONFIG,
    isAuthenticated: false,
  }),

  getters: {
    userDisplayName: (state) => state.user?.displayName || state.user?.username || 'Guest',
    canJoinRoom: (state) => state.isAuthenticated && !state.currentRoom,
    roomPlayerCount: (state) => state.currentRoom?.players.length || 0,
  },

  actions: {
    async login(email: string, password: string) {
      try {
        const { user, token } = await authAPI.login(email, password)
        this.user = user
        this.isAuthenticated = true
        localStorage.setItem('token', token)
      } catch (error) {
        throw new Error('Login failed')
      }
    },

    async joinRoom(roomId: string) {
      if (!this.isAuthenticated) throw new Error('Must be logged in')
      
      const room = await roomAPI.join(roomId)
      this.currentRoom = room
    },

    updateGameConfig(config: Partial<GameConfig>) {
      this.gameConfig = { ...this.gameConfig, ...config }
      localStorage.setItem('gameConfig', JSON.stringify(this.gameConfig))
    },
  },
})
```

### Vue Components with Composition API

#### TETR.IO-Inspired Main Menu Component
```vue
<template>
  <div class="main-menu">
    <!-- Geometric Background -->
    <GeometricBackground />
    
    <!-- Header with User Profile (TETR.IO style) -->
    <AppHeader>
      <template #left>
        <div class="game-logo">TETRATTACK</div>
      </template>
      <template #right>
        <UserProfile v-if="isAuthenticated" :user="user" />
        <button v-else @click="showAuth = true" class="login-btn">
          LOGIN
        </button>
      </template>
    </AppHeader>

    <!-- Vertical Menu Structure (like TETR.IO) -->
    <div class="menu-container">
      <VerticalMenu @hover="handleMenuHover">
        <!-- Multiplayer Section (Pink) -->
        <MenuSection 
          id="multiplayer"
          color="pink"
          icon="MP"
          title="MULTIPLAYER"
          subtitle="PLAY ONLINE WITH FRIENDS AND FOES"
          @click="showMultiplayer"
        />
        
        <!-- Solo Section (Purple) -->
        <MenuSection 
          id="solo" 
          color="purple"
          icon="1P"
          title="SOLO"
          subtitle="CHALLENGE YOURSELF AND TOP THE LEADERBOARDS"
          @click="showSolo"
        />
        
        <!-- Config Section (Blue) -->
        <MenuSection 
          id="config"
          color="blue"
          icon="CFG"
          title="CONFIG"
          subtitle="TWEAK YOUR TETRATTACK EXPERIENCE"
          @click="showConfig"
        />
        
        <!-- About Section (Gray) -->
        <MenuSection 
          id="about"
          color="gray"
          icon="ABT"
          title="ABOUT"
          subtitle="ALL ABOUT TETRATTACK"
          @click="showAbout"
        />
      </VerticalMenu>

      <!-- Content Area (slides in from right) -->
      <ContentArea 
        :active-section="activeSection"
        @close="activeSection = null"
      >
        <MultiplayerPanel v-if="activeSection === 'multiplayer'" />
        <SoloPanel v-if="activeSection === 'solo'" />
        <ConfigPanel v-if="activeSection === 'config'" />
        <AboutPanel v-if="activeSection === 'about'" />
      </ContentArea>
    </div>

    <!-- Modals -->
    <AuthModal v-model="showAuth" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import { useRouter } from 'vue-router'

// Components
import UserProfile from '@/components/auth/UserProfile.vue'
import AuthButtons from '@/components/auth/AuthButtons.vue'
import MenuButton from '@/components/ui/MenuButton.vue'
import LoginModal from '@/components/modals/LoginModal.vue'
import RoomBrowser from '@/components/lobby/RoomBrowser.vue'
import CreateRoom from '@/components/lobby/CreateRoom.vue'
import GameSettings from '@/components/settings/GameSettings.vue'

// Composables
const gameStore = useGameStore()
const router = useRouter()

// Reactive state
const showLoginModal = ref(false)
const showRoomBrowser = ref(false)
const showCreateRoom = ref(false)
const showSettings = ref(false)

// Computed properties
const user = computed(() => gameStore.user)
const isAuthenticated = computed(() => gameStore.isAuthenticated)
const canPlay = computed(() => isAuthenticated.value || gameStore.guestMode)

// Methods
const startQuickPlay = async () => {
  if (!isAuthenticated.value) {
    // Start as guest
    await gameStore.startGuestSession()
  }
  
  // Find quick match
  const room = await gameStore.findQuickMatch()
  if (room) {
    await router.push(`/game/${room.id}`)
  }
}
</script>

<style scoped>
.main-menu {
  @apply min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 
         flex flex-col items-center justify-center p-8;
}

.game-title {
  @apply text-6xl font-bold text-white mb-8 
         bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400;
}

.menu-options {
  @apply grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-md;
}
</style>
```

#### TETR.IO-Style Configuration Component
```vue
<template>
  <div class="config-panel">
    <div class="config-header">
      <button @click="$emit('back')" class="back-btn">BACK</button>
      <h1>CONFIG</h1>
    </div>

    <!-- TETR.IO-style collapsible accordion sections -->
    <ConfigAccordion>
      <!-- Controls Section -->
      <AccordionSection 
        title="CONTROLS" 
        :expanded="expandedSections.controls"
        @toggle="toggleSection('controls')"
      >
        <div class="controls-grid">
          <!-- Three-column layout like TETR.IO -->
          <div class="control-columns">
            <div class="column guideline">
              <h4>GUIDELINE</h4>
              <div class="control-item">MOVE FALLING PIECE LEFT</div>
              <div class="control-item">MOVE FALLING PIECE RIGHT</div>
              <div class="control-item">SOFT DROP</div>
              <div class="control-item">HARD DROP</div>
              <div class="control-item">ROTATE COUNTERCLOCKWISE</div>
              <div class="control-item">ROTATE CLOCKWISE</div>
              <div class="control-item">ROTATE 180</div>
              <div class="control-item">HOLD PIECE</div>
            </div>

            <div class="column current">
              <h4>CURRENT</h4>
              <KeyDisplay :key="controls.moveLeft" />
              <KeyDisplay :key="controls.moveRight" />
              <KeyDisplay :key="controls.softDrop" />
              <KeyDisplay :key="controls.hardDrop" />
              <KeyDisplay :key="controls.rotateCCW" />
              <KeyDisplay :key="controls.rotateCW" />
              <KeyDisplay :key="controls.rotate180" />
              <KeyDisplay :key="controls.hold" />
            </div>

            <div class="column custom">
              <h4>CUSTOM</h4>
              <KeyBindingInput 
                v-for="(action, key) in controlActions"
                :key="key"
                :action="action"
                :current-key="controls[key]"
                @update="updateControl(key, $event)"
              />
            </div>
          </div>

          <!-- Strategy selector (like TETR.IO) -->
          <div class="strategy-selector">
            <label>KICK TARGETING STRATEGY</label>
            <select v-model="gameConfig.kickStrategy">
              <option value="1">UP (W), DOWN (S), LEFT (A), RIGHT (D)</option>
            </select>
          </div>
        </div>
      </AccordionSection>

      <!-- Handling Section -->
      <AccordionSection 
        title="HANDLING" 
        :expanded="expandedSections.handling"
        @toggle="toggleSection('handling')"
      >
        <div class="handling-settings">
          <SliderSetting 
            label="DAS (Delayed Auto Shift)"
            :value="gameConfig.das"
            :min="0"
            :max="300"
            suffix="ms"
            @update="gameConfig.das = $event"
          />
          
          <SliderSetting 
            label="ARR (Auto Repeat Rate)"
            :value="gameConfig.arr"
            :min="0"
            :max="50"
            suffix="ms"
            @update="gameConfig.arr = $event"
          />
        </div>
      </AccordionSection>

      <!-- Volume & Audio -->
      <AccordionSection 
        title="VOLUME & AUDIO"
        :expanded="expandedSections.audio"
        @toggle="toggleSection('audio')"
      >
        <div class="audio-settings">
          <SliderSetting 
            label="Master Volume"
            :value="gameConfig.masterVolume"
            :min="0"
            :max="100"
            suffix="%"
            @update="gameConfig.masterVolume = $event"
          />
          
          <SliderSetting 
            label="SFX Volume"
            :value="gameConfig.sfxVolume"
            :min="0"
            :max="100"
            suffix="%"
            @update="gameConfig.sfxVolume = $event"
          />
        </div>
      </AccordionSection>

      <!-- Video & Interface -->
      <AccordionSection 
        title="VIDEO & INTERFACE"
        :expanded="expandedSections.video"
        @toggle="toggleSection('video')"
      >
        <div class="video-settings">
          <!-- Graphics Quality Presets (like TETR.IO) -->
          <div class="preset-selector">
            <label>GRAPHICS</label>
            <div class="preset-buttons">
              <button 
                v-for="preset in graphicsPresets"
                :key="preset.value"
                :class="{ active: gameConfig.graphics === preset.value }"
                @click="setGraphicsPreset(preset.value)"
              >
                {{ preset.label }}
              </button>
            </div>
          </div>

          <!-- Caching Options -->
          <div class="caching-options">
            <label>CACHING</label>
            <select v-model="gameConfig.caching">
              <option value="off">OFF</option>
              <option value="balanced">BALANCED</option>
            </select>
          </div>
        </div>
      </AccordionSection>
    </ConfigAccordion>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import type { GameConfig } from '@/types'

// Props
interface Props {
  modelValue: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

// Composables
const gameStore = useGameStore()

// Reactive state
const gameConfig = reactive({ ...gameStore.gameConfig })
const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// Data
const themeOptions = [
  { value: 'classic', label: 'Classic' },
  { value: 'modern', label: 'Modern' },
  { value: 'neon', label: 'Neon' },
  { value: 'minimal', label: 'Minimal' },
]

// Methods
const updateControl = (action: string, key: string) => {
  gameConfig.controls[action] = key
}

const saveSettings = () => {
  gameStore.updateGameConfig(gameConfig)
  isOpen.value = false
}

const resetToDefaults = () => {
  Object.assign(gameConfig, DEFAULT_CONFIG)
}
</script>
```

### Custom Composables for Game Integration

#### Game Bridge Composable
```typescript
// composables/useGameBridge.ts
import { ref, onMounted, onUnmounted, type Ref } from 'vue'
import type { Game } from '@/core/engine/game'
import type p5 from 'p5'

export function useGameBridge(canvasRef: Ref<HTMLElement | null>) {
  const game = ref<Game | null>(null)
  const p5Instance = ref<p5 | null>(null)
  const isGameActive = ref(false)

  const initializeGame = async (gameConfig: GameConfig) => {
    if (!canvasRef.value) {
      throw new Error('Canvas element not available')
    }

    // Initialize p5.js instance
    const { sketch } = await import('@/frontend/web/main')
    
    p5Instance.value = new p5(sketch, canvasRef.value)
    
    // Create game instance
    game.value = new Game(
      gameConfig.maxPlayers,
      gameConfig.displayGrids,
      p5Instance.value
    )

    isGameActive.value = true
  }

  const destroyGame = () => {
    if (p5Instance.value) {
      p5Instance.value.remove()
      p5Instance.value = null
    }
    
    game.value = null
    isGameActive.value = false
  }

  // Cleanup on unmount
  onUnmounted(() => {
    destroyGame()
  })

  return {
    game: readonly(game),
    isGameActive: readonly(isGameActive),
    initializeGame,
    destroyGame,
  }
}
```

#### Event Bus Composable
```typescript
// composables/useEventBus.ts
import { onMounted, onUnmounted } from 'vue'
import { EventBus } from '@/core/engine/eventBus'

export function useEventBus() {
  const eventHandlers = new Map<string, Function[]>()

  const on = (event: string, handler: Function) => {
    if (!eventHandlers.has(event)) {
      eventHandlers.set(event, [])
    }
    eventHandlers.get(event)!.push(handler)
    EventBus.on(event, handler)
  }

  const emit = (event: string, data?: any) => {
    EventBus.emit(event, data)
  }

  const off = (event: string, handler?: Function) => {
    if (handler) {
      EventBus.off(event, handler)
      const handlers = eventHandlers.get(event)
      if (handlers) {
        const index = handlers.indexOf(handler)
        if (index > -1) {
          handlers.splice(index, 1)
        }
      }
    } else {
      const handlers = eventHandlers.get(event)
      if (handlers) {
        handlers.forEach(h => EventBus.off(event, h))
        eventHandlers.delete(event)
      }
    }
  }

  // Cleanup all handlers on unmount
  onUnmounted(() => {
    eventHandlers.forEach((handlers, event) => {
      handlers.forEach(handler => EventBus.off(event, handler))
    })
    eventHandlers.clear()
  })

  return { on, emit, off }
}
```

## Implementation Plan Summary

### Technical Stack Decision
- **Frontend Framework**: Vue 3 with TypeScript (excellent reactivity system)
- **State Management**: Pinia (official Vue state management, TypeScript-first)
- **Build Tool**: Vite (fast development, excellent Vue support)
- **Styling**: CSS Modules + Tailwind (component-scoped + utility classes)
- **Testing**: Vitest + Vue Testing Library
- **Backend**: Node.js + Express (matches existing TypeScript ecosystem)

### Key Integration Points
1. **p5.js Canvas Integration**: Embed canvas as Vue component with template refs
2. **Event System**: Custom composable for UI ↔ Game communication
3. **State Synchronization**: Pinia store with reactive game state
4. **Authentication**: JWT tokens with refresh mechanism
5. **Real-time Features**: Socket.io for room updates and chat

### Vue-Specific Advantages
- **Reactive System**: Perfect for real-time game state updates
- **Composition API**: Clean separation of game logic into reusable composables
- **Template Refs**: Direct access to p5.js canvas DOM elements
- **Single File Components**: Easier to organize game UI components
- **Pinia**: More intuitive state management than complex Redux patterns

### Risk Mitigations
- **Complexity Management**: Start with MVP, iterate based on feedback
- **Performance**: Lazy load Vue components, optimize bundle size with Vite
- **Mobile Support**: Vue's reactive system handles responsive design gracefully
- **Browser Compatibility**: Vue 3 supports modern browsers with good polyfill support
- **User Migration**: Provide fallback to current system during transition
- **Vue Learning Curve**: Team training on Composition API and Pinia patterns

### Vue-Specific Timeline Considerations
- **Week 1**: Vue 3 + TypeScript setup is faster than React equivalents
- **Week 2-3**: Single File Components speed up UI development
- **Week 3-4**: Composition API makes p5.js integration cleaner
- **Week 4-5**: Pinia's reactive system simplifies real-time multiplayer state
- **Week 5-6**: Vue's built-in optimization tools reduce deployment complexity

### TETR.IO-Inspired Implementation Priorities

**Phase 1: Core TETR.IO Patterns (Week 1-2)**
1. **Geometric Background**: Animated triangular pattern component
2. **Vertical Menu System**: Color-coded sliding menu sections
3. **Header Layout**: User profile, notifications, settings positioning
4. **Modal System**: Centered overlays for auth and settings

**Phase 2: Advanced TETR.IO Features (Week 2-4)**
1. **Accordion Configuration**: Collapsible settings sections
2. **Three-Column Controls**: Guideline | Current | Custom layout
3. **Game Mode Tiles**: Large colorful selection tiles
4. **Statistics Cards**: Progress tracking and achievement display

**Phase 3: TETR.IO Polish & Animations (Week 4-6)**
1. **Sliding Animations**: Menu hover transitions
2. **Real-time Key Binding**: Conflict detection and visual feedback
3. **Preset System**: Graphics quality levels with instant preview
4. **Community Stats**: Live player count and engagement metrics

### Design System Based on TETR.IO Analysis

**Color Palette**:
- Pink/Red: Multiplayer, competitive features
- Purple/Blue: Solo play, personal progression
- Green: Community features, leaderboards
- Blue: Configuration, technical settings
- Gray: Information, about sections

**Typography**:
- Monospace fonts for technical elements
- Bold, uppercase headers for section titles
- Clear hierarchy with size and weight variations

**Layout Principles**:
- Vertical navigation with horizontal content areas
- Collapsible sections to manage complexity
- Three-column layouts for detailed configuration
- Card-based organization for statistics and achievements

**Animation Patterns**:
- Left-sliding menu reveals
- Smooth accordion expansions
- Hover state transitions
- Loading state micro-interactions

This PRD provides a comprehensive plan for transforming the current ASCII-menu system into a modern, TETR.IO-inspired Vue.js UI that directly implements the proven design patterns and user experience flows demonstrated in the analyzed screenshots.