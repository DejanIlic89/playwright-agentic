import { test, expect } from '@playwright/test';
import { startDemoServer } from '../../src/fixtures/demo-server.js';

// Regression: a request for // used to crash the demo server.
test('the demo server survives a request for //', async ({ request }) => {
  const server = await startDemoServer();

  try {
    expect((await request.get(`${server.url}/`)).status()).toBe(404);
    expect((await request.get(server.url)).status()).toBe(200);
  } finally {
    await server.stop();
  }
});
