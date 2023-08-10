/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "jsdom", // Use "jsdom" for front-end/browser environment
  //testEnvironment: 'node',
  roots: [
    "<rootDir>/Source/", // pointing to tests directory
    "<rootDir>/Tests/", // pointing to tests directory
  ],
  modulePathIgnorePatterns: [
    "<rootDir>/Build/", // Ignore the build directory
  ],
  moduleNameMapper: {
    "^@Source/(.*)$": "<rootDir>/Source/$1",
    "^@Tests/(.*)$": "<rootDir>/Tests/$1",
  },
  setupFilesAfterEnv: ["jest-canvas-mock"],
};
