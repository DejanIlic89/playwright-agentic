import { test, expect } from '@playwright/test';
import { CleanupRegistry } from '../../src/core/cleanup/cleanup-registry.js';

test('cleanup refuses an action registered after it has run', async () => {
  const cleanup = new CleanupRegistry();

  await cleanup.run();

  expect(() => cleanup.register('late', async () => {})).toThrow(
    'Cleanup has already run; cannot register "late"',
  );
});
