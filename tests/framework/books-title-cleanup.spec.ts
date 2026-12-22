import { createServer } from 'node:http';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import { test, expect } from '@playwright/test';
import { BooksClient } from '../../src/api/clients/books.client.js';
import { BooksWorkflow } from '../../src/api/workflows/books.workflow.js';
import { CleanupRegistry } from '../../src/core/cleanup/cleanup-registry.js';

test('cleanup by title deletes exact matches only', async ({ playwright }) => {
  const books = ['Mine', 'Mine too', 'mine', 'Other', 'Mine'].map(
    (title, index) => ({ id: index + 1, title }),
  );
  const deleted: string[] = [];
  const server = createServer((request, response) => {
    if (request.url === '/books') {
      response.writeHead(200).end(JSON.stringify(books));
      return;
    }
    if (request.method === 'DELETE') deleted.push(request.url!);
    response.writeHead(request.method === 'DELETE' ? 204 : 404).end();
  }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address() as AddressInfo;
  const context = await playwright.request.newContext({
    baseURL: `http://127.0.0.1:${port}/`,
  });
  const cleanup = new CleanupRegistry();

  try {
    new BooksWorkflow(new BooksClient(context), cleanup).deleteByTitleAfterTest(
      'Mine',
    );
    await cleanup.run();

    expect(deleted).toEqual(['/books/1', '/books/5']);
  } finally {
    await context.dispose();
    server.close();
  }
});
