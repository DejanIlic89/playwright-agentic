import { test, expect } from '../../../src/fixtures/books.fixture.js';
import { createBookInput } from '../../../src/testdata/book.factory.js';

test('PUT /books/{id} replaces the whole book', async ({
  booksClient,
  booksWorkflow,
}) => {
  const book = await booksWorkflow.createValidBook();
  const replacement = createBookInput({ author: 'New Author', price: 12.5 });

  const response = await booksClient.replaceBook(book.id, replacement);

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ id: book.id, ...replacement });
  const stored = await booksClient.getBook(book.id);
  expect(await stored.json()).toEqual({ id: book.id, ...replacement });
});
