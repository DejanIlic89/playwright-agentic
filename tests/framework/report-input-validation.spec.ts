import { test, expect } from '@playwright/test';
import { parseCount, parseProjects } from '../../scripts/ci/report-lib.ts';

test('CI counts accept only whole numbers in range', () => {
  expect(parseCount('SHARDS', '2', 1, 8)).toBe(2);
  for (const value of ['0', '9', '1.5', '-1', 'two', '']) {
    expect(() => parseCount('SHARDS', value, 1, 8)).toThrow(
      'SHARDS must be a whole number from 1 to 8',
    );
  }
});

test('CI project selection accepts only known projects', () => {
  const known = ['api', 'e2e'];
  expect(parseProjects('', known)).toEqual(known);
  expect(parseProjects(' e2e, e2e ', known)).toEqual(['e2e']);
  expect(() => parseProjects('api,ui', known)).toThrow('Unknown project: ui');
});
