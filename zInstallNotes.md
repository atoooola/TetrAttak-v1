https://codesandbox.io/s/p5js-with-typescript-8rgs6?file=/src/app.ts:0-6
https://dev.to/tendonnman/how-to-use-p5js-with-typescript-and-webpack-57ae

/// Visual studio code extensions
GitLens — Git supercharged https://marketplace.visualstudio.com/items?itemName=eamodio.gitlens
Prettier - Code formatter https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode
Live server https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer
GitHub Copilot https://github.com/features/copilot
javascript booster https://marketplace.visualstudio.com/items?itemName=sburg.vscode-javascript-booster
Document This https://marketplace.visualstudio.com/items?itemName=oouo-diogo-perdigao.docthis

// Generate JSDoc annotation with "document this" ctrl+alt+d + ctrl+alt+d
// Search text within all project ctrl+shift+f


/// Typescript configuration //////////////
// npm install -g typescript                    // Install TypeScript
// npm install typescript ts-node --save-dev    // Install dependencies: 

/// Install p5 & types to enable typescript and instance mode
// npm install p5
// npm install @types/p5

/// Compile typescript code
// npx tsc --init                               // Setup Typescript compiler options 
// npx tsc                                      // Compile .ts files and generate .js
// npx tsc --outDir compiledJs                  // Compile .ts files and generate .js in "compiledJS" folder
// npx tsc -p TypeScriptSources --outDir .      // from root folder, compile .ts file in TypeScriptSources and generate results at the root

// To for browser mode for the code generated "--module ESNext"



// Note pretty print : ctrl k + ctrl f or shift alt f
// Cross-file search ctrl + shift + f


Error with the "import p5 from 'p5';" ----------------------------------------------------------
"Loading index.html page i got the error "127.0.0.1/:1  Uncaught TypeError: Failed to resolve module specifier "p5". Relative references must start with either "/", "./", or "../".""

The error message you're seeing suggests that the browser is having trouble locating the p5 module. This is because browsers don't understand node_modules and can't import modules from there directly. In a typical front-end project, you would use a bundler like Webpack or Parcel to bundle your JavaScript files and their dependencies into a single file (or a few files) that can be served to the browser. These bundlers understand node_modules and can include your dependencies in the bundle.

Here's a basic setup with Parcel, which is simpler to use than Webpack:
"npm install -g parcel-bundler"

---- 

It looks like you want to use TypeScript with p5.js library and bundle it for a browser. The TypeScript code you provided and HTML structure are generally fine but there are a couple of issues you should address:

Importing p5.js in the HTML file: This line <script src="https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.4.0/p5.js"></script> in your HTML isn't necessary because you are already importing it in your TypeScript file (main.ts). The p5 library will be bundled with your code when it is transpiled and bundled.

Transpiling TypeScript to JavaScript: Browsers do not understand TypeScript directly. Therefore, your TypeScript code needs to be transpiled into JavaScript. This can be done using a tool like webpack or Parcel with TypeScript loader / plugin.

Here's an example on how to set up a simple TypeScript and webpack configuration:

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