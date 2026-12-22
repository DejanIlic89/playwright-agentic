import { test, expect } from '../../../src/fixtures/books.fixture.js';

test('DELETE /books/{id} removes the book', async ({
  booksClient,
  booksWorkflow,
}) => {
  const book = await booksWorkflow.createValidBook();

  const response = await booksClient.deleteBook(book.id);

  expect(response.status()).toBe(204);
  expect(await response.text()).toBe('');
  expect((await booksClient.getBook(book.id)).status()).toBe(404);
  expect((await booksClient.deleteBook(book.id)).status()).toBe(404);
});
