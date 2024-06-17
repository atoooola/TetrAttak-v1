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
    '^src/(.*)$': '<rootDir>/src/$1',
    '^tests/(.*)$': '<rootDir>/tests/$1',
    "^@components/(.*)$": "<rootDir>/src/components/$1",
    "^@services/(.*)$": "<rootDir>/src/services/$1",
    "^@models/(.*)$": "<rootDir>/src/models/$1",
    "^@utils/(.*)$": "<rootDir>/src/utils/$1",
    "^@tests/(.*)$": "<rootDir>/tests/$1"
    },
  setupFilesAfterEnv: ["jest-canvas-mock"],
  setupFiles: ["<rootDir>/jest.config.startup.js"],  // Debug script to check execution context 
  // Ensure that Jest can correctly interpret and run 
  // your TypeScript tests, applying the necessary transformations as defined by ts-jest and your tsconfig.json.
  transform: {
    "^.+\\.tsx?$": ["ts-jest", { tsconfig: "tsconfig.json" }],
  },
};
