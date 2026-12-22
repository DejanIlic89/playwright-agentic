import { test, expect } from '../../../src/fixtures/books.fixture.js';
import type { BooksClient } from '../../../src/api/clients/books.client.js';
import { createBookInput } from '../../../src/testdata/book.factory.js';

const cases = [
  {
    method: 'GET',
    send: (client: BooksClient, id: number) => client.getBook(id),
  },
  {
    method: 'PUT',
    send: (client: BooksClient, id: number) =>
      client.replaceBook(id, createBookInput()),
  },
  {
    method: 'DELETE',
    send: (client: BooksClient, id: number) => client.deleteBook(id),
  },
];

for (const { method, send } of cases) {
  test(`${method} /books/{id} returns 404 for a deleted book`, async ({
    booksClient,
    booksWorkflow,
  }) => {
    const { id } = await booksWorkflow.createValidBook();
    expect((await booksClient.deleteBook(id)).status()).toBe(204);

    const response = await send(booksClient, id);

    expect(response.status()).toBe(404);
  });
}
