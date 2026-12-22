import { test, expect } from '@playwright/test';
import { selectAttempt } from '../../scripts/ci/report-lib.ts';

const entry = { project: 'api', shard: 1 };
const started = (attempt: number) => `started-api-1-attempt-${attempt}`;
const results = (attempt: number) => `results-api-1-attempt-${attempt}`;
const selected = (attempt: number) => ({
  state: 'selected',
  attempt,
  resultsArtifact: results(attempt),
});
const missing = (reason: string) => ({ state: 'missing', reason });

const cases = [
  {
    name: 'the only attempt',
    artifacts: [started(1), results(1)],
    expected: selected(1),
  },
  {
    name: 'the latest attempt, compared as numbers',
    artifacts: [results(9), results(10), started(9), started(10)],
    expected: selected(10),
  },
  {
    name: 'an earlier attempt that was not executed again',
    artifacts: [started(1), results(1), 'started-api-2-attempt-2'],
    expected: selected(1),
  },
  {
    name: 'nothing when the latest attempt has no results',
    artifacts: [started(1), results(1), started(2)],
    expected: missing('attempt 2 uploaded no results'),
  },
  {
    name: 'nothing when the shard never started',
    artifacts: ['results-e2e-1-attempt-1', 'results-api-11-attempt-1'],
    expected: missing('it never started'),
  },
];

for (const { name, artifacts, expected } of cases) {
  test(`report selection uses ${name}`, () => {
    expect(selectAttempt(artifacts, entry)).toEqual(expected);
  });
}
