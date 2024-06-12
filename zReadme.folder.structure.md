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

