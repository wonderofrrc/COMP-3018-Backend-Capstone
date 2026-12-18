module.exports = {
    preset: "ts-jest",
    testEnvironment: "node",
    setupFilesAfterEnv: ["<rootDir>/test/jest.setup.ts"],
    collectCoverageFrom: [
        "src/**/*.ts",
        "!src/server.ts",
    ],
    coverageThreshold: {
        global: {
            statements: 65,
            branches: 65,
            functions: 65,
            lines: 65,
        },
    },
};
