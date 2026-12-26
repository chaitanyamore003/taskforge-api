module.exports = {
    testEnvironment: "node",
    globalSetup: "<rootDir>/tests/start-postgres.js",
    globalTeardown: "<rootDir>/tests/stop-postgres.js",
    clearMocks: true,
    setupFilesAfterEnv: ["<rootDir>/tests/setup.js"],
};
