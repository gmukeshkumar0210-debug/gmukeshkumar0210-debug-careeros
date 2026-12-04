/** Manifest shown in the System Health dialog. Keep in sync with `tests/` and `server/*.test.ts`. */
export type TestSuiteEntry = {
  file: string;
  area: string;
  tests: number;
};

export const TEST_SUITE: readonly TestSuiteEntry[] = [
  { file: "tests/scoring.test.ts", area: "readiness & benchmark", tests: 13 },
  { file: "tests/security.test.ts", area: "sanitizing & guardrails", tests: 31 },
  { file: "tests/accessibility.test.tsx", area: "WCAG landmarks", tests: 8 },
  { file: "tests/ecosystem-flow.test.tsx", area: "profile → agent flow", tests: 8 },
  { file: "server/*.test.ts", area: "server & auth", tests: 8 },
] as const;

/** Total number of automated test cases. */
export const TEST_COUNT = TEST_SUITE.reduce((sum, suite) => sum + suite.tests, 0);
