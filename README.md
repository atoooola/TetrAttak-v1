# TetrAttack 🎮

> A modern multiplayer Tetris game built with TypeScript and p5.js

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen)]()
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4.5-blue)]()
[![Docker](https://img.shields.io/badge/Docker-Ready-blue)]()

## 🎯 What is TetrAttack?

TetrAttack is a feature-rich multiplayer Tetris implementation that brings classic block-stacking gameplay into the modern era. Built with TypeScript and p5.js, it offers both competitive multiplayer action and single-player challenges with intelligent AI opponents.

### ✨ Key Features

- **🏆 Multiplayer Support**: 1-4 players in real-time battles
- **🤖 AI Bot Opponents**: Intelligent computer players with strategic decision-making
- **⚡ Attack System**: Send penalties to opponents through special pieces and line clears
- **🎨 Modern Graphics**: Smooth p5.js rendering with responsive design
- **🔧 TypeScript Architecture**: Type-safe, maintainable codebase with modern ES modules
- **🐳 Docker Ready**: One-command deployment for any environment

## 🚀 Quick Start

### For Players (Recommended)

Get up and running in seconds with Docker:

```bash
# Clone the repository
git clone https://github.com/yourusername/tetris-gpt.git
cd tetris-gpt

# Start the game (Docker required)
cd docker
docker-compose up --build -d

# Open in browser
open http://localhost:3000
```

### For Developers

```bash
# Clone and install dependencies
git clone https://github.com/yourusername/tetris-gpt.git
cd tetris-gpt
npm install

# Build and start development server
npm run build
npm run dev

# Open in browser
open http://localhost:3000
```

## 🎮 How to Play

### Game Controls
- **Arrow Keys**: Move tetrimino left/right/down
- **Up Arrow**: Rotate tetrimino
- **Space**: Hard drop
- **Enter**: Start/Pause game

### Game Modes
- **Single Player**: Challenge yourself against AI opponents
- **Multiplayer**: Battle up to 3 friends in real-time
- **Mixed Mode**: Human players vs AI bots in any combination

## 🏗️ Architecture

TetrAttack uses a modern, event-driven architecture:

- **EventBus**: Central event system for decoupled component communication
- **Game Engine**: Core game logic with multiplayer orchestration  
- **Player System**: Individual player contexts with grid management and AI logic
- **Shared Queue**: Fair tetrimino distribution system
- **Attack System**: Real-time penalty mechanics between players

### Technology Stack

- **Frontend**: TypeScript + p5.js (instance mode)
- **Testing**: Jest with jsdom environment  
- **Build**: Node.js with automated asset handling
- **Deployment**: Docker with Nginx production serving
- **Development**: Hot-reload development environment

## 📦 Installation Options

### Option 1: Docker (Recommended) 🐳

**Production Deployment**
```bash
cd docker
docker-compose up --build -d
```
Access at **http://localhost:3000**

**Development Environment**  
```bash
cd docker
docker-compose --profile dev up --build -d
```
Access at **http://localhost:3001** with hot-reload

📖 **Complete Docker documentation**: [`docker/README.md`](docker/README.md)

### Option 2: Local Development

**Prerequisites**: Node.js 18+, npm

```bash
# Install dependencies
npm install

# Build the project  
npm run build

# Start development server
npm run dev
```

**Available Scripts**:
- `npm test` - Run test suite
- `npm run build` - Build TypeScript + assets
- `npm run dev` - Development server with hot-reload
- `npm run clean` - Clean build directory

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with verbose output
npm test -- --verbose

# Run specific test
npm test -- player.test.ts
```

## 🤝 Contributing

We welcome contributions! Here's how to get started:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Read the development guide**: [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md)
4. **Make your changes** and add tests
5. **Run tests**: `npm test`
6. **Commit changes**: `git commit -m 'Add amazing feature'`
7. **Push to branch**: `git push origin feature/amazing-feature`
8. **Open a Pull Request**

### Development Resources

- **📖 [Development Guide](docs/DEVELOPMENT.md)** - Detailed setup and development workflows
- **📋 [Project Backlog](Backlog.md)** - Current tasks and future plans
- **🔧 GitHub CLI Setup** - [See below](#github-cli-setup-🚀) for streamlined PR workflow

## 🏷️ Versioning & Releases

TetrAttack follows [Semantic Versioning (SemVer)](https://semver.org/) for consistent release management.

### Version Format
- **Production**: `v1.0.0` - Stable releases ready for production use
- **Release Candidate**: `v1.0.0-rc.1` - Production-ready, final testing phase
- **Beta**: `v1.0.0-beta.1` - Feature complete, public testing
- **Alpha**: `v1.0.0-alpha.1` - Early development, internal testing

### Getting Specific Versions

```bash
# Get latest stable release
git clone --branch $(git ls-remote --tags origin | grep -o 'v[0-9]\+\.[0-9]\+\.[0-9]\+$' | sort -V | tail -1) https://github.com/yourusername/tetris-gpt.git

# Get specific version
git clone --branch v1.0.0 https://github.com/yourusername/tetris-gpt.git

# List all available versions
git tag -l "v*" --sort=-version:refname
```

### Release Information
- 📋 **[Changelog](CHANGELOG.md)** - Complete version history and changes
- 📚 **[Release Documentation](docs/releases/)** - Detailed release notes and deployment guides
- 🏷️ **[GitHub Releases](https://github.com/yourusername/tetris-gpt/releases)** - Download specific versions with assets

### Current Version Status
- **Latest Stable**: `v1.0.0-beta.1` (Testing Phase)
- **Development**: Active development on `main` branch
- **Next Release**: `v1.0.0` (Production-ready)

## 🔧 GitHub CLI Setup 🚀

For streamlined development workflow, set up GitHub CLI:

### Installation

Download the Windows installer: **https://github.com/cli/cli/releases**

1. Download `gh_*_windows_amd64.msi`
2. Run installer and restart terminal
3. Verify: `gh --version`

### Authentication

```bash
# Authenticate with GitHub
gh auth login

# Follow prompts:
# - Select "GitHub.com"
# - Choose "HTTPS" 
# - Select "Login with web browser"
# - Copy code and authorize in browser
```

### Quick Commands

```bash
# Create pull request
gh pr create --title "Your feature" --body "Description"

# List releases
gh release list

# Download specific release
gh release download v1.0.0

# Clone repo
gh repo clone username/tetris-gpt
```

## 📁 Project Structure

```
tetris-gpt/
├── src/
│   ├── core/engine/      # Game engine components
│   ├── shared/           # Shared utilities and types  
│   ├── frontend/web/     # Web frontend components
│   └── utils/            # Helper functions
├── tests/                # Test files (mirrors src structure)
├── docker/               # Docker configuration
├── docs/                 # Documentation
├── scripts/              # Build and utility scripts
└── dist/                 # Compiled output
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [p5.js](https://p5js.org/) for smooth graphics rendering
- TypeScript for type safety and developer experience  
- Docker for consistent deployment across environments
- Jest for comprehensive testing framework

---

**Ready to play?** 🎮 [Get started](#-quick-start) • **Want to contribute?** 🤝 [Read the guide](docs/DEVELOPMENT.md) • **Need help?** 💬 [Open an issue](https://github.com/yourusername/tetris-gpt/issues)