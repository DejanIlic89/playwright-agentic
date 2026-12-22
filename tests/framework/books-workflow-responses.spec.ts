import { createServer } from 'node:http';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import { test, expect } from '@playwright/test';
import { BooksClient } from '../../src/api/clients/books.client.js';
import { BooksWorkflow } from '../../src/api/workflows/books.workflow.js';
import { CleanupRegistry } from '../../src/core/cleanup/cleanup-registry.js';

test('creating a book returns any response and registers what was created', async ({
  playwright,
}) => {
  const replies = [
    { status: 400, body: '{"error":"rejected"}' },
    { status: 201, body: 'not JSON' },
    { status: 200, body: '{"error":"no id"}' },
    // Invalid as a book, but it has an ID, so it must be deleted.
    { status: 201, body: '{"id":7}' },
  ];
  const deleted: string[] = [];
  const server = createServer((request, response) => {
    if (request.method === 'POST') {
      const { status, body } = replies.shift()!;
      response.writeHead(status).end(body);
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
  const workflow = new BooksWorkflow(new BooksClient(context), cleanup);

  try {
    for (const expected of [...replies]) {
      const response = await workflow.createBook({});
      expect(response.status()).toBe(expected.status);
      expect(await response.text()).toBe(expected.body);
    }
    await cleanup.run();
    expect(deleted).toEqual(['/books/7']);
  } finally {
    await context.dispose();
    server.close();
  }
});
