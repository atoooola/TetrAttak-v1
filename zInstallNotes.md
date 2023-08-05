# Visual studio code extensions
## List of add-ins
GitLens — Git supercharged https://marketplace.visualstudio.com/items?itemName=eamodio.gitlens
Prettier - Code formatter https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode
Live server https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer
GitHub Copilot https://github.com/features/copilot
javascript booster https://marketplace.visualstudio.com/items?itemName=sburg.vscode-javascript-booster

## JSDoc
[Document This add-in](https://marketplace.visualstudio.com/items?itemName=oouo-diogo-perdigao.docthis)
Generate JSDoc annotation with "document this" `ctrl+alt+d + ctrl+alt+d`
Search text within all project ctrl+shift+f

## Typescript configuration //////////////
`npm install -g typescript`                    // Install TypeScript
`npm install typescript ts-node --save-dev`    // Install dependencies: 

## Compile typescript code
`npx tsc --init`                               // Setup Typescript compiler options 
`npx tsc`                                      // Compile .ts files and generate .js
`npx tsc --outDir compiledJs`                  // Compile .ts files and generate .js in "compiledJS" folder
`npx tsc -p TypeScriptSources --outDir .`      // from root folder, compile .ts file in TypeScriptSources and generate results at the root

## Install p5 & types to enable typescript and instance mode
`npm install p5`
`npm install @types/p5`

[p5.js & typescript](https://codesandbox.io/s/p5js-with-typescript-8rgs6?file=/src/app.ts:0-6)
[p5.js, typescript & webpack](https://dev.to/tendonnman/how-to-use-p5js-with-typescript-and-webpack-57ae)

# Keboard shortuts
Note pretty print : ctrl k + ctrl f or shift alt f
Cross-file search ctrl + shift + f
JSDOC annotation ctrl + alt + d two times

#Markdown cheat-sheet
https://www.markdownguide.org/cheat-sheet
# H1 ## H2 ### H3
**bold text** *italicized text*
> blockquote
1. First item 2. Second item
- First item - Second item
`code`
Horizontal Rule	---
Link	[title](https://www.example.com)
Image	![alt text](image.jpg)

# Webpack for TypeScript  configuration:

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