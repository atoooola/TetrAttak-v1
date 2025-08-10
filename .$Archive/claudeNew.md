# CLAUDE.md

This file provides comprehensive guidance to Claude Code when working with full-stack web development using Node.js, TypeScript, JavaScript, P5.js, and Next.js.

## Core Development Philosophy

### KISS (Keep It Simple, Stupid)

Simplicity should be a key goal in design. Choose straightforward solutions over complex ones whenever possible. Simple solutions are easier to understand, maintain, and debug.

### YAGNI (You Aren't Gonna Need It)

Avoid building functionality on speculation. Implement features only when they are needed, not when you anticipate they might be useful in the future.

### Design Principles

- **Dependency Inversion**: High-level modules should not depend on low-level modules. Both should depend on abstractions.
- **Open/Closed Principle**: Software entities should be open for extension but closed for modification.
- **Single Responsibility**: Each function, component, and module should have one clear purpose.
- **Fail Fast**: Check for potential errors early and throw exceptions immediately when issues occur.
- **Component Composition over Inheritance**: Prefer composing functionality over deep inheritance hierarchies.

## 🧱 Code Structure & Modularity

### File and Function Limits

- **Never create a file longer than 500 lines of code**. If approaching this limit, refactor by splitting into modules/components.
- **Functions should be under 30 lines** with a single, clear responsibility.
- **React Components should be under 150 lines** and represent a single UI concept.
- **Custom hooks should be under 50 lines** and encapsulate a single piece of stateful logic.
- **Line length should be max 100 characters** (ESLint/Prettier configuration).
- **Use proper Node.js version management** with `.nvmrc` file.

### Project Architecture

Follow feature-based architecture with co-located tests and components:

```
project/
├── .nvmrc                    # Node.js version specification
├── package.json
├── tsconfig.json
├── next.config.js           # Next.js configuration
├── tailwind.config.js       # Tailwind CSS configuration
├── eslint.config.js         # ESLint configuration
├── .env.local              # Local environment variables
├── .env.example            # Environment variables template
├── docs/                   # Project documentation
│   ├── api.md
│   ├── deployment.md
│   └── architecture.md
├── scripts/               # Build and deployment scripts
│   ├── build.sh
│   ├── deploy.sh
│   └── test.sh
├── src/
│   ├── app/                 # Next.js App Router (if using App Router)
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── loading.tsx
│   │   └── error.tsx
│   ├── pages/              # Next.js Pages Router (if using Pages Router)
│   │   ├── api/
│   │   ├── _app.tsx
│   │   ├── _document.tsx
│   │   └── index.tsx
│   ├── components/         # Reusable UI components
│   │   ├── ui/            # Base UI components (Button, Input, etc.)
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   └── index.ts
│   │   ├── forms/         # Form-specific components
│   │   ├── layout/        # Layout components
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── Navigation.tsx
│   │   └── features/      # Feature-specific components
│   │       ├── auth/
│   │       └── dashboard/
│   ├── hooks/             # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useLocalStorage.ts
│   │   └── index.ts
│   ├── lib/               # Utility functions and configurations
│   │   ├── auth.ts
│   │   ├── db.ts
│   │   ├── utils.ts
│   │   ├── validations.ts
│   │   └── constants.ts
│   ├── styles/            # Global styles and CSS modules
│   │   ├── globals.css
│   │   ├── components.css
│   │   └── utilities.css
│   ├── types/             # TypeScript type definitions
│   │   ├── api.ts
│   │   ├── user.ts
│   │   └── index.ts
│   └── sketches/          # P5.js sketches (if needed)
│       ├── generative-art/
│       │   ├── sketch.ts
│       │   ├── sketch.test.ts
│       │   └── README.md
│       └── data-viz/
├── public/                # Static assets
│   ├── images/
│   ├── icons/
│   └── favicon.ico
└── __tests__/            # Global test utilities and setup
    ├── setup.ts
    └── mocks/
```

## 🛠️ Development Environment
- uses pnpm for package management.

## 📋 Style & Conventions
- **Follow ESLint + Prettier configuration** for TypeScript/JavaScript with these specific choices:
  - Line length: 100 characters
  - Use single quotes for strings
  - Use trailing commas in multi-line structures
  - Use semicolons
- **Always use TypeScript** for new files (prefer `.ts` and `.tsx` over `.js` and `.jsx`)
- **Use strict TypeScript configuration** with `noImplicitAny` and `strictNullChecks`
- **Prefer `const` over `let`**, and avoid `var` entirely
- **Use async/await** over Promise chains for better readability
- Use JSDoc for documenting all public functions, components, and modules. 
### Naming Conventions
- **Variables and functions**: `camelCase`
- **Components**: `PascalCase`
- **Files**: `kebab-case` for regular files, `PascalCase` for components
- **Constants**: `UPPER_SNAKE_CASE`
- **Private properties**: `_leadingUnderscore` (though prefer TypeScript private modifier)
- **Type definitions**: `PascalCase`
- **Interfaces**: `PascalCase` (without `I` prefix)
- **Enums**: `PascalCase` with `UPPER_SNAKE_CASE` values

### Logging Strategy
Use structured logging with Winston for back-end applications:
Use native browser mechanisms for front-end with structured log entries:
```typescript
// lib/browser-logger.ts
interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  data?: any;
  url?: string;
  userAgent?: string;
  userId?: string;
  sessionId?: string;
}
```

## 🧪 Testing Strategy
- Use Test-Driven Development (TDD)
1. **Write the test first** - Define expected behavior before implementation
2. **Watch it fail** - Ensure the test actually tests something
3. **Write minimal code** - Just enough to make the test pass
4. **Refactor** - Improve code while keeping tests green
5. **Repeat** - One test at a time
- Use Jest and React Testing Library for front-end  
### Test Organization
- **Unit tests**: Test individual functions/components in isolation
- **Integration tests**: Test component interactions and API routes
- **End-to-end tests**: Test complete user workflows with Playwright/Cypress
- **Visual regression tests**: Test UI consistency with Chromatic/Percy
- Keep test files next to the code they test (`.test.ts`, `.test.tsx`)
- Use `__tests__` folder for test utilities and global setup
- Aim for 80%+ code coverage, focusing on critical paths

## 🚨 Error Handling

### Exception Best Practices

```typescript
// Create custom error classes
export class ValidationError extends Error {
  constructor(
    message: string,
    public field: string,
    public code: string = 'VALIDATION_ERROR'
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class APIError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code: string = 'API_ERROR'
  ) {
    super(message);
    this.name = 'APIError';
  }
}

// Error handling in API routes (Next.js)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validatedData = userSchema.parse(body);
    
    // Process data...
    return Response.json({ success: true, data: result });
  } catch (error) {
    if (error instanceof ValidationError) {
      return Response.json(
        { error: error.message, field: error.field },
        { status: 400 }
      );
    }
    
    if (error instanceof APIError) {
      return Response.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    
    console.error('Unexpected error:', error);
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// React Error Boundaries
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends React.Component<
  React.PropsWithChildren<{}>,
  ErrorBoundaryState
> {
  constructor(props: React.PropsWithChildren<{}>) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    // Report to error tracking service
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <h2>Something went wrong.</h2>
          <details>
            {this.state.error?.message}
          </details>
        </div>
      );
    }

    return this.props.children;
  }
}
```


## 🔧 Configuration Management

### Environment Variables and Configuration

```typescript
// lib/env.ts - Environment variable validation
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().min(1),
  NEXTAUTH_URL: z.string().url(),
  NEXTAUTH_SECRET: z.string().min(1),
  OPENAI_API_KEY: z.string().min(1).optional(),
  REDIS_URL: z.string().url().optional(),
  PORT: z.coerce.number().default(3000),
});

export type Env = z.infer<typeof envSchema>;

function validateEnv(): Env {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    console.error('❌ Invalid environment variables:', error);
    process.exit(1);
  }
}

export const env = validateEnv();

// lib/config.ts - Application configuration
export const config = {
  app: {
    name: 'My Next.js App',
    version: process.env.npm_package_version || '1.0.0',
    port: env.PORT,
    url: env.NEXTAUTH_URL,
  },
  database: {
    url: env.DATABASE_URL,
    maxConnections: 20,
  },
  auth: {
    secret: env.NEXTAUTH_SECRET,
    sessionMaxAge: 30 * 24 * 60 * 60, // 30 days
  },
  redis: {
    url: env.REDIS_URL,
    ttl: 3600, // 1 hour
  },
  features: {
    enableAnalytics: env.NODE_ENV === 'production',
    enableDebugLogs: env.NODE_ENV === 'development',
  },
} as const;
```

## 🏗️ Data Models and Validation
- Use Zod Schemas for Type-Safe Validation

## 🔄 Git Workflow
### Branch Strategy
- `main` - Production-ready code
- `develop` - Integration branch for features
- `feature/*` - New features
- `fix/*` - Bug fixes
- `docs/*` - Documentation updates
- `refactor/*` - Code refactoring
- `test/*` - Test additions or fixes
### Commit Message Format
Never include "claude code" or "written by claude" in commit messages.









## 🎨 P5.js Integration

### P5.js Sketch Architecture

```typescript
// sketches/generative-art/sketch.ts
import p5 from 'p5';

export interface SketchConfig {
  width: number;
  height: number;
  backgroundColor: string;
  animationSpeed: number;
}

export class GenerativeArtSketch {
  private particles: Particle[] = [];
  private config: SketchConfig;

  constructor(
    private p: p5,
    config: Partial<SketchConfig> = {}
  ) {
    this.config = {
      width: 800,
      height: 600,
      backgroundColor: '#000000',
      animationSpeed: 1,
      ...config,
    };
  }

  setup = () => {
    this.p.createCanvas(this.config.width, this.config.height);
    this.p.background(this.config.backgroundColor);
    
    // Initialize particles
    for (let i = 0; i < 100; i++) {
      this.particles.push(new Particle(this.p, {
        x: this.p.random(this.config.width),
        y: this.p.random(this.config.height),
      }));
    }
  };

  draw = () => {
    this.p.background(this.config.backgroundColor + '10'); // Slight transparency for trails
    
    // Update and draw particles
    this.particles.forEach(particle => {
      particle.update();
      particle.draw();
    });
  };

  windowResized = () => {
    this.p.resizeCanvas(this.p.windowWidth, this.p.windowHeight);
  };

  // Event handlers
  mousePressed = () => {
    // Add new particle at mouse position
    this.particles.push(new Particle(this.p, {
      x: this.p.mouseX,
      y: this.p.mouseY,
    }));
  };
}

class Particle {
  private position: p5.Vector;
  private velocity: p5.Vector;
  private acceleration: p5.Vector;
  private maxSpeed = 2;
  private maxForce = 0.03;

  constructor(
    private p: p5,
    initialPosition: { x: number; y: number }
  ) {
    this.position = this.p.createVector(initialPosition.x, initialPosition.y);
    this.velocity = p5.Vector.random2D();
    this.acceleration = this.p.createVector(0, 0);
  }

  update() {
    this.velocity.add(this.acceleration);
    this.velocity.limit(this.maxSpeed);
    this.position.add(this.velocity);
    this.acceleration.mult(0);

    // Wrap around edges
    if (this.position.x < 0) this.position.x = this.p.width;
    if (this.position.x > this.p.width) this.position.x = 0;
    if (this.position.y < 0) this.position.y = this.p.height;
    if (this.position.y > this.p.height) this.position.y = 0;
  }

  draw() {
    this.p.push();
    this.p.translate(this.position.x, this.position.y);
    this.p.rotate(this.velocity.heading());
    this.p.fill(255, 100);
    this.p.noStroke();
    this.p.ellipse(0, 0, 8, 4);
    this.p.pop();
  }
}

// React component integration
import { useEffect, useRef } from 'react';

interface P5WrapperProps {
  sketch: (p: p5) => void;
  className?: string;
}

export function P5Wrapper({ sketch, className }: P5WrapperProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const p5Instance = useRef<p5 | null>(null);

  useEffect(() => {
    if (containerRef.current && !p5Instance.current) {
      p5Instance.current = new p5(sketch, containerRef.current);
    }

    return () => {
      if (p5Instance.current) {
        p5Instance.current.remove();
        p5Instance.current = null;
      }
    };
  }, [sketch]);

  return <div ref={containerRef} className={className} />;
}

// Usage in Next.js component
export default function GenerativeArtPage() {
  const sketchRef = useRef<GenerativeArtSketch | null>(null);

  const createSketch = useCallback((p: p5) => {
    sketchRef.current = new GenerativeArtSketch(p, {
      width: 800,
      height: 600,
    });

    p.setup = sketchRef.current.setup;
    p.draw = sketchRef.current.draw;
    p.windowResized = sketchRef.current.windowResized;
    p.mousePressed = sketchRef.current.mousePressed;
  }, []);

  return (
    <div className="flex flex-col items-center p-8">
      <h1 className="text-3xl font-bold mb-8">Generative Art</h1>
      <P5Wrapper 
        sketch={createSketch} 
        className="border border-gray-300 rounded-lg" 
      />
    </div>
  );
}
```

