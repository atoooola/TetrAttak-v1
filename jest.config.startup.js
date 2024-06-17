// setup.js

console.log('Jest Root Directory:', process.cwd());
//throw new Error('Jest setup file executed');

const fs = require('fs');
const path = require('path');

const rootDir = process.cwd();
const logFile = path.join(rootDir, 'jest.config.log.txt');

fs.writeFileSync(logFile, `Jest Root Directory: ${rootDir}\n`, { flag: 'a' });
