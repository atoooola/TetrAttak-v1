/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "jsdom", // Use "jsdom" for front-end/browser environment
  //testEnvironment: 'node',
  rootDir: ".", // Set the root directory explicitly
  roots: [
    "<rootDir>/src/", // pointing to source code directory
    "<rootDir>/tests/", // pointing to tests directory
  ],
  modulePathIgnorePatterns: [
    "<rootDir>/dist/", // Ignore the build directory
  ],
  moduleNameMapper: {
    // Map module paths starting with 'src/' to the corresponding files in the 'src' directory
    '^src/(.*)$': '<rootDir>/src/$1',
    // Map module paths starting with 'tests/' to the corresponding files in the 'tests' directory
    '^tests/(.*)$': '<rootDir>/tests/$1',
    // Map module paths starting with '@components/' to the corresponding files in the 'src/components' directory
    "^@components/(.*)$": "<rootDir>/src/components/$1",
    // Map module paths starting with '@services/' to the corresponding files in the 'src/services' directory
    "^@services/(.*)$": "<rootDir>/src/services/$1",
    // Map module paths starting with '@models/' to the corresponding files in the 'src/models' directory
    "^@models/(.*)$": "<rootDir>/src/models/$1",
    // Map module paths starting with '@utils/' to the corresponding files in the 'src/utils' directory
    "^@utils/(.*)$": "<rootDir>/src/utils/$1",
    // Map module paths starting with '@tests/' to the corresponding files in the 'tests' directory
    "^@tests/(.*)$": "<rootDir>/tests/$1"
    },
  setupFilesAfterEnv: ["jest-canvas-mock"],
  
  //DEBUG setupFiles: ["<rootDir>/jest.config.startup.js"],  // Debug script to check execution context 
  
  // Ensure that Jest can correctly interpret and run 
  // your TypeScript tests, applying the necessary transformations as defined by ts-jest and your tsconfig.json.
  transform: {
    "^.+\\.tsx?$": ["ts-jest", { tsconfig: "tsconfig.json" }],
  },
};
