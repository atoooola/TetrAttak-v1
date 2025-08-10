## 🛠️ Development Environment

### Package Management with pnpm

This project uses pnpm for fast, efficient package management.

```bash
# Install pnpm (if not already installed)
npm install -g pnpm

# Install dependencies
pnpm install

# Add a package ***NEVER UPDATE DEPENDENCIES DIRECTLY IN PACKAGE.JSON***
# ALWAYS USE PNPM ADD
pnpm add react-query

# Add development dependency
pnpm add -D @types/node eslint prettier

# Remove a package
pnpm remove react-query

# Run scripts
pnpm dev
pnpm build
pnpm test
pnpm lint

# Install specific Node.js version (with nvm)
nvm use  # Uses version from .nvmrc
```

### Development Commands

```bash
# Development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:coverage

# Lint code with ESLint
pnpm lint

# Fix linting issues automatically
pnpm lint:fix

# Format code with Prettier
pnpm format

# Type checking
pnpm type-check

# Generate JSDoc documentation
pnpm docs:generate

# Analyze bundle size
pnpm analyze

## 📋 Style & Conventions

### ESLint Configuration

Comprehensive ESLint setup for TypeScript, React, and Node.js:

```javascript
// eslint.config.js (ESLint v9+ flat config)
import js from '@eslint/js';
import typescript from '@typescript-eslint/eslint-plugin';
import typescriptParser from '@typescript-eslint/parser';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import importPlugin from 'eslint-plugin-import';
import prettier from 'eslint-plugin-prettier';

export default [
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx,js,jsx}'],
    languageOptions: {
      parser: typescriptParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: {
          jsx: true,
        },
        project: './tsconfig.json',
      },
      globals: {
        console: 'readonly',
        process: 'readonly',
        Buffer: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        global: 'readonly',
        module: 'readonly',
        require: 'readonly',
      },
    },
    plugins: {
      '@typescript-eslint': typescript,
      react,
      'react-hooks': reactHooks,
      'jsx-a11y': jsxA11y,
      import: importPlugin,
      prettier,
    },
    rules: {
      // ESLint base rules
      'no-console': 'warn',
      'no-unused-vars': 'off', // Handled by TypeScript
      'prefer-const': 'error',
      'no-var': 'error',
      'object-shorthand': 'error',
      'prefer-template': 'error',

      // TypeScript rules
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-inferrable-types': 'error',
      '@typescript-eslint/prefer-nullish-coalescing': 'error',
      '@typescript-eslint/prefer-optional-chain': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',

      // React rules
      'react/react-in-jsx-scope': 'off', // Not needed with Next.js
      'react/prop-types': 'off', // We use TypeScript
      'react/jsx-uses-react': 'off',
      'react/jsx-uses-vars': 'error',
      'react/jsx-no-unused-vars': 'error',
      'react/jsx-key': 'error',
      'react/jsx-pascal-case': 'error',
      'react/jsx-no-duplicate-props': 'error',
      'react/jsx-boolean-value': ['error', 'never'],

      // React Hooks rules
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',

      // Accessibility rules
      'jsx-a11y/alt-text': 'error',
      'jsx-a11y/anchor-has-content': 'error',
      'jsx-a11y/aria-props': 'error',
      'jsx-a11y/aria-proptypes': 'error',
      'jsx-a11y/aria-unsupported-elements': 'error',
      'jsx-a11y/role-has-required-aria-props': 'error',

      // Import rules
      'import/no-unresolved': 'error',
      'import/named': 'error',
      'import/default': 'error',
      'import/namespace': 'error',
      'import/export': 'error',
      'import/no-duplicates': 'error',
      'import/order': [
        'error',
        {
          groups: [
            'builtin',
            'external',
            'internal',
            'parent',
            'sibling',
            'index',
          ],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],

      // Prettier integration
      'prettier/prettier': 'error',
    },
    settings: {
      react: {
        version: 'detect',
      },
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.json',
        },
      },
    },
  },
  {
    // Specific rules for test files
    files: ['**/*.test.{ts,tsx}', '**/__tests__/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      'no-console': 'off',
    },
  },
  {
    // Specific rules for configuration files
    files: ['*.config.{js,ts}', '*.config.*.{js,ts}'],
    rules: {
      'no-console': 'off',
      '@typescript-eslint/no-var-requires': 'off',
    },
  },
];
```

### JSDoc Documentation Standards

Use JSDoc for comprehensive API documentation:

```typescript
/**
 * @fileoverview User management utilities and API functions.
 * @author Development Team
 * @since 1.0.0
 */

/**
 * Configuration options for user creation.
 * @typedef {Object} CreateUserOptions
 * @property {string} email - User's email address
 * @property {string} name - User's full name
 * @property {string} [avatar] - Optional avatar URL
 * @property {'user'|'admin'} [role='user'] - User role
 */

/**
 * Calculate the discounted price for a product.
 * 
 * @function calculateDiscount
 * @param {number} price - Original price of the product
 * @param {number} discountPercent - Discount percentage (0-100)
 * @param {number} [minAmount=0.01] - Minimum allowed final price
 * @returns {number} Final price after applying discount
 * @throws {Error} Will throw an error if discount_percent is not between 0 and 100
 * 
 * @example
 * // Calculate 20% discount on $100 item
 * const finalPrice = calculateDiscount(100, 20, 1);
 * console.log(finalPrice); // 80
 * 
 * @example
 * // Handle minimum price constraint
 * const finalPrice = calculateDiscount(5, 90, 1);
 * console.log(finalPrice); // 1 (minimum enforced)
 * 
 * @since 1.0.0
 * @see {@link https://example.com/pricing-docs|Pricing Documentation}
 */
export function calculateDiscount(
  price: number,
  discountPercent: number,
  minAmount: number = 0.01
): number {
  if (discountPercent < 0 || discountPercent > 100) {
    throw new Error('Discount percent must be between 0 and 100');
  }
  
  const discounted = price * (1 - discountPercent / 100);
  return Math.max(discounted, minAmount);
}

/**
 * A reusable button component with multiple variants.
 * 
 * @component
 * @param {Object} props - Button component props
 * @param {React.ReactNode} props.children - Button content
 * @param {'primary'|'secondary'|'danger'} [props.variant='primary'] - Button variant style
 * @param {'small'|'medium'|'large'} [props.size='medium'] - Button size
 * @param {Function} [props.onClick] - Click handler function
 * @param {boolean} [props.disabled=false] - Whether button is disabled
 * @param {string} [props.className] - Additional CSS classes
 * @param {...*} [props.rest] - Additional props passed to button element
 * @returns {JSX.Element} JSX element representing the button
 * 
 * @example
 * // Basic usage
 * <Button variant="primary" size="large" onClick={handleClick}>
 *   Click me
 * </Button>
 * 
 * @example
 * // Disabled state
 * <Button disabled variant="secondary">
 *   Loading...
 * </Button>
 * 
 * @since 1.0.0
 */
interface ButtonProps {
  /** Button content */
  children: React.ReactNode;
  /** Button variant style */
  variant?: 'primary' | 'secondary' | 'danger';
  /** Button size */
  size?: 'small' | 'medium' | 'large';
  /** Click handler */
  onClick?: () => void;
  /** Whether button is disabled */
  disabled?: boolean;
  /** Additional CSS classes */
  className?: string;
}

export function Button({ 
  children, 
  variant = 'primary', 
  size = 'medium', 
  onClick, 
  disabled = false,
  className = '',
  ...rest
}: ButtonProps): JSX.Element {
  // Implementation here
}

/**
 * Custom hook for managing user authentication state.
 * 
 * @hook
 * @returns {Object} Authentication state and methods
 * @returns {User|null} returns.user - Current authenticated user
 * @returns {boolean} returns.isLoading - Loading state
 * @returns {boolean} returns.isAuthenticated - Authentication status
 * @returns {Function} returns.login - Login function
 * @returns {Function} returns.logout - Logout function
 * @returns {Function} returns.refresh - Refresh authentication function
 * 
 * @example
 * function MyComponent() {
 *   const { user, isLoading, login, logout } = useAuth();
 *   
 *   if (isLoading) return <div>Loading...</div>;
 *   
 *   return user ? (
 *     <button onClick={logout}>Logout {user.name}</button>
 *   ) : (
 *     <button onClick={() => login('email', 'password')}>Login</button>
 *   );
 * }
 * 
 * @since 1.0.0
 */
export function useAuth() {
  // Hook implementation
}

/**
 * API service for user management operations.
 * 
 * @namespace UserService
 * @since 1.0.0
 */
export const UserService = {
  /**
   * Fetch user by ID.
   * 
   * @async
   * @function UserService.getById
   * @param {string} userId - User ID to fetch
   * @returns {Promise<User>} Promise resolving to user data
   * @throws {APIError} When user is not found or request fails
   * 
   * @example
   * try {
   *   const user = await UserService.getById('123');
   *   console.log(user.name);
   * } catch (error) {
   *   console.error('Failed to fetch user:', error.message);
   * }
   */
  async getById(userId: string): Promise<User> {
    // Implementation
  },

  /**
   * Create a new user.
   * 
   * @async
   * @function UserService.create
   * @param {CreateUserOptions} userData - User data for creation
   * @returns {Promise<User>} Promise resolving to created user
   * @throws {ValidationError} When user data is invalid
   * @throws {APIError} When creation fails
   */
  async create(userData: CreateUserOptions): Promise<User> {
    // Implementation
  }
};
```

### JSDoc Configuration

```javascript
// jsdoc.config.js
module.exports = {
  source: {
    include: ['./src'],
    includePattern: '\\.(js|ts|tsx)