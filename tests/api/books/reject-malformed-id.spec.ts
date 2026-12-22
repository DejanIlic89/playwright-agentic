import { test, expect } from '../../../src/fixtures/books.fixture.js';

for (const id of ['abc', '0', '-1', '1.5']) {
  test(`GET /books/${id} returns 404`, async ({ booksClient }) => {
    const response = await booksClient.getBook(id);

    expect(response.status()).toBe(404);
  });
}
