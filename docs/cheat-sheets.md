# 📚 Developer Cheat Sheets

Quick reference guides for common development tasks.

## 📝 Markdown Cheat Sheet

[Complete Markdown Guide](https://www.markdownguide.org/cheat-sheet)

### Basic Formatting
```markdown
# H1 ## H2 ### H3
**bold text** *italicized text*
> blockquote
1. First item 2. Second item
- First item - Second item
`code`
---                           # Horizontal Rule
[title](https://example.com)  # Link
![alt text](image.jpg)        # Image
```

## ⌨️ VS Code Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Cross-file search | `Ctrl + Shift + F` |
| JSDoc annotation | `Ctrl + Alt + D` (twice) |
| Format with Prettier | `Ctrl + Alt + P` |
| Command palette | `Ctrl + Shift + P` |
| Quick file open | `Ctrl + P` |
| Toggle terminal | `Ctrl + `` ` `` |

## 🔧 Common npm Commands

```bash
# Package management
npm install                    # Install all dependencies
npm install <package>          # Install specific package
npm install <package> --save-dev  # Install as dev dependency
npm uninstall <package>        # Remove package

# Project commands
npm test                       # Run tests
npm run build                  # Build project
npm run dev                    # Start development server
npm run clean                  # Clean build directory

# Global packages
npm install -g <package>       # Install globally
npm list -g --depth=0         # List global packages
```

## 🐳 Docker Quick Reference

```bash
# Basic commands
docker-compose up -d           # Start services in background
docker-compose down            # Stop and remove containers
docker-compose logs <service>  # View service logs
docker-compose exec <service> sh  # Execute shell in container

# Development
docker-compose --profile dev up -d  # Start dev environment
docker-compose build --no-cache     # Force rebuild without cache
docker system prune -a              # Clean up unused resources
```

## 🔍 Git Commands

```bash
# Basic workflow
git status                     # Check working tree status
git add .                      # Stage all changes
git commit -m "message"        # Commit with message
git push origin branch-name    # Push to remote branch

# Branching
git checkout -b feature/name   # Create and switch to new branch
git checkout main             # Switch to main branch
git merge feature/name        # Merge feature branch
git branch -d feature/name    # Delete local branch

# Useful shortcuts
git log --oneline             # Compact commit history
git diff                      # Show unstaged changes
git diff --cached             # Show staged changes
git reset HEAD~1              # Undo last commit (keep changes)
```

## 🧪 Jest Testing Commands

```bash
# Basic testing
npm test                      # Run all tests
npm test -- --verbose         # Run with detailed output
npm test -- --watch           # Run in watch mode
npm test -- --coverage        # Run with coverage report

# Specific tests
npm test player.test.ts       # Run specific test file
npm test -- --testNamePattern="should" # Run tests matching pattern

# Debugging
npm test -- --runInBand       # Run tests serially (for debugging)
npm test -- --no-cache        # Disable Jest cache
```

## 🎨 TypeScript Quick Tips

```typescript
// Type assertions
const element = document.getElementById('canvas') as HTMLCanvasElement;

// Interface vs Type
interface User {          // Preferred for object shapes
  name: string;
  age: number;
}

type Status = 'active' | 'inactive';  // Preferred for unions

// Generic functions
function identity<T>(arg: T): T {
  return arg;
}

// Utility types
Partial<User>           // All properties optional
Required<User>          // All properties required  
Pick<User, 'name'>      // Select specific properties
Omit<User, 'age'>       # Exclude specific properties
```

## 🎮 p5.js Instance Mode

```typescript
import p5 from 'p5';

// Basic setup
const sketch = (p: p5) => {
  p.setup = () => {
    p.createCanvas(800, 600);
  };
  
  p.draw = () => {
    p.background(220);
    p.ellipse(p.mouseX, p.mouseY, 50, 50);
  };
  
  p.keyPressed = () => {
    if (p.key === ' ') {
      // Handle spacebar
    }
  };
};

new p5(sketch, 'canvas-container');  // Attach to specific element
```

---

*Keep this cheat sheet handy for quick reference during development!*