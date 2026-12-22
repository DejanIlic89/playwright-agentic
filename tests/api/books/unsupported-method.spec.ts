import { test, expect } from '../../../src/fixtures/books.fixture.js';

const cases = [
  { method: 'DELETE', path: 'books', allow: 'GET, POST' },
  { method: 'PATCH', path: 'books/1', allow: 'GET, PUT, DELETE' },
];

for (const { method, path, allow } of cases) {
  test(`${method} /${path} returns 405 and the allowed methods`, async ({
    booksApiContext,
  }) => {
    const response = await booksApiContext.fetch(path, { method });

    expect(response.status()).toBe(405);
    expect(response.headers()['allow']).toBe(allow);
  });
}
