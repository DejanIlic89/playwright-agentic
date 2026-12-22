import { test as base, expect } from '@playwright/test';
import { startDemoServer, type ManagedServer } from './demo-server.js';

type DemoWorkerFixtures = {
  demoServer: ManagedServer;
};

export const test = base.extend<object, DemoWorkerFixtures>({
  // One server per worker, started only when a test needs it.
  demoServer: [
    async ({}, use) => {
      const server = await startDemoServer();

      try {
        await use(server);
      } finally {
        await server.stop();
      }
    },
    { scope: 'worker' },
  ],

  baseURL: async ({ demoServer }, use) => {
    await use(demoServer.url);
  },
});

export { expect };
