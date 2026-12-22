import { test, expect } from '@playwright/test';
import { CleanupRegistry } from '../../src/core/cleanup/cleanup-registry.js';

test('cleanup continues after failures and reports all of them', async () => {
  const cleanup = new CleanupRegistry();
  let oldestRan = false;
  cleanup.register('oldest', async () => {
    oldestRan = true;
  });
  cleanup.register('broken', async () => {
    throw new Error('boom');
  });
  cleanup.register('rejected', () => Promise.reject('refused'));

  await expect(cleanup.run()).rejects.toThrow(
    '2 cleanup action(s) failed:\n- rejected: refused\n- broken: boom',
  );
  expect(oldestRan).toBe(true);
});
