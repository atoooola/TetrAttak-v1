/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "jsdom", // Use "jsdom" for front-end/browser environment
  //testEnvironment: 'node',
  rootDir: ".", // Set the root directory explicitly
  roots: [
    "<rootDir>/tests/", // pointing to tests directory
  ],
  modulePathIgnorePatterns: [
    "<rootDir>/dist/", // Ignore the build directory
  ],
  moduleNameMapper: {
    // Map new path aliases to source files
    "^@shared/(.*)$": "<rootDir>/src/shared/$1",
    "^@utils/(.*)$": "<rootDir>/src/utils/$1",
    "^@core/(.*)$": "<rootDir>/src/core/$1",
    "^@engine/(.*)$": "<rootDir>/src/core/engine/$1",
    "^@frontend/(.*)$": "<rootDir>/src/frontend/$1",
    "^@backend/(.*)$": "<rootDir>/src/backend/$1",
    "^@tests/(.*)$": "<rootDir>/tests/$1",
    // Legacy mappings for backward compatibility
    '^src/(.*)$': '<rootDir>/src/$1',
    '^tests/(.*)$': '<rootDir>/tests/$1'
    },
  setupFilesAfterEnv: ["jest-canvas-mock"],
  
  //DEBUG setupFiles: ["<rootDir>/jest.config.startup.js"],  // Debug script to check execution context 
  
  // Ensure that Jest can correctly interpret and run 
  // your TypeScript tests, applying the necessary transformations as defined by ts-jest and your tsconfig.json.
  transform: {
    "^.+\\.tsx?$": ["ts-jest", { tsconfig: "tsconfig.json" }],
  },
};
