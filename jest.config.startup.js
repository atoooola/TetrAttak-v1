// // setup.js

// console.log('Jest Root Directory:', process.cwd());
// //throw new Error('Jest setup file executed');

// const fs = require('fs');
// const path = require('path');

// const rootDir = process.cwd();
// const logFile = path.join(rootDir, 'jest.config.log.txt');

// fs.writeFileSync(logFile, `Jest Root Directory: ${rootDir}\n`, { flag: 'a' });

const fs = require('fs');
const path = require('path');

const logFile = path.join(process.cwd(), 'jest.config.log.txt');
const mappings = {
  "^@components/(.*)$": "<rootDir>/src/components/$1",
  "^@services/(.*)$": "<rootDir>/src/services/$1",
  "^@models/(.*)$": "<rootDir>/src/models/$1",
  "^@utils/(.*)$": "<rootDir>/src/utils/$1",
  "^@tests/(.*)$": "<rootDir>/tests/$1",
  "^src/(.*)$": "<rootDir>/src/$1"
};

fs.writeFileSync(logFile, `Jest Module Name Mapper:\n${JSON.stringify(mappings, null, 2)}\n`, { flag: 'a' });
console.log(`Jest Module Name Mapper: ${JSON.stringify(mappings, null, 2)}`);
