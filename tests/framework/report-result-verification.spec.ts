import { test, expect } from '@playwright/test';
import {
  resultProblems,
  testIdentity,
  type JsonReport,
} from '../../scripts/ci/report-lib.ts';

const spec = (title: string, status = 'expected', result = 'passed') => ({
  title,
  file: 'api/a.spec.ts',
  tests: [
    {
      projectName: 'api',
      expectedStatus: 'passed',
      status,
      results: result ? [{ status: result }] : [],
    },
  ],
});
const report = (specs: ReturnType<typeof spec>[]): JsonReport => ({
  errors: [],
  suites: [{ title: 'api/a.spec.ts', specs }],
});
const id = (...titles: string[]) =>
  testIdentity('api', 'api/a.spec.ts', titles);

const cases = [
  { name: 'a full match', specs: [spec('one')], problems: [] },
  {
    name: 'a missing test',
    specs: [],
    problems: [`missing test: ${id('one')}`],
  },
  {
    name: 'a duplicate test',
    specs: [spec('one'), spec('one')],
    problems: [`duplicate test: ${id('one')}`],
  },
  {
    name: 'a test that was not planned',
    specs: [spec('one'), spec('two')],
    problems: [`unexpected test: ${id('two')}`],
  },
  {
    name: 'a failed test',
    specs: [spec('one', 'unexpected', 'failed')],
    problems: [`failed test: ${id('one')}`],
  },
  {
    name: 'a flaky test',
    specs: [spec('one', 'flaky')],
    problems: [`flaky test: ${id('one')}`],
  },
  {
    name: 'a test that did not run',
    specs: [spec('one', 'skipped', '')],
    problems: [`unrun test: ${id('one')}`],
  },
];

for (const { name, specs, problems } of cases) {
  test(`report verification detects ${name}`, () => {
    expect(resultProblems([id('one')], report(specs))).toEqual(problems);
  });
}
