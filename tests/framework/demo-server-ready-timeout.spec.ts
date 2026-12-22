import { test, expect } from '@playwright/test';
import { startServer } from '../../src/fixtures/demo-server.js';

test('a server that never becomes ready is stopped', async () => {
  // Reports its process ID and then stays alive without printing a URL.
  const script =
    'process.stderr.write(String(process.pid)); setInterval(() => {}, 1000);';

  const failure = await startServer({
    args: ['-e', script],
    readyTimeoutMs: 2000,
  }).then(
    () => '',
    (error: Error) => error.message,
  );

  expect(failure).toContain('Server was not ready after 2000 ms');
  const pid = Number(/stderr: (\d+)/.exec(failure)?.[1]);
  expect(pid).toBeGreaterThan(0);
  // Signal 0 only checks for existence, and throws when the process is gone.
  expect(() => process.kill(pid, 0)).toThrow();
});
