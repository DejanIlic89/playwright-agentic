import { test, expect } from '@playwright/test';
import {
  reportedTests,
  testIdentity,
  type JsonSuite,
} from '../../scripts/ci/report-lib.ts';

const group = (title: string): JsonSuite => ({
  title,
  specs: [
    {
      title: 'saves',
      file: 'a.spec.ts',
      tests: [
        {
          projectName: 'api',
          expectedStatus: 'passed',
          status: 'expected',
          results: [{ status: 'passed' }],
        },
      ],
    },
  ],
});

test('equal titles in different describe blocks are different tests', () => {
  const tests = reportedTests({
    errors: [],
    suites: [{ title: 'a.spec.ts', suites: [group('book'), group('post')] }],
  });

  expect(tests.map((found) => found.id)).toEqual([
    testIdentity('api', 'a.spec.ts', ['book', 'saves']),
    testIdentity('api', 'a.spec.ts', ['post', 'saves']),
  ]);
});
