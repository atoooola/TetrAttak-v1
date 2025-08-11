# TETRATAK
# 1. Setup Visual studio code extensions ----------
## List of add-ins
[GitLens — Git supercharged](https://marketplace.visualstudio.com/items?itemName=eamodio.gitlens)
[Prettier - Code formatter](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)
[Live server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)
[GitHub Copilot](https://github.com/features/copilot)
[javascript booster]( https://marketplace.visualstudio.com/items?itemName=sburg.vscode-javascript-booster)

## JSDoc
[Document This add-in](https://marketplace.visualstudio.com/items?itemName=oouo-diogo-perdigao.docthis)
Generate JSDoc annotation with "document this" `ctrl+alt+d + ctrl+alt+d`
Search text within all project ctrl+shift+f

## Typescript configuration //////////////
`npm install -g typescript`                    // Install TypeScript
`npm install typescript ts-node --save-dev`    // Install dependencies: 
`npx tsc --init`                               // Setup Typescript compiler options 

## Install p5 & types to enable typescript and instance mode
p5.js cannot work in module mode
Do not use p5.js in global mode (not working with module) but instead use the instance mode

include p5 types in each module for typescript control
for type control, install @types/p5 with `npm install -D @types/p5` and update tsconfig.json with 
`{
  "compilerOptions": {
    "allowJs": true,
    "checkJs": true,
    "target": "ES2017",
    "lib": ["ES2017"],
    "types": ["p5/global"]
  }
}`

[p5.js & typescript](https://codesandbox.io/s/p5js-with-typescript-8rgs6?file=/src/app.ts:0-6)
[p5.js, typescript & webpack](https://dev.to/tendonnman/how-to-use-p5js-with-typescript-and-webpack-57ae)

## Reinstall modules
  to delete remove "package-lock.json" & remove all files in "/node-modules"
  reinstall all modules in package.json with "npm install"

## Setup Unit test with Jest and VS Code testing API and Test Explorer UI.
https://medium.com/swlh/jest-with-typescript-446ea996cc68

```javascript
npm init -y                                                // init a blank project
// install typescript, jest, @types/jest, ts-jest as development dependencies.
npm install --save-dev typescript jest @types/jest ts-jest jsdom
npm install --save-dev jest-environment-jsdom
//npm install --save-dev jest-environment-jsdom              // to test front-end code instead of node.js
tsc --init                                                 // generate typescript config 
npx ts-jest config:init                                    // generate jest config 
```

> --save-dev: This flag specifies that the packages being installed are development dependencies. Development dependencies are packages that are used during development and testing of your project, but not in the production environment. 

# Fix p5 dependencies
```javascript
// make p5 works
npm install p5
npm install -D @types/p5
// import  packages "jest-canvas-mock" and "canvas-prebuilt" to mimit HTML dom
npm install @mapbox/node-pre-gyp --save-dev
// to address deprecation of the node-pre-gyp package. used for building and installing precompiled binaries of native Node.js modules.
// upgrade from the non-scoped node-pre-gyp package to the @mapbox/node-pre-gyp
npm install jest-canvas-mock --save-dev

```

# 2. Compile ---------
## Compile typescript code

```javascript
//
npx tsc                                      // Compile .ts files and generate .js
npx tsc --outDir Build                       // Compile .ts files and generate .js in "Build" folder
npx tsc -p TypeScriptSources --outDir .      // from root folder, compile .ts file in TypeScriptSources and generate results at the root
npx tsc will compile your TypeScript files into JavaScript files based on the configurations specified in the `tsconfig.json` file.
```

- Running: If you installed `ts-node`, you can directly run your TypeScript files without explicitly compiling. Open the integrated terminal in Visual Studio Code and run: `npx ts-node your-file.ts`

## modules relatives path transformations
after compiling and add .js extensions
The paths option in tsconfig.json is used by the TypeScript compiler and your IDE for resolving module paths during development. However, it doesn't modify the actual import paths in the compiled JavaScript files. To transform the paths in your compiled JavaScript files, you can use a module bundler like Webpack, Rollup, or a tool like tsc-alias. Below, I'll describe the steps for using tsc-alias, which is specifically designed to rewrite path aliases after TypeScript compilation.

`npm install tsc-alias --save-dev`

Configure tsc-alias in tsconfig.json
{
  "compilerOptions": {
    ...
  },
  "tsc-alias": {
    "resolveFullPaths": true,
    "verbose": false
  }
}

Add a script in your package.json to run tsc and then tsc-alias:
```javascript
{
  "scripts": {
    "build": "npx tsc && npx tsc-alias"
  }
}
```
Now, run the build script:

## Building & managing module import at once -----
``` npm run build ```

## Testing
npx jest or npx test --verbose //for detailed log of test case}

# 3. Docker Deployment 🐳

This project includes production-ready Docker setup for containerized deployment.

## Quick Start

### Production Deployment
```bash
cd docker
docker-compose up --build -d
```
Access the game at **http://localhost:3000**

### Development Environment
```bash
cd docker
docker-compose --profile dev up --build -d
```
Access at **http://localhost:3001** with hot-reload

### Helper Scripts
```bash
# Production build with testing
./docker/build.sh

# Development environment
./docker/dev.sh
```

## Docker Features
- **Multi-stage builds**: Node.js builder + optimized Nginx serving
- **Development setup**: Hot-reload with volume mounting  
- **Automated asset handling**: TypeScript compilation + static file copying
- **Production optimized**: GZIP compression, security headers, caching
- **Named stack**: "tetrattack" for clean container management

📖 **Complete Docker documentation**: [`/docker/README.md`](docker/README.md)

# Prettier module configuration
https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode
To ensure that this extension is used over other extensions you may have installed, be sure to set it as the default formatter in your VS Code settings. This setting can be set for all languages or by a specific language.

{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "[javascript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}

Keyboard shortcut set to ctrl+alt+p
to ignore a block of code : // prettier-ignore



# Debug ----------
Live server currently does not manage to start a browser session in debug mode but setup debug on port 9222
Run edge or chrome in debug mode & attach debugger to port 9222 through launch.json

# Debug jest tests

https://www.basefactor.com/using-visual-studio-code-to-debug-jest-based-unit-tests
Let's replace the default config file created by VS Code and place the following one:

/.vscode/launch.json
```javascript
      {
          // Configuration for debugging Jest tests
          "name": "Debug Jest Tests",
          "type": "node",
          "request": "launch",
          // Setting up an environment variable CI: true to instruct Jest to stop execution once tests are completed
          // "env": { "CI": "true" },
          // Specifying the Jest executable to run
          "program": "${workspaceRoot}/node_modules/jest/bin/jest.js",
          "args": [
              // Run all tests serially in the current process
              "--runInBand",
              // Specify the Jest configuration file
              "-c",
              "${workspaceFolder}/jest.config.js",
              // Display individual test results with the test suite hierarchy
              "--verbose",
              // Run tests in the interactive mode
              "-i",
              // Disable the Jest cache
              "--no-cache"
          ],
          // Use the integrated terminal for console output
          "console": "integratedTerminal",
          // Never open the debug console
          "internalConsoleOptions": "neverOpen"
      }
```



# Cheat sheets -------------
## Markdown cheat-sheet
[Cheat-sheet here](https://www.markdownguide.org/cheat-sheet)
#H1 ## H2 ### H3
**bold text** *italicized text*
> blockquote
1. First item 2. Second item
- First item - Second item
`code`
Horizontal Rule	---
Link	[title](https://www.example.com)
Image	![alt text](image.jpg)

## Keboard shortuts
Cross-file search `ctrl + shift + f`
JSDOC annotation `ctrl + alt + d` two times


# Webpack for TypeScript  configuration:
Only needed for creating bundle.
Not needed with current solution

1. Install the necessary dependencies:

In your project directory, you would install the necessary dependencies by running:

** npm install --save-dev typescript webpack webpack-cli ts-loader p5

2. Configure TypeScript (tsconfig.json):

json
Copy code
{
  "compilerOptions": {
    "outDir": "./dist/",
    "sourceMap": true,
    "noImplicitAny": true,
    "module": "commonjs",
    "target": "es6",
    "allowJs": true
  }
}
3. Configure Webpack (webpack.config.js):

javascript
Copy code
const path = require('path');

module.exports = {
  entry: './src/main.ts',
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: 'ts-loader',
        exclude: /node_modules/,
      },
    ],
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js'],
  },
  output: {
    filename: 'main.js',
    path: path.resolve(__dirname, 'dist'),
  },
};
With this configuration, you can now write your TypeScript code inside the src folder, and webpack will handle transpiling it to JavaScript and output it to the dist folder. From there, you can reference the bundled JavaScript file (main.js) in your HTML.

4. Update HTML file to point to the bundled JS file:

In your index.html, make sure you are referencing the correct JavaScript file. If you used the configuration above, it should look like this:

html
Copy code
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Tetris Multijoueur racine2</title>
    <script type="module" src="dist/main.js"></script>
</head>
<body>
</body>
</html>
5. Build your project:

Now you can build your project by running:

bash
Copy code
npx webpack
This will create a dist directory with the main.js file that is the bundled version of your TypeScript code along with p5.js. This main.js file is the one you are linking to in your HTML file.

Remember, each time you make changes to your TypeScript file, you need to rebuild your project so the changes are reflected in the JavaScript file. You might want to set up a "watch" script or use webpack-dev-server for a smoother development experience.
