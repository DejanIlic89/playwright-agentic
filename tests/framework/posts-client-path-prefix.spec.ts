import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { test, expect } from '@playwright/test';
import { PostsClient } from '../../src/api/clients/posts.client.js';
import { normalizeBaseUrl } from '../../src/core/config/base-url.js';

test('posts client keeps the base URL path prefix', async ({ playwright }) => {
  const received: string[] = [];

  // Local stub: records each request and answers with an empty object.
  const server = createServer((request, response) => {
    received.push(`${request.method} ${request.url}`);
    response.writeHead(200, { 'Content-Type': 'application/json' });
    response.end('{}');
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;

  const context = await playwright.request.newContext({
    baseURL: normalizeBaseUrl(`http://127.0.0.1:${port}/prefix`),
  });

  try {
    const client = new PostsClient(context);
    await client.getPost(1);
    await client.getPostsByUser(2);
    await client.createPost({ title: 'title', body: 'body', userId: 1 });
    await client.updatePostTitle(3, 'title');
    await client.deletePost(4);

    expect(received).toEqual([
      'GET /prefix/posts/1',
      'GET /prefix/posts?userId=2',
      'POST /prefix/posts',
      'PATCH /prefix/posts/3',
      'DELETE /prefix/posts/4',
    ]);
  } finally {
    await context.dispose();
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
});
