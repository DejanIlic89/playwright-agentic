import { setTimeout } from 'node:timers/promises';
import { test, expect } from '@playwright/test';
import { CleanupRegistry } from '../../src/core/cleanup/cleanup-registry.js';

test('cleanup runs actions one at a time, newest first', async () => {
  const cleanup = new CleanupRegistry();
  const events: string[] = [];
  for (const name of ['first', 'second']) {
    cleanup.register(name, async () => {
      events.push(`${name} started`);
      await setTimeout(10);
      events.push(`${name} finished`);
    });
  }

  await cleanup.run();
  // A second run has nothing left to do.
  await cleanup.run();

  expect(events).toEqual([
    'second started',
    'second finished',
    'first started',
    'first finished',
  ]);
});
