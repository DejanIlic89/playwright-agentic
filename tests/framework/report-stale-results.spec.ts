import { test, expect } from '@playwright/test';
import { checkShardJob } from '../../scripts/ci/report-lib.ts';

const entry = { project: 'api', shard: 1, total: 2 };
const job = (
  run_attempt: number,
  conclusion: string,
  name = 'api tests (1/2)',
) => ({
  name,
  run_attempt,
  conclusion,
});

const cases = [
  {
    name: 'accepts results of a successful job',
    jobs: [job(1, 'success')],
    state: 'succeeded',
  },
  {
    name: 'accepts results carried over to a later successful job',
    jobs: [job(1, 'success'), job(2, 'success')],
    state: 'succeeded',
  },
  {
    name: 'rejects results older than a later failed job',
    jobs: [job(2, 'failure'), job(1, 'failure')],
    state: 'stale',
  },
  {
    name: 'keeps results of the failed job that produced them',
    jobs: [job(1, 'failure')],
    state: 'unsuccessful',
  },
  {
    name: 'cannot confirm a shard without a job',
    jobs: [job(1, 'success', 'api tests (2/2)')],
    state: 'unknown',
  },
];

for (const { name, jobs, state } of cases) {
  test(`report job check ${name}`, () => {
    expect(checkShardJob(jobs, entry, 1).state).toBe(state);
  });
}
