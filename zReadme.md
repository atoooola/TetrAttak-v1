#Tetratak


** Compilation **
npx tsc -p TypeScriptSources -- outdir .


set tsconfig.json in ES2016 with project root as outdir


** Debug **
Live server currently does not manage to start a browser session in debug mode but setup debug on port 9222
Run edge or chrome in debug mode & attach debugger to port 9222 through launch.json


** p5.js
p5.js cannot work in module mode
include p5 types in each module for typescript control
Do not use p5.js in global mode (not working with module) but instead use the instance mode

for type control, install @types/p5 with "npm install -D @types/p5" and update tsconfig.json with {
  "compilerOptions": {
    "allowJs": true,
    "checkJs": true,
    "target": "ES2015",
    "lib": ["ES2017"],
    "types": ["p5/global"]
  }
}



