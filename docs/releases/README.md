# Release Documentation

This directory contains detailed documentation for each major release of TetrAttack.

## Release Structure

Each release should include:

### 📋 Release Notes Template
```markdown
# Release v1.0.0 - [Release Name]

**Release Date**: YYYY-MM-DD  
**Status**: [Alpha/Beta/Release Candidate/Production]  
**Docker Image**: `tetrattack:v1.0.0`

## 🎯 Release Highlights
- Major feature 1
- Major feature 2
- Critical bug fixes

## 📦 What's New
### Added
- New features

### Changed  
- Modified features

### Fixed
- Bug fixes

### Removed
- Deprecated features

## 🚀 Deployment Instructions
### Production
\`\`\`bash
git checkout v1.0.0
cd docker  
docker-compose up --build -d
\`\`\`

### Testing
\`\`\`bash
git checkout v1.0.0-beta.1
cd docker
docker-compose --profile dev up --build -d
\`\`\`

## 🧪 Testing Checklist
- [ ] Multiplayer functionality
- [ ] AI opponent behavior
- [ ] Attack system mechanics
- [ ] Docker deployment
- [ ] Performance benchmarks

## 📊 Metrics
- Test coverage: X%
- Performance: X FPS average
- Memory usage: X MB average
- Docker image size: X MB

## 🐛 Known Issues
- Issue 1 with workaround
- Issue 2 with timeline

## ⬆️ Upgrade Notes
Instructions for upgrading from previous versions.

## 📞 Support
Contact information or links for support related to this release.
```

## 🏷️ Release Workflow

### 1. Development Phase
```bash
# Create feature branch
git checkout -b feature/new-feature

# Tag alpha versions for internal testing
git tag -a v1.1.0-alpha.1 -m "Internal testing - New feature development"
```

### 2. Testing Phase  
```bash
# Tag beta versions for external testing
git tag -a v1.1.0-beta.1 -m "Public testing - Feature complete"

# Create release documentation
echo "Release notes" > docs/releases/v1.1.0-beta.1.md
```

### 3. Production Phase
```bash
# Tag release candidate
git tag -a v1.1.0-rc.1 -m "Release candidate - Production ready"

# Final release
git tag -a v1.1.0 -m "Production release"

# Push tags
git push origin --tags
```

## 📚 Archive

Released versions will be documented in individual files:
- `v1.0.0-beta.1.md` - First beta release
- `v1.0.0.md` - First stable release
- `v1.1.0.md` - Feature release
- etc.

## 🔗 GitHub Integration

Each tag automatically creates a GitHub Release with:
- Source code archives
- Release notes from CHANGELOG.md
- Docker build artifacts
- Deployment assets

## 📋 Release Checklist

Before tagging a release:
- [ ] Update CHANGELOG.md
- [ ] Update version in package.json
- [ ] Run full test suite
- [ ] Test Docker builds
- [ ] Create release documentation
- [ ] Validate deployment instructions
- [ ] Review security implications