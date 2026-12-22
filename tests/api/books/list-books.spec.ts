import { test, expect } from '../../../src/fixtures/books.fixture.js';
import { booksSchema } from '../../../src/api/schemas/book.schema.js';

test('GET /books includes a created book', async ({
  booksClient,
  booksWorkflow,
}) => {
  const book = await booksWorkflow.createValidBook();

  const response = await booksClient.listBooks();

  expect(response.status()).toBe(200);
  // The store may be shared, so no total count is asserted.
  expect(booksSchema.parse(await response.json())).toContainEqual(book);
});
