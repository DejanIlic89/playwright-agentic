import { test, expect } from '@playwright/test';
import { startDemoServer } from '../../src/fixtures/demo-server.js';

test('demo servers use separate ports and stop on request', async ({
  request,
}) => {
  const first = await startDemoServer();
  const second = await startDemoServer();

  try {
    expect(first.url).not.toBe(second.url);
    expect((await request.get(first.url)).status()).toBe(200);
    expect((await request.get(second.url)).status()).toBe(200);
  } finally {
    await first.stop();
    await second.stop();
  }

  await expect(request.get(first.url)).rejects.toThrow('ECONNREFUSED');
  // Stopping again is harmless.
  await first.stop();
});
