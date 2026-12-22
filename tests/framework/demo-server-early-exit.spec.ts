import { test, expect } from '@playwright/test';
import { startServer } from '../../src/fixtures/demo-server.js';

test('a server that exits early is reported with its error output', async () => {
  const script = "console.error('port is unusable'); process.exit(3);";

  await expect(startServer({ args: ['-e', script] })).rejects.toThrow(
    'Server exited with code 3. stderr: port is unusable',
  );
});
