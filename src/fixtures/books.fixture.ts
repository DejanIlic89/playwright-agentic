import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { BooksClient } from '../api/clients/books.client.js';
import { BooksWorkflow } from '../api/workflows/books.workflow.js';
import { CleanupRegistry } from '../core/cleanup/cleanup-registry.js';
import type { BooksAppUrls } from '../core/config/books-app.js';
import { env } from '../core/config/env.js';
import { startDemoServer } from './demo-server.js';

type BooksFixtures = {
  booksApiContext: APIRequestContext;
  booksClient: BooksClient;
  cleanup: CleanupRegistry;
  booksWorkflow: BooksWorkflow;
};

type BooksWorkerFixtures = {
  booksApp: BooksAppUrls;
};

export const test = base.extend<BooksFixtures, BooksWorkerFixtures>({
  // The configured external app, or else one managed demo app per worker.
  booksApp: [
    async ({}, use) => {
      if (env.externalBooksApp) {
        await use(env.externalBooksApp);
        return;
      }

      const server = await startDemoServer();
      try {
        await use({ uiBaseUrl: server.url, apiBaseUrl: `${server.url}api/` });
      } finally {
        await server.stop();
      }
    },
    { scope: 'worker' },
  ],

  // Dedicated to the Books API; the built-in request has another base URL.
  booksApiContext: async ({ playwright, booksApp }, use) => {
    const context = await playwright.request.newContext({
      baseURL: booksApp.apiBaseUrl,
      // Per request, so that one hung request cannot block all of cleanup.
      timeout: 10_000,
    });

    await use(context);
    await context.dispose();
  },

  booksClient: async ({ booksApiContext }, use) => {
    await use(new BooksClient(booksApiContext));
  },

  // Depends on the API context, so it runs before the context is disposed.
  cleanup: [
    async ({ booksApiContext: _ }, use, testInfo) => {
      const cleanup = new CleanupRegistry();
      await use(cleanup);

      try {
        await cleanup.run();
      } catch (error) {
        await testInfo.attach('cleanup-failures', {
          body: error instanceof Error ? error.message : String(error),
          contentType: 'text/plain',
        });
        throw error;
      }
    },
    { timeout: 30_000 },
  ],

  booksWorkflow: async ({ booksClient, cleanup }, use) => {
    await use(new BooksWorkflow(booksClient, cleanup));
  },
});

export { expect };
