## Common Development Commands

### Building and Compilation
- `npm run build` - Compiles TypeScript source files and resolves path aliases
- `npx tsc` - Compiles TypeScript files to JavaScript in the `dist/` folder
- `npx tsc-alias` - Transforms relative path aliases after TypeScript compilation

### Testing
- `npm test` or `npx jest` - Runs all Jest tests
- `npx jest --verbose` - Runs tests with detailed output
- `npx jest --runInBand` - Runs tests serially (useful for debugging)

### Development Workflow
1. Make changes to TypeScript files in `src/`
2. Run `npm run build` to compile changes
3. Run `npm test` to ensure tests pass
4. Use VS Code debugger configurations for debugging tests or browser sessions

### Docker Commands
- `docker build -t tetris-game .` - Build production Docker image
- `docker run -p 3000:80 tetris-game` - Run production container on port 3000
- `docker-compose up` - Run production setup with docker-compose
- `docker-compose --profile dev up` - Run development setup with hot-reload
- `docker-compose down` - Stop and remove containers



### Path Aliases Configuration
The project uses TypeScript path mapping for clean imports:
- `src/*` → `src/*`
- `@tests/*` → `tests/*`
- `@components/*` → `src/components/*` (if used)
- `@services/*` → `src/services/*` (if used)
- `@models/*` → `src/models/*` (if used)
- `@utils/*` → `src/utils/*` (if used)

### Testing Setup
- **Framework**: Jest with TypeScript support via ts-jest
- **Environment**: jsdom for browser-like testing environment
- **Canvas Mocking**: jest-canvas-mock for p5.js canvas operations
- **Coverage**: Istanbul coverage reports generated in `coverage/` folder

### Build System
- **TypeScript**: Compiles ES2017 target with source maps
- **Module System**: ESNext modules for modern browser compatibility
- **Path Resolution**: tsc-alias resolves path aliases in compiled output
- **Output**: Compiled JavaScript goes to `dist/` folder

## Docker Deployment

### Container Architecture
- **Production**: Multi-stage build using Node.js for building and Nginx for serving
- **Development**: Node.js with http-server for hot development
- **Optimization**: Uses Alpine Linux for smaller image size
- **Security**: Includes security headers and health checks

### Files Created
- `Dockerfile` - Production multi-stage build
- `Dockerfile.dev` - Development container with hot-reload
- `docker-compose.yml` - Orchestration for both production and development
- `.dockerignore` - Excludes unnecessary files from Docker context

### Production Deployment
The production container serves the built application via Nginx on port 80, with proper MIME types for JavaScript modules and compression enabled.


your-project/
├── src/
│   ├── components/
│   │   ├── Component1.ts
│   │   ├── Component2.ts
│   ├── services/
│   │   ├── Service1.ts
│   │   ├── Service2.ts
│   ├── models/
│   │   ├── Model1.ts
│   │   ├── Model2.ts
│   ├── utils/
│   │   ├── Utility1.ts
│   │   ├── Utility2.ts
│   ├── index.ts
│   └── app.ts
├── public/
│   ├── index.html
│   ├── styles.css
│   ├── script.js
├── tests/
│   ├── component-tests/
│   │   ├── Component1.test.ts
│   │   ├── Component2.test.ts
│   ├── service-tests/
│   │   ├── Service1.test.ts
│   │   ├── Service2.test.ts
├── dist/
├── node_modules/
├── .vscode/
│   ├── settings.json
│   ├── launch.json
│   ├── tasks.json
├── .gitignore
├── package.json
├── tsconfig.json
├── tsconfig.build.json
├── jest.config.js
└── README.md

**src** Contains your TypeScript source files.
**public** Contains your static files that are directly served to the client, including index.html. This **directory** may also include other static assets like CSS files, images, and client-side JavaScript files.
**dist** Contains the compiled output files (JavaScript, bundled assets, etc.) after the build process.
**node_modules** Contains the project dependencies.
**.vscode** Contains VS Code configuration files.
**.gitignore** Specifies files and directories to be ignored by Git.
**package.json** Contains metadata about the project, including dependencies and scripts.
**tsconfig.json** TypeScript configuration file.
**README.md**

# Src folder - Organizing Files by Functionality
**components**: Place files here if they represent reusable components or modules that encapsulate specific functionality. This could include UI components, class components, or any other self-contained module.
**services**: Use this folder for files that handle business logic, API calls, and other services that interact with external systems or perform core application logic.
**models**: Store TypeScript interfaces and types here. These files define the data structures used throughout your application.
**utils**: Place utility functions and helpers here. These are generally stateless functions that can be used across various parts of your application.

# Moving static assets to build folder
If you are using a bundler like Webpack, configure it to copy index.html and other assets from public to dist during the build process.
webpack.config.js (example):

```javascript
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');

module.exports = {
    entry: './src/index.ts',
    module: {
        rules: [
            {
                test: /\.ts$/,
                use: 'ts-loader',
                exclude: /node_modules/,
            },
        ],
    },
    resolve: {
        extensions: ['.ts', '.js'],
    },
    output: {
        filename: 'bundle.js',
        path: path.resolve(__dirname, 'dist'),
    },
    plugins: [
        new HtmlWebpackPlugin({
            template: './public/index.html',
        }),
        new CopyWebpackPlugin({
            patterns: [
                { from: 'public/styles.css', to: 'styles.css' },
                { from: 'public/script.js', to: 'script.js' },
            ],
        }),
    ],
}; 
``` 

Build and serve your project:
Run the build command for your bundler to compile TypeScript and copy static assets to dist.
package.json (scripts):

```javascript
"scripts": {
    "build": "webpack --mode production",
    "start": "webpack serve --open"
}
```

