# Changelog

All notable changes to the TetrAttack project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Professional project documentation structure
- Clean organized folder architecture
- Docker deployment setup with production and development environments
- Comprehensive testing framework with Jest
- TypeScript with strict typing and path aliases

### Changed
- Reorganized entire project structure following modern standards
- Moved all source files to organized subdirectories (src/core/engine, src/shared, etc.)
- Moved all tests to mirror source structure (tests/core/engine, etc.)
- Consolidated Docker configuration in dedicated docker/ folder

### Removed
- Legacy file structure and scattered files
- Redundant apps/ and public/ folders
- Debug Jest configuration files

## Version History

### [1.0.0-beta.1] - 2024-08-12
**Status: Testing Phase**

This is the first organized release of TetrAttack with clean project structure.

#### 🎮 Game Features
- **Multiplayer Support**: 1-4 players in real-time battles
- **AI Bot Opponents**: Intelligent computer players with strategic decision-making
- **Attack System**: Send penalties to opponents through special pieces and line clears
- **Event-Driven Architecture**: Clean separation of concerns with centralized event management

#### 🏗️ Technical Features
- **TypeScript Implementation**: Full type safety with ES2017 target
- **p5.js Instance Mode**: Modular canvas rendering without global namespace pollution
- **Jest Testing Framework**: Comprehensive test coverage with jsdom environment
- **Docker Ready**: One-command deployment for any environment
- **Path Aliases**: Clean imports using TypeScript path mapping

#### 📁 Project Structure
```
src/
├── core/engine/      # Game engine components (Player, Grid, Tetrimino, etc.)
├── shared/           # Shared types, constants, and utilities
├── frontend/web/     # Web interface components and assets
└── utils/            # Helper functions and utilities

tests/                # Test files mirroring src/ structure
docker/               # Docker configuration and scripts
docs/                 # Project documentation
```

#### 🚀 Deployment
- **Production**: Multi-stage Docker build with Nginx serving
- **Development**: Hot-reload environment with volume mounting
- **Local**: Node.js development server with automated building

#### 📋 Known Issues
- Initial release, may contain bugs
- Performance optimizations pending
- Additional game features in development

---

## Versioning Strategy

This project follows **Semantic Versioning (SemVer)**:

- **MAJOR** version (X.0.0): Incompatible API changes or major feature overhauls
- **MINOR** version (0.X.0): New functionality added in a backward compatible manner  
- **PATCH** version (0.0.X): Backward compatible bug fixes

### Pre-release Tags
- **alpha**: Early development, internal testing only
- **beta**: Feature complete, external testing phase
- **rc** (release candidate): Production ready, final testing

### Examples
- `v1.0.0-alpha.1` - Early development version
- `v1.0.0-beta.2` - Public testing version
- `v1.0.0-rc.1` - Release candidate
- `v1.0.0` - Stable production release

### Release Process
1. **Development** → Feature branches with alpha tags
2. **Testing** → Beta releases for user testing
3. **Staging** → Release candidates for final validation
4. **Production** → Stable release with full documentation