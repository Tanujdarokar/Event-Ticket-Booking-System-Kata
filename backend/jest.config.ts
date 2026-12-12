import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node",
  maxWorkers: 1,
  roots: ["<rootDir>/src"],
  setupFiles: ["<rootDir>/src/test/setup-env.ts"],
  setupFilesAfterEnv: ["<rootDir>/src/test/setup.ts"],
  clearMocks: true,
};

export default config;
